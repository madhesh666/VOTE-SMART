import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || 'https://fuorrfprqfjqoohaxygb.supabase.co').trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_Yz3GEqaTlcLAxDaye0Mubw_WcgHIx9J').trim();

if (!supabaseUrl || supabaseUrl === 'https://fuorrfprqfjqoohaxygb.supabase.co') {
  console.warn('Supabase URL is using fallback. Ensure VITE_SUPABASE_URL is set.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
