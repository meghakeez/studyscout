// The Supabase Project URL and publishable key come from .env.local (and Vercel env vars later).
// They are safe to expose to the browser. Row Level Security protects the data.
export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
export const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/** False until Megha adds the keys to .env.local, so the site keeps working without them. */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);
