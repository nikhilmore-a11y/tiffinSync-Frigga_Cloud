import assert from 'node:assert/strict';
import { randomBytes, randomUUID } from 'node:crypto';
import { after, afterEach, before, beforeEach, test } from 'node:test';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { setNowProvider } from '../src/utils/time.js';

let app;
let request;
let models;
let memoryServer;
let restoreClock = () => {};
let clockDate = new Date('2026-12-21T02:30:00.000Z');
let userCounter = 0;

before(async () => {
  memoryServer = await MongoMemoryServer.create();
  process.env.NODE_ENV = 'test';
  process.env.MONGODB_URI = memoryServer.getUri();
  process.env.CLIENT_ORIGIN = 'http://localhost:5173';
  process.env.JWT_SECRET = randomBytes(32).toString('hex');
  process.env.JWT_EXPIRES_IN = '7d';

  [{ default: app }, { default: request }, models] = await Promise.all([
    import('../src/app.js'),
    import('supertest'),
    import('../src/models/index.js'),
  ]);
  await mongoose.connect(process.env.MONGODB_URI);
});

after(async () => {
  restoreClock();
  await mongoose.disconnect();
  await memoryServer?.stop();
});

beforeEach(async () => {
  restoreClock();
  restoreClock = setNowProvider(() => clockDate);
  for (const model of Object.values(models)) await model.deleteMany({});
  clockDate = new Date('2026-12-21T02:30:00.000Z');
});

afterEach(() => {
  restoreClock();
});

async function register(role, name = 'Test User') {
  userCounter += 1;
  const email = `test.${userCounter}.${randomUUID()}@example.test`;
  const password = 'Test-Only-Password-74';
  const response = await request(app)
    .post('/api/v1/auth/register')
    .send({ name, email, password, role });
  assert.equal(response.status, 201, response.body.message);
  return {
    user: response.body.data.user,
    token: response.body.data.token,
    email,
    password,
  };
}

async function createVendor(name = 'Test Mess') {
  const account = await register('vendor', 'Test Vendor');
  const response = await request(app)
    .post('/api/v1/messes')
    .set('Authorization', `Bearer ${account.token}`)
    .send({ name });
  assert.equal(response.status, 201, response.body.message);
  return { ...account, mess: response.body.data.mess };
}

async function createStudent(inviteCode, name = 'Test Student') {
  const account = await register('student', name);
  if (inviteCode) {
    const response = await request(app)
      .post('/api/v1/subscriptions/join')
      .set('Authorization', `Bearer ${account.token}`)
      .send({ inviteCode });
    assert.equal(response.status, 201, response.body.message);
    account.subscription = response.body.data.subscription;
  }
  return account;
}

async function saveSchedule(vendor, mealType, overrides = {}) {
  const response = await request(app)
    .put(`/api/v1/meals/schedule/${mealType}`)
    .set('Authorization', `Bearer ${vendor.token}`)
    .send({
      cutoffTime: '10:00',
      cutoffDaysBefore: 0,
      price: 60,
      isActive: true,
      ...overrides,
    });
  assert.equal(response.status, 200, response.body.message);
  return response.body.data.schedule;
}

test('health endpoint reports the connected test database', async () => {
  const response = await request(app).get('/api/health');
  assert.equal(response.status, 200);
  assert.equal(response.body.database, 'connected');
  assert.equal(response.body.success, true);
});

