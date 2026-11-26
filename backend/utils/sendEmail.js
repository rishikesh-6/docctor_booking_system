const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
  try {
    // If real credentials are provided
    if (process.env.EMAIL_HOST && process.env.EMAIL_USER && process.env.EMAIL_PASS !== 'demo_pass') {
      const transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST,
        port: process.env.EMAIL_PORT || 587,
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
      });

      const message = {
        from: `${process.env.FROM_NAME || 'DocCare Health'} <${process.env.FROM_EMAIL || 'noreply@doccare.com'}>`,
        to: options.email,
        subject: options.subject,
        text: options.message,
        html: options.html || options.message,
      };

      await transporter.sendMail(message);
    } else {
      // In dev/demo mode, log the simulated email
      console.log('--- [SIMULATED EMAIL NOTIFICATION] ---');
      console.log(`To: ${options.email}`);
      console.log(`Subject: ${options.subject}`);
      console.log(`Content: ${options.message}`);
      console.log('--------------------------------------');
    }
  } catch (error) {
    console.error('Email sending error (non-fatal):', error.message);
  }
};

module.exports = sendEmail;
