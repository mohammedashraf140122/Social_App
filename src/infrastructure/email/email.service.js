const nodemailer = require('nodemailer');
const env = require('../../config/env');

let transporter = null;

function isEmailConfigured() {
  return env.email.enabled && env.email.host && env.email.user;
}

function getTransporter() {
  if (!isEmailConfigured()) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.email.host,
      port: env.email.port,
      secure: env.email.secure,
      auth: { user: env.email.user, pass: env.email.pass },
    });
  }
  return transporter;
}

async function sendEmail({ to, subject, html }) {
  const transport = getTransporter();
  if (!transport) {
    console.log(`ℹ️  Email disabled — would send to ${to}: ${subject}`);
    return { sent: false, preview: true };
  }
  await transport.sendMail({
    from: env.email.from,
    to,
    subject,
    html,
  });
  return { sent: true };
}

module.exports = { sendEmail, isEmailConfigured };
