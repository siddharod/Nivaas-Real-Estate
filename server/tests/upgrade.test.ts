import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app.js';
import { getMailTransporter } from '../src/config/mailer.js';
import { Conversation } from '../src/models/Conversation.js';
import { Notification } from '../src/models/Notification.js';
import { Property } from '../src/models/Property.js';
import { User } from '../src/models/User.js';

vi.mock('../src/services/imageService.js', () => ({
  uploadPropertyImages: vi.fn(async (files: Express.Multer.File[]) =>
    files.map((file, idx) => ({
      url: `https://ik.imagekit.io/demo/${idx}-${file.originalname}`,
      fileId: `mock-file-${idx}`,
      thumbnailUrl: `https://ik.imagekit.io/demo/tr:w-300/${idx}-${file.originalname}`,
    }))
  ),
  uploadVerificationDocuments: vi.fn(async (files: Express.Multer.File[]) =>
    files.map((file, idx) => ({
      url: `https://ik.imagekit.io/demo/docs/${idx}-${file.originalname}`,
      fileId: `mock-doc-${idx}`,
      name: file.originalname,
      mimeType: file.mimetype,
    }))
  ),
  deleteImageKitFiles: vi.fn(async () => undefined),
}));

describe('Upgraded Modules — Security, Price Intelligence, Bounds, Verification, Alerts, Messaging & Notifications', () => {
  let mongoServer: MongoMemoryServer;
  const app = createApp();

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
  });

  beforeEach(async () => {
    const collections = mongoose.connection.collections;
    for (const key of Object.keys(collections)) {
      await collections[key].deleteMany({});
    }
    vi.restoreAllMocks();
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  async function registerSession(role: 'buyer' | 'seller' | 'agent', email: string) {
    const agent = request.agent(app);
    await agent.post('/api/auth/register').send({
      name: `${role} User`,
      email,
      password: 'Password123',
      phone: '9820112233',
      role,
    });
    return agent;
  }

  function makePropPayload(overrides: Record<string, unknown> = {}) {
    return {
      title: '2 BHK Terrace Home in Bandra West',
      description: 'Bright and airy 2 BHK apartment in Bandra West with parking.',
      purpose: 'sale',
      propertyType: 'apartment',
      price: 28000000,
      location: {
        address: '10 Pali Road',
        locality: 'Bandra West',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400050',
        latitude: 19.0607,
        longitude: 72.8265,
      },
      specs: {
        bhk: 2,
        bathrooms: 2,
        balconies: 1,
        carpetArea: 950,
        furnishing: 'semi-furnished',
        parking: 1,
      },
      amenities: ['Parking', 'Lift'],
      possessionStatus: 'ready_to_move',
      ...overrides,
    };
  }

  it('strips nested NoSQL injection operators from query/body and redacts owner email/phone for guests', async () => {
    const seller = await registerSession('seller', 'owner-sec@nivaas.in');
    const propRes = await seller.post('/api/properties').send(makePropPayload());
    const propId = propRes.body.data.property._id as string;

    // Nested query operator ?city[$ne]=Mumbai has $ne stripped by sanitizeRequest, then Zod rejects non-string {} with 400
    const injectedRes = await request(app).get('/api/properties?city[$ne]=Mumbai');
    expect(injectedRes.status).toBe(400);
    expect(injectedRes.body.success).toBe(false);

    // Body NoSQL operator injection attempt is sanitized and rejected safely
    const bodyInjection = await request(app).post('/api/auth/login').send({
      email: { $gt: '' },
      password: { $ne: '' },
    });
    expect(bodyInjection.status).toBe(400);

    // Unauthenticated detail view redacts owner email & phone and omits view tracking when trackView=false
    const guestDetail = await request(app).get(`/api/properties/${propId}`);
    expect(guestDetail.status).toBe(200);
    expect(guestDetail.body.data.property.owner.email).toBeUndefined();
    expect(guestDetail.body.data.property.owner.phone).toBeUndefined();

    const beforeEdit = await Property.findById(propId).lean();
    await seller.get(`/api/properties/${propId}?trackView=false`);
    const afterEdit = await Property.findById(propId).lean();
    expect(afterEdit?.viewsCount).toBe(beforeEdit?.viewsCount);
  });

  it('computes real Price Intelligence aggregations and supports visible map bounds filtering', async () => {
    const seller = await registerSession('seller', 'seller-pi@nivaas.in');

    await seller.post('/api/properties').send(makePropPayload());
    await seller.post('/api/properties').send(
      makePropPayload({
        title: 'Commercial Studio in Cyber Hub Gurugram',
        propertyType: 'commercial',
        purpose: 'rent',
        price: 150000,
        location: {
          address: 'DLF Cyber City',
          locality: 'DLF Phase 2',
          city: 'Gurugram',
          state: 'Haryana',
          pincode: '122002',
          latitude: 28.4946,
          longitude: 77.0888,
        },
        specs: {
          bhk: 0,
          bathrooms: 2,
          balconies: 0,
          carpetArea: 1500,
          furnishing: 'fully-furnished',
          parking: 2,
        },
      })
    );

    const piRes = await request(app).get('/api/analytics/price-intelligence');
    expect(piRes.status).toBe(200);
    expect(piRes.body.data.coverage.totalSampleSize).toBe(2);
    expect(piRes.body.data.localityStats.length).toBe(2);
    expect(piRes.body.data.segmentComparison.length).toBe(2);

    // Map bounding box covering Mumbai only
    const mumbaiBounds = await request(app).get(
      '/api/properties?swLat=18.8&swLng=72.7&neLat=19.3&neLng=73.1'
    );
    expect(mumbaiBounds.status).toBe(200);
    expect(mumbaiBounds.body.data.properties).toHaveLength(1);
    expect(mumbaiBounds.body.data.properties[0].location.city).toBe('Mumbai');
  });

  it('runs full property verification workflow (submit docs, admin reject, resubmit, admin approve + notifications)', async () => {
    const seller = await registerSession('seller', 'seller-ver@nivaas.in');
    const admin = await registerSession('buyer', 'admin-ver@nivaas.in');
    await User.updateOne({ email: 'admin-ver@nivaas.in' }, { role: 'admin' });

    const propRes = await seller.post('/api/properties').send(makePropPayload());
    const propId = propRes.body.data.property._id as string;

    // Submit verification with PDF magic bytes
    const pdfBytes = Buffer.from('%PDF-1.4\n1 0 obj\n<<>>\nendobj\n');
    const submitRes = await seller
      .post(`/api/verifications/${propId}`)
      .field('ownershipType', 'owner')
      .field('submittedNotes', 'Attached municipal tax receipt')
      .attach('documents', pdfBytes, {
        filename: 'tax-receipt.pdf',
        contentType: 'application/pdf',
      });
    expect(submitRes.status).toBe(201);
    expect(submitRes.body.data.property.nivaasVerification.status).toBe('pending');

    // Admin rejects without reason -> 400
    const badReject = await admin
      .patch(`/api/admin/verifications/${propId}`)
      .send({ decision: 'rejected' });
    expect(badReject.status).toBe(400);

    // Admin rejects with reason -> 200 & creates notification
    const rejectRes = await admin
      .patch(`/api/admin/verifications/${propId}`)
      .send({ decision: 'rejected', rejectionReason: 'Document scan is blurry' });
    expect(rejectRes.status).toBe(200);
    expect(rejectRes.body.data.property.nivaasVerification.status).toBe('rejected');

    // Seller resubmits and admin approves
    await seller
      .post(`/api/verifications/${propId}`)
      .field('ownershipType', 'owner')
      .attach('documents', pdfBytes, {
        filename: 'clear-deed.pdf',
        contentType: 'application/pdf',
      });

    const approveRes = await admin
      .patch(`/api/admin/verifications/${propId}`)
      .send({ decision: 'verified' });
    expect(approveRes.status).toBe(200);
    expect(approveRes.body.data.property.nivaasVerification.status).toBe('verified');
    expect(approveRes.body.data.property.nivaasVerification.history.length).toBeGreaterThanOrEqual(4);

    // Check seller notifications & mark all read
    const notifRes = await seller.get('/api/notifications');
    expect(notifRes.status).toBe(200);
    expect(notifRes.body.data.unreadCount).toBeGreaterThanOrEqual(2);

    const markAll = await seller.patch('/api/notifications/read-all');
    expect(markAll.status).toBe(200);
    const notifAfter = await seller.get('/api/notifications');
    expect(notifAfter.body.data.unreadCount).toBe(0);
  });

  it('triggers saved search alerts once without duplicate notifications or emails', async () => {
    const buyer = await registerSession('buyer', 'buyer-alert@nivaas.in');
    const seller = await registerSession('seller', 'seller-alert@nivaas.in');

    const saveRes = await buyer.post('/api/saved-searches').send({
      name: 'Bandra 2 BHK',
      filters: {
        city: 'Mumbai',
        purpose: 'sale',
        bhk: 2,
        maxPrice: 30000000,
      },
      notificationsEnabled: true,
      emailAlertsEnabled: true,
    });
    expect(saveRes.status).toBe(201);

    const transporter = getMailTransporter();
    const mailSpy = vi.spyOn(transporter, 'sendMail');

    await seller.post('/api/properties').send(makePropPayload());

    // Give async alert dispatch a short tick
    await new Promise((r) => setTimeout(r, 150));

    const buyerDoc = await User.findOne({ email: 'buyer-alert@nivaas.in' }).lean();
    const alerts = await Notification.find({
      user: buyerDoc!._id,
      type: 'saved_search_match',
    }).lean();
    expect(alerts).toHaveLength(1);
    expect(mailSpy).toHaveBeenCalled();
  });

  it('enforces buyer-seller conversation membership, message persistence, and read receipts', async () => {
    const seller = await registerSession('seller', 'seller-chat@nivaas.in');
    const buyer = await registerSession('buyer', 'buyer-chat@nivaas.in');
    const intruder = await registerSession('buyer', 'intruder-chat@nivaas.in');

    const propRes = await seller.post('/api/properties').send(makePropPayload());
    const propId = propRes.body.data.property._id as string;

    // Buyer starts conversation
    const startRes = await buyer
      .post('/api/messages/conversations')
      .send({ propertyId: propId });
    expect(startRes.status).toBe(201);
    const convId = startRes.body.data.conversation._id as string;

    // Buyer sends message with idempotent clientMessageId
    const msgRes = await buyer
      .post(`/api/messages/conversations/${convId}/messages`)
      .send({ body: 'Is Saturday morning open for a site visit?', clientMessageId: 'msg-1' });
    expect(msgRes.status).toBe(201);

    // Duplicate delivery returns same message
    const dupRes = await buyer
      .post(`/api/messages/conversations/${convId}/messages`)
      .send({ body: 'Is Saturday morning open for a site visit?', clientMessageId: 'msg-1' });
    expect(dupRes.body.data.message._id).toBe(msgRes.body.data.message._id);

    // Intruder cannot read or send in conversation (IDOR blocked)
    const intruderRead = await intruder.get(
      `/api/messages/conversations/${convId}/messages`
    );
    expect(intruderRead.status).toBe(403);

    const intruderSend = await intruder
      .post(`/api/messages/conversations/${convId}/messages`)
      .send({ body: 'Unauthorized access' });
    expect(intruderSend.status).toBe(403);

    // Seller reads messages -> unread count resets and readBy updates
    const sellerRead = await seller.get(
      `/api/messages/conversations/${convId}/messages`
    );
    expect(sellerRead.status).toBe(200);
    expect(sellerRead.body.data.messages).toHaveLength(1);

    const convDoc = await Conversation.findById(convId);
    const sellerUser = await User.findOne({ email: 'seller-chat@nivaas.in' });
    expect(convDoc?.unreadCountByUser.get(sellerUser!._id.toString())).toBe(0);
  });
});
