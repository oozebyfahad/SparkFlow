const { Resend } = require('resend');

const resend = new Resend(process.env.RESEND_API_KEY);

const FROM_ADDRESS = process.env.EMAIL_FROM || 'SparkFlow <hello@sparkflow.agency>';
const TEAM_EMAIL = process.env.TEAM_EMAIL || 'team@sparkflow.agency';

async function sendContactNotification({ name, email, company, serviceInterest, message }) {
  return resend.emails.send({
    from: FROM_ADDRESS,
    to: TEAM_EMAIL,
    replyTo: email,
    subject: `New contact: ${name} — ${company || 'No company'}`,
    html: `
      <h2>New Contact Form Submission</h2>
      <table style="border-collapse:collapse;width:100%">
        <tr><td style="padding:8px;font-weight:bold">Name</td><td style="padding:8px">${name}</td></tr>
        <tr><td style="padding:8px;font-weight:bold">Email</td><td style="padding:8px"><a href="mailto:${email}">${email}</a></td></tr>
        <tr><td style="padding:8px;font-weight:bold">Company</td><td style="padding:8px">${company || '—'}</td></tr>
        <tr><td style="padding:8px;font-weight:bold">Interested in</td><td style="padding:8px">${serviceInterest || 'Not specified'}</td></tr>
        <tr><td style="padding:8px;font-weight:bold;vertical-align:top">Message</td><td style="padding:8px;white-space:pre-wrap">${message}</td></tr>
      </table>
    `,
  });
}

async function sendContactConfirmation({ name, email }) {
  return resend.emails.send({
    from: FROM_ADDRESS,
    to: email,
    subject: `We got your message, ${name}!`,
    html: `
      <h2>Thanks for reaching out, ${name}!</h2>
      <p>We've received your message and someone from the team will be in touch within 1 business day.</p>
      <br/>
      <p>— The SparkFlow Team</p>
    `,
  });
}

module.exports = { sendContactNotification, sendContactConfirmation };
