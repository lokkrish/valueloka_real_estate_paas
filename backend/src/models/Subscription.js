/**
 * Subscription Model
 * Represents builder subscription plans
 */

const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/database');

class Subscription extends Model {
  /**
   * Check if subscription is active
   * @returns {boolean}
   */
  isActive() {
    return this.status === 'active' || this.status === 'trial';
  }

  /**
   * Check if subscription is expired
   * @returns {boolean}
   */
  isExpired() {
    return this.status === 'expired' || (this.end_date && new Date() > this.end_date);
  }

  /**
   * Check if trial is active
   * @returns {boolean}
   */
  isTrialActive() {
    return this.status === 'trial' && this.trial_end_date && new Date() < this.trial_end_date;
  }

  /**
   * Check if feature is available
   * @param {string} feature - Feature name
   * @returns {boolean}
   */
  hasFeature(feature) {
    if (!this.features || !this.isActive()) {
      return false;
    }
    return this.features[feature] === true || this.features[feature] > 0;
  }

  /**
   * Get feature limit
   * @param {string} feature - Feature name
   * @returns {number|boolean}
   */
  getFeatureLimit(feature) {
    if (!this.features) {
      return false;
    }
    return this.features[feature];
  }

  /**
   * Check if can create more projects
   * @param {number} currentProjectCount - Current project count
   * @returns {boolean}
   */
  canCreateProject(currentProjectCount) {
    const maxProjects = this.getFeatureLimit('maxProjects');
    if (maxProjects === -1) return true; // Unlimited
    return currentProjectCount < maxProjects;
  }

  /**
   * Days until renewal
   * @returns {number}
   */
  daysUntilRenewal() {
    if (!this.next_billing_date) return 0;
    const diff = new Date(this.next_billing_date) - new Date();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  }

  /**
   * Days until expiry
   * @returns {number}
   */
  daysUntilExpiry() {
    if (!this.end_date) return Infinity;
    const diff = new Date(this.end_date) - new Date();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  }
}

Subscription.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    builder_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'builders',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    plan: {
      type: DataTypes.ENUM('basic', 'pro', 'enterprise', 'custom'),
      allowNull: false,
      defaultValue: 'basic',
    },
    status: {
      type: DataTypes.ENUM('trial', 'active', 'past_due', 'cancelled', 'expired'),
      defaultValue: 'trial',
    },
    amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    currency: {
      type: DataTypes.STRING(3),
      defaultValue: 'INR',
    },
    billing_cycle: {
      type: DataTypes.ENUM('monthly', 'quarterly', 'annually'),
      defaultValue: 'monthly',
    },
    start_date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    end_date: {
      type: DataTypes.DATEONLY,
    },
    trial_start_date: {
      type: DataTypes.DATEONLY,
    },
    trial_end_date: {
      type: DataTypes.DATEONLY,
    },
    next_billing_date: {
      type: DataTypes.DATEONLY,
    },
    razorpay_subscription_id: {
      type: DataTypes.STRING(255),
      unique: true,
    },
    razorpay_customer_id: {
      type: DataTypes.STRING(255),
    },
    razorpay_plan_id: {
      type: DataTypes.STRING(255),
    },
    features: {
      type: DataTypes.JSONB,
      defaultValue: {},
      comment: 'Feature limits: maxProjects, customDomain, analytics, whatsappIntegration, etc.',
    },
    cancelled_at: {
      type: DataTypes.DATE,
    },
    cancellation_reason: {
      type: DataTypes.TEXT,
    },
    cancel_at_period_end: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
  },
  {
    sequelize,
    modelName: 'Subscription',
    tableName: 'subscriptions',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        fields: ['builder_id'],
      },
      {
        fields: ['status'],
      },
      {
        fields: ['end_date'],
      },
      {
        fields: ['razorpay_subscription_id'],
      },
      {
        unique: true,
        fields: ['builder_id'],
        where: {
          status: ['trial', 'active'],
        },
        name: 'unique_active_subscription',
      },
    ],
  }
);

module.exports = Subscription;
