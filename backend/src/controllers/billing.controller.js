import asyncHandler from '../middleware/asyncHandler.js';
import { getStudentBilling, getVendorBilling } from '../services/billing.service.js';

export const getMine = asyncHandler(async (req, res) => {
  const billing = await getStudentBilling(req.user._id, req.validated.query.month);
  res.json({ success: true, data: { billing } });
});

export const getVendor = asyncHandler(async (req, res) => {
  const billing = await getVendorBilling(req.user._id, req.validated.query.month);
  res.json({ success: true, data: { billing } });
});
