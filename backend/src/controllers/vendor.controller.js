import asyncHandler from '../middleware/asyncHandler.js';
import { listMessStudents, removeMessStudent } from '../services/mess.service.js';
import { getVendorHeadcount, getVendorMealStudents } from '../services/meal.service.js';
import { addDays, getTodayDateString } from '../utils/time.js';

export const getStudents = asyncHandler(async (req, res) => {
  const students = await listMessStudents(req.user._id);
  res.json({ success: true, data: { students } });
});

export const removeStudent = asyncHandler(async (req, res) => {
  const endDate = addDays(getTodayDateString(), 1);
  const result = await removeMessStudent(req.user._id, req.validated.params.subscriptionId, endDate);
  res.json({ success: true, data: result });
});

export const getHeadcount = asyncHandler(async (req, res) => {
  const date = req.validated.query.date || getTodayDateString();
  const data = await getVendorHeadcount(req.user._id, date);
  res.json({ success: true, data });
});

export const getMealStudents = asyncHandler(async (req, res) => {
  const { date, mealType } = req.validated.params;
  const students = await getVendorMealStudents(req.user._id, date, mealType);
  res.json({ success: true, data: { date, mealType, students } });
});
