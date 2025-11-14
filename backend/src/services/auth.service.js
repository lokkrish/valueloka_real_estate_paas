/**
 * Authentication Service
 * Business logic for authentication operations
 */

const { User, Builder } = require('../models');
const { generateTokenPair, verifyRefreshToken } = require('../config/jwt');
const { set: redisSet, del: redisDel, get: redisGet } = require('../config/redis');
const {
  ConflictError,
  UnauthorizedError,
  NotFoundError,
  BadRequestError,
  ForbiddenError,
} = require('../utils/errors');
const logger = require('../utils/logger');

class AuthService {
  /**
   * Register new user
   * @param {Object} userData - User registration data
   * @returns {Promise<{user: User, tokens: Object}>}
   * @throws {ValidationError, ConflictError}
   */
  static async register(userData) {
    try {
      const { email, password, phone, firstName, lastName, role = 'buyer' } = userData;

      // Check if user already exists
      const existingUser = await User.findOne({
        where: {
          email,
        },
      });

      if (existingUser) {
        throw new ConflictError('Email already registered');
      }

      // Check phone if provided
      if (phone) {
        const phoneExists = await User.findOne({
          where: {
            phone,
          },
        });

        if (phoneExists) {
          throw new ConflictError('Phone number already registered');
        }
      }

      // Create user
      const user = await User.create({
        email,
        password_hash: password, // Will be hashed by model hook
        phone,
        first_name: firstName,
        last_name: lastName,
        role,
      });

      logger.info(`User registered successfully: ${email}`);

      // Generate verification token
      user.generateVerificationToken();
      await user.save();

      // Generate tokens
      const tokens = generateTokenPair(user);

      // Store refresh token in Redis
      await redisSet(`refresh_token:${user.id}`, tokens.refreshToken, 7 * 24 * 60 * 60); // 7 days

      return {
        user,
        tokens,
      };
    } catch (error) {
      logger.error('Registration error:', error);
      throw error;
    }
  }

  /**
   * Login user
   * @param {string} email - User email
   * @param {string} password - User password
   * @returns {Promise<{user: User, tokens: Object}>}
   * @throws {UnauthorizedError, ForbiddenError}
   */
  static async login(email, password) {
    try {
      // Find user
      const user = await User.findOne({
        where: { email },
        include: [
          {
            model: Builder,
            as: 'builder',
          },
        ],
      });

      if (!user) {
        throw new UnauthorizedError('Invalid credentials');
      }

      // Check if account is locked
      if (user.locked_until && new Date() < user.locked_until) {
        const minutesLeft = Math.ceil((user.locked_until - new Date()) / 60000);
        throw new ForbiddenError(
          `Account locked due to too many failed login attempts. Try again in ${minutesLeft} minutes.`
        );
      }

      // Verify password
      const isPasswordValid = await user.comparePassword(password);

      if (!isPasswordValid) {
        // Increment failed login attempts
        user.failed_login_attempts += 1;

        // Lock account after 5 failed attempts
        if (user.failed_login_attempts >= 5) {
          user.locked_until = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes
          await user.save();
          throw new ForbiddenError('Account locked due to too many failed login attempts');
        }

        await user.save();
        throw new UnauthorizedError('Invalid credentials');
      }

      // Check if account is active
      if (!user.is_active) {
        throw new ForbiddenError('Account has been deactivated');
      }

      // Check if builder is suspended
      if (user.role === 'builder' && user.builder && user.builder.isSuspended()) {
        throw new ForbiddenError('Your builder account has been suspended. Contact support for assistance.');
      }

      // Reset failed login attempts
      user.failed_login_attempts = 0;
      user.locked_until = null;
      user.last_login_at = new Date();
      await user.save();

      logger.info(`User logged in successfully: ${email}`);

      // Generate tokens
      const tokens = generateTokenPair(user);

      // Store refresh token in Redis
      await redisSet(`refresh_token:${user.id}`, tokens.refreshToken, 7 * 24 * 60 * 60);

      return {
        user,
        tokens,
      };
    } catch (error) {
      logger.error('Login error:', error);
      throw error;
    }
  }

