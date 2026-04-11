const express = require('express');
const { body, validationResult } = require('express-validator');
const { supabaseAdmin } = require('../lib/supabase');
const { sendNewsletterWelcome } = require('../lib/email');
const { contactLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

// ─── POST /api/newsletter/subscribe ──────────────────────────────────────
router.post(
  '/subscribe',
  contactLimiter,
  [
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email } = req.body;

    // Upsert — re-subscribing a lapsed subscriber just flips subscribed back to true
    const { error: dbError } = await supabaseAdmin
      .from('newsletter_subscribers')
      .upsert({ email, subscribed: true }, { onConflict: 'email' });

    if (dbError) {
      console.error('Newsletter DB error:', dbError);
      return res.status(500).json({ error: 'Subscription failed. Please try again.' });
    }

    // Send welcome email (best-effort)
    sendNewsletterWelcome({ email }).catch((err) => {
      console.error('Newsletter welcome email failed:', err);
    });

    res.status(201).json({ message: 'Subscribed! Check your inbox for a welcome note.' });
  }
);

// ─── POST /api/newsletter/unsubscribe ─────────────────────────────────────
router.post(
  '/unsubscribe',
  [
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email } = req.body;

    const { error: dbError } = await supabaseAdmin
      .from('newsletter_subscribers')
      .update({ subscribed: false })
      .eq('email', email);

    if (dbError) {
      console.error('Unsubscribe DB error:', dbError);
      return res.status(500).json({ error: 'Failed to unsubscribe. Please try again.' });
    }

    res.json({ message: 'You have been unsubscribed.' });
  }
);

module.exports = router;
