/**
 * Helper Utility Functions
 */

const crypto = require('crypto');

/**
 * Generate random token
 * @param {number} length - Token length (default: 32)
 * @returns {string} Random token
 */
const generateToken = (length = 32) => {
  return crypto.randomBytes(length).toString('hex');
};

/**
 * Generate random OTP
 * @param {number} length - OTP length (default: 6)
 * @returns {string} Random OTP
 */
const generateOTP = (length = 6) => {
  const digits = '0123456789';
  let otp = '';
  for (let i = 0; i < length; i++) {
    otp += digits[Math.floor(Math.random() * 10)];
  }
  return otp;
};

/**
 * Generate slug from string
 * @param {string} text - Input text
 * @returns {string} Slug
 */
const generateSlug = (text) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-') // Replace spaces with -
    .replace(/[^\w\-]+/g, '') // Remove all non-word chars
    .replace(/\-\-+/g, '-') // Replace multiple - with single -
    .replace(/^-+/, '') // Trim - from start of text
    .replace(/-+$/, ''); // Trim - from end of text
};

/**
 * Sleep/delay function
 * @param {number} ms - Milliseconds to sleep
 * @returns {Promise<void>}
 */
const sleep = (ms) => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};

/**
 * Format phone number (add country code if missing)
 * @param {string} phone - Phone number
 * @param {string} countryCode - Country code (default: +91 for India)
 * @returns {string} Formatted phone number
 */
const formatPhoneNumber = (phone, countryCode = '+91') => {
  // Remove all non-numeric characters
  const cleaned = phone.replace(/\D/g, '');

  // Add country code if not present
  if (!cleaned.startsWith(countryCode.replace('+', ''))) {
    return `${countryCode}${cleaned}`;
  }

  return `+${cleaned}`;
};

/**
 * Validate email format
 * @param {string} email - Email address
 * @returns {boolean} Is valid
 */
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate phone number format (Indian)
 * @param {string} phone - Phone number
 * @returns {boolean} Is valid
 */
const isValidPhoneNumber = (phone) => {
  // Indian phone number: 10 digits or +91 followed by 10 digits
  const phoneRegex = /^(\+91)?[6-9]\d{9}$/;
  return phoneRegex.test(phone.replace(/\s/g, ''));
};

/**
 * Validate PAN card number
 * @param {string} pan - PAN card number
 * @returns {boolean} Is valid
 */
const isValidPAN = (pan) => {
  const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
  return panRegex.test(pan);
};

/**
 * Validate GSTIN number
 * @param {string} gstin - GSTIN number
 * @returns {boolean} Is valid
 */
const isValidGSTIN = (gstin) => {
  const gstinRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
  return gstinRegex.test(gstin);
};

/**
 * Sanitize HTML to prevent XSS
 * @param {string} html - HTML string
 * @returns {string} Sanitized HTML
 */
const sanitizeHTML = (html) => {
  if (!html) return '';

  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#x27;',
    '/': '&#x2F;',
  };

  const reg = /[&<>"'/]/gi;
  return html.replace(reg, (match) => map[match]);
};

/**
 * Parse pagination parameters
 * @param {Object} query - Query parameters
 * @returns {Object} Pagination object
 */
const parsePagination = (query) => {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 20));
  const offset = (page - 1) * limit;

  return { page, limit, offset };
};

/**
 * Parse sort parameters
 * @param {Object} query - Query parameters
 * @param {Array} allowedFields - Allowed sort fields
 * @param {string} defaultField - Default sort field
 * @returns {Object} Sort object
 */
const parseSort = (query, allowedFields = [], defaultField = 'created_at') => {
  const sortBy = query.sortBy || defaultField;
  const order = query.order?.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

  // Validate sort field
  const field = allowedFields.includes(sortBy) ? sortBy : defaultField;

  return { field, order };
};

/**
 * Calculate percentage change
 * @param {number} current - Current value
 * @param {number} previous - Previous value
 * @returns {number} Percentage change
 */
const calculatePercentageChange = (current, previous) => {
  if (previous === 0) return current > 0 ? 100 : 0;
  return ((current - previous) / previous) * 100;
};

/**
 * Round to 2 decimal places
 * @param {number} value - Value to round
 * @returns {number} Rounded value
 */
const roundToTwo = (value) => {
  return Math.round(value * 100) / 100;
};

/**
 * Get file extension from filename
 * @param {string} filename - Filename
 * @returns {string} Extension
 */
const getFileExtension = (filename) => {
  return filename.slice(((filename.lastIndexOf('.') - 1) >>> 0) + 2).toLowerCase();
};

/**
 * Generate unique filename
 * @param {string} originalName - Original filename
 * @returns {string} Unique filename
 */
const generateUniqueFilename = (originalName) => {
  const ext = getFileExtension(originalName);
  const timestamp = Date.now();
  const randomString = crypto.randomBytes(8).toString('hex');
  return `${timestamp}-${randomString}.${ext}`;
};

/**
 * Mask email address
 * @param {string} email - Email address
 * @returns {string} Masked email
 */
const maskEmail = (email) => {
  const [username, domain] = email.split('@');
  const maskedUsername = username.charAt(0) + '*'.repeat(username.length - 2) + username.slice(-1);
  return `${maskedUsername}@${domain}`;
};

/**
 * Mask phone number
 * @param {string} phone - Phone number
 * @returns {string} Masked phone
 */
const maskPhone = (phone) => {
  return phone.replace(/(\d{2})\d+(\d{2})/, '$1******$2');
};

/**
 * Format currency (INR)
 * @param {number} amount - Amount
 * @returns {string} Formatted currency
 */
const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

/**
 * Format number with Indian number system
 * @param {number} num - Number
 * @returns {string} Formatted number
 */
const formatNumber = (num) => {
  return new Intl.NumberFormat('en-IN').format(num);
};

/**
 * Check if date is in past
 * @param {Date|string} date - Date to check
 * @returns {boolean} Is in past
 */
const isDateInPast = (date) => {
  return new Date(date) < new Date();
};

/**
 * Check if date is in future
 * @param {Date|string} date - Date to check
 * @returns {boolean} Is in future
 */
const isDateInFuture = (date) => {
  return new Date(date) > new Date();
};

/**
 * Get date range (start and end of day)
 * @param {Date|string} date - Date
 * @returns {Object} Start and end timestamps
 */
const getDateRange = (date) => {
  const d = new Date(date);
  const start = new Date(d.setHours(0, 0, 0, 0));
  const end = new Date(d.setHours(23, 59, 59, 999));

  return { start, end };
};

/**
 * Get days between two dates
 * @param {Date|string} startDate - Start date
 * @param {Date|string} endDate - End date
 * @returns {number} Number of days
 */
const getDaysBetween = (startDate, endDate) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diff = Math.abs(end - start);
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
};

module.exports = {
  generateToken,
  generateOTP,
  generateSlug,
  sleep,
  formatPhoneNumber,
  isValidEmail,
  isValidPhoneNumber,
  isValidPAN,
  isValidGSTIN,
  sanitizeHTML,
  parsePagination,
  parseSort,
  calculatePercentageChange,
  roundToTwo,
  getFileExtension,
  generateUniqueFilename,
  maskEmail,
  maskPhone,
  formatCurrency,
  formatNumber,
  isDateInPast,
  isDateInFuture,
  getDateRange,
  getDaysBetween,
};