  /**
   * Refresh access token
   * @param {string} refreshToken - Refresh token
   * @returns {Promise<{accessToken: string}>}
   * @throws {UnauthorizedError}
   */
  static async refreshAccessToken(refreshToken) {
    try {
      // Verify refresh token
      const decoded = verifyRefreshToken(refreshToken);

      // Check if token exists in Redis
      const storedToken = await redisGet(`refresh_token:${decoded.id}`);

      if (!storedToken || storedToken !== refreshToken) {
        throw new UnauthorizedError('Invalid refresh token');
      }

      // Get user
      const user = await User.findByPk(decoded.id);

      if (!user || !user.is_active) {
        throw new UnauthorizedError('User not found or inactive');
      }

      // Generate new access token
      const tokens = generateTokenPair(user);

      // Update refresh token in Redis
      await redisSet(`refresh_token:${user.id}`, tokens.refreshToken, 7 * 24 * 60 * 60);

      return {
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        expiresIn: tokens.expiresIn,
      };
    } catch (error) {
      logger.error('Token refresh error:', error);
      throw error;
    }
  }

  /**
   * Logout user
   * @param {string} userId - User ID
   * @param {string} refreshToken - Refresh token
   * @returns {Promise<void>}
   */
  static async logout(userId, refreshToken) {
    try {
      // Delete refresh token from Redis
      await redisDel(`refresh_token:${userId}`);

      logger.info(`User logged out: ${userId}`);
    } catch (error) {
      logger.error('Logout error:', error);
      throw error;
    }
  }

  /**
   * Send email verification
   * @param {string} email - User email
   * @returns {Promise<void>}
   * @throws {NotFoundError}
   */
  static async sendEmailVerification(email) {
    try {
      const user = await User.findOne({ where: { email } });

      if (!user) {
        throw new NotFoundError('User not found');
      }

      if (user.is_email_verified) {
        throw new BadRequestError('Email already verified');
      }

      // Generate new verification token
      user.generateVerificationToken();
      await user.save();

      // TODO: Send verification email
      // await emailService.sendVerificationEmail(user.email, user.email_verification_token);

      logger.info(`Email verification sent to: ${email}`);
    } catch (error) {
      logger.error('Send email verification error:', error);
      throw error;
    }
  }

  /**
   * Verify email
   * @param {string} token - Verification token
   * @returns {Promise<User>}
   * @throws {BadRequestError}
   */
  static async verifyEmail(token) {
    try {
      const user = await User.findOne({
        where: {
          email_verification_token: token,
        },
      });

      if (!user) {
        throw new BadRequestError('Invalid or expired verification token');
      }

      if (user.is_email_verified) {
        throw new BadRequestError('Email already verified');
      }

      // Mark email as verified
      user.is_email_verified = true;
      user.email_verification_token = null;
      await user.save();

      logger.info(`Email verified for user: ${user.email}`);

      return user;
    } catch (error) {
      logger.error('Email verification error:', error);
      throw error;
    }
  }

  /**
   * Send phone OTP
   * @param {string} phone - Phone number
   * @returns {Promise<void>}
   * @throws {NotFoundError}
   */
  static async sendPhoneOTP(phone) {
    try {
      const user = await User.findOne({ where: { phone } });

      if (!user) {
        throw new NotFoundError('User not found');
      }

      if (user.is_phone_verified) {
        throw new BadRequestError('Phone already verified');
      }

      // Generate OTP
      const otp = user.generateOTP();
      await user.save();

      // TODO: Send OTP via SMS
      // await smsService.sendOTP(phone, otp);

      logger.info(`Phone OTP sent to: ${phone}`);
    } catch (error) {
      logger.error('Send phone OTP error:', error);
      throw error;
    }
  }

