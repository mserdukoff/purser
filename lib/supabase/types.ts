export type Plan = "free" | "pro" | "team";
export type EntryCategory =
  | "feature"
  | "fix"
  | "breaking"
  | "chore"
  | "docs"
  | "improvement";
export type EntryStatus = "pending_review" | "published" | "discarded";

export type UserRow = {
  id: string;
  github_id: number;
  github_login: string;
  email: string | null;
  plan: Plan;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  created_at: string;
};

export type RepoRow = {
  id: string;
  user_id: string;
  github_repo_id: number;
  github_installation_id: number;
  full_name: string;
  webhook_id: number | null;
  auto_publish: boolean;
  slack_webhook_url: string | null;
  discord_webhook_url: string | null;
  public_slug: string;
  custom_domain: string | null;
  created_at: string;
};

export type EntryRow = {
  id: string;
  repo_id: string;
  pr_number: number | null;
  commit_sha: string | null;
  category: EntryCategory;
  summary: string;
  technical_summary: string | null;
  raw_diff_url: string | null;
  status: EntryStatus;
  ai_confidence: number | null;
  version_tag: string | null;
  published_at: string | null;
  created_at: string;
};

export type Database = {
  public: {
    Tables: {
      users: {
        Row: UserRow;
        Insert: Partial<UserRow> &
          Pick<UserRow, "id" | "github_id" | "github_login">;
        Update: Partial<UserRow>;
        Relationships: [];
      };
      repos: {
        Row: RepoRow;
        Insert: Partial<RepoRow> &
          Pick<
            RepoRow,
            "user_id" | "github_repo_id" | "github_installation_id" | "full_name" | "public_slug"
          >;
        Update: Partial<RepoRow>;
        Relationships: [];
      };
      entries: {
        Row: EntryRow;
        Insert: Partial<EntryRow> &
          Pick<EntryRow, "repo_id" | "category" | "summary">;
        Update: Partial<EntryRow>;
        Relationships: [];
      };
      webhook_events: {
        Row: {
          id: string;
          repo_id: string | null;
          github_delivery_id: string;
          event_type: string;
          processed: boolean;
          received_at: string;
        };
        Insert: {
          repo_id?: string | null;
          github_delivery_id: string;
          event_type: string;
          processed?: boolean;
        };
        Update: { processed?: boolean; repo_id?: string | null };
        Relationships: [];
      };
      classification_cache: {
        Row: {
          commit_sha: string;
          category: string;
          summary: string;
          technical_summary: string;
          is_breaking: boolean;
          confidence: number;
          created_at: string;
        };
        Insert: {
          commit_sha: string;
          category: string;
          summary: string;
          technical_summary?: string;
          is_breaking: boolean;
          confidence: number;
        };
        Update: never;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
};
