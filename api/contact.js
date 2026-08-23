const { sendContactNotification, sendContactConfirmation } = require('./_lib/email');

const ALLOWED_SERVICES = [
  'Paid Media',
  'SEO',
  'Social Media',
  'Email Marketing',
  'Brand Strategy',
  'Content',
  'AI Automation',
  'Web Design',
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { firstName, lastName, email, company, website, services = [], message } = req.body || {};

  if (!firstName?.trim() || !lastName?.trim()) {
    return res.status(400).json({ error: 'First and last name are required' });
  }
  if (!email || !EMAIL_RE.test(email)) {
    return res.status(400).json({ error: 'Valid email is required' });
  }
  if (!message?.trim() || message.trim().length < 10 || message.trim().length > 5000) {
    return res.status(400).json({ error: 'Message must be between 10 and 5000 characters' });
  }
  if (!Array.isArray(services) || !services.every((s) => ALLOWED_SERVICES.includes(s))) {
    return res.status(400).json({ error: 'Invalid service selection' });
  }

  const results = await Promise.allSettled([
    sendContactNotification({ firstName, lastName, email, company, website, services, message }),
    sendContactConfirmation({ firstName, email }),
  ]);

  results.forEach((result, i) => {
    if (result.status === 'rejected') {
      console.error(`Email ${i === 0 ? 'notification' : 'confirmation'} failed:`, result.reason);
    }
  });

  res.status(201).json({ message: 'Message received. We\'ll be in touch within 1 business day.' });
};
