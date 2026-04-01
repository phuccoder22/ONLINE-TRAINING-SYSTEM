/**
 * Standard Response Utility (Day 9 Standard)
 */

/**
 * @description Gửi phản hồi thành công (200, 201...)
 * @param {Object} res - Express response object
 * @param {Object|Array} data - Dữ liệu trả về
 * @param {string} message - Thông báo thành công
 * @param {number} statusCode - HTTP status code
 */
const sendSuccess = (res, data, message = 'Success', statusCode = 200) => {
  return res.status(statusCode).json({
    status: 'success',
    message,
    data,
  });
};

/**
 * @description Gửi phản hồi lỗi (400, 401, 404, 409, 500...)
 * @param {Object} res - Express response object
 * @param {string} message - Thông báo lỗi
 * @param {number} statusCode - HTTP status code
 * @param {Array} violations - Danh sách chi tiết lỗi (Day 8 Validation)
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
