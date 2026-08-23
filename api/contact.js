const { sendContactNotification, sendContactConfirmation } = require('./_lib/email');

const ALLOWED_SERVICES = ['Web & Mobile Apps', 'Cloud & Security', 'AI Services', 'Not Sure'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { name, email, company, serviceInterest, message } = req.body || {};

  if (!name?.trim()) {
    return res.status(400).json({ error: 'Name is required' });
  }
  if (!email || !EMAIL_RE.test(email)) {
    return res.status(400).json({ error: 'Valid email is required' });
  }
  if (!message?.trim() || message.trim().length < 10 || message.trim().length > 5000) {
    return res.status(400).json({ error: 'Message must be between 10 and 5000 characters' });
  }
  if (serviceInterest && !ALLOWED_SERVICES.includes(serviceInterest)) {
    return res.status(400).json({ error: 'Invalid service selection' });
  }

  const results = await Promise.allSettled([
    sendContactNotification({ name, email, company, serviceInterest, message }),
    sendContactConfirmation({ name, email }),
  ]);

  results.forEach((result, i) => {
    if (result.status === 'rejected') {
      console.error(`Email ${i === 0 ? 'notification' : 'confirmation'} failed:`, result.reason);
    }
  });

  res.status(201).json({ message: "Message sent — we'll be in touch within 24 hours." });
};
