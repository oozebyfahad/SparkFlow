const express = require('express');
const requireAuth = require('../middleware/auth');
const { supabaseAdmin } = require('../lib/supabase');

const router = express.Router();

// All dashboard routes require a valid JWT
router.use(requireAuth);

// ─── GET /api/dashboard/me ────────────────────────────────────────────────
// Returns the authenticated user's profile
router.get('/me', async (req, res) => {
  const { data: profile, error } = await supabaseAdmin
    .from('client_profiles')
    .select('full_name, company, plan, created_at')
    .eq('id', req.user.id)
    .single();

  if (error) {
    return res.status(404).json({ error: 'Profile not found' });
  }

  res.json({ user: { id: req.user.id, email: req.user.email, ...profile } });
});

// ─── GET /api/dashboard/summary ───────────────────────────────────────────
// Returns KPI summary data for the logged-in client.
// In a real integration you'd query Google Analytics / Meta Ads APIs here.
// For now this returns a structured placeholder that the frontend can consume.
router.get('/summary', async (req, res) => {
  // Replace these with real API calls to your analytics platforms:
  //   - Google Analytics Data API: https://developers.google.com/analytics/devguides/reporting/data/v1
  //   - Meta Marketing API:        https://developers.facebook.com/docs/marketing-apis
  //   - Google Ads API:            https://developers.google.com/google-ads/api/docs/start

  res.json({
    period: 'Last 30 days',
    kpis: {
      revenue: { value: 0, change: 0, unit: 'USD' },
      ad_spend: { value: 0, change: 0, unit: 'USD' },
      conversions: { value: 0, change: 0 },
      conversion_rate: { value: 0, change: 0, unit: '%' },
    },
    chart: {
      labels: [],
      organic: [],
      paid: [],
    },
    message: 'Connect your analytics platforms in settings to see live data.',
  });
});

module.exports = router;
