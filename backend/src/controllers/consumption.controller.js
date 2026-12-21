import asyncHandler from '../middleware/asyncHandler.js';
import {
  createConsumption,
  createConsumptionBulk,
  listConsumption,
  updateConsumption,
} from '../services/consumption.service.js';

export const create = asyncHandler(async (req, res) => {
  const record = await createConsumption(req.user._id, req.validated.body);
  res.status(201).json({ success: true, data: { record } });
});

export const createBulk = asyncHandler(async (req, res) => {
  const data = await createConsumptionBulk(req.user._id, req.validated.body.records);
  res.json({ success: true, data });
});

export const update = asyncHandler(async (req, res) => {
  const record = await updateConsumption(
    req.user._id,
    req.validated.params.id,
    req.validated.body.status,
  );
  res.json({ success: true, data: { record } });
});

export const list = asyncHandler(async (req, res) => {
  const records = await listConsumption(req.user._id, req.validated.query);
  res.json({ success: true, data: { records } });
});