test('auth normalizes registration and login, rejects duplicates, and never returns hashes', async () => {
  const email = `auth.${randomUUID()}@example.test`;
  const password = 'Test-Only-Password-74';
  const registration = await request(app)
    .post('/api/v1/auth/register')
    .send({ name: '  Test Person  ', email: email.toUpperCase(), password, role: 'student' });
  assert.equal(registration.status, 201);
  assert.equal(registration.body.data.user.name, 'Test Person');
  assert.equal(registration.body.data.user.email, email);
  assert.equal(Object.hasOwn(registration.body.data.user, 'passwordHash'), false);

  const persisted = await models.User.findOne({ email }).select('+passwordHash');
  assert.ok(persisted.passwordHash);
  assert.notEqual(persisted.passwordHash, password);

  const duplicate = await request(app)
    .post('/api/v1/auth/register')
    .send({ name: 'Duplicate', email, password, role: 'student' });
  assert.equal(duplicate.status, 409);
  assert.match(duplicate.body.message, /already exists/i);

  const login = await request(app)
    .post('/api/v1/auth/login')
    .send({ email: email.toUpperCase(), password });
  assert.equal(login.status, 200);
  assert.equal(login.body.data.user.email, email);
  assert.equal(Object.hasOwn(login.body.data.user, 'passwordHash'), false);
  const tokenPayload = jwt.decode(login.body.data.token);
  assert.equal(tokenPayload.id, registration.body.data.user.id);
  assert.equal(tokenPayload.role, 'student');

  const currentUser = await request(app)
    .get('/api/v1/auth/me')
    .set('Authorization', `Bearer ${login.body.data.token}`);
  assert.equal(currentUser.status, 200);
  assert.equal(currentUser.body.data.user.id, registration.body.data.user.id);

  const wrongPassword = await request(app)
    .post('/api/v1/auth/login')
    .send({ email, password: 'Wrong-Password-74' });
  const unknownEmail = await request(app)
    .post('/api/v1/auth/login')
    .send({ email: `unknown.${email}`, password });
  assert.equal(wrongPassword.status, 401);
  assert.equal(unknownEmail.status, 401);
  assert.equal(wrongPassword.body.message, unknownEmail.body.message);
});

test('auth rejects invalid input, absent, malformed, and expired tokens, and enforces roles', async () => {
  const invalidRegistration = await request(app)
    .post('/api/v1/auth/register')
    .send({ name: 'Missing role', email: 'missing-role@example.test', password: 'Valid-Password-74' });
  assert.equal(invalidRegistration.status, 400);

  const vendor = await register('vendor');
  const student = await register('student');
  const missing = await request(app).get('/api/v1/auth/me');
  const malformed = await request(app).get('/api/v1/auth/me').set('Authorization', 'Bearer malformed');
  const expiredToken = jwt.sign(
    { id: student.user.id, sub: student.user.id, role: 'student' },
    process.env.JWT_SECRET,
    { expiresIn: -1 },
  );
  const expired = await request(app).get('/api/v1/auth/me').set('Authorization', `Bearer ${expiredToken}`);
  assert.equal(missing.status, 401);
  assert.equal(malformed.status, 401);
  assert.equal(expired.status, 401);

  const studentOnVendorRoute = await request(app)
    .get('/api/v1/vendor/headcount')
    .set('Authorization', `Bearer ${student.token}`);
  const vendorOnStudentRoute = await request(app)
    .get('/api/v1/meals/upcoming')
    .set('Authorization', `Bearer ${vendor.token}`);
  assert.equal(studentOnVendorRoute.status, 403);
  assert.equal(vendorOnStudentRoute.status, 403);
});

