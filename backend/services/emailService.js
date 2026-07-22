// Placeholder email service. Wire up nodemailer/SendGrid/Resend here
// when you're ready — every place that should notify someone by email
// already calls this function, so turning email on later is a one-file change.
const sendEmail = async ({ to, subject, text, html }) => {
  if (!process.env.EMAIL_HOST) {
    console.log(`[emailService] Email sending not configured yet. Skipped email to ${to}: "${subject}"`);
    return { sent: false, reason: 'not-configured' };
  }

  // Example (uncomment once nodemailer is installed and EMAIL_* env vars are set):
  //
  // const nodemailer = require('nodemailer');
  // const transporter = nodemailer.createTransport({
  //   host: process.env.EMAIL_HOST,
  //   port: process.env.EMAIL_PORT,
  //   auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
  // });
  // await transporter.sendMail({ from: process.env.EMAIL_FROM, to, subject, text, html });

  return { sent: true };
};

module.exports = { sendEmail };
