const { Resend } = require('resend');

if (!process.env.RESEND_API_KEY) {
  throw new Error('Missing RESEND_API_KEY environment variable');
}

const resend = new Resend(process.env.RESEND_API_KEY);

const FROM_ADDRESS = process.env.EMAIL_FROM || 'SparkFlow <hello@sparkflow.agency>';
const TEAM_EMAIL = process.env.TEAM_EMAIL || 'team@sparkflow.agency';

/**
 * Send a contact form notification to the SparkFlow team.
 */
async function sendContactNotification({ firstName, lastName, email, company, website, services, message }) {
  const servicesList = Array.isArray(services) && services.length
    ? services.map(s => `<li>${s}</li>`).join('')
    : '<li>None specified</li>';

  return resend.emails.send({
    from: FROM_ADDRESS,
    to: TEAM_EMAIL,
    replyTo: email,
    subject: `New contact: ${firstName} ${lastName} — ${company || 'No company'}`,
    html: `
      <h2>New Contact Form Submission</h2>
      <table style="border-collapse:collapse;width:100%">
        <tr><td style="padding:8px;font-weight:bold">Name</td><td style="padding:8px">${firstName} ${lastName}</td></tr>
        <tr><td style="padding:8px;font-weight:bold">Email</td><td style="padding:8px"><a href="mailto:${email}">${email}</a></td></tr>
        <tr><td style="padding:8px;font-weight:bold">Company</td><td style="padding:8px">${company || '—'}</td></tr>
        <tr><td style="padding:8px;font-weight:bold">Website</td><td style="padding:8px">${website || '—'}</td></tr>
        <tr><td style="padding:8px;font-weight:bold">Services</td><td style="padding:8px"><ul>${servicesList}</ul></td></tr>
        <tr><td style="padding:8px;font-weight:bold;vertical-align:top">Message</td><td style="padding:8px;white-space:pre-wrap">${message}</td></tr>
      </table>
    `,
  });
}

/**
 * Send a confirmation email to the person who submitted the contact form.
 */
async function sendContactConfirmation({ firstName, email }) {
  return resend.emails.send({
    from: FROM_ADDRESS,
    to: email,
    subject: `We got your message, ${firstName}!`,
    html: `
      <h2>Thanks for reaching out, ${firstName}!</h2>
      <p>We've received your message and one of the SparkFlow team will be in touch within 1 business day.</p>
      <p>In the meantime, feel free to explore our work at <a href="https://sparkflow.agency/work.html">sparkflow.agency</a>.</p>
      <br/>
      <p>— Fahad & Yasir<br/>SparkFlow Marketing</p>
    `,
  });
}

/**
 * Send a newsletter welcome email.
 */
async function sendNewsletterWelcome({ email }) {
  return resend.emails.send({
    from: FROM_ADDRESS,
    to: email,
    subject: 'Welcome to the SparkFlow newsletter',
    html: `
      <h2>You're in!</h2>
      <p>Thanks for subscribing to SparkFlow Insights — we'll send you the latest on AI marketing, performance strategies, and growth tips.</p>
      <p>Expect your first issue soon.</p>
      <br/>
      <p>— The SparkFlow Team</p>
    `,
  });
}

module.exports = { sendContactNotification, sendContactConfirmation, sendNewsletterWelcome };