test('mess codes are unique, normalized, regenerated, and subscriptions cancel and rejoin without overlap', async () => {
  const vendor = await createVendor('First Mess');
  assert.match(vendor.mess.inviteCode, /^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{8}$/);

  const invalidCode = await request(app)
    .post('/api/v1/subscriptions/join')
    .set('Authorization', `Bearer ${(await register('student')).token}`)
    .send({ inviteCode: 'INVALID1' });
  assert.equal(invalidCode.status, 404);

  const student = await createStudent(vendor.mess.inviteCode.toLowerCase(), 'Join Student');
  const duplicateJoin = await request(app)
    .post('/api/v1/subscriptions/join')
    .set('Authorization', `Bearer ${student.token}`)
    .send({ inviteCode: vendor.mess.inviteCode });
  assert.equal(duplicateJoin.status, 409);

  const current = await request(app)
    .get('/api/v1/subscriptions/mine')
    .set('Authorization', `Bearer ${student.token}`);
  assert.equal(current.body.data.subscription.mess.name, 'First Mess');
  assert.equal(current.body.data.subscription.mess.vendor.name, 'Test Vendor');

  const oldCode = vendor.mess.inviteCode;
  const regenerated = await request(app)
    .post('/api/v1/messes/mine/invite-code/regenerate')
    .set('Authorization', `Bearer ${vendor.token}`);
  assert.equal(regenerated.status, 200);
  assert.notEqual(regenerated.body.data.mess.inviteCode, oldCode);
  const oldCodeJoin = await request(app)
    .post('/api/v1/subscriptions/join')
    .set('Authorization', `Bearer ${(await register('student')).token}`)
    .send({ inviteCode: oldCode });
  assert.equal(oldCodeJoin.status, 404);

  const otherVendor = await createVendor('Other Mess');
  const crossMessRemoval = await request(app)
    .delete(`/api/v1/vendor/students/${student.subscription.id}`)
    .set('Authorization', `Bearer ${otherVendor.token}`);
  const otherVendorStudents = await request(app)
    .get('/api/v1/vendor/students')
    .set('Authorization', `Bearer ${otherVendor.token}`);
  assert.equal(crossMessRemoval.status, 404);
  assert.deepEqual(otherVendorStudents.body.data.students, []);

  const cancelled = await request(app)
    .delete('/api/v1/subscriptions/mine')
    .set('Authorization', `Bearer ${student.token}`);
  assert.equal(cancelled.status, 200);
  assert.equal(cancelled.body.data.subscription.status, 'inactive');
  assert.equal(cancelled.body.data.subscription.endDate, '2026-12-22');

  const sameDay = await request(app)
    .get('/api/v1/subscriptions/mine')
    .set('Authorization', `Bearer ${student.token}`);
  assert.equal(sameDay.body.data.subscription.status, 'inactive');
  const rejoined = await request(app)
    .post('/api/v1/subscriptions/join')
    .set('Authorization', `Bearer ${student.token}`)
    .send({ inviteCode: regenerated.body.data.mess.inviteCode });
  assert.equal(rejoined.status, 201);
  assert.equal(rejoined.body.data.subscription.startDate, '2026-12-22');
  assert.equal(await models.Subscription.countDocuments({ student: student.user.id }), 2);

  clockDate = new Date('2026-12-22T02:30:00.000Z');
  const nextDay = await request(app)
    .get('/api/v1/subscriptions/mine')
    .set('Authorization', `Bearer ${student.token}`);
  assert.equal(nextDay.body.data.subscription.status, 'active');
  assert.equal(nextDay.body.data.subscription.startDate, '2026-12-22');
});

