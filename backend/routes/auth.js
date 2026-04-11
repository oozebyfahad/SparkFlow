const express = require('express');
const { body, validationResult } = require('express-validator');
const { supabase, supabaseAdmin } = require('../lib/supabase');
const { authLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

// ─── Validation helpers ────────────────────────────────────────────────────
const emailRules = body('email').isEmail().normalizeEmail().withMessage('Valid email required');
const passwordRules = body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters');

function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
}

// ─── POST /api/auth/login ─────────────────────────────────────────────────
router.post(
  '/login',
  authLimiter,
  [emailRules, passwordRules],
  validate,
  async (req, res) => {
    const { email, password } = req.body;

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      // Don't leak whether email exists — return the same message for both cases
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const { session, user } = data;

    // Fetch client profile for display name / plan info
    const { data: profile } = await supabaseAdmin
      .from('client_profiles')
      .select('full_name, company, plan')
      .eq('id', user.id)
      .single();

    res.json({
      access_token: session.access_token,
      refresh_token: session.refresh_token,
      expires_at: session.expires_at,
      user: {
        id: user.id,
        email: user.email,
        full_name: profile?.full_name ?? null,
        company: profile?.company ?? null,
        plan: profile?.plan ?? 'starter',
      },
    });
  }
);

// ─── POST /api/auth/refresh ───────────────────────────────────────────────
router.post('/refresh', async (req, res) => {
  const { refresh_token } = req.body;

  if (!refresh_token) {
    return res.status(400).json({ error: 'refresh_token is required' });
  }

  const { data, error } = await supabase.auth.refreshSession({ refresh_token });

  if (error) {
    return res.status(401).json({ error: 'Invalid or expired refresh token' });
  }

  res.json({
    access_token: data.session.access_token,
    refresh_token: data.session.refresh_token,
    expires_at: data.session.expires_at,
  });
});

// ─── POST /api/auth/logout ────────────────────────────────────────────────
router.post('/logout', async (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (token) {
    // Invalidate the session in Supabase
    await supabase.auth.admin.signOut(token);
  }

  res.json({ message: 'Logged out' });
});

// ─── POST /api/auth/forgot-password ──────────────────────────────────────
router.post(
  '/forgot-password',
  authLimiter,
  [emailRules],
  validate,
  async (req, res) => {
    const { email } = req.body;

    await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${process.env.SITE_URL}/dashboard.html?reset=1`,
    });

    // Always respond with the same message to prevent email enumeration
    res.json({ message: 'If that email exists, a reset link has been sent.' });
  }
);

// ─── POST /api/auth/reset-password ───────────────────────────────────────
// Called after the user clicks the reset link (which contains an access_token)
router.post(
  '/reset-password',
  [
    body('access_token').notEmpty().withMessage('access_token is required'),
    body('new_password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  ],
  validate,
  async (req, res) => {
    const { access_token, new_password } = req.body;

    // Exchange the token for a session so we can update the password
    const { data: sessionData, error: sessionError } = await supabase.auth.setSession({
      access_token,
      refresh_token: access_token, // Supabase uses the same token for initial password reset
    });

    if (sessionError) {
      return res.status(400).json({ error: 'Invalid or expired reset token' });
    }

    const { error } = await supabase.auth.updateUser({ password: new_password });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({ message: 'Password updated successfully' });
  }
);

module.exports = router;
