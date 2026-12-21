import MealRecord from '../models/MealRecord.js';
import MealResponse from '../models/MealResponse.js';
import MealSchedule from '../models/MealSchedule.js';
import Mess from '../models/Mess.js';
import Subscription from '../models/Subscription.js';
import ApiError from '../utils/ApiError.js';
import { APP_TIMEZONE, MEAL_TYPES, RESPONSE_STATUS, ROLES } from '../utils/constants.js';
import { addDays, getCutoffInstant, getTodayDateString, now } from '../utils/time.js';

const mealTypes = Object.values(MEAL_TYPES);

async function getMessForUser(user) {
  if (user.role === ROLES.VENDOR) {
    const mess = await Mess.findOne({ vendor: user._id });
    if (!mess) throw new ApiError(404, 'Mess not found');
    return mess;
  }

  const today = getTodayDateString();
  const subscription = await Subscription.findOne({
    student: user._id,
    startDate: { $lte: today },
    $or: [{ endDate: null }, { endDate: { $gt: today } }],
  }).sort({ startDate: -1 });
  if (!subscription) {
    const nextSubscription = await Subscription.findOne({
      student: user._id,
      status: 'active',
    }).sort({ startDate: 1 });
    if (!nextSubscription) throw new ApiError(403, 'Join a mess to view its meal schedule');
    const nextMess = await Mess.findById(nextSubscription.mess);
    if (!nextMess) throw new ApiError(404, 'Mess not found');
    return nextMess;
  }

  const mess = await Mess.findById(subscription.mess);
  if (!mess) throw new ApiError(404, 'Mess not found');
  return mess;
}

export async function listMealSchedules(user) {
  const mess = await getMessForUser(user);
  const schedules = await MealSchedule.find({ mess: mess._id })
    .sort({ mealType: 1 })
    .lean();
  return {
    mess: { id: mess._id.toString(), name: mess.name, timezone: mess.timezone || APP_TIMEZONE },
    schedules,
  };
}

export async function saveMealSchedule(vendorId, mealType, input) {
  const mess = await Mess.findOne({ vendor: vendorId }).select('_id');
  if (!mess) throw new ApiError(404, 'Mess not found');

  const schedule = await MealSchedule.findOneAndUpdate(
    { mess: mess._id, mealType },
    { $set: input },
    { returnDocument: 'after', upsert: true, runValidators: true, setDefaultsOnInsert: true },
  );
  return schedule;
}

async function findEligibleSubscription(studentId, date) {
  return Subscription.findOne({
    student: studentId,
    startDate: { $lte: date },
    $or: [{ endDate: null }, { endDate: { $gt: date } }],
  }).sort({ startDate: -1 });
}

function toStudentMeal(schedule, response, record, mealDate, currentTime) {
  const cutoffAt = getCutoffInstant(mealDate, schedule.cutoffTime, schedule.cutoffDaysBefore);
  return {
    mealType: schedule.mealType,
    cutoffTime: schedule.cutoffTime,
    cutoffDaysBefore: schedule.cutoffDaysBefore,
    cutoffAt: cutoffAt.toISOString(),
    price: schedule.price,
    isActive: schedule.isActive,
    isLocked: currentTime >= cutoffAt,
    status: response?.status || RESPONSE_STATUS.ATTENDING,
    recordStatus: record?.status || null,
  };
}

