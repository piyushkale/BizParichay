const nodemailer = require('nodemailer');
const env = require('../../config/env');

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;
  if (!env.mail.host || !env.mail.user) {
    return null;
  }

  transporter = nodemailer.createTransport({
    host: env.mail.host,
    port: env.mail.port,
    secure: env.mail.secure,
    auth: {
      user: env.mail.user,
      pass: env.mail.pass,
    },
  });

  return transporter;
}

async function sendMail({ to, subject, text, html }) {
  const client = getTransporter();
  if (!client) {
    if (env.nodeEnv !== 'test') {
      console.log(`\n[Mail Dev Fallback] To: ${to}\nSubject: ${subject}\n${text}\n`);
    }
    return { mocked: true };
  }

  return client.sendMail({
    from: env.mail.from,
    to,
    subject,
    text,
    html,
  });
}

async function sendVerificationEmail({ to, name, verifyUrl }) {
  const subject = `Verify your ${env.appName} email`;
  const text = `Hi ${name},\n\nWelcome to ${env.appName}! Verify your email to make your visiting card live:\n${verifyUrl}\n\nThis link expires in 24 hours.`;
  const html = `
    <div style="font-family:sans-serif;max-width:520px;margin:0 auto;color:#0f172a">
      <h2>Welcome to ${env.appName}, ${name}!</h2>
      <p>Verify your email address so your digital visiting card goes live immediately:</p>
      <p style="margin:24px 0">
        <a href="${verifyUrl}" style="background:#059669;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:600">
          Verify Email
        </a>
      </p>
      <p style="font-size:13px;color:#475569">Or copy this link: ${verifyUrl}</p>
      <p style="font-size:12px;color:#64748b">This link expires in 24 hours.</p>
    </div>
  `;
  return sendMail({ to, subject, text, html });
}

async function sendPasswordResetEmail({ to, name, resetUrl }) {
  const subject = `Reset your ${env.appName} password`;
  const text = `Hi ${name},\n\nReset your ${env.appName} password using the link below:\n${resetUrl}\n\nThis link expires in 1 hour. If you did not request this, you can safely ignore this email.`;
  const html = `
    <div style="font-family:sans-serif;max-width:520px;margin:0 auto;color:#0f172a">
      <h2>Reset your ${env.appName} password</h2>
      <p>Hi ${name}, click below to choose a new password:</p>
      <p style="margin:24px 0">
        <a href="${resetUrl}" style="background:#059669;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:600">
          Reset Password
        </a>
      </p>
      <p style="font-size:13px;color:#475569">Or copy this link: ${resetUrl}</p>
      <p style="font-size:12px;color:#64748b">This link expires in 1 hour.</p>
    </div>
  `;
  return sendMail({ to, subject, text, html });
}

module.exports = {
  sendMail,
  sendVerificationEmail,
  sendPasswordResetEmail,
};
