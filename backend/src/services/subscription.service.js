/**
 * Subscription Service
 * Business logic for subscription management
 */

const { Subscription, Builder, User } = require('../models');
const RazorpayIntegration = require('../integrations/payment/razorpay');
const {
  NotFoundError,
  ForbiddenError,
  ConflictError,
  BadRequestError,
} = require('../utils/errors');
const logger = require('../utils/logger');

// Subscription plan configurations
const SUBSCRIPTION_PLANS = {
  basic: {
    name: 'Basic',
    monthlyPrice: 2000,
    quarterlyPrice: 5400, // 10% discount
    annuallyPrice: 20400, // 15% discount
    features: {
      maxProjects: 5,
      customDomain: false,
      templateCustomization: false,
      analytics: true,
      whatsappIntegration: false,
      adsManagement: false,
      emailMarketing: false,
      prioritySupport: false,
      apiAccess: false,
    },
  },
  pro: {
    name: 'Pro',
    monthlyPrice: 10000,
    quarterlyPrice: 27000, // 10% discount
    annuallyPrice: 102000, // 15% discount
    features: {
      maxProjects: 20,
      customDomain: true,
      templateCustomization: true,
      analytics: true,
      whatsappIntegration: true,
      adsManagement: true,
      emailMarketing: true,
      prioritySupport: false,
      apiAccess: false,
    },
  },
  enterprise: {
    name: 'Enterprise',
    monthlyPrice: 25000, // Custom pricing
    quarterlyPrice: 67500,
    annuallyPrice: 255000,
    features: {
      maxProjects: -1, // Unlimited
      customDomain: true,
      templateCustomization: true,
      analytics: true,
      whatsappIntegration: true,
      adsManagement: true,
      emailMarketing: true,
      prioritySupport: true,
      apiAccess: true,
    },
  },
};

class SubscriptionService {
  /**
   * Get subscription plans
   * @returns {Object} Subscription plans
   */
  static getPlans() {
    return SUBSCRIPTION_PLANS;
  }

  /**
   * Get plan details
   * @param {string} planName - Plan name
   * @returns {Object} Plan details
   * @throws {NotFoundError}
   */
  static getPlanDetails(planName) {
    const plan = SUBSCRIPTION_PLANS[planName];

    if (!plan) {
      throw new NotFoundError(`Plan '${planName}' not found`);
    }

    return plan;
  }

  /**
   * Calculate plan price
   * @param {string} planName - Plan name
   * @param {string} billingCycle - Billing cycle
   * @returns {number} Price in INR
   */
  static calculatePrice(planName, billingCycle) {
    const plan = this.getPlanDetails(planName);

    switch (billingCycle) {
      case 'monthly':
        return plan.monthlyPrice;
      case 'quarterly':
        return plan.quarterlyPrice;
      case 'annually':
        return plan.annuallyPrice;
      default:
        return plan.monthlyPrice;
    }
  }

  /**
   * Create trial subscription
   * @param {string} builderId - Builder ID
   * @param {string} planName - Plan name
   * @returns {Promise<Subscription>}
   * @throws {ConflictError}
   */
  static async createTrialSubscription(builderId, planName = 'basic') {
    try {
      // Check if active subscription exists
      const existingSubscription = await Subscription.findOne({
        where: {
          builder_id: builderId,
          status: ['trial', 'active'],
        },
      });

      if (existingSubscription) {
        throw new ConflictError('Active subscription already exists');
      }

      const plan = this.getPlanDetails(planName);

      // Create trial subscription (14 days)
      const trialStartDate = new Date();
      const trialEndDate = new Date();
      trialEndDate.setDate(trialEndDate.getDate() + 14);

      const subscription = await Subscription.create({
        builder_id: builderId,
        plan: planName,
        status: 'trial',
        amount: this.calculatePrice(planName, 'monthly'),
        currency: 'INR',
        billing_cycle: 'monthly',
        start_date: trialStartDate,
        trial_start_date: trialStartDate,
        trial_end_date: trialEndDate,
        features: plan.features,
      });

      logger.info(`Trial subscription created: ${subscription.id} for builder ${builderId}`);

      return subscription;
    } catch (error) {
      logger.error('Create trial subscription error:', error);
      throw error;
    }
  }

