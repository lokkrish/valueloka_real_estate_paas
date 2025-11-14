/**
 * User Model
 * Represents system users (Super Admin, Builder, Buyer)
 */

const { DataTypes, Model } = require('sequelize');
const bcrypt = require('bcrypt');
const { sequelize } = require('../config/database');
const { generateToken, generateOTP } = require('../utils/helpers');

class User extends Model {
  /**
   * Compare password with hash
   * @param {string} plainPassword - Plain text password
   * @returns {Promise<boolean>}
   */
  async comparePassword(plainPassword) {
    return await bcrypt.compare(plainPassword, this.password_hash);
  }

  /**
   * Generate email verification token
   * @returns {string} Verification token
   */
  generateVerificationToken() {
    this.email_verification_token = generateToken(32);
    return this.email_verification_token;
  }

  /**
   * Generate phone verification OTP
   * @returns {string} OTP
   */
  generateOTP() {
    this.phone_verification_otp = generateOTP(6);
    this.otp_expires_at = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    return this.phone_verification_otp;
  }

  /**
   * Generate password reset token
   * @returns {string} Reset token
   */
  generatePasswordResetToken() {
    this.password_reset_token = generateToken(32);
    this.password_reset_expires_at = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    return this.password_reset_token;
  }

  /**
   * Verify OTP
   * @param {string} otp - OTP to verify
   * @returns {boolean} Is valid
   */
  verifyOTP(otp) {
    if (!this.phone_verification_otp || !this.otp_expires_at) {
      return false;
    }

    if (new Date() > this.otp_expires_at) {
      return false; // OTP expired
    }

    return this.phone_verification_otp === otp;
  }

  /**
   * Convert to JSON (exclude sensitive fields)
   * @returns {Object}
   */
  toJSON() {
    const values = { ...this.get() };

    // Remove sensitive fields
    delete values.password_hash;
    delete values.email_verification_token;
    delete values.phone_verification_otp;
    delete values.otp_expires_at;
    delete values.password_reset_token;
    delete values.password_reset_expires_at;

    return values;
  }
}

User.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
      },
    },
    password_hash: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    phone: {
      type: DataTypes.STRING(20),
      unique: true,
      validate: {
        is: /^(\+91)?[6-9]\d{9}$/,
      },
    },
    first_name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    last_name: {
      type: DataTypes.STRING(100),
    },
    role: {
      type: DataTypes.ENUM('super_admin', 'builder', 'buyer'),
      allowNull: false,
      defaultValue: 'buyer',
    },
    is_email_verified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    is_phone_verified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    email_verification_token: {
      type: DataTypes.STRING(255),
    },
    phone_verification_otp: {
      type: DataTypes.STRING(6),
    },
    otp_expires_at: {
      type: DataTypes.DATE,
    },
    password_reset_token: {
      type: DataTypes.STRING(255),
    },
    password_reset_expires_at: {
      type: DataTypes.DATE,
    },
    last_login_at: {
      type: DataTypes.DATE,
    },
    failed_login_attempts: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    locked_until: {
      type: DataTypes.DATE,
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    deleted_at: {
      type: DataTypes.DATE,
    },
  },
  {
    sequelize,
    modelName: 'User',
    tableName: 'users',
    timestamps: true,
    underscored: true,
    paranoid: true, // Soft delete
    hooks: {
      beforeCreate: async (user) => {
        if (user.password_hash) {
          const salt = await bcrypt.genSalt(12);
          user.password_hash = await bcrypt.hash(user.password_hash, salt);
        }
      },
      beforeUpdate: async (user) => {
        if (user.changed('password_hash')) {
          const salt = await bcrypt.genSalt(12);
          user.password_hash = await bcrypt.hash(user.password_hash, salt);
        }
      },
    },
  }
);

module.exports = User;
