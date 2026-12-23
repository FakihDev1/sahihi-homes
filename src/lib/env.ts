export const env = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? "",

  // Cloudflare R2 (Public Property Photos & 4K Drone Media — $0 egress)
  r2AccountId: process.env.R2_ACCOUNT_ID ?? "",
  r2AccessKeyId: process.env.R2_ACCESS_KEY_ID ?? "",
  r2SecretAccessKey: process.env.R2_SECRET_ACCESS_KEY ?? "",
  r2BucketName: process.env.R2_BUCKET_NAME ?? "sahihi-media",
  r2PublicUrl: (process.env.NEXT_PUBLIC_R2_PUBLIC_URL ?? "").replace(/\/+$/, ""),

  // Dual-domain configuration
  primaryTzDomain: process.env.NEXT_PUBLIC_TZ_DOMAIN ?? "sahihihomes.co.tz",
  primaryGlobalDomain:
    process.env.NEXT_PUBLIC_GLOBAL_DOMAIN ?? "sahihihomes.com",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "https://sahihihomes.co.tz",
};

export function isSupabaseConfigured(): boolean {
  return Boolean(
    env.supabaseUrl &&
      env.supabaseAnonKey &&
      !env.supabaseUrl.includes("your-project-ref")
  );
}

export function isR2Configured(): boolean {
  return Boolean(
    env.r2AccountId &&
      env.r2AccessKeyId &&
      env.r2SecretAccessKey &&
      env.r2BucketName &&
      env.r2PublicUrl &&
      !env.r2AccountId.includes("your-cloudflare")
  );
}
