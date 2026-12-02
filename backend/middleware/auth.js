const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { User } = require('../models');
const AppError = require('../utils/AppError');

async function requireAuth(req, res, next) {
  try {
    let token = req.cookies?.[env.jwt.cookieName];

    if (!token && req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.slice(7).trim();
    }

    if (!token) {
      return next(new AppError('Authentication required.', 401, 'UNAUTHORIZED'));
    }

    let payload;
    try {
      payload = jwt.verify(token, env.jwt.secret);
    } catch {
      return next(new AppError('Invalid or expired session.', 401, 'UNAUTHORIZED'));
    }

    const user = await User.findByPk(payload.sub);
    if (!user) {
      return next(new AppError('Session user no longer exists.', 401, 'UNAUTHORIZED'));
    }

    if (user.status === 'suspended') {
      res.clearCookie(env.jwt.cookieName);
      const reason = user.suspendedReason ? ` Reason: ${user.suspendedReason}` : '';
      return next(
        new AppError(`Your account has been suspended.${reason}`, 403, 'ACCOUNT_SUSPENDED')
      );
    }

    req.user = user;
    return next();
  } catch (err) {
    return next(err);
  }
}

function requireAdmin(req, _res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return next(new AppError('Admin access required.', 403, 'FORBIDDEN'));
  }
  return next();
}

module.exports = {
  requireAuth,
  requireAdmin,
};
