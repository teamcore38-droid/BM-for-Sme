/**
 * API smoke tests that do not require a live database.
 * They verify app wiring, auth gating, validation, and utilities.
 */
process.env.JWT_SECRET = 'test_secret';
process.env.NODE_ENV = 'test';

jest.mock('../src/config/prisma', () => ({
  product: { count: jest.fn().mockResolvedValue(0), findMany: jest.fn().mockResolvedValue([]) },
  supplier: { count: jest.fn().mockResolvedValue(0), findMany: jest.fn().mockResolvedValue([]) },
  customer: { count: jest.fn().mockResolvedValue(0), findMany: jest.fn().mockResolvedValue([]) },
  transaction: { count: jest.fn().mockResolvedValue(0), findMany: jest.fn().mockResolvedValue([]) },
  invoice: { findMany: jest.fn().mockResolvedValue([]) },
  salesOrder: { findMany: jest.fn().mockResolvedValue([]) },
  user: { findMany: jest.fn().mockResolvedValue([]), findUnique: jest.fn().mockResolvedValue(null) },
}));

const request = require('supertest');
const app = require('../src/app');
const { signToken, verifyToken } = require('../src/utils/jwt');
const { makeReference } = require('../src/utils/reference');

describe('Health & routing', () => {
  test('GET /api/health returns ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  test('unknown route returns 404', async () => {
    const res = await request(app).get('/api/does-not-exist');
    expect(res.status).toBe(404);
  });
});

describe('Authentication gating', () => {
  test('protected route rejects requests with no token', async () => {
    const res = await request(app).get('/api/inventory/products');
    expect(res.status).toBe(401);
  });

  test('protected route rejects an invalid token', async () => {
    const res = await request(app)
      .get('/api/inventory/products')
      .set('Authorization', 'Bearer not-a-real-token');
    expect(res.status).toBe(401);
  });

  test('login validation fails without a password', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'a@b.com' });
    expect(res.status).toBe(422);
  });

  test('a valid token passes the auth gate (not 401)', async () => {
    const token = signToken({ id: 1, role: 'ADMIN', name: 'T', email: 't@t.com' });
    const res = await request(app)
      .get('/api/reports/dashboard')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).not.toBe(401);
    expect(res.status).toBe(200);
  });
});

describe('RBAC', () => {
  test('STAFF cannot list users (admin-only)', async () => {
    const token = signToken({ id: 3, role: 'STAFF', name: 'S', email: 's@s.com' });
    const res = await request(app).get('/api/auth/users').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
  });
});

describe('Utilities', () => {
  test('JWT sign/verify round-trips', () => {
    const token = signToken({ id: 9, role: 'MANAGER' });
    const decoded = verifyToken(token);
    expect(decoded.id).toBe(9);
    expect(decoded.role).toBe('MANAGER');
  });

  test('makeReference produces a prefixed code', () => {
    const ref = makeReference('PO');
    expect(ref).toMatch(/^PO-\d{4}-\d{4}$/);
  });
});
