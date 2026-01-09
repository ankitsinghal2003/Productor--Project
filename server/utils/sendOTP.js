const nodemailer = require('nodemailer');

/**
 * Send OTP via email. If the identifier is not an email address or SMTP
 * env vars are missing, we log the OTP to the console as a fallback.
 */
exports.sendOTP = async (emailOrPhone, otp) => {
  try {
    const isEmail = emailOrPhone.includes('@');

    // Fallback: if not an email, we cannot deliver via SMTP
    if (!isEmail) {
      console.warn(`OTP generated for non-email identifier (${emailOrPhone}). Logging instead: ${otp}`);
      return true;
    }

    const {
      EMAIL_HOST,
      EMAIL_PORT,
      EMAIL_USER,
      EMAIL_PASS,
      EMAIL_FROM,
    } = process.env;

    // If SMTP is not configured, log and return to avoid breaking auth flows
    if (!EMAIL_HOST || !EMAIL_PORT || !EMAIL_USER || !EMAIL_PASS) {
      console.warn('SMTP env vars missing; logging OTP instead.');
      console.log('=================================');
      console.log(`OTP for ${emailOrPhone}: ${otp}`);
      console.log('=================================');
      return true;
    }

    const transporter = nodemailer.createTransport({
      host: EMAIL_HOST,
      port: Number(EMAIL_PORT),
      secure: Number(EMAIL_PORT) === 465, // true for 465, false otherwise
      auth: {
        user: EMAIL_USER,
        pass: EMAIL_PASS,
      },
    });

    await transporter.sendMail({
      from: EMAIL_FROM || EMAIL_USER,
      to: emailOrPhone,
      subject: 'Your Productr OTP',
      text: `Your OTP is: ${otp}. It is valid for 10 minutes.`,
      html: `<p>Your OTP is: <strong>${otp}</strong></p><p>It is valid for 10 minutes.</p>`,
    });

    return true;
  } catch (error) {
    console.error('Error sending OTP:', error);
    // Also log the OTP as a last resort for debugging
    console.log('=================================');
    console.log(`OTP for ${emailOrPhone}: ${otp}`);
    console.log('=================================');
    throw error;
  }
};