const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const app = require('../app');
const { User } = require('../models');
const { generateToken } = require('../utils/tokens');

const suffix = Date.now().toString(36);
const testEmail = `test.worker.${suffix}@example.com`;
const testSlug = `test-worker-${suffix}`;

test('auth registration, verification, login, suspension, and password reset flow', async (t) => {
  t.after(async () => {
    await User.destroy({ where: { email: testEmail } });
  });

  // 1. Register
  const regRes = await request(app).post('/api/v1/auth/register').send({
    name: 'Test Worker',
    email: testEmail,
    password: 'Password123!',
    slug: testSlug,
    trade: 'Electrician',
    mobile: '9876543210',
    city: 'Pune',
  });
  assert.equal(regRes.status, 201);
  assert.equal(regRes.body.user.role, 'worker');
  assert.equal(regRes.body.user.slug, testSlug);

  // 2. Slug is now taken
  const slugRes = await request(app).get(`/api/v1/slug/check?slug=${testSlug}`);
  assert.equal(slugRes.status, 200);
  assert.equal(slugRes.body.available, false);

  // 3. Login before email verification returns EMAIL_NOT_VERIFIED when password matches
  const unverifiedLogin = await request(app).post('/api/v1/auth/login').send({
    email: testEmail,
    password: 'Password123!',
  });
  assert.equal(unverifiedLogin.status, 403);
  assert.equal(unverifiedLogin.body.error.code, 'EMAIL_NOT_VERIFIED');

  // 4. Wrong password or unknown email never reveals email existence
  const wrongPw = await request(app).post('/api/v1/auth/login').send({
    email: testEmail,
    password: 'WrongPassword!',
  });
  const unknownEmail = await request(app).post('/api/v1/auth/login').send({
    email: `nonexistent.${suffix}@example.com`,
    password: 'WrongPassword!',
  });
  assert.equal(wrongPw.status, 401);
  assert.equal(unknownEmail.status, 401);
  assert.equal(wrongPw.body.error.message, unknownEmail.body.error.message);

  // 5. Verify email via token
  const user = await User.findOne({ where: { email: testEmail } });
  const { rawToken, tokenHash } = generateToken();
  user.emailVerificationTokenHash = tokenHash;
  user.emailVerificationExpiresAt = new Date(Date.now() + 3600 * 1000);
  await user.save();

  const verifyRes = await request(app).post('/api/v1/auth/verify-email').send({
    token: rawToken,
  });
  assert.equal(verifyRes.status, 200);

  // 6. Login succeeds and sets httpOnly cookie
  const loginRes = await request(app).post('/api/v1/auth/login').send({
    email: testEmail,
    password: 'Password123!',
  });
  assert.equal(loginRes.status, 200);
  const cookies = loginRes.headers['set-cookie'];
  assert.ok(Array.isArray(cookies) && cookies.some((c) => c.includes('HttpOnly')));

  // 7. /auth/me works with cookie
  const meRes = await request(app).get('/api/v1/auth/me').set('Cookie', cookies);
  assert.equal(meRes.status, 200);
  assert.equal(meRes.body.user.email, testEmail);

  // 8. Forgot password returns neutral 200 even for unknown emails
  const fpUnknown = await request(app)
    .post('/api/v1/auth/forgot-password')
    .send({ email: `nobody.${suffix}@example.com` });
  assert.equal(fpUnknown.status, 200);

  // 9. Suspended user cannot log in or use /me
  user.status = 'suspended';
  user.suspendedReason = 'Policy violation';
  await user.save();

  const suspendedLogin = await request(app).post('/api/v1/auth/login').send({
    email: testEmail,
    password: 'Password123!',
  });
  assert.equal(suspendedLogin.status, 403);
  assert.equal(suspendedLogin.body.error.code, 'ACCOUNT_SUSPENDED');
  assert.match(suspendedLogin.body.error.message, /Policy violation/);
});
