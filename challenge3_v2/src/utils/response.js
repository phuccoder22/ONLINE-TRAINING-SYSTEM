/**
 * Standard Response Utility (Day 9 Standard V2)
 */

const sendSuccess = (res, data, message = 'Success', statusCode = 200) => {
  return res.status(statusCode).json({
    status: 'success',
    message,
    data,
  });
};

/**
 * @description Standard Error Response with violations support
 * @param {Object} res - Express response
 * @param {string} message - Error message
 * @param {number} statusCode - HTTP Status code
 * @param {Array} violations - List of violation objects {field, message}
 */
const sendError = (res, message, statusCode = 500, violations = []) => {
  const response = {
    status: 'error',
    message,
  };

  if (violations.length > 0) {
    response.violations = violations;
  }

  return res.status(statusCode).json(response);
};

module.exports = {
  sendSuccess,
  sendError,
};
