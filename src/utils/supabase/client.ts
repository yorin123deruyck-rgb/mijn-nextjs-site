import { createBrowserClient } from "@supabase/ssr";

/**
 * Maakt een Supabase client aan voor gebruik in de browser.
 * Gebruikt NEXT_PUBLIC_ om variabelen beschikbaar te maken in de client-side build.
 * 
 * BELANGRIJK: Omdat dit project een statische export gebruikt (output: 'export'),
 * moeten deze variabelen aanwezig zijn TIJDENS het uitvoeren van 'npm run build'.
 */
export const createClient = () => {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  const isConfigured = 
    supabaseUrl && 
    supabaseKey && 
    supabaseUrl.startsWith('https://');

  if (!isConfigured) {
    if (typeof window !== 'undefined') {
      console.error("⚠️ Supabase configuratie ontbreekt. Controleer of NEXT_PUBLIC_SUPABASE_URL en NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY zijn ingesteld tijdens de build.");
    }
    // Dummy client voor build-time om crashes te voorkomen
    return createBrowserClient(
      "https://empty-project.supabase.co", 
      "empty-key"
    );
  }
  
  return createBrowserClient(supabaseUrl, supabaseKey);
};

/**
 * Helper om te checken of de database klaar is voor gebruik.
 * Bij een static export wordt dit 'gehardcode' tijdens de build.
 */
export const isSupabaseConfigured = () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  return !!(url && key && url.startsWith('https://'));
};
