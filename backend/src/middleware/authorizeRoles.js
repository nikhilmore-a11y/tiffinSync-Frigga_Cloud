// STAGE 2 CONTRACT: Check req.user.role against an allowlist of role values.
// Stage 1 intentionally rejects every request instead of passing through silently.
import ApiError from '../utils/ApiError.js';

export default function authorizeRoles() {
  return (req, res, next) => next(new ApiError(501, 'Not implemented in Stage 1'));
}
