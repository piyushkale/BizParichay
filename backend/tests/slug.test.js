const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const app = require('../app');
const { validateSlugFormat, normalizeSlug } = require('../utils/slug');

test('slug format validation accepts valid slugs', () => {
  assert.equal(validateSlugFormat('piyush-technician').valid, true);
  assert.equal(validateSlugFormat('fastech-computers').valid, true);
  assert.equal(validateSlugFormat('abc').valid, true);
  assert.equal(validateSlugFormat('a1-b2-c3').valid, true);
});

test('slug format validation rejects invalid formats and reserved words', () => {
  assert.equal(validateSlugFormat('ab').valid, false);
  assert.equal(validateSlugFormat('a'.repeat(41)).valid, false);
  assert.equal(validateSlugFormat('UpperCase').valid, false);
  assert.equal(validateSlugFormat('bad_slug').valid, false);
  assert.equal(validateSlugFormat('-leading').valid, false);
  assert.equal(validateSlugFormat('trailing-').valid, false);
  assert.equal(validateSlugFormat('double--hyphen').valid, false);

  for (const reserved of ['admin', 'api', 'login', 'register', 'dashboard', 's', 'health', 'about', 'terms', 'privacy']) {
    assert.equal(validateSlugFormat(reserved).valid, false, `${reserved} should be reserved`);
  }
});

test('normalizeSlug trims and lowercases input', () => {
  assert.equal(normalizeSlug('  Fastech-Computers '), 'fastech-computers');
});

test('GET /api/v1/slug/check returns expected availability results', async () => {
  const resReserved = await request(app).get('/api/v1/slug/check?slug=admin');
  assert.equal(resReserved.status, 200);
  assert.equal(resReserved.body.available, false);

  const resAvailable = await request(app).get(
    `/api/v1/slug/check?slug=test-worker-${Date.now().toString(36)}`
  );
  assert.equal(resAvailable.status, 200);
  assert.equal(resAvailable.body.available, true);
});
