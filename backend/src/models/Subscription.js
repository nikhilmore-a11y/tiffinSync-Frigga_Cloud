import mongoose from 'mongoose';
import { SUBSCRIPTION_STATUS } from '../utils/constants.js';

// Links a student to a mess and tracks subscription state.
const subscriptionSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  mess: { type: mongoose.Schema.Types.ObjectId, ref: 'Mess', required: true },
  status: { type: String, enum: Object.values(SUBSCRIPTION_STATUS), default: SUBSCRIPTION_STATUS.ACTIVE },
  joinedAt: { type: Date, required: true, default: Date.now },
  startDate: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
  endDate: { type: String, default: null, match: /^\d{4}-\d{2}-\d{2}$/ },
}, { timestamps: true });

subscriptionSchema.index(
  { student: 1 },
  { unique: true, partialFilterExpression: { status: 'active' } },
);
subscriptionSchema.index({ mess: 1, status: 1, joinedAt: -1 });
subscriptionSchema.index({ student: 1, endDate: -1 });
subscriptionSchema.index({ mess: 1, startDate: 1, endDate: 1 });
subscriptionSchema.index({ student: 1, startDate: 1, endDate: 1 });

export default mongoose.model('Subscription', subscriptionSchema);
