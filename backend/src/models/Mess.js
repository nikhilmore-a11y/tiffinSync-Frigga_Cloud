import mongoose from 'mongoose';
import { APP_TIMEZONE } from '../utils/constants.js';

// Represents one mess owned by a vendor.
const messSchema = new mongoose.Schema({
  vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  name: { type: String, required: true, trim: true },
  inviteCode: { type: String, unique: true, sparse: true, trim: true },
  timezone: { type: String, default: APP_TIMEZONE },
}, { timestamps: true });

export default mongoose.model('Mess', messSchema);
