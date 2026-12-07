const test = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');

const auth = require('../middleware/auth');
const {
  escapeRegExp,
  pickJobFields,
  isValidJobStatus,
  isValidDecision,
  validateRating,
} = require('../lib/validators');

test('escapeRegExp neutralizes regex metacharacters', () => {
  assert.equal(escapeRegExp('Pune (East).*+?'), 'Pune \\(East\\)\\.\\*\\+\\?');
});

test('pickJobFields drops disallowed fields like farmer and status', () => {
  const picked = pickJobFields({
    title: 'Harvesting Helper',
    wage: 600,
    location: 'Sullia',
    farmer: 'spoofed-id',
    status: 'completed',
    __proto__: { polluted: true },
  });

  assert.deepEqual(picked, {
    title: 'Harvesting Helper',
    wage: 600,
    location: 'Sullia',
  });
  assert.equal(picked.farmer, undefined);
  assert.equal(picked.status, undefined);
});

test('status and decision validators allow only valid enum values', () => {
  assert.equal(isValidJobStatus('open'), true);
  assert.equal(isValidJobStatus('completed'), true);
  assert.equal(isValidJobStatus('cancelled'), false);

  assert.equal(isValidDecision('accepted'), true);
  assert.equal(isValidDecision('rejected'), true);
  assert.equal(isValidDecision('pending'), false);
});

test('validateRating accepts numbers between 1 and 5 only', () => {
  assert.equal(validateRating(5), 5);
  assert.equal(validateRating('4.5'), 4.5);
  assert.equal(validateRating(0), null);
  assert.equal(validateRating(6), null);
  assert.equal(validateRating('abc'), null);
});

test('auth middleware verifies Bearer JWT and rejects missing or invalid tokens', () => {
  const previousSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = 'test-secret-for-agri-labor-connect';

  const token = jwt.sign({ id: 'u1', role: 'Farmer' }, process.env.JWT_SECRET);
  let nextCalled = false;
  const req = { header: (name) => (name === 'Authorization' ? `Bearer ${token}` : undefined) };
  const res = {
    statusCode: 200,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
  };

  auth(req, res, () => { nextCalled = true; });
  assert.equal(nextCalled, true);
  assert.equal(req.user.id, 'u1');
  assert.equal(req.user.role, 'Farmer');

  const unauthRes = {
    statusCode: 200,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
  };
  auth({ header: () => undefined }, unauthRes, () => {});
  assert.equal(unauthRes.statusCode, 401);

  process.env.JWT_SECRET = previousSecret;
});