  /**
   * Create paid subscription
   * @param {string} builderId - Builder ID
   * @param {Object} subscriptionData - {plan, billingCycle}
   * @returns {Promise<{subscription: Subscription, razorpaySubscription: Object}>}
   * @throws {ConflictError}
   */
  static async createPaidSubscription(builderId, subscriptionData) {
    try {
      const { plan: planName, billingCycle = 'monthly' } = subscriptionData;

      // Get builder with user details
      const builder = await Builder.findByPk(builderId, {
        include: [
          {
            model: User,
            as: 'user',
          },
        ],
      });

      if (!builder) {
        throw new NotFoundError('Builder not found');
      }

      // Check if active subscription exists
      const existingSubscription = await Subscription.findOne({
        where: {
          builder_id: builderId,
          status: ['trial', 'active'],
        },
      });

      if (existingSubscription && existingSubscription.status === 'active') {
        throw new ConflictError('Active subscription already exists. Please upgrade or cancel existing subscription.');
      }

      const plan = this.getPlanDetails(planName);
      const amount = this.calculatePrice(planName, billingCycle);

      // Create or get Razorpay customer
      let customerId = existingSubscription?.razorpay_customer_id;

      if (!customerId) {
        const razorpayCustomer = await RazorpayIntegration.createCustomer({
          name: builder.business_name,
          email: builder.user.email,
          contact: builder.user.phone || builder.primary_contact_phone,
        });

        customerId = razorpayCustomer.id;
      }

      // TODO: Create Razorpay plan if not exists
      // For now, using a dummy plan ID
      const razorpayPlanId = `plan_${planName}_${billingCycle}`;

      // Create Razorpay subscription
      const totalCount = billingCycle === 'monthly' ? 12 : billingCycle === 'quarterly' ? 4 : 1;

      const razorpaySubscription = await RazorpayIntegration.createSubscription({
        planId: razorpayPlanId,
        customerId,
        totalCount,
        quantity: 1,
        notes: {
          builder_id: builderId,
          plan: planName,
          billing_cycle: billingCycle,
        },
      });

      // Calculate dates
      const startDate = new Date();
      const endDate = new Date();

      if (billingCycle === 'monthly') {
        endDate.setMonth(endDate.getMonth() + 1);
      } else if (billingCycle === 'quarterly') {
        endDate.setMonth(endDate.getMonth() + 3);
      } else {
        endDate.setFullYear(endDate.getFullYear() + 1);
      }

      const nextBillingDate = new Date(endDate);

      // Create or update subscription
      let subscription;

      if (existingSubscription && existingSubscription.status === 'trial') {
        // Convert trial to paid
        subscription = await existingSubscription.update({
          plan: planName,
          status: 'active',
          amount,
          billing_cycle: billingCycle,
          start_date: startDate,
          end_date: endDate,
          next_billing_date: nextBillingDate,
          razorpay_subscription_id: razorpaySubscription.id,
          razorpay_customer_id: customerId,
          razorpay_plan_id: razorpayPlanId,
          features: plan.features,
        });

        logger.info(`Trial converted to paid subscription: ${subscription.id}`);
      } else {
        // Create new subscription
        subscription = await Subscription.create({
          builder_id: builderId,
          plan: planName,
          status: 'active',
          amount,
          currency: 'INR',
          billing_cycle: billingCycle,
          start_date: startDate,
          end_date: endDate,
          next_billing_date: nextBillingDate,
          razorpay_subscription_id: razorpaySubscription.id,
          razorpay_customer_id: customerId,
          razorpay_plan_id: razorpayPlanId,
          features: plan.features,
        });

        logger.info(`Paid subscription created: ${subscription.id}`);
      }

      return {
        subscription,
        razorpaySubscription,
      };
    } catch (error) {
      logger.error('Create paid subscription error:', error);
      throw error;
    }
  }

  /**
   * Get active subscription
   * @param {string} builderId - Builder ID
   * @returns {Promise<Subscription|null>}
   */
  static async getActiveSubscription(builderId) {
    try {
      const subscription = await Subscription.findOne({
        where: {
          builder_id: builderId,
          status: ['trial', 'active'],
        },
      });

      return subscription;
    } catch (error) {
      logger.error('Get active subscription error:', error);
      throw error;
    }
  }

  /**
   * Cancel subscription
   * @param {string} builderId - Builder ID
   * @param {string} reason - Cancellation reason
   * @param {boolean} cancelAtPeriodEnd - Cancel at end of billing period
   * @returns {Promise<Subscription>}
   * @throws {NotFoundError}
   */
  static async cancelSubscription(builderId, reason, cancelAtPeriodEnd = true) {
    try {
      const subscription = await this.getActiveSubscription(builderId);

      if (!subscription) {
        throw new NotFoundError('No active subscription found');
      }

      // Cancel Razorpay subscription if exists
      if (subscription.razorpay_subscription_id) {
        await RazorpayIntegration.cancelSubscription(
          subscription.razorpay_subscription_id,
          cancelAtPeriodEnd
        );
      }

      // Update subscription
      const updates = {
        cancellation_reason: reason,
        cancelled_at: new Date(),
        cancel_at_period_end: cancelAtPeriodEnd,
      };

      if (!cancelAtPeriodEnd) {
        updates.status = 'cancelled';
      }

      await subscription.update(updates);

      logger.info(`Subscription cancelled: ${subscription.id}`);

      return subscription;
    } catch (error) {
      logger.error('Cancel subscription error:', error);
      throw error;
    }
  }

