const { verifyAccessToken } = require('../utils/jwt');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Authenticates the request using the JWT access token.
 * Token can arrive either as an httpOnly cookie ("access_token") or
 * as a Bearer token in the Authorization header.
 */
const authenticate = asyncHandler(async (req, res, next) => {
  const bearer = req.headers.authorization?.startsWith('Bearer ')
    ? req.headers.authorization.split(' ')[1]
    : null;
  const token = req.cookies?.access_token || bearer;

  if (!token) {
    throw new ApiError(401, 'Authentication required');
  }

  try {
    const decoded = verifyAccessToken(token);
    req.user = decoded; // { id, email, role }
    return next();
  } catch (err) {
    throw new ApiError(401, 'Invalid or expired token');
  }
});

/**
 * Role-based authorization guard.
 * Usage: authorize('ADMIN') or authorize('ADMIN', 'USER')
 */
const authorize = (...roles) => (req, res, next) => {
  if (!req.user) {
    return next(new ApiError(401, 'Authentication required'));
  }
  if (!roles.includes(req.user.role)) {
    return next(new ApiError(403, 'You do not have permission to perform this action'));
  }
  return next();
};

module.exports = { authenticate, authorize };
