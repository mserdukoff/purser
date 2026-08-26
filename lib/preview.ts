import { DEMO_PENDING, DEMO_PUBLISHED, DEMO_REPO, DEMO_SLUG } from "@/lib/demo-data";
import type { RepoRow, UserRow } from "@/lib/supabase/types";

export const PREVIEW_USER: UserRow = {
  id: "preview-user",
  github_id: 0,
  github_login: "preview",
  email: null,
  plan: "pro",
  stripe_customer_id: null,
  stripe_subscription_id: null,
  created_at: "2026-01-01T00:00:00.000Z",
};

export const PREVIEW_REPO: RepoRow = {
  id: "demo-repo",
  user_id: PREVIEW_USER.id,
  github_repo_id: 1,
  github_installation_id: 1,
  full_name: DEMO_REPO,
  webhook_id: null,
  auto_publish: false,
  slack_webhook_url: null,
  discord_webhook_url: null,
  public_slug: DEMO_SLUG,
  custom_domain: null,
  created_at: "2026-01-01T00:00:00.000Z",
};

export const PREVIEW_PENDING = DEMO_PENDING;
export const PREVIEW_PUBLISHED = DEMO_PUBLISHED;
export const PREVIEW_ENTRIES = [...DEMO_PENDING, ...DEMO_PUBLISHED];
