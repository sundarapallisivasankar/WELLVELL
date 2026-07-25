const asyncHandler = require('express-async-handler');
const { generateOtp, verifyOtp } = require('../services/otpService');
const { sendEmail } = require('../services/emailService');
const { renderBrandedEmail } = require('../services/emailBrand');
const { success } = require('../utils/apiResponse');

// POST /api/otp/send — public. Used before Quote/Contact form
// submission to confirm the visitor actually owns the email address
// they typed in. Returns only the encrypted token, never the code
// itself - the code only ever leaves the server inside the email.
exports.sendOtp = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const { otp, token } = generateOtp(email);

  const { subject, html } = renderBrandedEmail(
    {
      subject: 'Your Wellvell verification code',
      heading: 'Verify your email',
      body: 'Use the code below to confirm this email address. It expires in 15 minutes - if you didn\'t request this, you can safely ignore it.\n\n<strong style="font-size:30px;letter-spacing:6px;color:#075c40;">{{otp}}</strong>',
    },
    { otp }
  );
  await sendEmail({ to: email, subject, html });

  if (process.env.NODE_ENV !== 'production') {
    console.log(`[otp] Verification code for ${email}: ${otp}`);
  }

  success(res, 200, { token, expiresInSeconds: 15 * 60 });
});

// POST /api/otp/verify — public. Confirms a code against its token.
exports.verifyOtpCode = asyncHandler(async (req, res) => {
  const { email, otp, token } = req.body;
  const result = verifyOtp({ email, otp, token });
  if (!result.valid) {
    res.statusCode = 400;
    throw new Error(result.reason);
  }
  success(res, 200, { verified: true });
});
