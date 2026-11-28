import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Public reads: the anon key and no cookies. Reading cookies (the request-bound server client)
// makes every page that touches the data render per request; this one lets public pages be
// static and cached. Only for data any visitor may see (RLS still applies to the anon role).
let client: SupabaseClient | null = null;

export function publicClient(): SupabaseClient {
  if (!client) {
    client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
  }
  return client;
}
