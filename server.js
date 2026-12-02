require('dotenv').config();

const express = require('express');
// const nodemailer = require('nodemailer');
const { Resend } = require('resend');

const resend = new Resend(process.env.RESEND_API_KEY);
const path = require('path');

const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
})[character]);

const requiredSettings = ['SMTP_HOST', 'SMTP_USER', 'SMTP_PASS', 'MAIL_TO'];
const missingSettings = requiredSettings.filter(name => !process.env[name]);

if (missingSettings.length) {
  console.error(`Missing required environment variables: ${missingSettings.join(', ')}`);
  process.exit(1);
}

const port = Number(process.env.PORT) || 3000;
// const smtpPort = Number(process.env.SMTP_PORT) || 587;
// const transporter = nodemailer.createTransport({
//   host: process.env.SMTP_HOST,
//   port: smtpPort,
//   secure: process.env.SMTP_SECURE === 'true',
//   auth: {
//     user: process.env.SMTP_USER,
//     pass: process.env.SMTP_PASS
//   }
// });

const app = express();
app.use(express.json({limit: '10kb'}));
app.use(express.static(__dirname));

app.post('/api/contact', async (req, res) => {
  const {name, email, phone, business = '', projectType, message} = req.body || {};
  const validEmail = typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  if (
    typeof name !== 'string' || name.trim().length < 2 || name.length > 120 ||
    !validEmail || email.length > 254 ||
    typeof phone !== 'string' || !/^[0-9+\s-]{7,20}$/.test(phone) ||
    typeof business !== 'string' || business.length > 160 ||
    typeof projectType !== 'string' || !projectType.trim() || projectType.length > 100 ||
    typeof message !== 'string' || message.trim().length < 10 || message.length > 5000
  ) {
    return res.status(400).json({error: 'Please check the form details and try again.'});
  }

  try {
    const safeName = escapeHtml(name.trim());
    const safeEmail = escapeHtml(email.trim());
    const safePhone = escapeHtml(phone.trim());
    const safeBusiness = escapeHtml(business.trim() || 'Not provided');
    const safeProjectType = escapeHtml(projectType.trim());
    const safeMessage = escapeHtml(message.trim());

    // await transporter.sendMail({
    await resend.emails.send({
      from: {
        name: 'EFS Tech',
        address: process.env.MAIL_FROM || process.env.SMTP_USER
      },
      to: process.env.MAIL_TO,
      replyTo: email,
      subject: `New website enquiry: ${projectType.trim()}`,
      html: `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body style="margin:0;padding:24px 12px;background-color:#f3f5f9;font-family:Arial,Helvetica,sans-serif;color:#172033;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:640px;margin:0 auto;border-collapse:collapse;">
    <tr>
      <td style="padding:24px 30px;background-color:#172554;border-radius:12px 12px 0 0;">
        <div style="font-size:22px;font-weight:700;letter-spacing:-.3px;color:#ffffff;">EFS Tech</div>
        <div style="padding-top:6px;font-size:13px;color:#c7d2fe;">Website enquiry</div>
      </td>
    </tr>
    <tr>
      <td style="padding:30px;background-color:#ffffff;border:1px solid #e3e7ef;border-top:0;">
        <h1 style="margin:0 0 8px;font-size:22px;line-height:1.3;color:#172033;">You have a new project enquiry</h1>
        <p style="margin:0 0 24px;font-size:14px;line-height:1.6;color:#667085;">A visitor submitted the contact form on your website.</p>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;font-size:14px;">
          <tr><td style="width:145px;padding:12px 0;border-top:1px solid #e9edf3;color:#667085;">Name</td><td style="padding:12px 0;border-top:1px solid #e9edf3;font-weight:600;color:#172033;">${safeName}</td></tr>
          <tr><td style="padding:12px 0;border-top:1px solid #e9edf3;color:#667085;">Email</td><td style="padding:12px 0;border-top:1px solid #e9edf3;color:#2341e8;">${safeEmail}</td></tr>
          <tr><td style="padding:12px 0;border-top:1px solid #e9edf3;color:#667085;">Phone</td><td style="padding:12px 0;border-top:1px solid #e9edf3;color:#172033;">${safePhone}</td></tr>
          <tr><td style="padding:12px 0;border-top:1px solid #e9edf3;color:#667085;">Business</td><td style="padding:12px 0;border-top:1px solid #e9edf3;color:#172033;">${safeBusiness}</td></tr>
          <tr><td style="padding:12px 0;border-top:1px solid #e9edf3;color:#667085;">Project type</td><td style="padding:12px 0;border-top:1px solid #e9edf3;color:#172033;">${safeProjectType}</td></tr>
        </table>
        <div style="margin-top:24px;padding:18px 20px;background-color:#f5f7ff;border-left:3px solid #2341e8;border-radius:4px;">
          <div style="margin-bottom:8px;font-size:12px;font-weight:700;letter-spacing:.5px;text-transform:uppercase;color:#475467;">Project message</div>
          <div style="font-size:14px;line-height:1.7;color:#172033;white-space:pre-wrap;overflow-wrap:anywhere;">${safeMessage}</div>
        </div>
        <p style="margin:24px 0 0;font-size:13px;line-height:1.6;color:#667085;">Reply to this email to respond directly to ${safeName}.</p>
      </td>
    </tr>
    <tr>
      <td style="padding:18px 30px;background-color:#f8f9fc;border:1px solid #e3e7ef;border-top:0;border-radius:0 0 12px 12px;font-size:12px;color:#667085;">
        Sent securely from the EFS Tech website contact form.
      </td>
    </tr>
  </table>
</body>
</html>`,
      text: [
        `Name: ${name.trim()}`,
        `Email: ${email.trim()}`,
        `Phone: ${phone.trim()}`,
        `Business: ${business.trim() || 'Not provided'}`,
        `Project type: ${projectType.trim()}`,
        '',
        'Message:',
        message.trim()
      ].join('\n')
    });
    res.json({success: true});
  } catch (error) {
    console.error('Unable to send contact email:', error);
    res.status(500).json({error: 'Unable to send your message right now. Please try again later.'});
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
