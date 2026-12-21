import MealRecord from '../models/MealRecord.js';
import MealSchedule from '../models/MealSchedule.js';
import Mess from '../models/Mess.js';
import Subscription from '../models/Subscription.js';
import ApiError from '../utils/ApiError.js';
import { getTodayDateString } from '../utils/time.js';

async function getVendorMess(vendorId) {
  const mess = await Mess.findOne({ vendor: vendorId });
  if (!mess) throw new ApiError(404, 'Mess not found');
  return mess;
}

function toConsumption(record) {
  return {
    id: record._id.toString(),
    mealDate: record.mealDate,
    mealType: record.mealType,
    status: record.status,
    priceSnapshot: record.priceSnapshot,
    recordedAt: record.createdAt,
    student: record.student ? {
      id: record.student._id.toString(),
      name: record.student.name,
      email: record.student.email,
    } : null,
  };
}

async function createForMess(mess, vendorId, input) {
  const today = getTodayDateString();
  if (input.mealDate > today) throw new ApiError(400, 'Consumption cannot be recorded for a future date');

  const schedule = await MealSchedule.findOne({
    mess: mess._id,
    mealType: input.mealType,
    isActive: true,
  });
  if (!schedule) throw new ApiError(409, 'This meal is not configured and active');

  const subscription = await Subscription.findOne({
    student: input.studentId,
    mess: mess._id,
    startDate: { $lte: input.mealDate },
    $or: [{ endDate: null }, { endDate: { $gt: input.mealDate } }],
  });
  if (!subscription) throw new ApiError(403, 'Student is not eligible for this mess on the selected date');

  try {
    const record = await MealRecord.create({
      subscription: subscription._id,
      mess: mess._id,
      student: input.studentId,
      mealDate: input.mealDate,
      mealType: input.mealType,
      status: input.status,
      recordedBy: vendorId,
      priceSnapshot: schedule.price,
    });
    await record.populate({ path: 'student', select: 'name email' });
    return toConsumption(record);
  } catch (error) {
    if (error.code === 11000) throw new ApiError(409, 'A consumption record already exists for this meal');
    throw error;
  }
}

export async function createConsumption(vendorId, input) {
  const mess = await getVendorMess(vendorId);
  return createForMess(mess, vendorId, input);
}

export async function createConsumptionBulk(vendorId, inputs) {
  const mess = await getVendorMess(vendorId);
  const results = [];

  for (const [index, input] of inputs.entries()) {
    try {
      results.push({ index, success: true, data: await createForMess(mess, vendorId, input) });
    } catch (error) {
      if (!(error instanceof ApiError)) throw error;
      results.push({
        index,
        success: false,
        status: error.statusCode,
        message: error.message,
      });
    }
  }

  return { results };
}

export async function updateConsumption(vendorId, id, status) {
  const mess = await getVendorMess(vendorId);
  const record = await MealRecord.findOneAndUpdate(
    { _id: id, mess: mess._id },
    { $set: { status } },
    { returnDocument: 'after', runValidators: true },
  ).populate({ path: 'student', select: 'name email' });
  if (!record) throw new ApiError(404, 'Consumption record not found');
  return toConsumption(record);
}

export async function listConsumption(vendorId, filters) {
  const mess = await getVendorMess(vendorId);
  const records = await MealRecord.find({
    mess: mess._id,
    mealDate: { $gte: filters.from, $lte: filters.to },
    ...(filters.mealType ? { mealType: filters.mealType } : {}),
    ...(filters.studentId ? { student: filters.studentId } : {}),
  })
    .sort({ mealDate: -1, mealType: 1 })
    .populate({ path: 'student', select: 'name email' })
    .lean();

  return records.map(toConsumption);
}
