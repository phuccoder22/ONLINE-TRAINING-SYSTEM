const jwt = require('jsonwebtoken');
const User = require('../models/User');
const BlacklistedToken = require('../models/BlacklistedToken');
const logger = require('../utils/logger');

/**
 * AuthService - Tầng xử lý nghiệp vụ xác thực (Business Logic Layer)
 * 
 * Ý nghĩa: Đây là nơi tập trung toàn bộ logic xử lý liên quan đến người dùng: 
 * Từ việc đăng ký, kiểm tra thông tin đăng nhập đến quản lý vòng đời của Token.
 * 
 * Phạm vi: Phục vụ cho các API Controller liên quan đến Authentication.
 * 
 * Tại sao đặt ở đây: Tách biệt logic nghiệp vụ khỏi tầng Route giúp code dễ kiểm thử (Unit Test) 
 * và có thể tái sử dụng ở nhiều nơi khác nhau trong ứng dụng không chỉ trong API.
 */
class AuthService {
  /**
   * Đăng ký người dùng mới
   * Rationale: Kiểm tra sự tồn tại của email trước khi tạo mới để tránh trùng lặp dữ liệu.
   * Chú thích: Mật khẩu sẽ tự động được hash bằng Bcrypt thông qua hooks trong User Model (đảm bảo tính bảo mật).
   */
  async register(userData) {
    try {
      const { email, password, role } = userData;
      
      const existingUser = await User.findOne({ where: { email } });
      if (existingUser) {
        throw new Error('User already exists');
      }

      // Tạo người dùng mới trong DB. 
      // User.create sẽ kích hoạt logic hash password đã cài đặt trong Model.
      const user = await User.create({ email, password, role });
      
      logger.info('User registered successfully', { userId: user.id, email: user.email });
      
      return {
        id: user.id,
        email: user.email,
        role: user.role
      };
    } catch (error) {
      logger.error('Registration error', { error: error.message });
      throw error;
    }
  }

  /**
   * Đăng nhập người dùng
   * Rationale: Xác thực kép (Email tồn tại + So khớp mật khẩu đã hash).
   * Tại sao dùng Bcrypt: Bcrypt được thiết kế để chống lại tấn công brute-force nhờ vào "Slow hashing" và vòng Salt.
   */
  async login(email, password) {
    try {
      const user = await User.findOne({ where: { email } });
      
      // Kiểm tra user có tồn tại và password có đúng không
      if (!user || !(await user.isValidPassword(password))) {
        throw new Error('Invalid email or password');
      }

      // Nếu hợp lệ, sinh mã JWT để user truy cập các tài nguyên khác
      const token = this.generateToken(user.id, user.role);
      
      logger.info('User logged in successfully', { userId: user.id });
      
      return {
        user: {
          id: user.id,
          email: user.email,
          role: user.role
        },
        token
      };
    } catch (error) {
      logger.warn('Login failure', { email, error: error.message });
      throw error;
    }
  }

  /**
   * Sinh JWT token
   * Design Decision: Token có thời hạn 1h (ngắn) để tăng tính bảo mật. 
   * Payload chứa ID và Role để phục vụ việc phân quyền (RBAC).
   */
  generateToken(id, role) {
    const payload = { id, role };
    const secret = process.env.JWT_SECRET;
    const options = { expiresIn: '1h' };
    return jwt.sign(payload, secret, options);
  }

  /**
   * Vô hiệu hóa token (Logout)
   * Bước 4: Lưu token vào PostgreSQL blacklist
   * Rationale: JWT là stateless, không thể "xóa" từ server. 
   * Giải pháp là lưu token vào một danh sách đen trong DB để kiểm tra ở bước Middleware.
   */
  async addToBlacklist(token) {
    try {
      const decoded = jwt.decode(token);
      // Tính toán thời gian hết hạn để DB có thể tự động dọn dẹp (nếu cần trong tương lai)
      const expiresAt = decoded && decoded.exp ? new Date(decoded.exp * 1000) : new Date(Date.now() + 3600 * 1000);
      
      await BlacklistedToken.create({
        token,
        expiresAt
      });
      
      logger.info('Token blacklisted (Logout)', { tokenSnippet: token.substring(0, 10) });
    } catch (error) {
      logger.error('Blacklist error', { error: error.message });
      throw error;
    }
  }

  /**
   * Kiểm tra token có bị vô hiệu hóa chưa
   * Phạm vi: Được gọi bởi verifyToken middleware.
   */
  async isBlacklisted(token) {
    try {
      const found = await BlacklistedToken.findOne({ where: { token } });
      return !!found;
    } catch (error) {
      logger.error('Blacklist check error', { error: error.message });
      return false;
    }
  }
}

module.exports = new AuthService();