test('meal schedules enforce strict validation, cutoff boundaries, date windows, and response upserts', async () => {
  const vendor = await createVendor();
  const student = await createStudent(vendor.mess.inviteCode);
  await saveSchedule(vendor, 'breakfast');

  const invalidSchedule = await request(app)
    .put('/api/v1/meals/schedule/lunch')
    .set('Authorization', `Bearer ${vendor.token}`)
    .send({ cutoffTime: '25:99', cutoffDaysBefore: 2, price: -1, isActive: true, extra: true });
  assert.equal(invalidSchedule.status, 400);

  const upcoming = await request(app)
    .get('/api/v1/meals/upcoming?days=7')
    .set('Authorization', `Bearer ${student.token}`);
  assert.equal(upcoming.status, 200);
  assert.equal(upcoming.body.data.dates.length, 8);
  assert.equal(upcoming.body.data.dates[0].date, '2026-12-21');
  assert.equal(upcoming.body.data.dates[0].meals[0].status, 'attending');

  const skipped = await request(app)
    .put('/api/v1/meals/responses/2026-12-21/breakfast')
    .set('Authorization', `Bearer ${student.token}`)
    .send({ status: 'SKIPPED' });
  assert.equal(skipped.status, 200);
  assert.equal(skipped.body.data.response.status, 'skipped');
  const undo = await request(app)
    .put('/api/v1/meals/responses/2026-12-21/breakfast')
    .set('Authorization', `Bearer ${student.token}`)
    .send({ status: 'ATTENDING' });
  assert.equal(undo.status, 200);
  assert.equal(await models.MealResponse.countDocuments({ student: student.user.id }), 1);
  assert.equal((await models.MealResponse.findOne({ student: student.user.id })).status, 'attending');

  const inactive = await saveSchedule(vendor, 'dinner', { isActive: false });
  assert.equal(inactive.isActive, false);
  const inactiveResponse = await request(app)
    .put('/api/v1/meals/responses/2026-12-21/dinner')
    .set('Authorization', `Bearer ${student.token}`)
    .send({ status: 'SKIPPED' });
  assert.equal(inactiveResponse.status, 409);

  const dayBeforeCutoff = await saveSchedule(vendor, 'breakfast', {
    cutoffTime: '21:00',
    cutoffDaysBefore: 1,
  });
  assert.equal(dayBeforeCutoff.cutoffDaysBefore, 1);
  const before = await request(app)
    .put('/api/v1/meals/responses/2026-12-22/breakfast')
    .set('Authorization', `Bearer ${student.token}`)
    .send({ status: 'SKIPPED' });
  assert.equal(before.status, 200);
  assert.equal(before.body.data.cutoffAt, '2026-12-21T15:30:00.000Z');

  clockDate = new Date('2026-12-21T15:30:00.000Z');
  const exactlyAtCutoff = await request(app)
    .put('/api/v1/meals/responses/2026-12-22/breakfast')
    .set('Authorization', `Bearer ${student.token}`)
    .send({ status: 'ATTENDING' });
  assert.equal(exactlyAtCutoff.status, 409);
  assert.match(exactlyAtCutoff.body.message, /21:00/);
  clockDate = new Date('2026-12-21T15:30:01.000Z');
  const afterCutoff = await request(app)
    .put('/api/v1/meals/responses/2026-12-22/breakfast')
    .set('Authorization', `Bearer ${student.token}`)
    .send({ status: 'SKIPPED' });
  assert.equal(afterCutoff.status, 409);
  const undoAfterCutoff = await request(app)
    .put('/api/v1/meals/responses/2026-12-22/breakfast')
    .set('Authorization', `Bearer ${student.token}`)
    .send({ status: 'ATTENDING' });
  assert.equal(undoAfterCutoff.status, 409);

  const yesterday = await request(app)
    .put('/api/v1/meals/responses/2026-12-20/breakfast')
    .set('Authorization', `Bearer ${student.token}`)
    .send({ status: 'SKIPPED' });
  const tooFarAhead = await request(app)
    .put('/api/v1/meals/responses/2026-12-29/breakfast')
    .set('Authorization', `Bearer ${student.token}`)
    .send({ status: 'SKIPPED' });
  assert.equal(yesterday.status, 400);
  assert.equal(tooFarAhead.status, 400);
});

