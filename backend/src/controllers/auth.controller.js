import asyncHandler from '../middleware/asyncHandler.js';
import { getCurrentUser, loginUser, registerUser } from '../services/auth.service.js';

export const register = asyncHandler(async (req, res) => {
  const result = await registerUser(req.validated.body);
  res.status(201).json({ success: true, data: result });
});

export const login = asyncHandler(async (req, res) => {
  const result = await loginUser(req.validated.body);
  res.json({ success: true, data: result });
});

export const getMe = asyncHandler(async (req, res) => {
  const user = await getCurrentUser(req.user._id);
  res.json({ success: true, data: { user } });
});
