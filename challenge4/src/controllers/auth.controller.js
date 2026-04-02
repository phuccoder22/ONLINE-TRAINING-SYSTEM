const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User, UserAuth } = require('../models');
const sequelize = require('../config/database');
const { sendSuccess, sendError } = require('../utils/response');
const logger = require('../utils/logger');
const { sendOtpEmail } = require('../utils/mail.service');
require('dotenv').config();

/*
 * ==========================================
 * HELPER: TẠO MÃ OTP NGẪU NHIÊN
 * ==========================================
 * - Ý nghĩa: Sinh ra 1 chuỗi ngẫu nhiên dài chính xác 6 ký tự số.
 * - Tại sao có: Việc đảm bảo OTP luôn ra 6 số (không bị tự rút ngắn thành 5 số nếu dính số 0 đầu) giúp UI app/frontend đắp ô nhập liệu chính xác.
 * - Dùng để làm gì: Công thức (100000 + random * 900000) đảm bảo luôn ra một số nằm trong khoảng 100000 đến 999999.
 */
const generateOtp = () => Math.floor(100000 + Math.random() * 900000).toString();

/**
 * @description Register User (Tạo tài khoản + Tạo & Gửi OTP)
 * @route POST /auth/register
 */
const register = async (req, res) => {
  const { full_name, email, password } = req.body;
  const transaction = await sequelize.transaction();

  try {
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      logger.warn(`Register attempt failed: Email ${email} already exists.`);
      return sendError(res, 'Conflict', 409, [{ field: 'email', message: 'Email already exists' }]);
    }

    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    /*
     * ==========================================
     * KHỞI TẠO MÃ OTP KHI ĐĂNG KÝ
     * ==========================================
     * - Ý nghĩa: Chuẩn bị 2 tham số: Mã code để gởi đi, và Mã thời gian hết hạn để so khớp sau này.
     * - Tại sao có: Ngay khi User vừa đăng ký, tài khoản đang ở trạng thái 'PENDING'. Bạn bắt buộc phải cấp thẻ xác minh cho họ.
     */
    const otpCode = generateOtp();
    const otpExpiry = new Date(Date.now() + 5 * 60 * 1000); // Lấy lúc này + (5 phút * 60 giây * 1000 ms)

    // 1. Tạo bản ghi Profile (Mặc định status 'PENDING')
    const newUser = await User.create({ full_name, email }, { transaction });

    // 2. Tạo bản ghi Auth kèm theo OTP vào DB
    await UserAuth.create({
      user_id: newUser.id,
      password_hash,
      otp_code: otpCode,     // Ghi thẳng vào database (bảng: user_auth)
      otp_expiry: otpExpiry  // Ghi mốc hết hạn
    }, { transaction });

    await transaction.commit(); // Phải commit xong thì dữ liệu trên DB mới lưu thực sự!

    /*
     * ==========================================
     * TIẾN HÀNH BƯỚC GỬI EMAIL NỀN (BACKGROUND JOB HOẶC TRY-CATCH NỘI BỘ)
     * ==========================================
     * - Ý nghĩa: Việc gửi email là một tác vụ giao tiếp mạng (network I/O) nên sẽ có khả năng chết nghẽn/timeout.
     * - Tại sao có try/catch nội bộ: Nếu gửi email lỗi (SendGrid chết), hệ thống VẪN BÁO ĐĂNG KÝ THÀNH CÔNG, cho phép user dùng tính năng "Resend OTP" thay vì phải bắt họ điền form đăng ký từ con số 0.
     * - Quy tắc bảo mật: Tuyệt đối KHÔNG logger.info(otpCode) ra log text, hacker xâm nhập server đọc file log là lấy được toàn quyền.
     */
    logger.info(`Đang tiến hành gửi email xác thực OTP cho user: ${email}`);
    try {
      await sendOtpEmail(email, otpCode);
    } catch (mailError) {
      logger.error(`Không thể gửi mail ngay lập tức cho ${email}`); // Chỉ log báo lỗi server, tuyệt đối không tiết lộ nội dung Code!
    }

    const userDTO = {
      id: newUser.id,
      full_name: newUser.full_name,
      email: newUser.email,
    };
    
    return sendSuccess(res, userDTO, 'User registered successfully. Please check your email for OTP.', 201);
  } catch (err) {
    await transaction.rollback();
    logger.error(`Register Transaction Error: ${err.message}`);
    return sendError(res, 'Internal server error', 500);
  }
};

