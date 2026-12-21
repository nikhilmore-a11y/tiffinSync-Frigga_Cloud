import asyncHandler from '../middleware/asyncHandler.js';
import {
  getMealResponseHistory,
  getUpcomingMeals,
  listMealSchedules,
  saveMealSchedule,
  setMealResponse,
} from '../services/meal.service.js';

export const getSchedules = asyncHandler(async (req, res) => {
  const data = await listMealSchedules(req.user);
  res.json({ success: true, data });
});

export const putSchedule = asyncHandler(async (req, res) => {
  const schedule = await saveMealSchedule(
    req.user._id,
    req.validated.params.mealType,
    req.validated.body,
  );
  res.json({ success: true, data: { schedule } });
});

export const getUpcoming = asyncHandler(async (req, res) => {
  const data = await getUpcomingMeals(req.user._id, req.validated.query.days);
  res.json({ success: true, data });
});

export const putResponse = asyncHandler(async (req, res) => {
  const result = await setMealResponse(
    req.user._id,
    req.validated.params.date,
    req.validated.params.mealType,
    req.validated.body.status,
  );
  res.json({
    success: true,
    data: {
      response: {
        id: result.response._id.toString(),
        mealDate: result.response.mealDate,
        mealType: result.response.mealType,
        status: result.response.status,
      },
      cutoffAt: result.cutoffAt,
      isLocked: result.isLocked,
    },
  });
});

export const getResponseHistory = asyncHandler(async (req, res) => {
  const { from, to } = req.validated.query;
  const history = await getMealResponseHistory(req.user._id, from, to);
  res.json({ success: true, data: { from, to, history } });
});
