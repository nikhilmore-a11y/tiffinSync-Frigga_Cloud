import { randomInt } from 'node:crypto';
import Mess from '../models/Mess.js';
import Subscription from '../models/Subscription.js';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import { APP_TIMEZONE, SUBSCRIPTION_STATUS } from '../utils/constants.js';
import { getTodayDateString } from '../utils/time.js';

const INVITE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const INVITE_CODE_LENGTH = 8;
const MAX_CODE_ATTEMPTS = 5;

function createInviteCode() {
  return Array.from({ length: INVITE_CODE_LENGTH }, () => (
    INVITE_ALPHABET[randomInt(INVITE_ALPHABET.length)]
  )).join('');
}

function isInviteCodeCollision(error) {
  return error.code === 11000 && error.keyPattern?.inviteCode;
}

function toMess(mess) {
  if (!mess) return null;
  return {
    id: mess._id.toString(),
    name: mess.name,
    inviteCode: mess.inviteCode,
    timezone: mess.timezone,
    createdAt: mess.createdAt,
  };
}

export async function createMess(vendorId, name) {
  if (await Mess.exists({ vendor: vendorId })) {
    throw new ApiError(409, 'This vendor already has a mess');
  }

  for (let attempt = 0; attempt < MAX_CODE_ATTEMPTS; attempt += 1) {
    try {
      const mess = await Mess.create({
        vendor: vendorId,
        name,
        timezone: APP_TIMEZONE,
        inviteCode: createInviteCode(),
      });
      return toMess(mess);
    } catch (error) {
      if (error.code === 11000 && error.keyPattern?.vendor) {
        throw new ApiError(409, 'This vendor already has a mess');
      }
      if (isInviteCodeCollision(error)) continue;
      throw error;
    }
  }

  throw new ApiError(409, 'Could not generate a unique invitation code');
}

export async function getMessForVendor(vendorId) {
  const mess = await Mess.findOne({ vendor: vendorId });
  return toMess(mess);
}

export async function updateMess(vendorId, updates) {
  const mess = await Mess.findOneAndUpdate(
    { vendor: vendorId },
    { $set: updates },
    { returnDocument: 'after', runValidators: true },
  );
  if (!mess) throw new ApiError(404, 'Mess not found');
  return toMess(mess);
}

export async function regenerateInviteCode(vendorId) {
  const existing = await Mess.findOne({ vendor: vendorId }).select('inviteCode');
  if (!existing) throw new ApiError(404, 'Mess not found');

  for (let attempt = 0; attempt < MAX_CODE_ATTEMPTS; attempt += 1) {
    const inviteCode = createInviteCode();
    if (inviteCode === existing.inviteCode) continue;

    try {
      const mess = await Mess.findOneAndUpdate(
        { vendor: vendorId },
        { $set: { inviteCode } },
        { returnDocument: 'after', runValidators: true },
      );
      if (!mess) throw new ApiError(404, 'Mess not found');
      return toMess(mess);
    } catch (error) {
      if (isInviteCodeCollision(error)) continue;
      throw error;
    }
  }

  throw new ApiError(409, 'Could not generate a unique invitation code');
}

export async function listMessStudents(vendorId) {
  const mess = await Mess.findOne({ vendor: vendorId }).select('_id');
  if (!mess) throw new ApiError(404, 'Mess not found');

  const today = getTodayDateString();
  const subscriptions = await Subscription.find({
    mess: mess._id,
    startDate: { $lte: today },
    $or: [{ endDate: null }, { endDate: { $gt: today } }],
  })
    .sort({ joinedAt: -1 })
    .populate({ path: 'student', select: 'name email' })
    .lean();

  return subscriptions.map((subscription) => ({
    subscriptionId: subscription._id.toString(),
    student: {
      id: subscription.student._id.toString(),
      name: subscription.student.name,
      email: subscription.student.email,
    },
    joinedAt: subscription.joinedAt,
    startDate: subscription.startDate,
  }));
}

export async function removeMessStudent(vendorId, subscriptionId, endDate) {
  const mess = await Mess.findOne({ vendor: vendorId }).select('_id');
  if (!mess) throw new ApiError(404, 'Mess not found');

  const subscription = await Subscription.findOneAndUpdate(
    {
      _id: subscriptionId,
      mess: mess._id,
      status: SUBSCRIPTION_STATUS.ACTIVE,
    },
    { $set: { status: SUBSCRIPTION_STATUS.INACTIVE, endDate } },
    { returnDocument: 'after', runValidators: true },
  );
  if (!subscription) throw new ApiError(404, 'Active student subscription not found');

  const student = await User.findById(subscription.student).select('name email');
  return {
    subscriptionId: subscription._id.toString(),
    student: student ? { id: student._id.toString(), name: student.name, email: student.email } : null,
    status: subscription.status,
    endDate: subscription.endDate,
  };
}