export async function getUpcomingMeals(studentId, days) {
  const today = getTodayDateString();
  const lastDate = addDays(today, days);
  const dates = Array.from({ length: days + 1 }, (_, index) => addDays(today, index));
  const subscriptions = await Subscription.find({
    student: studentId,
    startDate: { $lte: lastDate },
    $or: [{ endDate: null }, { endDate: { $gt: today } }],
  }).sort({ startDate: -1 }).lean();
  const subscriptionByDate = new Map(dates.map((date) => [
    date,
    subscriptions.find((subscription) => (
      subscription.startDate <= date && (!subscription.endDate || date < subscription.endDate)
    )),
  ]));
  const messIds = [...new Set(subscriptions.map((subscription) => subscription.mess.toString()))];
  const [messes, schedules] = await Promise.all([
    Mess.find({ _id: { $in: messIds } }).select('name').lean(),
    MealSchedule.find({ mess: { $in: messIds } }).lean(),
  ]);
  const messNames = new Map(messes.map((mess) => [mess._id.toString(), mess.name]));
  const schedulesByMess = new Map();
  for (const schedule of schedules) {
    const messId = schedule.mess.toString();
    schedulesByMess.set(messId, [...(schedulesByMess.get(messId) || []), schedule]);
  }

  const subscriptionIds = subscriptions.map((subscription) => subscription._id);
  const [responses, records] = await Promise.all([
    MealResponse.find({
      subscription: { $in: subscriptionIds },
      mealDate: { $gte: today, $lte: lastDate },
    }).lean(),
    MealRecord.find({
      subscription: { $in: subscriptionIds },
      mealDate: { $gte: today, $lte: lastDate },
    }).lean(),
  ]);
  const responseByKey = new Map(responses.map((response) => [
    `${response.subscription}:${response.mealDate}:${response.mealType}`,
    response,
  ]));
  const recordByKey = new Map(records.map((record) => [
    `${record.subscription}:${record.mealDate}:${record.mealType}`,
    record,
  ]));
  const currentTime = now();

  return {
    today,
    days,
    dates: dates.map((date) => {
      const subscription = subscriptionByDate.get(date);
      if (!subscription) return { date, mess: null, meals: [] };
      const messId = subscription.mess.toString();
      const meals = (schedulesByMess.get(messId) || [])
        .sort((left, right) => mealTypes.indexOf(left.mealType) - mealTypes.indexOf(right.mealType))
        .map((schedule) => {
          const key = `${subscription._id}:${date}:${schedule.mealType}`;
          return toStudentMeal(
            schedule,
            responseByKey.get(key),
            recordByKey.get(key),
            date,
            currentTime,
          );
        });
      return { date, mess: { id: messId, name: messNames.get(messId) || 'Mess' }, meals };
    }),
  };
}

export async function setMealResponse(studentId, mealDate, mealType, status) {
  const currentTime = now();
  const today = getTodayDateString(currentTime);
  if (mealDate < today || mealDate > addDays(today, 7)) {
    throw new ApiError(400, 'Meal responses are allowed from today through 7 days ahead');
  }

  const subscription = await findEligibleSubscription(studentId, mealDate);
  if (!subscription) throw new ApiError(403, 'You are not subscribed to a mess for this date');
  const schedule = await MealSchedule.findOne({
    mess: subscription.mess,
    mealType,
    isActive: true,
  });
  if (!schedule) throw new ApiError(409, 'This meal is not configured and active');

  const cutoffAt = getCutoffInstant(mealDate, schedule.cutoffTime, schedule.cutoffDaysBefore);
  if (currentTime >= cutoffAt) {
    throw new ApiError(409, `Responses closed at ${schedule.cutoffTime} on ${addDays(mealDate, -schedule.cutoffDaysBefore)} IST`);
  }

  let response;
  try {
    response = await MealResponse.findOneAndUpdate(
      { subscription: subscription._id, mealDate, mealType },
      {
        $set: {
          subscription: subscription._id,
          mess: subscription.mess,
          student: studentId,
          mealDate,
          mealType,
          status,
        },
      },
      { returnDocument: 'after', upsert: true, runValidators: true, setDefaultsOnInsert: true },
    );
  } catch (error) {
    if (error.code === 11000) throw new ApiError(409, 'A response already exists for this meal');
    throw error;
  }

  return {
    response,
    cutoffAt: cutoffAt.toISOString(),
    isLocked: currentTime >= cutoffAt,
  };
}

