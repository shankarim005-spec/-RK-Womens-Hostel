import { createClient } from '@supabase/supabase-js';

// Normalize URL (strip any trailing /rest/v1 or trailing slashes)
const rawUrl = import.meta.env.VITE_SUPABASE_URL || '';
const cleanUrl = rawUrl.replace(/\/rest\/v1\/?$/, '').replace(/\/+$/, '');

// Accept either VITE_SUPABASE_PUBLISHABLE_KEY or VITE_SUPABASE_ANON_KEY
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(
  cleanUrl && 
  supabaseKey && 
  !cleanUrl.includes('your-project-ref')
);

// Create and export the Supabase client instance
export const supabase = isSupabaseConfigured
  ? createClient(cleanUrl, supabaseKey)
  : null;
