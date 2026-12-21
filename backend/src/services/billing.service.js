import MealRecord from '../models/MealRecord.js';
import Mess from '../models/Mess.js';
import ApiError from '../utils/ApiError.js';
import { MEAL_TYPES, RECORD_STATUS } from '../utils/constants.js';

const mealTypes = Object.values(MEAL_TYPES);

function getMonthRange(month) {
  const [yearText, monthText] = month.split('-');
  const year = Number(yearText);
  const monthNumber = Number(monthText);
  const next = new Date(Date.UTC(year, monthNumber, 1));
  return {
    from: `${month}-01`,
    to: `${next.getUTCFullYear()}-${String(next.getUTCMonth() + 1).padStart(2, '0')}-01`,
  };
}

function buildTotals(records) {
  const mealTypeTotals = new Map(mealTypes.map((mealType) => [
    mealType,
    { mealType, servedCount: 0, amount: 0 },
  ]));
  let totalAmount = 0;

  for (const record of records) {
    const total = mealTypeTotals.get(record.mealType);
    if (!total) continue;
    total.servedCount += 1;
    total.amount += record.priceSnapshot;
    totalAmount += record.priceSnapshot;
  }

  return {
    servedCount: records.length,
    totalAmount,
    mealTypes: [...mealTypeTotals.values()],
  };
}

function toItem(record, includeStudent = false) {
  return {
    id: record._id.toString(),
    mealDate: record.mealDate,
    mealType: record.mealType,
    status: record.status,
    priceSnapshot: record.priceSnapshot,
    amount: record.priceSnapshot,
    ...(includeStudent ? {
      student: record.student ? {
        id: record.student._id.toString(),
        name: record.student.name,
        email: record.student.email,
      } : null,
    } : {}),
  };
}

export async function getStudentBilling(studentId, month) {
  const range = getMonthRange(month);
  const records = await MealRecord.find({
    student: studentId,
    status: RECORD_STATUS.SERVED,
    mealDate: { $gte: range.from, $lt: range.to },
  })
    .sort({ mealDate: 1, mealType: 1 })
    .lean();

  return {
    month,
    currency: 'INR',
    ...buildTotals(records),
    items: records.map((record) => toItem(record)),
  };
}

export async function getVendorBilling(vendorId, month) {
  const mess = await Mess.findOne({ vendor: vendorId }).select('_id name');
  if (!mess) throw new ApiError(404, 'Mess not found');
  const range = getMonthRange(month);
  const records = await MealRecord.find({
    mess: mess._id,
    status: RECORD_STATUS.SERVED,
    mealDate: { $gte: range.from, $lt: range.to },
  })
    .sort({ mealDate: 1, mealType: 1 })
    .populate({ path: 'student', select: 'name email' })
    .lean();

  const students = new Map();
  for (const record of records) {
    if (!record.student) continue;
    const studentId = record.student._id.toString();
    const current = students.get(studentId) || {
      student: {
        id: studentId,
        name: record.student.name,
        email: record.student.email,
      },
      servedCount: 0,
      totalAmount: 0,
    };
    current.servedCount += 1;
    current.totalAmount += record.priceSnapshot;
    students.set(studentId, current);
  }

  return {
    month,
    currency: 'INR',
    mess: { id: mess._id.toString(), name: mess.name },
    ...buildTotals(records),
    students: [...students.values()].sort((left, right) => left.student.name.localeCompare(right.student.name)),
    items: records.map((record) => toItem(record, true)),
  };
}
