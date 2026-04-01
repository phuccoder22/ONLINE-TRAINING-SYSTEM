const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User, UserAuth } = require('../models');
const sequelize = require('../config/database');
const { sendSuccess, sendError } = require('../utils/response');
const logger = require('../utils/logger');
require('dotenv').config();

/**
 * @description Register User (V2: Split Tables + Transactions)
 * @route POST /auth/register
 */
const register = async (req, res) => {
  const { full_name, email, password } = req.body;
  const transaction = await sequelize.transaction();

  try {
    const existingUser = await User.findOne({
      where: {
        email,
      },
    });
    if (existingUser) {
      logger.warn(`Register attempt failed: Email ${email} already exists.`);
      return sendError(res, 'Conflict', 409, [
        {
          field: 'email',
          message: 'Email already exists',
        },
      ]);
    }

    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    // 1. Create Profile in 'users' table
    const newUser = await User.create(
      {
        full_name,
        email,
      },
      {
        transaction,
      }
    );

    // 2. Create Credentials in 'user_auth' table
    await UserAuth.create(
      {
        user_id: newUser.id,
        password_hash,
      },
      {
        transaction,
      }
    );

    await transaction.commit();

    const userDTO = {
      id: newUser.id,
      full_name: newUser.full_name,
      email: newUser.email,
    };
    logger.info(`User registered successfully: ${email}`);
    return sendSuccess(res, userDTO, 'User registered successfully', 201);
  } catch (err) {
    await transaction.rollback();
    logger.error(`Register Transaction Error: ${err.message}`);
    return sendError(res, 'Internal server error', 500);
  }
};

/**
 * @description Login User (V2: Join Tables + Logging)
 */
const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({
      where: {
        email,
      },
      include: [
        {
          model: UserAuth,
          as: 'auth',
        },
      ],
    });

    if (!user || !user.auth) {
      logger.warn(`Login attempt failed: User ${email} not found.`);
      return sendError(res, 'Invalid email or password', 401);
    }

    const isMatch = await bcrypt.compare(password, user.auth.password_hash);
    if (!isMatch) {
      logger.warn(`Login attempt failed: Wrong password for ${email}.`);
      return sendError(res, 'Invalid email or password', 401);
    }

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

    logger.info(`User logged in: ${email}`);
    return sendSuccess(res, {
      id: user.id,
      full_name: user.full_name,
      token,
    });
  } catch (err) {
    logger.error(`Login Error: ${err.message}`);
    return sendError(res, 'Internal server error', 500);
  }
};

/**
 * @description Get Current Profile (V2: DTO mapping)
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
    return sendSuccess(res, userDTO);
  } catch (err) {
    logger.error(`Profile Fetch Error: ${err.message}`);
    return sendError(res, 'Internal server error', 500);
  }
};

module.exports = {
  register,
  login,
  getMe,
};
