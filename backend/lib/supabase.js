const { createClient } = require('@supabase/supabase-js');
const WebSocket = require('ws');

if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
  throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables');
}

// Node <22 has no native WebSocket, which the realtime client requires at construction time
// even though this backend never opens a realtime channel — polyfill it via `ws`.
const realtime = { transport: WebSocket };

// Service-role client — has full DB access, only used server-side
const supabaseAdmin = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
    realtime,
  }
);

// Anon client — respects Row Level Security, safe for auth operations
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY,
  { realtime }
);

module.exports = { supabase, supabaseAdmin };
