import mongoose from 'mongoose';
import { MEAL_TYPES, RECORD_STATUS } from '../utils/constants.js';

// Records actual vendor-confirmed meal consumption.
const mealRecordSchema = new mongoose.Schema({
  subscription: { type: mongoose.Schema.Types.ObjectId, ref: 'Subscription', required: true },
  mess: { type: mongoose.Schema.Types.ObjectId, ref: 'Mess', required: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  mealDate: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
  mealType: { type: String, enum: Object.values(MEAL_TYPES), required: true },
  status: { type: String, enum: Object.values(RECORD_STATUS), required: true },
  recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  priceSnapshot: { type: Number, required: true, min: 0 },
}, { timestamps: true });

mealRecordSchema.index({ subscription: 1, mealDate: 1, mealType: 1 }, { unique: true });
mealRecordSchema.index({ mess: 1, mealDate: 1, mealType: 1 });
mealRecordSchema.index({ student: 1, mealDate: 1, mealType: 1 });

export default mongoose.model('MealRecord', mealRecordSchema);
