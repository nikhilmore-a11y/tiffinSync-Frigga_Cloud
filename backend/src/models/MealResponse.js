import mongoose from 'mongoose';
import { MEAL_TYPES, RESPONSE_STATUS } from '../utils/constants.js';

// Records a student's declared meal attendance or skip.
const mealResponseSchema = new mongoose.Schema({
  subscription: { type: mongoose.Schema.Types.ObjectId, ref: 'Subscription', required: true },
  mess: { type: mongoose.Schema.Types.ObjectId, ref: 'Mess', required: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  mealDate: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
  mealType: { type: String, enum: Object.values(MEAL_TYPES), required: true },
  status: { type: String, enum: Object.values(RESPONSE_STATUS), required: true },
}, { timestamps: true });

mealResponseSchema.index({ subscription: 1, mealDate: 1, mealType: 1 }, { unique: true });
mealResponseSchema.index({ mess: 1, mealDate: 1, mealType: 1 });
mealResponseSchema.index({ student: 1, mealDate: 1, mealType: 1 });

export default mongoose.model('MealResponse', mealResponseSchema);
