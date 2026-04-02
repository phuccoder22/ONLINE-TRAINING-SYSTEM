const nodemailer = require('nodemailer');
const logger = require('./logger');
require('dotenv').config();

/*
 * ==========================================
 * ĐOẠN 1: CẤU HÌNH TRANSPORTER (BỘ CHUYỂN PHÁT)
 * ==========================================
 * - Ý nghĩa: Giống như việc bạn kết nối với tổng đài bưu điện, Node.js cần 1 kênh liên lạc (SMTP) để đẩy thư ra ngoài internet.
 * - Tại sao có: Nếu không cấu hình, Nodemailer không biết dùng server nào, cổng nào và tài khoản nào để gửi đi.
 * - Dùng để làm gì: Tạo ra biến `transporter` - đối tượng đại diện cho đường ống nối từ Server của ta lên server của SendGrid.
 */
const transporter = nodemailer.createTransport({
  host: 'smtp.sendgrid.net', // Máy chủ SMTP của SendGrid.
  port: 587, // Port an toàn và phổ biến nhất (TLS), thay vì dùng cổng 25 thường bị các nhà cung cấp internet chặn.
  auth: {
    user: 'apikey', // Bắt buộc là text "apikey" (quy luật riêng của SendGrid khi dùng SMTP).
    pass: process.env.SENDGRID_API_KEY, // Tại sao không gõ thẳng password vào đây? Để tránh đẩy lộ mật khẩu lên GitHub. Dùng biến môi trường (ENV) là chuẩn bảo mật tối thượng.
  },
});

/*
 * ==========================================
 * ĐOẠN 2: HÀM GỬI EMAIL CHÍNH (SEND OTP EMAIL)
 * ==========================================
 * - Ý nghĩa: Đóng gói quá trình gửi 1 lá thư hoàn chỉnh bao gồm Người gửi, Người nhận, Chủ đề và Định dạng HTML.
 * - Tại sao có: Để có thể gọi sử dụng đi sử dụng lại ở bất kỳ đâu (như trong hàm đăng ký, hoặc hàm yêu cầu gửi lại OTP).
 * - Dùng để làm gì: Thực thi hành động gửi và trả về kết quả (thành công hoặc báo lỗi).
 */
const sendOtpEmail = async (toEmail, otpCode) => {
  try {
    // 1. Chuẩn bị nội dung thư
    const mailOptions = {
      from: `"Hệ Thống LMS" <${process.env.SENDGRID_SENDER_EMAIL}>`, // Tại sao cần khai báo: Chống bị đánh dấu là thư rác (Spam). Email gửi đi phải là email đã đăng ký xác minh với SendGrid.
      to: toEmail,
      subject: 'Xác thực tài khoản (Mã OTP)',
      // Tại sao dùng HTML mà không dùng Text tĩnh: HTML giúp tạo trải nghiệm UI/UX tốt, số OTP to rõ, tạo niềm tin cho người dùng khi xem mail.
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
          <h2 style="color: #2c3e50; text-align: center;">XÁC THỰC TÀI KHOẢN</h2>
          <p>Chào bạn,</p>
          <p>Dưới đây là mã xác thực (OTP) của bạn. Hệ thống yêu cầu bước này để chắc chắn email của bạn là thật (không phải bot spam).</p>
          <div style="text-align: center; margin: 30px 0;">
            <span style="display: inline-block; font-size: 28px; font-weight: bold; color: #fff; background-color: #3498db; padding: 12px 24px; border-radius: 4px; letter-spacing: 4px;">
              ${otpCode}
            </span>
          </div>
          <p style="color: #e74c3c;"><strong>Lưu ý:</strong> Mã này tự hủy sau 5 phút để tránh rủi ro bảo mật (OTP Theft).</p>
        </div>
      `,
    };

    // 2. Tiến hành Gửi thư
    // Dùng 'await' vì việc gửi mail ra máy chủ quốc tế tốn thời gian (vài trăm mili-giây), cần đợi kết quả chứ không được chạy lướt qua.
    const info = await transporter.sendMail(mailOptions);
    
    // Ghi Log: Để người quản trị backend có thể theo dõi xem hôm nay có bao nhiêu email gửi thành công (rất quan trọng khi maintain)
    logger.info(`Đã gửi email OTP thành công đến ${toEmail}`);
    return info;

  } catch (error) {
    // Ghi lỗi: Nếu SendGrid sập, hoặc hết tiền, API Key sai, console sẽ in ra để Dev fix lỗi ngay lập tức.
    logger.error(`Lỗi khi gửi email qua SendGrid tới ${toEmail}: ${error.message}`);
    throw error; // Ném lỗi này ngược lại để Controller xử lý (trả báo lỗi 500 cho người dùng biết).
  }
};

module.exports = {
  sendOtpEmail,
};