  /**
   * Upgrade subscription
   * @param {string} builderId - Builder ID
   * @param {string} newPlan - New plan name
   * @returns {Promise<Subscription>}
   * @throws {NotFoundError, BadRequestError}
   */
  static async upgradeSubscription(builderId, newPlan) {
    try {
      const subscription = await this.getActiveSubscription(builderId);

      if (!subscription) {
        throw new NotFoundError('No active subscription found');
      }

      const planHierarchy = { basic: 1, pro: 2, enterprise: 3 };

      if (planHierarchy[newPlan] <= planHierarchy[subscription.plan]) {
        throw new BadRequestError('Can only upgrade to a higher plan');
      }

      const plan = this.getPlanDetails(newPlan);
      const amount = this.calculatePrice(newPlan, subscription.billing_cycle);

      // Update subscription
      await subscription.update({
        plan: newPlan,
        amount,
        features: plan.features,
      });

      logger.info(`Subscription upgraded: ${subscription.id} to ${newPlan}`);

      // TODO: Handle prorated billing with Razorpay

      return subscription;
    } catch (error) {
      logger.error('Upgrade subscription error:', error);
      throw error;
    }
  }

  /**
   * Handle Razorpay webhook
   * @param {string} event - Event type
   * @param {Object} payload - Event payload
   * @returns {Promise<void>}
   */
  static async handleWebhook(event, payload) {
    try {
      logger.info(`Processing Razorpay webhook: ${event}`);

      switch (event) {
        case 'subscription.charged':
          await this.handleSubscriptionCharged(payload);
          break;

        case 'subscription.cancelled':
          await this.handleSubscriptionCancelled(payload);
          break;

        case 'subscription.completed':
          await this.handleSubscriptionCompleted(payload);
          break;

        case 'payment.failed':
          await this.handlePaymentFailed(payload);
          break;

        default:
          logger.warn(`Unhandled webhook event: ${event}`);
      }
    } catch (error) {
      logger.error('Webhook handling error:', error);
      throw error;
    }
  }

  /**
   * Handle subscription charged event
   * @param {Object} payload - Event payload
   * @returns {Promise<void>}
   */
  static async handleSubscriptionCharged(payload) {
    const { subscription: razorpaySubscription, payment } = payload;

    const subscription = await Subscription.findOne({
      where: { razorpay_subscription_id: razorpaySubscription.id },
    });

    if (subscription) {
      // Update next billing date
      const nextBillingDate = new Date(subscription.next_billing_date);

      if (subscription.billing_cycle === 'monthly') {
        nextBillingDate.setMonth(nextBillingDate.getMonth() + 1);
      } else if (subscription.billing_cycle === 'quarterly') {
        nextBillingDate.setMonth(nextBillingDate.getMonth() + 3);
      } else {
        nextBillingDate.setFullYear(nextBillingDate.getFullYear() + 1);
      }

      await subscription.update({
        status: 'active',
        next_billing_date: nextBillingDate,
      });

      logger.info(`Subscription charged successfully: ${subscription.id}`);
    }
  }

  /**
   * Handle subscription cancelled event
   * @param {Object} payload - Event payload
   * @returns {Promise<void>}
   */
  static async handleSubscriptionCancelled(payload) {
    const { subscription: razorpaySubscription } = payload;

    const subscription = await Subscription.findOne({
      where: { razorpay_subscription_id: razorpaySubscription.id },
    });

    if (subscription) {
      await subscription.update({
        status: 'cancelled',
      });

      logger.info(`Subscription cancelled: ${subscription.id}`);
    }
  }

  /**
   * Handle subscription completed event
   * @param {Object} payload - Event payload
   * @returns {Promise<void>}
   */
  static async handleSubscriptionCompleted(payload) {
    const { subscription: razorpaySubscription } = payload;

    const subscription = await Subscription.findOne({
      where: { razorpay_subscription_id: razorpaySubscription.id },
    });

    if (subscription) {
      await subscription.update({
        status: 'expired',
      });

      logger.info(`Subscription completed/expired: ${subscription.id}`);
    }
  }

  /**
   * Handle payment failed event
   * @param {Object} payload - Event payload
   * @returns {Promise<void>}
   */
  static async handlePaymentFailed(payload) {
    const { payment } = payload;

    // Find subscription by payment notes or other means
    // Update status to past_due
    // TODO: Implement payment failure handling

    logger.warn(`Payment failed: ${payment.id}`);
  }

  /**
   * Get expiring subscriptions
   * @param {number} daysBeforeExpiry - Days before expiry
   * @returns {Promise<Subscription[]>}
   */
  static async getExpiringSubscriptions(daysBeforeExpiry = 7) {
    try {
      const expiryDate = new Date();
      expiryDate.setDate(expiryDate.getDate() + daysBeforeExpiry);

      const subscriptions = await Subscription.findAll({
        where: {
          status: 'active',
          end_date: {
            [Op.lte]: expiryDate,
          },
        },
        include: [
          {
            model: Builder,
            as: 'builder',
            include: [
              {
                model: User,
                as: 'user',
              },
            ],
          },
        ],
      });

      return subscriptions;
    } catch (error) {
      logger.error('Get expiring subscriptions error:', error);
      throw error;
    }
  }
}

module.exports = SubscriptionService;