/**
 * @description API Để Gửi Lại Mã OTP
 * @route POST /auth/send-otp
 */
/*
 * ==========================================
 * CHỨC NĂNG SEND OTP (RESEND OTP)
 * ==========================================
 * - Ý nghĩa: Cung cấp nút "Gửi lại mã" trên giao diện FrontEnd cho những người lỡ làm rơi mail hoặc mã hết hạn.
 * - Dùng để làm gì: Gọi API này để reset đè 1 dòng data mã mới + gia hạn thẻ thời gian 5 phút.
 */
const sendOtp = async (req, res) => {
  const { email } = req.body;

  try {
    // 1. Kiểm tra Email xem có tồn tại hay không
    const user = await User.findOne({
      where: { email },
      include: [{ model: UserAuth, as: 'auth' }]
    });

    // - Tại sao có: Tránh việc User truyền vào Postman 1 email vớ vẩn rác bừa ngoài đời bắt con server đi spam mail chùa.
    if (!user) {
      return sendError(res, 'Validation Error', 400, [{ field: 'email', message: 'Email does not exist' }]);
    }

    // - Tại sao có: Nếu tk đã 'ACTIVE' rồi, chặn ngay, không cho thao tác OTP rườm rà dư thừa.
    if (user.status === 'ACTIVE') {
      return sendError(res, 'User is already verified', 400);
    }

    // 2. Tạo mã mới
    const otpCode = generateOtp();
    const otpExpiry = new Date(Date.now() + 5 * 60 * 1000);

    // 3. Update thẳng mã mới này xuống Database (đúng field otp_code và otp_expiry trên bảng user_auth)
    await UserAuth.update(
      { otp_code: otpCode, otp_expiry: otpExpiry },
      { where: { user_id: user.id } }
    );

    // 4. Bắt đầu gửi email
    logger.info(`Đang tiến hành gửi lại email xác thực OTP cho user: ${email}`);
    await sendOtpEmail(email, otpCode);

    return sendSuccess(res, null, 'A new OTP has been sent to your email.');
  } catch (err) {
    logger.error(`Send OTP Error: ${err.message}`);
    return sendError(res, 'Error while generating OTP or sending email', 500);
  }
};

/**
 * @description API Xác thực OTP (Kích hoạt khóa tài khoản)
 * @route POST /auth/verify-otp
 */
/*
 * ==========================================
 * CHỨC NĂNG 3: VERIFY OTP (XÁC MINH VÀ MỞ KHÓA)
 * ==========================================
 * - Ý nghĩa: Giống con dấu chứng nhận "Email này là email chính chủ đang sống".
 * - Tại sao có: Nếu không có rào cản này, Bot tự động điền Account với hàng triệu Mail rác (Fake Email) sẽ lấp đầy Database, gây tốn băng thông, thậm chí phá sập hệ thống (DDoS). 
 * - Dùng để làm gì: Chuyển Status tài khoản PENDING -> ACTIVE để thả cửa cho người dùng truy cập trang chủ.
 */
