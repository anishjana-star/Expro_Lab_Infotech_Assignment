import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { authorize, protect } from '../middleware/authMiddleware.js';
import { ServiceRequest } from '../models/ServiceRequest.js';
import { User } from '../models/User.js';
import { VALID_STATUS_TRANSITIONS } from '../constants/requestConstants.js';

function createMockRes() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

test('protect middleware rejects missing Bearer token with 401 ApiError', async () => {
  const req = { headers: {} };
  const res = createMockRes();
  let capturedError = null;

  await protect(req, res, (err) => {
    capturedError = err;
  });

  assert.ok(capturedError);
  assert.equal(capturedError.statusCode, 401);
});

test('authorize middleware rejects non-admin user with 403 ApiError', () => {
  const middleware = authorize('admin');
  const req = { user: { _id: '123', role: 'user' } };
  const res = createMockRes();
  let capturedError = null;

  middleware(req, res, (err) => {
    capturedError = err;
  });

  assert.ok(capturedError);
  assert.equal(capturedError.statusCode, 403);
});

test('authorize middleware allows admin role', () => {
  const middleware = authorize('admin');
  const req = { user: { _id: '123', role: 'admin' } };
  const res = createMockRes();
  let capturedError = null;

  middleware(req, res, (err) => {
    capturedError = err;
  });

  assert.equal(capturedError, undefined);
});

test('ServiceRequest schema validates required fields, priority enum, and generates requestCode', () => {
  const invalidDoc = new ServiceRequest({
    title: 'Hi',
    description: 'Too short',
    category: 'UnknownCategory',
    priority: 'Urgent',
  });

  const validationError = invalidDoc.validateSync();
  assert.ok(validationError);
  assert.ok(validationError.errors.title);
  assert.ok(validationError.errors.description);
  assert.ok(validationError.errors.category);
  assert.ok(validationError.errors.priority);
  assert.ok(validationError.errors.createdBy);

  const validDoc = new ServiceRequest({
    title: 'Printer offline on 2nd floor',
    description: 'Network printer near Finance bay shows paper jam error even after clearing tray.',
    category: 'Hardware',
    priority: 'High',
    createdBy: new mongoose.Types.ObjectId(),
  });

  const validErr = validDoc.validateSync();
  assert.equal(validErr, undefined);
  assert.match(validDoc.requestCode, /^SR-[A-F0-9]{6}$/);
  assert.equal(validDoc.status, 'Pending');
});

test('User schema enforces valid email and role enum', () => {
  const invalidUser = new User({
    name: 'A',
    email: 'invalid-email',
    password: '123',
    role: 'superadmin',
  });

  const err = invalidUser.validateSync();
  assert.ok(err);
  assert.ok(err.errors.name);
  assert.ok(err.errors.email);
  assert.ok(err.errors.password);
  assert.ok(err.errors.role);
});

test('Workflow transitions cover all expected statuses', () => {
  assert.ok(VALID_STATUS_TRANSITIONS.Pending.includes('Assigned'));
  assert.ok(VALID_STATUS_TRANSITIONS.Assigned.includes('In Progress'));
  assert.ok(VALID_STATUS_TRANSITIONS['In Progress'].includes('Resolved'));
});