test('headcount is mess scoped and includes subscriptions through their exclusive end date', async () => {
  const vendorA = await createVendor('Mess A');
  const vendorB = await createVendor('Mess B');
  const studentA = await createStudent(vendorA.mess.inviteCode, 'Student A');
  const studentB = await createStudent(vendorA.mess.inviteCode, 'Student B');
  const studentC = await createStudent(vendorA.mess.inviteCode, 'Student C');
  await createStudent(vendorB.mess.inviteCode, 'Student D');
  await saveSchedule(vendorA, 'lunch');
  await saveSchedule(vendorB, 'lunch');

  const skip = await request(app)
    .put('/api/v1/meals/responses/2026-12-21/lunch')
    .set('Authorization', `Bearer ${studentA.token}`)
    .send({ status: 'SKIPPED' });
  assert.equal(skip.status, 200);
  const cancellation = await request(app)
    .delete('/api/v1/subscriptions/mine')
    .set('Authorization', `Bearer ${studentC.token}`);
  assert.equal(cancellation.status, 200);

  const headcountA = await request(app)
    .get('/api/v1/vendor/headcount?date=2026-12-21')
    .set('Authorization', `Bearer ${vendorA.token}`);
  const lunchA = headcountA.body.data.meals.find((meal) => meal.mealType === 'lunch');
  assert.equal(lunchA.subscribed, 3);
  assert.equal(lunchA.skipped, 1);
  assert.equal(lunchA.expected, 2);

  const headcountB = await request(app)
    .get('/api/v1/vendor/headcount?date=2026-12-21')
    .set('Authorization', `Bearer ${vendorB.token}`);
  const lunchB = headcountB.body.data.meals.find((meal) => meal.mealType === 'lunch');
  assert.equal(lunchB.subscribed, 1);
  assert.equal(lunchB.expected, 1);

  const nextDate = await request(app)
    .get('/api/v1/vendor/headcount?date=2026-12-22')
    .set('Authorization', `Bearer ${vendorA.token}`);
  assert.equal(nextDate.body.data.subscribed, 2);
  assert.equal(studentB.subscription.mess.id, vendorA.mess.id);
});

