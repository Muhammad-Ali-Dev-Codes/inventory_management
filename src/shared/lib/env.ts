// NOTE: these must reference process.env.NEXT_PUBLIC_* statically — Next.js
// inlines public env vars into client bundles only when they appear as direct
// member expressions. Dynamic lookups (process.env[name]) are left untouched
// and always return undefined in the browser.

function missing(name: string): never {
  throw new Error(
    `Missing required environment variable: ${name}. Check your .env.local file.`,
  );
}

export function getSupabaseUrl(): string {
  const value = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!value) return missing("NEXT_PUBLIC_SUPABASE_URL");
  return value;
}

export function getSupabaseAnonKey(): string {
  const value = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!value) return missing("NEXT_PUBLIC_SUPABASE_ANON_KEY");
  return value;
}
