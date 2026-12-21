import Mess from '../models/Mess.js';
import Subscription from '../models/Subscription.js';
import ApiError from '../utils/ApiError.js';
import { getTodayDateString } from '../utils/time.js';
import { SUBSCRIPTION_STATUS } from '../utils/constants.js';

function toSubscription(subscription, mess) {
  return {
    id: subscription._id.toString(),
    status: subscription.status,
    joinedAt: subscription.joinedAt,
    startDate: subscription.startDate,
    endDate: subscription.endDate,
    mess: mess ? {
      id: mess._id.toString(),
      name: mess.name,
      timezone: mess.timezone,
      vendor: mess.vendor ? {
        id: mess.vendor._id.toString(),
        name: mess.vendor.name,
      } : null,
    } : null,
  };
}

export async function joinMess(studentId, inviteCode) {
  const mess = await Mess.findOne({ inviteCode: inviteCode.trim().toUpperCase() });
  if (!mess) throw new ApiError(404, 'Invitation code is invalid');

  const active = await Subscription.exists({
    student: studentId,
    status: SUBSCRIPTION_STATUS.ACTIVE,
  });
  if (active) throw new ApiError(409, 'You already have an active mess subscription');

  const today = getTodayDateString();
  const previous = await Subscription.findOne({
    student: studentId,
    endDate: { $gt: today },
  }).sort({ endDate: -1 }).select('endDate');
  const startDate = previous?.endDate || today;

  const subscription = await Subscription.create({
    student: studentId,
    mess: mess._id,
    status: SUBSCRIPTION_STATUS.ACTIVE,
    joinedAt: new Date(),
    startDate,
    endDate: null,
  });

  return toSubscription(subscription, mess);
}

export async function getMySubscription(studentId) {
  const subscription = await Subscription.findOne({
    student: studentId,
    status: SUBSCRIPTION_STATUS.ACTIVE,
  }).populate({
    path: 'mess',
    select: 'name timezone vendor',
    populate: { path: 'vendor', select: 'name' },
  });

  if (!subscription) return null;
  return toSubscription(subscription, subscription.mess);
}

export async function cancelMySubscription(studentId, endDate) {
  const subscription = await Subscription.findOneAndUpdate(
    { student: studentId, status: SUBSCRIPTION_STATUS.ACTIVE },
    { $set: { status: SUBSCRIPTION_STATUS.INACTIVE, endDate } },
    { new: true, runValidators: true },
  );
  if (!subscription) throw new ApiError(404, 'Active subscription not found');

  return toSubscription(subscription, await Mess.findById(subscription.mess).select('name timezone vendor').populate({
    path: 'vendor',
    select: 'name',
  }));
}
