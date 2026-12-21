import asyncHandler from '../middleware/asyncHandler.js';
import { cancelMySubscription, getMySubscription, joinMess } from '../services/subscription.service.js';
import { addDays, getTodayDateString } from '../utils/time.js';

export const join = asyncHandler(async (req, res) => {
  const subscription = await joinMess(req.user._id, req.validated.body.inviteCode);
  res.status(201).json({ success: true, data: { subscription } });
});

export const getMine = asyncHandler(async (req, res) => {
  const subscription = await getMySubscription(req.user._id);
  res.json({ success: true, data: { subscription } });
});

export const cancelMine = asyncHandler(async (req, res) => {
  const endDate = addDays(getTodayDateString(), 1);
  const subscription = await cancelMySubscription(req.user._id, endDate);
  res.json({ success: true, data: { subscription } });
});
