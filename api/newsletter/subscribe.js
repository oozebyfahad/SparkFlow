const { sendNewsletterWelcome } = require('../_lib/email');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { email } = req.body || {};
  if (!email || !EMAIL_RE.test(email)) {
    return res.status(400).json({ error: 'Valid email is required' });
  }

  try {
    await sendNewsletterWelcome({ email });
  } catch (err) {
    console.error('Newsletter welcome email failed:', err);
  }

  res.status(201).json({ message: 'Subscribed! Check your inbox for a welcome note.' });
};
