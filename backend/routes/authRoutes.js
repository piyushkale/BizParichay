const express = require('express');
const { z } = require('zod');
const authController = require('../controllers/authController');
const { requireAuth } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimiters');
const { validateBody } = require('../middleware/validate');

const router = express.Router();

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(120),
  email: z.string().trim().email('Please enter a valid email address.').max(255),
  password: z.string().min(8, 'Password must be at least 8 characters.').max(128),
  slug: z.string().trim().min(3, 'Profile link must be 3–40 characters.').max(40),
  trade: z.string().trim().min(2, 'Trade / profession is required.').max(120),
  mobile: z.string().trim().min(7, 'Please enter a valid mobile number.').max(20),
  city: z.string().trim().min(2, 'City / area is required.').max(120),
});

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
});

const emailOnlySchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
});

const verifyEmailSchema = z.object({
  token: z.string().trim().min(1, 'Verification token is required.'),
});

const resetPasswordSchema = z.object({
  token: z.string().trim().min(1, 'Reset token is required.'),
  password: z.string().min(8, 'Password must be at least 8 characters.').max(128),
});

router.post('/register', authLimiter, validateBody(registerSchema), authController.register);
router.post('/login', authLimiter, validateBody(loginSchema), authController.login);
router.post('/logout', authController.logout);
router.post(
  '/verify-email',
  authLimiter,
  validateBody(verifyEmailSchema),
  authController.verifyEmail
);
router.get('/verify-email', authLimiter, authController.verifyEmail);
router.post(
  '/resend-verification',
  authLimiter,
  validateBody(emailOnlySchema),
  authController.resendVerification
);
router.post(
  '/forgot-password',
  authLimiter,
  validateBody(emailOnlySchema),
  authController.forgotPassword
);
router.post(
  '/reset-password',
  authLimiter,
  validateBody(resetPasswordSchema),
  authController.resetPassword
);
router.get('/me', requireAuth, authController.me);

module.exports = router;
