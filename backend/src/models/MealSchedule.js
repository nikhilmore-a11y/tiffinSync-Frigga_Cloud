import mongoose from 'mongoose';
import { MEAL_TYPES } from '../utils/constants.js';

// Defines vendor settings for a specific meal type.
const mealScheduleSchema = new mongoose.Schema({
  mess: { type: mongoose.Schema.Types.ObjectId, ref: 'Mess', required: true },
  mealType: { type: String, enum: Object.values(MEAL_TYPES), required: true },
  cutoffTime: { type: String, required: true, match: /^(?:[01]\d|2[0-3]):[0-5]\d$/ },
  cutoffDaysBefore: { type: Number, enum: [0, 1], default: 0 },
  price: { type: Number, required: true, min: 0 },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

mealScheduleSchema.index({ mess: 1, mealType: 1 }, { unique: true });

export default mongoose.model('MealSchedule', mealScheduleSchema);
