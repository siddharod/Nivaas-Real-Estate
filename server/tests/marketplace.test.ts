import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app.js';
import { env } from '../src/config/env.js';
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
  deleteImageKitFiles: vi.fn(async () => undefined),
}));

describe('Stages 2–5 — Properties, Search, Appointments, Favorites, Compare, Admin & AI', () => {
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
    env.ENABLE_AI_HUB = false;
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

  function samplePropertyPayload(overrides: Record<string, unknown> = {}) {
    return {
      title: '2 BHK Sunlit Flat in Hiranandani Thane',
      description:
        'Spacious 2 BHK apartment with park views, modular kitchen, covered parking and gym access.',
      purpose: 'sale',
      propertyType: 'apartment',
      price: 9500000,
      location: {
        address: 'Pokhran Road 2, Thane West',
        locality: 'Hiranandani Meadows',
        city: 'Thane',
        state: 'Maharashtra',
        pincode: '400610',
        latitude: 19.2215,
        longitude: 72.9675,
      },
      specs: {
        bhk: 2,
        bathrooms: 2,
        balconies: 1,
        carpetArea: 840,
        furnishing: 'semi-furnished',
        parking: 1,
      },
      amenities: ['Parking', 'Gym', '24x7 Security'],
      possessionStatus: 'ready_to_move',
      ...overrides,
    };
  }

  it('enforces role permissions and ownership on property creation, editing, and deletion', async () => {
    const buyer = await registerSession('buyer', 'buyer1@nivaas.in');
    const seller1 = await registerSession('seller', 'seller1@nivaas.in');
    const seller2 = await registerSession('seller', 'seller2@nivaas.in');

    // Buyer cannot create listings
    const buyerCreate = await buyer.post('/api/properties').send(samplePropertyPayload());
    expect(buyerCreate.status).toBe(403);

    // Seller 1 creates listing with image upload
    const createRes = await seller1
      .post('/api/properties')
      .field('title', '2 BHK Sunlit Flat in Hiranandani Thane')
      .field(
        'description',
        'Spacious 2 BHK apartment with park views, modular kitchen, covered parking and gym access.'
      )
      .field('purpose', 'sale')
      .field('propertyType', 'apartment')
      .field('price', '9500000')
      .field('possessionStatus', 'ready_to_move')
      .field(
        'location',
        JSON.stringify(samplePropertyPayload().location)
      )
      .field('specs', JSON.stringify(samplePropertyPayload().specs))
      .field('amenities', JSON.stringify(['Parking', 'Gym']))
      .attach('images', Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]), {
        filename: 'living-room.jpg',
        contentType: 'image/jpeg',
      });

    expect(createRes.status).toBe(201);
    const propId = createRes.body.data.property._id as string;
    expect(createRes.body.data.property.images).toHaveLength(1);
    expect(createRes.body.data.property.pricePerSqFt).toBe(Math.round(9500000 / 840));

    // Seller 2 cannot edit or delete Seller 1's property
    const hijackEdit = await seller2
      .patch(`/api/properties/${propId}`)
      .send({ price: 1000000 });
    expect(hijackEdit.status).toBe(403);

    const hijackDelete = await seller2.delete(`/api/properties/${propId}`);
    expect(hijackDelete.status).toBe(403);

    // Owner can edit and delete
    const ownerEdit = await seller1
      .patch(`/api/properties/${propId}`)
      .send({ price: 9800000 });
    expect(ownerEdit.status).toBe(200);
    expect(ownerEdit.body.data.property.price).toBe(9800000);

    const ownerDelete = await seller1.delete(`/api/properties/${propId}`);
    expect(ownerDelete.status).toBe(200);
  });

  it('filters and sorts properties in MongoDB via query params and supports comparison', async () => {
    const seller = await registerSession('seller', 'seller-search@nivaas.in');

    const p1 = await seller.post('/api/properties').send(
      samplePropertyPayload({
        title: '2 BHK Apartment in Thane Under 1 Cr',
        price: 9000000,
      })
    );
    const p2 = await seller.post('/api/properties').send(
      samplePropertyPayload({
        title: '4 BHK Villa in Indiranagar Bengaluru',
        propertyType: 'villa',
        price: 45000000,
        location: {
          address: '12th Main Indiranagar',
          locality: 'Indiranagar',
          city: 'Bengaluru',
          state: 'Karnataka',
          pincode: '560038',
          latitude: 12.9719,
          longitude: 77.6408,
        },
        specs: {
          bhk: 4,
          bathrooms: 4,
          balconies: 2,
          carpetArea: 2600,
          furnishing: 'fully-furnished',
          parking: 2,
        },
        amenities: ['Parking', 'Garden'],
      })
    );

    const thaneFilter = await request(app).get(
      '/api/properties?city=Thane&maxPrice=10000000&bhk=2&amenities=Parking,Gym'
    );
    expect(thaneFilter.status).toBe(200);
    expect(thaneFilter.body.data.properties).toHaveLength(1);
    expect(thaneFilter.body.data.properties[0].location.city).toBe('Thane');

    const sortDesc = await request(app).get('/api/properties?sort=price_desc');
    expect(sortDesc.body.data.properties[0].price).toBe(45000000);

    // Compare endpoint
    const compareRes = await request(app).get(
      `/api/compare?ids=${p1.body.data.property._id},${p2.body.data.property._id}`
    );
    expect(compareRes.status).toBe(200);
    expect(compareRes.body.data.properties).toHaveLength(2);
    expect(compareRes.body.data.highlights.lowestPriceId).toBe(
      p1.body.data.property._id
    );
  });

  it('books viewing appointments, prevents double-booking conflicts, and handles cancellation', async () => {
    const seller = await registerSession('seller', 'owner-appt@nivaas.in');
    const buyer = await registerSession('buyer', 'buyer-appt@nivaas.in');

    const propRes = await seller.post('/api/properties').send(samplePropertyPayload());
    const propertyId = propRes.body.data.property._id as string;
    const futureDate = new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10);

    // Guest booking succeeds
    const guestBook = await request(app).post('/api/appointments').send({
      propertyId,
      scheduledDate: futureDate,
      timeSlot: '10:00',
      guestName: 'Guest Visitor',
      guestEmail: 'guest@example.in',
      guestPhone: '9820111222',
    });
    expect(guestBook.status).toBe(201);

    // Conflicting booking on same property/date/slot fails with 409
    const conflictBook = await buyer.post('/api/appointments').send({
      propertyId,
      scheduledDate: futureDate,
      timeSlot: '10:00',
    });
    expect(conflictBook.status).toBe(409);

    // Different slot succeeds for logged-in buyer
    const buyerBook = await buyer.post('/api/appointments').send({
      propertyId,
      scheduledDate: futureDate,
      timeSlot: '14:00',
    });
    expect(buyerBook.status).toBe(201);
    const apptId = buyerBook.body.data.appointment._id as string;

    // Buyer cannot confirm appointment (only owner/admin can)
    const buyerConfirm = await buyer
      .patch(`/api/appointments/${apptId}/status`)
      .send({ status: 'confirmed' });
    expect(buyerConfirm.status).toBe(403);

    // Owner confirms
    const ownerConfirm = await seller
      .patch(`/api/appointments/${apptId}/status`)
      .send({ status: 'confirmed' });
    expect(ownerConfirm.status).toBe(200);
    expect(ownerConfirm.body.data.appointment.status).toBe('confirmed');

    // Buyer cancels -> slot becomes available again
    const buyerCancel = await buyer
      .patch(`/api/appointments/${apptId}/status`)
      .send({ status: 'cancelled', cancellationReason: 'Rescheduling' });
    expect(buyerCancel.status).toBe(200);
    expect(buyerCancel.body.data.appointment.status).toBe('cancelled');

    const slotsRes = await request(app).get(
      `/api/appointments/slots/${propertyId}?date=${futureDate}`
    );
    const slot14 = slotsRes.body.data.slots.find(
      (s: { timeSlot: string }) => s.timeSlot === '14:00'
    );
    expect(slot14.isAvailable).toBe(true);
  });

  it('enforces admin permissions and AI Hub disabled vs enabled states', async () => {
    const buyer = await registerSession('buyer', 'buyer-rbac@nivaas.in');
    const seller = await registerSession('seller', 'seller-ai@nivaas.in');

    await seller.post('/api/properties').send(samplePropertyPayload());

    // Non-admin blocked from admin overview
    const nonAdmin = await buyer.get('/api/admin/overview');
    expect(nonAdmin.status).toBe(403);

    // Promote a user to admin and verify overview
    const adminAgent = await registerSession('buyer', 'superadmin@nivaas.in');
    await User.updateOne({ email: 'superadmin@nivaas.in' }, { role: 'admin' });
    const adminRes = await adminAgent.get('/api/admin/overview');
    expect(adminRes.status).toBe(200);
    expect(adminRes.body.data.metrics.totalProperties).toBe(1);

    // AI disabled state
    const aiStatusOff = await request(app).get('/api/ai/status');
    expect(aiStatusOff.body.data.enabled).toBe(false);

    const aiSearchOff = await request(app)
      .post('/api/ai/search')
      .send({ query: '2BHK apartment in Thane under 1 crore with parking and gym' });
    expect(aiSearchOff.status).toBe(503);

    // Enable AI Hub and verify natural language search
    env.ENABLE_AI_HUB = true;
    const aiSearchOn = await request(app)
      .post('/api/ai/search')
      .send({ query: '2BHK apartment in Thane under 1 crore with parking and gym' });
    expect(aiSearchOn.status).toBe(200);
    expect(aiSearchOn.body.data.intent.city).toBe('Thane');
    expect(aiSearchOn.body.data.intent.bhk).toBe(2);
    expect(aiSearchOn.body.data.matches.length).toBeGreaterThanOrEqual(1);
    expect(aiSearchOn.body.data.matches[0].matchScore).toBeGreaterThan(60);

    // Verify favorites toggle works
    const prop = await Property.findOne();
    const favToggle = await buyer.post(`/api/favorites/${prop!._id}/toggle`);
    expect(favToggle.status).toBe(201);
    expect(favToggle.body.data.isSaved).toBe(true);
  });
});
