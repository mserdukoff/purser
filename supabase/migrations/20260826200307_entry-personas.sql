-- Two-audience changelog copy. User-facing text stays on entries.summary.
-- classification_cache is service-role only (no policies).

alter table public.entries
  add column technical_summary text;

alter table public.classification_cache
  add column technical_summary text not null default '';
