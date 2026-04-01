const { body, validationResult } = require('express-validator');
const { sendError } = require('../utils/response');

/**
 * @description Validator cho luồng Đăng ký (Register) (Day 8 Standard)
 * @param {Array} req - Chứa các quy tắc kiểm tra body
 * @returns {void} Gọi next() nếu hợp lệ hoặc trả về 400 Bad Request
 */
const validateRegister = [
  body('full_name').notEmpty().withMessage('Full name is required'),
  body('email').isEmail().withMessage('Invalid email format'),
  body('password')
    .isLength({
      min: 6,
    })
    .withMessage('Password must be at least 6 characters long'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      // Chuyển đổi lỗi sang violations (Day 8)
      const violations = errors.array().map((err) => ({
        field: err.path,
        message: err.msg,
      }));
      return sendError(res, 'Validation failed', 400, violations);
    }
    next();
  },
];

/**
 * @description Validator cho luồng Đăng nhập (Login) (Day 8 Standard)
 */
const validateLogin = [
  body('email').isEmail().withMessage('Invalid email format'),
  body('password').notEmpty().withMessage('Password is required'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const violations = errors.array().map((err) => ({
        field: err.path,
        message: err.msg,
      }));
      return sendError(res, 'Validation failed', 400, violations);
    }
    next();
  },
];

module.exports = {
  validateRegister,
  validateLogin,
};