const verifyOtp = async (req, res) => {
  const { email, otp_code } = req.body;

  try {
    /*
     * 1. Kiểm tra Email có tồn tại?
     * - Tại sao có: Loại bỏ ngay những người dùng truyền một cái email ma trên trời rơi xuống.
     * - Dùng để làm gì: Tải sẵn ra dữ liệu `user` và cả bảng con `auth` chứa mật khẩu/OTP để bước sau so khớp.
     */
    const user = await User.findOne({
      where: { email },
      include: [{ model: UserAuth, as: 'auth' }]
    });

    if (!user) {
      return sendError(res, 'Validation Error', 400, [{ field: 'email', message: 'Email does not exist' }]);
    }

    // Nếu họ vọc API Postman gửi nhiều lần, hệ thống sẽ chặn tránh làm tốn tài nguyên Update DB vô bổ
    if (user.status === 'ACTIVE') {
      return sendError(res, 'Validation Error', 400, [{ field: 'email', message: 'User is already verified' }]);
    }

    /*
     * 2. Bắt đầu So Khớp 2 Điều kiện Tiên Quyết
     * Điều kiện Xét Mã: Tại sao có? Để xem mã họ gõ trên máy điện thoại có giống mã ta chép vào Database lúc nãy không. Ngôn ngữ "Khớp lệnh".
     */
    if (user.auth.otp_code !== otp_code) {
      logger.warn(`Verify OTP failed: Wrong code for ${email}`);
      return sendError(res, 'Validation Error', 400, [{ field: 'otp_code', message: 'Invalid OTP code' }]);
    }

    /*
     * Điều kiện Thời hạn (Expiry): 
     * - Ý nghĩa: Lấy móc thời gian lúc người dùng Bấm Nút Submit (new Date()) đem so cân nặng với Cái Mốc Hẹn trước trong DB.
     * - Tại sao có: Nếu lấy mã cũ cách đây 2 ngày mang ra dùng, mã đó không còn ý nghĩa sở hữu real-time (tức thời) nên tính là Vi Phạm!
     */
    if (new Date() > new Date(user.auth.otp_expiry)) {
      logger.warn(`Verify OTP failed: Expired code for ${email}`);
      return sendError(res, 'Validation Error', 400, [{ field: 'otp_code', message: 'OTP has expired' }]);
    }

    /*
     * 3. Hành động Kích hoạt và Trọn Thù (Khóa bảo vệ đa tầng Transaction)
     * - Ý nghĩa: Trói chặt việc Cập nhật Status và Việc Xóa dòng OTP thành 1 Nhánh Cây duy nhất.
     * - Tại sao có: Rất nhiều trường hợp bị rớt mạng giữa chừng, Status chuyển thành ACTIVE nhưng OTP chứa rớt! Transaction đảm bảo 1 là Đổi hoàn toàn, 2 là Chết (không lưu gì). 
     */
    const transaction = await sequelize.transaction();
    try {
      // Dùng làm gì: Bẻ khoá còng PENDING
      await User.update({ status: 'ACTIVE' }, { where: { id: user.id }, transaction });
      
      // Tại sao phải Đặt NULL làm xóa OTP: Phòng Chống Tấn công OTP Replay (tức là hacker copy y chang cái email lấy trộm cục token xác thực 2 lần).
      await UserAuth.update({ otp_code: null, otp_expiry: null }, { where: { user_id: user.id }, transaction });
      
      await transaction.commit(); // Thành công 100%, ghi lên đĩa cứng.
    } catch (dbErr) {
      await transaction.rollback(); // Hủy hết trả lại sạch trơn.
      throw dbErr;
    }

    logger.info(`Xác thực tài khoản thành công: ${email}`);
    // Phản hồi gửi về App Điện Thoại dưới dạng JSON siêu chuẩn
    return sendSuccess(res, null, 'Account successfully verified. You can now login.', 200);

  } catch (err) {
    logger.error(`Verify OTP Error: ${err.message}`);
    return sendError(res, 'Internal server error', 500);
  }
};

/**
 * @description Login User
 */
/*
 * ==========================================
 * CẬP NHẬT CHỨC NĂNG LOGIN CHẶN OTP
 * ==========================================
 * - Ý nghĩa: Giữ cửa, phát thẻ JWT Token.
 * - Tại sao có update mới này: Ở Version cũ (Challenge 3), Cứ có đúng mật khẩu là cho Vượt Tường. Giờ phải thêm "Giấy chứng nhận y tế" (Status = ACTIVE).
 */
const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({
      where: { email },
      include: [{ model: UserAuth, as: 'auth' }],
    });

    if (!user || !user.auth) {
      logger.warn(`Login attempt failed: User ${email} not found.`);
      return sendError(res, 'Invalid email or password', 401);
    }

    /*
     * Vòng phòng thủ Status PENDING:
     * - Dùng để làm gì: Chặn bất cứ ông nào khai báo láo tên người khác trên Register mà chưa cầm được chìa khóa vào Hòm mail của khổ chủ. 
     * - Từ chối trả 403 Forbidden: Cấm truy cập tuyệt đối.
     */
    if (user.status !== 'ACTIVE') {
      logger.warn(`Login attempt blocked: User ${email} is 'PENDING'.`);
      return sendError(res, 'Account is not verified. Please check your email for OTP.', 403);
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
      { expiresIn: process.env.JWT_EXPIRES_IN }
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
 * @description Get Current Profile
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
      status: user.status
    };
    return sendSuccess(res, userDTO);
  } catch (err) {
    logger.error(`Profile Fetch Error: ${err.message}`);
    return sendError(res, 'Internal server error', 500);
  }
};

module.exports = {
  register,
  sendOtp,
  verifyOtp,
  login,
  getMe,
};
