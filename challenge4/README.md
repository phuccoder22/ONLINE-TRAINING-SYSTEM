# 🌟 Challenge 4: Hệ thống Xác thực OTP (Email Verification)

Chào mừng bạn đến với **Challenge 4**. Qua thử thách này, bạn đã tự tay cấu trúc thành công một quy trình xác thực cực kỳ an toàn bằng Mã OTP thông qua hệ thống Gửi Email tự động y hệt như các nền tảng thật! 🚀

Tài liệu này sẽ hướng dẫn bạn từ bước cấu hình cho đến thao tác Test API một cách thân thiện và dễ hiểu nhất. Nào, chúng ta cùng bắt đầu!

---

## 🛠️ Phần 1: Chuẩn bị trang bị (Cấu hình hệ thống)

Trước khi bắt xe chạy, chúng ta cần đổ xăng! Trong tính năng gửi Mail, "xăng" ở đây chính là bộ API Key của nền tảng **SendGrid**.

1. **Bước 1:** Đảm bảo bạn đang đứng trong thư mục `challenge4`. Mở file `.env` lên.
2. **Bước 2:** Nhập các thông tin sau (nếu chưa có):
   ```env
   # Database (Cái này quá quen thuộc rùi nha)
   DB_NAME=lms_db
   DB_USER=postgres
   DB_PASS=root...

   # Phần Quan Trọng Nhất Để Gửi Mail:
   SENDGRID_API_KEY=SG.xxxxxxxxxxxxxxxxxx
   SENDGRID_SENDER_EMAIL=email-cua-ban@gmail.com
   ```
   *Mẹo nhỏ:* API_KEY của SendGrid lúc nào cũng bắt đầu bằng chữ `SG.`. Đừng để mất dẫu chấm nhé!

3. **Bước 3:** Cài đặt các 'bánh xe' bằng lệnh:
   ```bash
   npm install
   ```

4. **Bước 4:** Bật máy chủ bằng lệnh:
   ```bash
   node server.js
   ```
   (Thấy dòng chữ `Database connected` là bạn đã sẵn sàng!)

---

## 🧪 Phần 2: Hướng dẫn Test Dành cho Người Mới

Làm sao để biết Code mình xịn? Chúng ta cần Đóng Vai một người dùng thật sử dụng **Postman**. Hãy làm theo từng bước chậm rãi sau:

### Kịch bản 1: Đăng ký & Nhận mã OTP trong nháy mắt
1. Mở Postman, chọn Method kết nối là **POST**.
2. Nhập thanh địa chỉ url: `http://localhost:3000/auth/register`
3. Qua tab **Body** > Chọn **raw** dạng **JSON**. Viết như vầy:
   ```json
   {
       "full_name": "Nguyen Van A",
       "email": "dien-email-thật-cua-bạn-vao-đây-để-nhan@gmail.com",
       "password": "Password123!"
   }
   ```
4. 🔥 Bấm nút **SEND**. 
   > Kết quả mong đợi: Bạn nhận được thông báo HTTP `201 Created` và dòng chữ `"User registered successfully. Please check your email for OTP."`
5. Chạy nhanh vào Hộp thư Email bạn vừa điền. Sẽ có một giao diện HTML tuyệt đẹp văng vào, nổi bật ở giữa là **6 chữ số OTP**.

### Kịch bản 2: Vượt Ải Xác Thực (Verify OTP)
Lúc này tài khoản đang bị còng tay ở trạng thái `PENDING`. Sẽ không thể đăng nhập! Hãy gỡ còng:
1. Mở Tap mới trong Postman, tạo một **POST** request chỏ tới: `http://localhost:3000/auth/verify-otp`
2. Tạo Body nguyên liệu (nhớ thay cục mã `123456` bằng mã thật bạn nhận được):
   ```json
   {
       "email": "dien-email-cua-bạn@gmail.com",
       "otp_code": "123456"
   }
   ```
3. 🔥 Bấm nút **SEND**. 
   > Kết quả mong đợi: Tèn ten! Nếu quá 5 phút thì bị mắng là rác, nếu điền đúng thì chả chừa `Account successfully verified. You can now login.`. Tài khoản giờ đã lên mode `ACTIVE`!

### Kịch bản 3: Tận Hưởng Thành Quả Đăng Nhập
Tài khoản đã gỡ còng, thử login thôi:
1. Tạo request **POST** tới `http://localhost:3000/auth/login`
2. Body dọn cỗ quen thuộc:
   ```json
   {
       "email": "dien-email-cua-bạn@gmail.com",
       "password": "Password123!"
   }
   ```
3. 🔥 Bấm **SEND**. Bạn sẽ nhận được `token` và thông tin User. 

---

### Kịch Bản Mở Rộng: Lỡ Tay Xoá Mail Thì Sao? (Resend OTP)
Cuộc sống ai cũng có lúc sai lầm. App của ta cho phép xin lại mã!
1. Gửi **POST** tới `http://localhost:3000/auth/send-otp`
2. Cung cấp lại `email`:
   ```json
   {
       "email": "dien-email-cua-bạn@gmail.com"
   }
   ```
3. 🔥 Bấm **SEND**. Chạy vào hộp thư lượm mã mới về làm lại Kịch bản 2 nhé.

***

**🎉 TUYỆT VỜI!** Bạn đã hiểu được trọn vẹn sức mạnh của kỹ thuật Xác thực OTP phân tầng qua dự án thực tế. Tiếp tục giữ vững tinh thần xây dựng mã Code xịn xò thế này trong Challenge 5 nhé!
