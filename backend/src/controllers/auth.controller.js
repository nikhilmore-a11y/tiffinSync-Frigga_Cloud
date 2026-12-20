import ApiError from '../utils/ApiError.js';

export function register(req, res, next) {
  next(new ApiError(501, 'Planned for Stage 2'));
}

export function login(req, res, next) {
  next(new ApiError(501, 'Planned for Stage 2'));
}
