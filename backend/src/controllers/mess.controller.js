import asyncHandler from '../middleware/asyncHandler.js';
import {
  createMess,
  getMessForVendor,
  regenerateInviteCode,
  updateMess,
} from '../services/mess.service.js';

export const create = asyncHandler(async (req, res) => {
  const mess = await createMess(req.user._id, req.validated.body.name);
  res.status(201).json({ success: true, data: { mess } });
});

export const getMine = asyncHandler(async (req, res) => {
  const mess = await getMessForVendor(req.user._id);
  res.json({ success: true, data: { mess } });
});

export const updateMine = asyncHandler(async (req, res) => {
  const mess = await updateMess(req.user._id, req.validated.body);
  res.json({ success: true, data: { mess } });
});

export const regenerateCode = asyncHandler(async (req, res) => {
  const mess = await regenerateInviteCode(req.user._id);
  res.json({ success: true, data: { mess } });
});
