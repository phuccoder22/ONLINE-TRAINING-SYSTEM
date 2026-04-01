const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/user.model');
const { sendSuccess, sendError } = require('../utils/response');
require('dotenv').config();

/**
 * @description Đăng ký người dùng mới vào hệ thống
 * @route POST /auth/register
 * @access Public
 * @param {Object} req - Express request object
 * @param {Object} req.body - Dữ liệu đăng ký {full_name, email, password}
 * @param {Object} res - Express response object
 * @returns {Promise<Object>} Trả về thông tin UserDTO (Day 8 Standard)
 */
const register = async (req, res) => {
  const { full_name, email, password } = req.body;

  try {
    // Kiểm tra email trùng (Day 9 - 409 Conflict)
    const existingUser = await User.findOne({
      where: {
        email,
      },
    });
    if (existingUser) {
      return sendError(res, 'Email already exists', 409);
    }

    // Băm mật khẩu (Day 14)
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    // Lưu User
    const user = await User.create({
      full_name,
      email,
      password_hash,
    });

    // Trả về DTO (Lọc password_hash - Day 8)
    const userDTO = {
      id: user.id,
      full_name: user.full_name,
      email: user.email,
      role_id: user.role_id,
    };
    return sendSuccess(res, userDTO, 'User registered successfully', 201);
  } catch (err) {
    return sendError(res, 'Internal server error', 500);
  }
};

/**
 * @description Xác thực người dùng và cấp Token JWT
 * @route POST /auth/login
 * @access Public
 * @param {Object} req - Express request object
 * @param {Object} req.body - {email, password}
 * @param {Object} res - Express response object
 * @returns {Promise<Object>} Trả về Token và thông tin User cơ bản
 */
const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({
      where: {
        email,
      },
    });
    if (!user) {
      return sendError(res, 'Invalid email or password', 401);
    }

    // So sánh mật khẩu băm (Day 14)
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return sendError(res, 'Invalid email or password', 401);
    }

    // Tạo Token JWT (Day 14)
    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role_id: user.role_id,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRES_IN,
      }
    );

    const userDTO = {
      id: user.id,
      full_name: user.full_name,
      token,
    };
    return sendSuccess(res, userDTO, 'Login successful');
  } catch (err) {
    return sendError(res, 'Internal server error', 500);
  }
};

/**
 * @description Lấy thông tin cá nhân của người dùng hiện tại (Current User)
 * @route GET /auth/me
 * @access Private (Requires JWT)
 * @param {Object} req - Express request object (Chứa req.user từ middleware)
 * @param {Object} res - Express response object
 * @returns {Promise<Object>} Trả về UserDTO
 */
const getMe = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);
    if (!user) {
      return sendError(res, 'User not found', 404);
    }

    const userDTO = {
      id: user.id,
      full_name: user.full_name,
      email: user.email,
      role_id: user.role_id,
    };
    return sendSuccess(res, userDTO, 'Profile fetched successfully');
  } catch (err) {
    return sendError(res, 'Internal server error', 500);
  }
};

module.exports = {
  register,
  login,
  getMe,
};
