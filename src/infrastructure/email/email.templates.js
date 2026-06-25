const { formatOtpExpiryLabel } = require('../../shared/utils/otp.util');

function otpEmail({ otp }) {
  const title = 'Verify your email';
  const message = 'Use this code to verify your Social App account:';
  const expiryLabel = formatOtpExpiryLabel();

  return {
    subject: `${title} — ${otp}`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px">
        <h2 style="color:#111;margin-bottom:8px">${title}</h2>
        <p style="color:#444">${message}</p>
        <p style="font-size:32px;font-weight:bold;letter-spacing:8px;color:#2563eb;margin:24px 0">${otp}</p>
        <p style="color:#666;font-size:14px">This code expires in ${expiryLabel}. Do not share it with anyone.</p>
      </div>
    `,
  };
}

module.exports = { otpEmail };
