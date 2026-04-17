const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const bcrypt = require('bcryptjs');

/**
 * User Model - Định nghĩa cấu trúc bảng người dùng trong Database.
 * 
 * PHẦN 3: LƯU TRỮ NGƯỜI DÙNG (USER MODEL)
 * 
 * Ý nghĩa: Đây là đại diện cho bảng 'users' trong PostgreSQL. Nó chịu trách nhiệm 
 * định nghĩa các thuộc tính của người dùng và các logic liên quan trực tiếp đến dữ liệu (như hash mật khẩu).
 * 
 * Tại sao đặt ở đây: Model là trái tim của ứng dụng dựa trên dữ liệu. 
 * Việc đặt logic hash mật khẩu vào 'Hook' của Model đảm bảo mật khẩu luôn được hash 
 * dù người dùng được tạo từ bất kỳ đâu (API, Script, Seed dữ liệu).
 */
const User = sequelize.define('User', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true,
    }
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  role: {
    type: DataTypes.ENUM('admin', 'instructor', 'student'),
    defaultValue: 'student',
  }
});

/**
 * Hook beforeCreate: Tự động hash mật khẩu trước khi lưu vào DB.
 * Rationale: Hacker không thể đọc được mật khẩu ngay cả khi chiếm được database (Salted Hashing).
 */
User.beforeCreate(async (user) => {
  if (user.password) {
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(user.password, salt);
  }
});

User.beforeUpdate(async (user) => {
  if (user.changed('password')) {
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(user.password, salt);
  }
});

/**
 * Phương thức kiểm tra mật khẩu hợp lệ (Instance Method)
 * Rationale: Việc so sánh mật khẩu hash phải sử dụng bcrypt.compare 
 * để chống lại các cuộc tấn công Timing Attack.
 */
User.prototype.isValidPassword = async function(password) {
  return await bcrypt.compare(password, this.password);
};

module.exports = User;
