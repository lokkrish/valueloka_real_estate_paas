/**
 * Response Utility
 * Standardized API response format
 */

/**
 * Send success response
 * @param {Object} res - Express response object
 * @param {any} data - Response data
 * @param {string} message - Success message
 * @param {number} statusCode - HTTP status code (default: 200)
 * @param {Object} pagination - Pagination data (optional)
 * @returns {Object} Express response
 */
const sendSuccess = (res, data = null, message = 'Success', statusCode = 200, pagination = null) => {
  const response = {
    success: true,
    data,
    message,
  };

  if (pagination) {
    response.pagination = pagination;
  }

  return res.status(statusCode).json(response);
};

/**
 * Send error response
 * @param {Object} res - Express response object
 * @param {string} message - Error message
 * @param {number} statusCode - HTTP status code (default: 500)
 * @param {string} code - Error code
 * @param {Array} details - Validation error details (optional)
 * @returns {Object} Express response
 */
const sendError = (res, message = 'Internal server error', statusCode = 500, code = 'INTERNAL_ERROR', details = null) => {
  const response = {
    success: false,
    error: {
      code,
      message,
    },
  };

  if (details) {
    response.error.details = details;
  }

  return res.status(statusCode).json(response);
};

/**
 * Send created response (201)
 * @param {Object} res - Express response object
 * @param {any} data - Response data
 * @param {string} message - Success message
 * @returns {Object} Express response
 */
const sendCreated = (res, data, message = 'Created successfully') => {
  return sendSuccess(res, data, message, 201);
};

/**
 * Send validation error response (422)
 * @param {Object} res - Express response object
 * @param {Array} errors - Validation errors
 * @param {string} message - Error message
 * @returns {Object} Express response
 */
const sendValidationError = (res, errors, message = 'Validation failed') => {
  return sendError(res, message, 422, 'VALIDATION_ERROR', errors);
};

/**
 * Send unauthorized error (401)
 * @param {Object} res - Express response object
 * @param {string} message - Error message
 * @returns {Object} Express response
 */
const sendUnauthorized = (res, message = 'Unauthorized') => {
  return sendError(res, message, 401, 'UNAUTHORIZED');
};

/**
 * Send forbidden error (403)
 * @param {Object} res - Express response object
 * @param {string} message - Error message
 * @returns {Object} Express response
 */
const sendForbidden = (res, message = 'Forbidden') => {
  return sendError(res, message, 403, 'FORBIDDEN');
};

/**
 * Send not found error (404)
 * @param {Object} res - Express response object
 * @param {string} message - Error message
 * @returns {Object} Express response
 */
const sendNotFound = (res, message = 'Resource not found') => {
  return sendError(res, message, 404, 'NOT_FOUND');
};

/**
 * Send conflict error (409)
 * @param {Object} res - Express response object
 * @param {string} message - Error message
 * @returns {Object} Express response
 */
const sendConflict = (res, message = 'Resource already exists') => {
  return sendError(res, message, 409, 'CONFLICT');
};

/**
 * Send too many requests error (429)
 * @param {Object} res - Express response object
 * @param {string} message - Error message
 * @returns {Object} Express response
 */
const sendTooManyRequests = (res, message = 'Too many requests') => {
  return sendError(res, message, 429, 'TOO_MANY_REQUESTS');
};

/**
 * Create pagination object
 * @param {number} page - Current page
 * @param {number} limit - Items per page
 * @param {number} total - Total items
 * @returns {Object} Pagination object
 */
const createPagination = (page, limit, total) => {
  const totalPages = Math.ceil(total / limit);

  return {
    page: parseInt(page, 10),
    limit: parseInt(limit, 10),
    total,
    totalPages,
    hasNext: page < totalPages,
    hasPrev: page > 1,
  };
};

module.exports = {
  sendSuccess,
  sendError,
  sendCreated,
  sendValidationError,
  sendUnauthorized,
  sendForbidden,
  sendNotFound,
  sendConflict,
  sendTooManyRequests,
  createPagination,
};
