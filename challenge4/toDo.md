# Challenge 4: OTP Verification - To-Do List

- [x] **TASK 1: Database Schema**
    - [x] Update `User` model: Add `is_active` (Boolean, default: false).
    - [x] Update `UserAuth` model: Add `otp_code` (STRING) and `otp_expiry` (DATE).
    - [x] Sync database/Run migrations (if applicable).

- [x] **TASK 4: Email Service**
    - [x] Install `nodemailer` dependency.
    - [x] Create `src/utils/mail.service.js`.
    - [x] Configure SendGrid transport.
    - [x] Create HTML Email template for OTP.

- [x] **TASK 2: Send OTP API**
    - [x] Update `register` controller to generate and save OTP.
    - [x] Implement `sendOtp` (Resend) controller.
    - [x] Add routes for `POST /auth/send-otp`.
    - [x] Add validation for email in `send-otp`.

- [x] **TASK 3: Verify OTP API**
    - [x] Implement `verifyOtp` controller logic.
    - [x] Update `login` controller to block unverified users.
    - [x] Add routes for `POST /auth/verify-otp`.
    - [x] Add validation for OTP code and Email.

- [ ] **TASK 5: Logging & Final Polish**
    - [ ] Add `logger.info` for OTP generation and successful verification.
    - [ ] Add `logger.error` for mail sending failures and invalid OTP attempts.
    - [ ] Standardize Error Responses (JSON violations).

- [ ] **Verification**
    - [ ] Test registration flow.
    - [ ] Test OTP verification (Success/Expired/Invalid).
    - [ ] Test Login with/without verification.
