import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import config from '../config/env.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from './asyncHandler.js';

export default asyncHandler(async (req, res, next) => {
  const [scheme, token] = (req.get('authorization') || '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    return next(new ApiError(401, 'Authentication required'));
  }

  let payload;
  try {
    payload = jwt.verify(token, config.JWT_SECRET);
  } catch {
    return next(new ApiError(401, 'Invalid or expired token'));
  }
  if (typeof payload === 'string' || !payload.sub) {
    return next(new ApiError(401, 'Invalid or expired token'));
  }

  const user = await User.findById(payload.sub);
  if (!user) return next(new ApiError(401, 'Authentication required'));

  req.user = user;
  return next();
});
