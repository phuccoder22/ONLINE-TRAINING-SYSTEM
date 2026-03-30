/**
 * Utility: Chuẩn hóa JSON response cho toàn bộ API
 */

const sendSuccess = (res, data, message = 'Success', statusCode = 200) => {
  return res.status(statusCode).json({
    status: 'success',
    message,
    data,
  });
};

const sendError = (res, message = 'Internal server error', statusCode = 500, violations = []) => {
  const body = {
    status: 'error',
    message,
  };
  if (violations && violations.length > 0) {
    body.violations = violations;
  }
  return res.status(statusCode).json(body);
};

module.exports = { sendSuccess, sendError };