test('consumption is ownership-scoped, bulk results are per-item, and billing uses immutable served snapshots', async () => {
  const vendor = await createVendor('Billing Mess');
  const otherVendor = await createVendor('Other Billing Mess');
  const student = await createStudent(vendor.mess.inviteCode, 'Billing Student');
  const otherStudent = await createStudent(vendor.mess.inviteCode, 'Second Billing Student');
  const outsider = await createStudent(otherVendor.mess.inviteCode, 'Outsider');
  await saveSchedule(vendor, 'breakfast', { price: 90 });
  await saveSchedule(otherVendor, 'breakfast', { price: 10 });

  clockDate = new Date('2027-01-05T04:00:00.000Z');
  const decemberRecord = await request(app)
    .post('/api/v1/consumption')
    .set('Authorization', `Bearer ${vendor.token}`)
    .send({
      mealDate: '2026-12-31',
      mealType: 'breakfast',
      studentId: student.user.id,
      status: 'SERVED',
    });
  assert.equal(decemberRecord.status, 201);
  assert.equal(decemberRecord.body.data.record.priceSnapshot, 90);

  const duplicate = await request(app)
    .post('/api/v1/consumption')
    .set('Authorization', `Bearer ${vendor.token}`)
    .send({
      mealDate: '2026-12-31',
      mealType: 'breakfast',
      studentId: student.user.id,
      status: 'SERVED',
    });
  assert.equal(duplicate.status, 409);

  const scheduleUpdate = await request(app)
    .put('/api/v1/meals/schedule/breakfast')
    .set('Authorization', `Bearer ${vendor.token}`)
    .send({ cutoffTime: '10:00', cutoffDaysBefore: 0, price: 150, isActive: true });
  assert.equal(scheduleUpdate.status, 200);
  const notServed = await request(app)
    .post('/api/v1/consumption')
    .set('Authorization', `Bearer ${vendor.token}`)
    .send({
      mealDate: '2027-01-01',
      mealType: 'breakfast',
      studentId: student.user.id,
      status: 'NOT_SERVED',
    });
  assert.equal(notServed.status, 201);
  assert.equal(notServed.body.data.record.priceSnapshot, 150);

  const bulk = await request(app)
    .post('/api/v1/consumption/bulk')
    .set('Authorization', `Bearer ${vendor.token}`)
    .send({
      records: [
        { mealDate: '2027-01-02', mealType: 'breakfast', studentId: student.user.id, status: 'SERVED' },
        { mealDate: '2027-01-02', mealType: 'breakfast', studentId: otherStudent.user.id, status: 'SERVED' },
        { mealDate: '2027-01-02', mealType: 'breakfast', studentId: outsider.user.id, status: 'SERVED' },
      ],
    });
  assert.equal(bulk.status, 200);
  assert.deepEqual(bulk.body.data.results.map((result) => result.success), [true, true, false]);
  assert.equal(bulk.body.data.results[2].status, 403);

  const future = await request(app)
    .post('/api/v1/consumption')
    .set('Authorization', `Bearer ${vendor.token}`)
    .send({
      mealDate: '2027-01-06',
      mealType: 'breakfast',
      studentId: student.user.id,
      status: 'SERVED',
    });
  assert.equal(future.status, 400);
  const studentCannotRecord = await request(app)
    .post('/api/v1/consumption')
    .set('Authorization', `Bearer ${student.token}`)
    .send({
      mealDate: '2027-01-02',
      mealType: 'breakfast',
      studentId: student.user.id,
      status: 'SERVED',
    });
  assert.equal(studentCannotRecord.status, 403);

  const corrected = await request(app)
    .patch(`/api/v1/consumption/${decemberRecord.body.data.record.id}`)
    .set('Authorization', `Bearer ${vendor.token}`)
    .send({ status: 'NOT_SERVED' });
  assert.equal(corrected.status, 200);
  assert.equal(corrected.body.data.record.priceSnapshot, 90);
  const correctedBack = await request(app)
    .patch(`/api/v1/consumption/${decemberRecord.body.data.record.id}`)
    .set('Authorization', `Bearer ${vendor.token}`)
    .send({ status: 'SERVED' });
  assert.equal(correctedBack.body.data.record.priceSnapshot, 90);

  const wrongOwner = await request(app)
    .patch(`/api/v1/consumption/${decemberRecord.body.data.record.id}`)
    .set('Authorization', `Bearer ${otherVendor.token}`)
    .send({ status: 'NOT_SERVED' });
  assert.equal(wrongOwner.status, 404);

  const decemberBilling = await request(app)
    .get('/api/v1/billing/vendor?month=2026-12')
    .set('Authorization', `Bearer ${vendor.token}`);
  assert.equal(decemberBilling.status, 200);
  assert.equal(decemberBilling.body.data.billing.totalAmount, 90);
  assert.equal(decemberBilling.body.data.billing.servedCount, 1);

  const januaryBilling = await request(app)
    .get('/api/v1/billing/vendor?month=2027-01')
    .set('Authorization', `Bearer ${vendor.token}`);
  assert.equal(januaryBilling.body.data.billing.totalAmount, 300);
  assert.equal(januaryBilling.body.data.billing.servedCount, 2);
  assert.equal(januaryBilling.body.data.billing.students.length, 2);

  const studentBilling = await request(app)
    .get('/api/v1/billing/me?month=2027-01')
    .set('Authorization', `Bearer ${student.token}`);
  assert.equal(studentBilling.body.data.billing.totalAmount, 150);
  assert.equal(studentBilling.body.data.billing.servedCount, 1);
});

test('strict query validation rejects unrecognized keys and malformed month/date values', async () => {
  const vendor = await createVendor();
  const badHeadcount = await request(app)
    .get('/api/v1/vendor/headcount?date=2026-12-21&unexpected=yes')
    .set('Authorization', `Bearer ${vendor.token}`);
  const badMonth = await request(app)
    .get('/api/v1/billing/vendor?month=2026-13')
    .set('Authorization', `Bearer ${vendor.token}`);
  const badHealthQuery = await request(app).get('/api/health?unexpected=yes');
  assert.equal(badHeadcount.status, 400);
  assert.equal(badMonth.status, 400);
  assert.equal(badHealthQuery.status, 400);
});
