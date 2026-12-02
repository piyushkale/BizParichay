const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const bcrypt = require('bcryptjs');
const sharp = require('sharp');
const app = require('../app');
const { User, Status, AdminAction } = require('../models');
const { generateBrandedStatusImage } = require('../services/image/imageService');

const suffix = Date.now().toString(36);
const workerEmail = `worker.sa.${suffix}@example.com`;
const workerSlug = `worker-sa-${suffix}`;
const adminEmail = `admin.sa.${suffix}@example.com`;
const adminSlug = `admin-sa-${suffix}`;

test('status expiry visibility, branded image generation, and admin authorization', async (t) => {
  const passwordHash = await bcrypt.hash('Password123!', 10);

  const worker = await User.create({
    name: 'Status Worker',
    email: workerEmail,
    passwordHash,
    emailVerifiedAt: new Date(),
    role: 'worker',
    status: 'active',
    slug: workerSlug,
    trade: 'Plumber',
    mobile: '9876543210',
    city: 'Pune',
  });

  const admin = await User.create({
    name: 'Test Admin',
    email: adminEmail,
    passwordHash,
    emailVerifiedAt: new Date(),
    role: 'admin',
    status: 'active',
    slug: adminSlug,
    trade: 'Admin',
    mobile: '9000000000',
    city: 'Bengaluru',
  });

  t.after(async () => {
    await AdminAction.destroy({ where: { adminId: admin.id } });
    await Status.destroy({ where: { userId: worker.id } });
    await User.destroy({ where: { id: [worker.id, admin.id] } });
  });

  // Create 1 active status and 1 expired status
  const activeStatus = await Status.create({
    userId: worker.id,
    imageUrl: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
    caption: 'Active offer',
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
  });
  await Status.create({
    userId: worker.id,
    imageUrl: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
    caption: 'Expired offer',
    expiresAt: new Date(Date.now() - 60 * 1000),
  });

  // Public profile only returns non-expired status
  const pubRes = await request(app).get(`/api/v1/public/${workerSlug}`);
  assert.equal(pubRes.status, 200);
  assert.equal(pubRes.body.statuses.length, 1);
  assert.equal(pubRes.body.statuses[0].id, activeStatus.id);

  // Sharp branded image generation creates valid JPEG buffer taller than source
  const samplePng = await sharp({
    create: { width: 800, height: 600, channels: 3, background: { r: 30, g: 120, b: 90 } },
  })
    .png()
    .toBuffer();

  const brandedJpg = await generateBrandedStatusImage(samplePng, {
    name: worker.name,
    trade: worker.trade,
    slug: worker.slug,
  });
  const brandedMeta = await sharp(brandedJpg).metadata();
  assert.equal(brandedMeta.format, 'jpeg');
  assert.ok(brandedMeta.height > 600);

  // Worker cannot access admin endpoints
  const workerLogin = await request(app).post('/api/v1/auth/login').send({
    email: workerEmail,
    password: 'Password123!',
  });
  const workerCookies = workerLogin.headers['set-cookie'];

  const workerAdminAttempt = await request(app)
    .get('/api/v1/admin/stats')
    .set('Cookie', workerCookies);
  assert.equal(workerAdminAttempt.status, 403);

  // Admin can access stats and suspend worker, hiding public profile (404)
  const adminLogin = await request(app).post('/api/v1/auth/login').send({
    email: adminEmail,
    password: 'Password123!',
  });
  const adminCookies = adminLogin.headers['set-cookie'];

  const statsRes = await request(app)
    .get('/api/v1/admin/stats')
    .set('Cookie', adminCookies);
  assert.equal(statsRes.status, 200);
  assert.ok(statsRes.body.stats.totalUsers >= 2);

  const suspendRes = await request(app)
    .post(`/api/v1/admin/users/${worker.id}/suspend`)
    .set('Cookie', adminCookies)
    .send({ reason: 'Spam' });
  assert.equal(suspendRes.status, 200);

  const suspendedPublic = await request(app).get(`/api/v1/public/${workerSlug}`);
  assert.equal(suspendedPublic.status, 404);
});
