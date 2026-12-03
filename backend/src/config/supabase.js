const { createClient } = require('@supabase/supabase-js');
const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = require('./env');

const clientOptions = {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
};

// Shared service-role client for all database and admin calls.
// Never call signInWithPassword on it: supabase-js keeps the signed-in user's
// session in memory and would send that user's JWT on every later query,
// making RLS hide data and leaking one user's identity into other requests.
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, clientOptions);

// Fresh, throwaway client for password sign-in (one per request).
supabase.createSessionClient = () =>
  createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, clientOptions);

module.exports = supabase;
