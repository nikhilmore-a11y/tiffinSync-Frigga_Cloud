// STAGE 2 CONTRACT: Validate the bearer token, load the user, and attach req.user.
// Stage 1 intentionally rejects every request instead of passing through silently.
import ApiError from '../utils/ApiError.js';

export default function authenticate(req, res, next) {
  next(new ApiError(501, 'Not implemented in Stage 1'));
}
