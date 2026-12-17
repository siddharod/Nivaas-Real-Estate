import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app.js';
import { getMailTransporter } from '../src/config/mailer.js';
import { User } from '../src/models/User.js';

describe('Stage 1 — Health, Auth, Profile & Password Reset API', () => {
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

  it('GET /api/health returns connected status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.database).toBe('connected');
  });

  it('registers a new buyer, sets HTTP-only cookie, and blocks admin self-registration', async () => {
    const adminAttempt = await request(app).post('/api/auth/register').send({
      name: 'Fake Admin',
      email: 'admin@nivaas.in',
      password: 'Password123',
      role: 'admin',
    });
    expect(adminAttempt.status).toBe(400);
    expect(adminAttempt.body.success).toBe(false);

    const res = await request(app).post('/api/auth/register').send({
      name: 'Aarav Mehta',
      email: 'aarav@nivaas.in',
      password: 'Password123',
      phone: '9820112233',
      role: 'buyer',
      city: 'Mumbai',
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe('aarav@nivaas.in');
    expect(res.body.data.user.role).toBe('buyer');
    expect(res.body.data.user.passwordHash).toBeUndefined();
    expect(res.headers['set-cookie']).toBeDefined();
    expect(res.headers['set-cookie'][0]).toContain('nivaas_token=');
    expect(res.headers['set-cookie'][0]).toContain('HttpOnly');

    const duplicate = await request(app).post('/api/auth/register').send({
      name: 'Aarav Duplicate',
      email: 'aarav@nivaas.in',
      password: 'Password123',
    });
    expect(duplicate.status).toBe(409);
  });

  it('logs in, fetches /api/auth/me, and clears session on logout', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Priya Sharma',
      email: 'priya@nivaas.in',
      password: 'Password123',
      role: 'agent',
      agencyName: 'Deccan Estates',
    });

    const badLogin = await request(app).post('/api/auth/login').send({
      email: 'priya@nivaas.in',
      password: 'WrongPassword1',
    });
    expect(badLogin.status).toBe(401);

    const agent = request.agent(app);
    const loginRes = await agent.post('/api/auth/login').send({
      email: 'priya@nivaas.in',
      password: 'Password123',
    });
    expect(loginRes.status).toBe(200);
    expect(loginRes.body.data.user.role).toBe('agent');

    const meRes = await agent.get('/api/auth/me');
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.user.email).toBe('priya@nivaas.in');

    const logoutRes = await agent.post('/api/auth/logout');
    expect(logoutRes.status).toBe(200);

    const meAfterLogout = await agent.get('/api/auth/me');
    expect(meAfterLogout.status).toBe(401);
  });

  it('supports forgot-password and single-use password reset via email token', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Rohan Kulkarni',
      email: 'rohan@nivaas.in',
      password: 'OldPassword1',
      role: 'seller',
    });

    const transporter = getMailTransporter();
    const sendMailSpy = vi.spyOn(transporter, 'sendMail');

    const forgotRes = await request(app).post('/api/auth/forgot-password').send({
      email: 'rohan@nivaas.in',
    });
    expect(forgotRes.status).toBe(200);
    expect(sendMailSpy).toHaveBeenCalledTimes(1);

    const mailCall = sendMailSpy.mock.calls[0][0] as { text?: string };
    const tokenMatch = mailCall.text?.match(/token=([a-f0-9]+)/i);
    expect(tokenMatch).not.toBeNull();
    const rawToken = tokenMatch![1];

    const resetRes = await request(app).post('/api/auth/reset-password').send({
      token: rawToken,
      password: 'NewPassword2',
    });
    expect(resetRes.status).toBe(200);

    // Token cannot be reused
    const reuseRes = await request(app).post('/api/auth/reset-password').send({
      token: rawToken,
      password: 'AnotherPassword3',
    });
    expect(reuseRes.status).toBe(400);

    // Old password fails, new password succeeds
    const oldLogin = await request(app).post('/api/auth/login').send({
      email: 'rohan@nivaas.in',
      password: 'OldPassword1',
    });
    expect(oldLogin.status).toBe(401);

    const newLogin = await request(app).post('/api/auth/login').send({
      email: 'rohan@nivaas.in',
      password: 'NewPassword2',
    });
    expect(newLogin.status).toBe(200);
  });

  it('updates user profile and password, and blocks suspended accounts', async () => {
    const agent = request.agent(app);
    await agent.post('/api/auth/register').send({
      name: 'Kavya Nair',
      email: 'kavya@nivaas.in',
      password: 'Password123',
      role: 'buyer',
    });

    const profileRes = await agent.patch('/api/users/profile').send({
      name: 'Kavya Nair Menon',
      city: 'Bengaluru',
      phone: '9845012345',
      bio: 'Looking for a serene 3BHK in Indiranagar.',
    });
    expect(profileRes.status).toBe(200);
    expect(profileRes.body.data.user.city).toBe('Bengaluru');

    const pwdRes = await agent.patch('/api/users/password').send({
      currentPassword: 'Password123',
      newPassword: 'UpdatedPassword1',
    });
    expect(pwdRes.status).toBe(200);

    // Suspend user and verify access is revoked
    await User.updateOne({ email: 'kavya@nivaas.in' }, { isActive: false });
    const meSuspended = await agent.get('/api/auth/me');
    expect(meSuspended.status).toBe(403);
  });
});