export async function getMealResponseHistory(studentId, from, to) {
  const [responses, records] = await Promise.all([
    MealResponse.find({ student: studentId, mealDate: { $gte: from, $lte: to } }).lean(),
    MealRecord.find({ student: studentId, mealDate: { $gte: from, $lte: to } })
      .select('mealDate mealType status priceSnapshot')
      .lean(),
  ]);
  const historyByKey = new Map();

  for (const response of responses) {
    historyByKey.set(`${response.mealDate}:${response.mealType}`, {
      mealDate: response.mealDate,
      mealType: response.mealType,
      declaredStatus: response.status,
      recordStatus: null,
      priceSnapshot: null,
    });
  }
  for (const record of records) {
    const key = `${record.mealDate}:${record.mealType}`;
    const existing = historyByKey.get(key) || {
      mealDate: record.mealDate,
      mealType: record.mealType,
      declaredStatus: RESPONSE_STATUS.ATTENDING,
    };
    historyByKey.set(key, {
      ...existing,
      recordStatus: record.status,
      priceSnapshot: record.priceSnapshot,
    });
  }

  return [...historyByKey.values()].sort((left, right) => (
    left.mealDate.localeCompare(right.mealDate)
      || mealTypes.indexOf(left.mealType) - mealTypes.indexOf(right.mealType)
  ));
}

export async function getVendorHeadcount(vendorId, mealDate) {
  const mess = await Mess.findOne({ vendor: vendorId }).select('_id name');
  if (!mess) throw new ApiError(404, 'Mess not found');

  const [subscriptions, schedules] = await Promise.all([
    Subscription.find({
      mess: mess._id,
      startDate: { $lte: mealDate },
      $or: [{ endDate: null }, { endDate: { $gt: mealDate } }],
    }).select('_id'),
    MealSchedule.find({ mess: mess._id }).lean(),
  ]);
  const subscriptionIds = subscriptions.map((subscription) => subscription._id);
  const skippedResponses = await MealResponse.find({
    mess: mess._id,
    mealDate,
    status: RESPONSE_STATUS.SKIPPED,
    subscription: { $in: subscriptionIds },
  }).select('mealType');
  const skippedByMeal = new Map(mealTypes.map((mealType) => [mealType, 0]));
  for (const response of skippedResponses) {
    skippedByMeal.set(response.mealType, (skippedByMeal.get(response.mealType) || 0) + 1);
  }
  const scheduleByMeal = new Map(schedules.map((schedule) => [schedule.mealType, schedule]));

  return {
    date: mealDate,
    mess: { id: mess._id.toString(), name: mess.name },
    subscribed: subscriptionIds.length,
    meals: mealTypes.map((mealType) => {
      const skipped = skippedByMeal.get(mealType) || 0;
      return {
        mealType,
        schedule: scheduleByMeal.get(mealType) || null,
        subscribed: subscriptionIds.length,
        skipped,
        expected: subscriptionIds.length - skipped,
      };
    }),
  };
}

export async function getVendorMealStudents(vendorId, mealDate, mealType) {
  const mess = await Mess.findOne({ vendor: vendorId }).select('_id');
  if (!mess) throw new ApiError(404, 'Mess not found');
  const schedule = await MealSchedule.findOne({ mess: mess._id, mealType });
  if (!schedule) throw new ApiError(404, 'Meal is not configured');

  const subscriptions = await Subscription.find({
    mess: mess._id,
    startDate: { $lte: mealDate },
    $or: [{ endDate: null }, { endDate: { $gt: mealDate } }],
  })
    .sort({ joinedAt: 1 })
    .populate({ path: 'student', select: 'name email' })
    .lean();
  const subscriptionIds = subscriptions.map((subscription) => subscription._id);
  const [responses, records] = await Promise.all([
    MealResponse.find({
      mess: mess._id,
      mealDate,
      mealType,
      subscription: { $in: subscriptionIds },
    }).lean(),
    MealRecord.find({
      mess: mess._id,
      mealDate,
      mealType,
      subscription: { $in: subscriptionIds },
    }).lean(),
  ]);
  const responseBySubscription = new Map(responses.map((item) => [item.subscription.toString(), item]));
  const recordBySubscription = new Map(records.map((item) => [item.subscription.toString(), item]));

  return subscriptions.map((subscription) => {
    const subscriptionId = subscription._id.toString();
    const response = responseBySubscription.get(subscriptionId);
    const record = recordBySubscription.get(subscriptionId);
    return {
      subscriptionId,
      student: {
        id: subscription.student._id.toString(),
        name: subscription.student.name,
        email: subscription.student.email,
      },
      declaredStatus: response?.status || RESPONSE_STATUS.ATTENDING,
      record: record ? {
        id: record._id.toString(),
        status: record.status,
        priceSnapshot: record.priceSnapshot,
      } : null,
    };
  });
}

