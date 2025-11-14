/**
 * Razorpay Payment Integration
 * Handles subscription payments and webhooks
 */

const Razorpay = require('razorpay');
const crypto = require('crypto');
const logger = require('../../utils/logger');
const { ExternalAPIError } = require('../../utils/errors');

// Initialize Razorpay instance
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

const WEBHOOK_SECRET = process.env.RAZORPAY_WEBHOOK_SECRET;

class RazorpayIntegration {
  /**
   * Create Razorpay customer
   * @param {Object} data - Customer data
   * @returns {Promise<Object>} Customer object
   */
  static async createCustomer(data) {
    try {
      const { name, email, contact } = data;

      const customer = await razorpay.customers.create({
        name,
        email,
        contact,
        fail_existing: '0', // Don't fail if customer exists
      });

      logger.info(`Razorpay customer created: ${customer.id}`);

      return customer;
    } catch (error) {
      logger.error('Razorpay create customer error:', error);
      throw new ExternalAPIError('Failed to create Razorpay customer');
    }
  }

  /**
   * Create subscription
   * @param {Object} data - Subscription data
   * @returns {Promise<Object>} Subscription object
   */
  static async createSubscription(data) {
    try {
      const { planId, customerId, totalCount = 12, quantity = 1, notes = {} } = data;

      const subscription = await razorpay.subscriptions.create({
        plan_id: planId,
        customer_id: customerId,
        quantity,
        total_count: totalCount,
        customer_notify: 1,
        notes,
      });

      logger.info(`Razorpay subscription created: ${subscription.id}`);

      return subscription;
    } catch (error) {
      logger.error('Razorpay create subscription error:', error);
      throw new ExternalAPIError('Failed to create Razorpay subscription');
    }
  }

  /**
   * Get subscription details
   * @param {string} subscriptionId - Razorpay subscription ID
   * @returns {Promise<Object>} Subscription object
   */
  static async getSubscription(subscriptionId) {
    try {
      const subscription = await razorpay.subscriptions.fetch(subscriptionId);
      return subscription;
    } catch (error) {
      logger.error('Razorpay get subscription error:', error);
      throw new ExternalAPIError('Failed to fetch Razorpay subscription');
    }
  }

  /**
   * Cancel subscription
   * @param {string} subscriptionId - Razorpay subscription ID
   * @param {boolean} cancelAtCycleEnd - Cancel at end of billing cycle
   * @returns {Promise<Object>} Subscription object
   */
  static async cancelSubscription(subscriptionId, cancelAtCycleEnd = false) {
    try {
      const subscription = await razorpay.subscriptions.cancel(subscriptionId, {
        cancel_at_cycle_end: cancelAtCycleEnd ? 1 : 0,
      });

      logger.info(`Razorpay subscription cancelled: ${subscriptionId}`);

      return subscription;
    } catch (error) {
      logger.error('Razorpay cancel subscription error:', error);
      throw new ExternalAPIError('Failed to cancel Razorpay subscription');
    }
  }

  /**
   * Get payment details
   * @param {string} paymentId - Razorpay payment ID
   * @returns {Promise<Object>} Payment object
   */
  static async getPayment(paymentId) {
    try {
      const payment = await razorpay.payments.fetch(paymentId);
      return payment;
    } catch (error) {
      logger.error('Razorpay get payment error:', error);
      throw new ExternalAPIError('Failed to fetch Razorpay payment');
    }
  }

  /**
   * Issue refund
   * @param {string} paymentId - Razorpay payment ID
   * @param {number} amount - Amount in paise (optional, full refund if not provided)
   * @returns {Promise<Object>} Refund object
   */
  static async issueRefund(paymentId, amount = null) {
    try {
      const refundData = { payment_id: paymentId };

      if (amount) {
        refundData.amount = amount;
      }

      const refund = await razorpay.payments.refund(paymentId, refundData);

      logger.info(`Razorpay refund issued: ${refund.id} for payment ${paymentId}`);

      return refund;
    } catch (error) {
      logger.error('Razorpay refund error:', error);
      throw new ExternalAPIError('Failed to issue Razorpay refund');
    }
  }

  /**
   * Verify webhook signature
   * @param {Object} payload - Webhook payload
   * @param {string} signature - X-Razorpay-Signature header
   * @returns {boolean}
   */
  static verifyWebhookSignature(payload, signature) {
    try {
      const expectedSignature = crypto
        .createHmac('sha256', WEBHOOK_SECRET)
        .update(JSON.stringify(payload))
        .digest('hex');

      return expectedSignature === signature;
    } catch (error) {
      logger.error('Razorpay webhook signature verification error:', error);
      return false;
    }
  }

  /**
   * Get invoice details
   * @param {string} invoiceId - Razorpay invoice ID
   * @returns {Promise<Object>} Invoice object
   */
  static async getInvoice(invoiceId) {
    try {
      const invoice = await razorpay.invoices.fetch(invoiceId);
      return invoice;
    } catch (error) {
      logger.error('Razorpay get invoice error:', error);
      throw new ExternalAPIError('Failed to fetch Razorpay invoice');
    }
  }

  /**
   * Create order (for one-time payments)
   * @param {Object} data - Order data
   * @returns {Promise<Object>} Order object
   */
  static async createOrder(data) {
    try {
      const { amount, currency = 'INR', receipt, notes = {} } = data;

      const order = await razorpay.orders.create({
        amount: amount * 100, // Convert to paise
        currency,
        receipt,
        notes,
      });

      logger.info(`Razorpay order created: ${order.id}`);

      return order;
    } catch (error) {
      logger.error('Razorpay create order error:', error);
      throw new ExternalAPIError('Failed to create Razorpay order');
    }
  }

  /**
   * Verify payment signature
   * @param {string} orderId - Razorpay order ID
   * @param {string} paymentId - Razorpay payment ID
   * @param {string} signature - Payment signature
   * @returns {boolean}
   */
  static verifyPaymentSignature(orderId, paymentId, signature) {
    try {
      const text = `${orderId}|${paymentId}`;
      const expectedSignature = crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
        .update(text)
        .digest('hex');

      return expectedSignature === signature;
    } catch (error) {
      logger.error('Razorpay payment signature verification error:', error);
      return false;
    }
  }
}

module.exports = RazorpayIntegration;
