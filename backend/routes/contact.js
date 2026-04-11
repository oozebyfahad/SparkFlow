const express = require('express');
const { body, validationResult } = require('express-validator');
const { supabaseAdmin } = require('../lib/supabase');
const { sendContactNotification, sendContactConfirmation } = require('../lib/email');
const { contactLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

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

// ─── POST /api/contact ────────────────────────────────────────────────────
router.post(
  '/',
  contactLimiter,
  [
    body('firstName').trim().notEmpty().withMessage('First name is required'),
    body('lastName').trim().notEmpty().withMessage('Last name is required'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('company').optional().trim(),
    body('website')
      .optional({ checkFalsy: true })
      .trim()
      .isURL({ require_protocol: false })
      .withMessage('Invalid website URL'),
    body('services')
      .optional()
      .isArray()
      .custom((arr) => arr.every((s) => ALLOWED_SERVICES.includes(s)))
      .withMessage('Invalid service selection'),
    body('message')
      .trim()
      .isLength({ min: 10, max: 5000 })
      .withMessage('Message must be between 10 and 5000 characters'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { firstName, lastName, email, company, website, services = [], message } = req.body;

    // 1. Persist to Supabase
    const { error: dbError } = await supabaseAdmin.from('contacts').insert({
      first_name: firstName,
      last_name: lastName,
      email,
      company: company || null,
      website: website || null,
      services,
      message,
    });

    if (dbError) {
      console.error('DB insert error:', dbError);
      return res.status(500).json({ error: 'Failed to save your message. Please try again.' });
    }

    // 2. Fire both emails concurrently (non-blocking failures — don't fail the request if email hiccups)
    const emailResults = await Promise.allSettled([
      sendContactNotification({ firstName, lastName, email, company, website, services, message }),
      sendContactConfirmation({ firstName, email }),
    ]);

    emailResults.forEach((result, i) => {
      if (result.status === 'rejected') {
        console.error(`Email ${i === 0 ? 'notification' : 'confirmation'} failed:`, result.reason);
      }
    });

    res.status(201).json({ message: 'Message received. We\'ll be in touch within 1 business day.' });
  }
);

module.exports = router;