  /**
   * Verify phone OTP
   * @param {string} phone - Phone number
   * @param {string} otp - OTP code
   * @returns {Promise<User>}
   * @throws {BadRequestError}
   */
  static async verifyPhoneOTP(phone, otp) {
    try {
      const user = await User.findOne({ where: { phone } });

      if (!user) {
        throw new NotFoundError('User not found');
      }

      if (user.is_phone_verified) {
        throw new BadRequestError('Phone already verified');
      }

      // Verify OTP
      if (!user.verifyOTP(otp)) {
        throw new BadRequestError('Invalid or expired OTP');
      }

      // Mark phone as verified
      user.is_phone_verified = true;
      user.phone_verification_otp = null;
      user.otp_expires_at = null;
      await user.save();

      logger.info(`Phone verified for user: ${user.email}`);

      return user;
    } catch (error) {
      logger.error('Phone OTP verification error:', error);
      throw error;
    }
  }

  /**
   * Generate password reset token
   * @param {string} email - User email
   * @returns {Promise<void>}
   * @throws {NotFoundError}
   */
  static async generatePasswordResetToken(email) {
    try {
      const user = await User.findOne({ where: { email } });

      if (!user) {
        // Don't reveal that user doesn't exist for security
        logger.warn(`Password reset requested for non-existent email: ${email}`);
        return;
      }

      // Generate reset token
      const resetToken = user.generatePasswordResetToken();
      await user.save();

      // TODO: Send reset email
      // await emailService.sendPasswordResetEmail(user.email, resetToken);

      logger.info(`Password reset token generated for: ${email}`);
    } catch (error) {
      logger.error('Generate password reset token error:', error);
      throw error;
    }
  }

  /**
   * Reset password
   * @param {string} token - Reset token
   * @param {string} newPassword - New password
   * @returns {Promise<void>}
   * @throws {BadRequestError}
   */
  static async resetPassword(token, newPassword) {
    try {
      const user = await User.findOne({
        where: {
          password_reset_token: token,
        },
      });

      if (!user) {
        throw new BadRequestError('Invalid or expired reset token');
      }

      // Check if token is expired
      if (new Date() > user.password_reset_expires_at) {
        throw new BadRequestError('Reset token has expired');
      }

      // Update password (will be hashed by model hook)
      user.password_hash = newPassword;
      user.password_reset_token = null;
      user.password_reset_expires_at = null;
      await user.save();

      // Invalidate all refresh tokens for this user
      await redisDel(`refresh_token:${user.id}`);

      logger.info(`Password reset successful for user: ${user.email}`);
    } catch (error) {
      logger.error('Password reset error:', error);
      throw error;
    }
  }

  /**
   * Change password (authenticated user)
   * @param {string} userId - User ID
   * @param {string} currentPassword - Current password
   * @param {string} newPassword - New password
   * @returns {Promise<void>}
   * @throws {UnauthorizedError, BadRequestError}
   */
  static async changePassword(userId, currentPassword, newPassword) {
    try {
      const user = await User.findByPk(userId);

      if (!user) {
        throw new NotFoundError('User not found');
      }

      // Verify current password
      const isPasswordValid = await user.comparePassword(currentPassword);

      if (!isPasswordValid) {
        throw new UnauthorizedError('Current password is incorrect');
      }

      // Check if new password is different
      if (currentPassword === newPassword) {
        throw new BadRequestError('New password must be different from current password');
      }

      // Update password
      user.password_hash = newPassword;
      await user.save();

      // Invalidate all refresh tokens for this user
      await redisDel(`refresh_token:${user.id}`);

      logger.info(`Password changed for user: ${user.email}`);
    } catch (error) {
      logger.error('Change password error:', error);
      throw error;
    }
  }

  /**
   * Get current authenticated user
   * @param {string} userId - User ID
   * @returns {Promise<User>}
   * @throws {NotFoundError}
   */
  static async getCurrentUser(userId) {
    try {
      const user = await User.findByPk(userId, {
        include: [
          {
            model: Builder,
            as: 'builder',
          },
        ],
      });

      if (!user) {
        throw new NotFoundError('User not found');
      }

      return user;
    } catch (error) {
      logger.error('Get current user error:', error);
      throw error;
    }
  }
}

module.exports = AuthService;
