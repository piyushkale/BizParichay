const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Op } = require('sequelize');
const env = require('../config/env');
const { User } = require('../models');
const AppError = require('../utils/AppError');
const { checkSlugAvailability } = require('../utils/slug');
const { generateToken, hashToken } = require('../utils/tokens');
const { sanitizeUser } = require('../utils/userPresenter');
const {
  sendVerificationEmail,
  sendPasswordResetEmail,
} = require('../services/mail/mailService');

const BCRYPT_ROUNDS = 12;
const VERIFICATION_TTL_MS = 24 * 60 * 60 * 1000;
const RESET_TTL_MS = 60 * 60 * 1000;

function getAppOrigin(req) {
  const origin = req.get('origin');
  if (!env.isProd && origin && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
    return origin;
  }
  return env.baseUrl;
}

function setAuthCookie(res, user) {
  const token = jwt.sign(
    { sub: user.id, role: user.role },
    env.jwt.secret,
    { expiresIn: env.jwt.expiresIn }
  );

  res.cookie(env.jwt.cookieName, token, {
    httpOnly: true,
    secure: env.isProd,
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

async function register(req, res, next) {
  try {
    const { name, email, password, slug, trade, mobile, city } = req.validatedBody;
    const normalizedEmail = email.trim().toLowerCase();

    const slugCheck = await checkSlugAvailability(slug);
    if (!slugCheck.available) {
      return next(new AppError(slugCheck.reason, 409, 'SLUG_UNAVAILABLE'));
    }

    const existingEmail = await User.findOne({
      where: { email: normalizedEmail },
      attributes: ['id'],
    });
    if (existingEmail) {
      return next(new AppError('An account with this email already exists.', 409, 'EMAIL_EXISTS'));
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const { rawToken, tokenHash } = generateToken();
    const expiresAt = new Date(Date.now() + VERIFICATION_TTL_MS);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      slug: slugCheck.slug,
      trade: trade.trim(),
      mobile: mobile.trim(),
      city: city.trim(),
      role: 'worker',
      status: 'active',
      plan: 'free',
      emailVerificationTokenHash: tokenHash,
      emailVerificationExpiresAt: expiresAt,
    });

    const verifyUrl = `${getAppOrigin(req)}/verify-email?token=${rawToken}`;
    await sendVerificationEmail({
      to: user.email,
      name: user.name,
      verifyUrl,
    });

    return res.status(201).json({
      success: true,
      message: 'Registration successful. Please verify your email to activate your card.',
      user: sanitizeUser(user),
    });
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError') {
      return next(new AppError('Email or profile link is already in use.', 409, 'DUPLICATE_ENTRY'));
    }
    return next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.validatedBody;
    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({ where: { email: normalizedEmail } });
    if (!user) {
      return next(new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS'));
    }

    const passwordMatches = await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatches) {
      return next(new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS'));
    }

    if (user.status === 'suspended') {
      const reason = user.suspendedReason ? ` Reason: ${user.suspendedReason}` : '';
      return next(
        new AppError(`Your account has been suspended.${reason}`, 403, 'ACCOUNT_SUSPENDED')
      );
    }

    if (!user.emailVerifiedAt) {
      return next(
        new AppError(
          'Please verify your email address before logging in.',
          403,
          'EMAIL_NOT_VERIFIED'
        )
      );
    }

    user.lastLoginAt = new Date();
    await user.save({ fields: ['lastLoginAt'] });

    setAuthCookie(res, user);

    return res.json({
      success: true,
      user: sanitizeUser(user),
    });
  } catch (err) {
    return next(err);
  }
}

function logout(_req, res) {
  res.clearCookie(env.jwt.cookieName, {
    httpOnly: true,
    secure: env.isProd,
    sameSite: 'lax',
    path: '/',
  });

  return res.json({
    success: true,
    message: 'Logged out successfully.',
  });
}

async function verifyEmail(req, res, next) {
  try {
    const rawToken = req.validatedBody?.token || req.query.token || '';
    if (!rawToken) {
      return next(new AppError('Verification token is required.', 400, 'MISSING_TOKEN'));
    }

    const tokenHash = hashToken(rawToken);
    const user = await User.findOne({
      where: {
        emailVerificationTokenHash: tokenHash,
        emailVerificationExpiresAt: { [Op.gt]: new Date() },
      },
    });

    if (!user) {
      return next(
        new AppError('Verification link is invalid or has expired.', 400, 'INVALID_TOKEN')
      );
    }

    user.emailVerifiedAt = new Date();
    user.emailVerificationTokenHash = null;
    user.emailVerificationExpiresAt = null;
    await user.save({
      fields: [
        'emailVerifiedAt',
        'emailVerificationTokenHash',
        'emailVerificationExpiresAt',
      ],
    });

    return res.json({
      success: true,
      message: 'Email verified! Your digital visiting card is now live.',
    });
  } catch (err) {
    return next(err);
  }
}

async function resendVerification(req, res, next) {
  try {
    const normalizedEmail = req.validatedBody.email.trim().toLowerCase();
    const user = await User.findOne({ where: { email: normalizedEmail } });

    if (user && !user.emailVerifiedAt && user.status !== 'suspended') {
      const { rawToken, tokenHash } = generateToken();
      user.emailVerificationTokenHash = tokenHash;
      user.emailVerificationExpiresAt = new Date(Date.now() + VERIFICATION_TTL_MS);
      await user.save({
        fields: ['emailVerificationTokenHash', 'emailVerificationExpiresAt'],
      });

      const verifyUrl = `${getAppOrigin(req)}/verify-email?token=${rawToken}`;
      await sendVerificationEmail({
        to: user.email,
        name: user.name,
        verifyUrl,
      });
    }

    return res.json({
      success: true,
      message:
        'If an unverified account exists for that email, a new verification link has been sent.',
    });
  } catch (err) {
    return next(err);
  }
}

async function forgotPassword(req, res, next) {
  try {
    const normalizedEmail = req.validatedBody.email.trim().toLowerCase();
    const user = await User.findOne({ where: { email: normalizedEmail } });

    if (user && user.status !== 'suspended') {
      const { rawToken, tokenHash } = generateToken();
      user.passwordResetTokenHash = tokenHash;
      user.passwordResetExpiresAt = new Date(Date.now() + RESET_TTL_MS);
      await user.save({
        fields: ['passwordResetTokenHash', 'passwordResetExpiresAt'],
      });

      const resetUrl = `${getAppOrigin(req)}/reset-password?token=${rawToken}`;
      await sendPasswordResetEmail({
        to: user.email,
        name: user.name,
        resetUrl,
      });
    }

    return res.json({
      success: true,
      message: 'If an account exists for that email, a password reset link has been sent.',
    });
  } catch (err) {
    return next(err);
  }
}

async function resetPassword(req, res, next) {
  try {
    const { token, password } = req.validatedBody;
    const tokenHash = hashToken(token);

    const user = await User.findOne({
      where: {
        passwordResetTokenHash: tokenHash,
        passwordResetExpiresAt: { [Op.gt]: new Date() },
      },
    });

    if (!user) {
      return next(
        new AppError('Password reset link is invalid or has expired.', 400, 'INVALID_TOKEN')
      );
    }

    user.passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    user.passwordResetTokenHash = null;
    user.passwordResetExpiresAt = null;
    await user.save({
      fields: ['passwordHash', 'passwordResetTokenHash', 'passwordResetExpiresAt'],
    });

    return res.json({
      success: true,
      message: 'Password has been reset successfully.',
    });
  } catch (err) {
    return next(err);
  }
}

function me(req, res) {
  return res.json({
    success: true,
    user: sanitizeUser(req.user),
  });
}

module.exports = {
  register,
  login,
  logout,
  verifyEmail,
  resendVerification,
  forgotPassword,
  resetPassword,
  me,
};
