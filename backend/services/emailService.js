const axios = require('axios');
const { renderBrandedEmail } = require('./emailBrand');

const BREVO_ENDPOINT = 'https://api.brevo.com/v3/smtp/email';

// Every place that should notify someone by email calls this. If
// BREVO_API_KEY isn't set yet, it's a safe, logged no-op - matches the
// pattern this same client uses in their other projects (see
// glamup-rentals/backend/src/config/mail.js): raw axios call to
// Brevo's transactional email HTTPS API, not SMTP, not the SDK.
const sendEmail = async ({ to, subject, text, html, attachments = [] }) => {
  if (!process.env.BREVO_API_KEY) {
    console.log(`[emailService] Email sending not configured yet. Skipped email to ${to}: "${subject}"`);
    return { sent: false, reason: 'not-configured' };
  }

  const htmlContent = html || `<p>${String(text || '').replace(/\n/g, '<br>')}</p>`;

  try {
    await axios.post(
      BREVO_ENDPOINT,
      {
        sender: { name: 'Wellvell', email: process.env.EMAIL_FROM || 'hello@wellvell.com' },
        to: [{ email: to }],
        subject,
        htmlContent,
        ...(attachments.length ? { attachment: attachments.map((file) => ({ name: file.name, content: Buffer.isBuffer(file.content) ? file.content.toString('base64') : file.content })) } : {}),
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'api-key': process.env.BREVO_API_KEY,
        },
        timeout: 10000,
      }
    );
    return { sent: true };
  } catch (error) {
    const errorDetail = error.response?.data ? JSON.stringify(error.response.data) : error.message;
    console.error(`[emailService] Failed to send email to ${to}:`, errorDetail);
    return { sent: false, reason: errorDetail };
  }
};

// Renders an EmailTemplate doc (see models/EmailTemplate.js) with the
// given data into the branded HTML shell and sends it via sendEmail
// above. Callers fetch the template themselves so this stays a pure
// render+send step with no DB coupling.
const sendTemplatedEmail = async ({ template, to, data }) => {
  const { subject, html } = renderBrandedEmail(template, data);
  return sendEmail({ to, subject, html });
};

module.exports = { sendEmail, sendTemplatedEmail };
