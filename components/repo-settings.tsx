"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { deleteRepo, updateRepoSettings } from "@/app/actions/entries";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { canAutoPublish, canNotifyDiscord, canUseCustomDomain } from "@/lib/plans";
import type { Plan, RepoRow } from "@/lib/supabase/types";

export function RepoSettingsForm({
  repo,
  plan,
  origin,
  preview = false,
}: {
  repo: RepoRow;
  plan: Plan;
  origin: string;
  preview?: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [autoPublish, setAutoPublish] = useState(repo.auto_publish && canAutoPublish(plan));
  const publicUrl = `${origin}/c/${repo.public_slug}`;
  const launcherSnippet = `<script src="${origin}/widget.js" data-slug="${repo.public_slug}" async></script>`;
  const feedSnippet = `<script src="${origin}/widget.js" data-slug="${repo.public_slug}" data-mode="feed" async></script>`;

  return (
    <form
      className="space-y-6"
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        startTransition(async () => {
          if (preview) {
            toast.message("Preview: settings are not saved.");
            return;
          }
          const result = await updateRepoSettings(repo.id, {
            auto_publish: autoPublish,
            slack_webhook_url: String(form.get("slack_webhook_url") ?? ""),
            discord_webhook_url: String(form.get("discord_webhook_url") ?? ""),
            public_slug: String(form.get("public_slug") ?? ""),
            custom_domain: String(form.get("custom_domain") ?? ""),
          });
          if (result.error) toast.error(result.error);
          else toast.success("Saved");
        });
      }}
    >
      <div className="space-y-2">
        <Label htmlFor="public_slug">Public slug</Label>
        <Input id="public_slug" name="public_slug" defaultValue={repo.public_slug} />
        <p className="text-xs text-muted-foreground">
          User notes at <code>/c/{repo.public_slug}</code>
          {plan !== "free" ? (
            <>
              {" "}
              · technical notes at <code>/c/{repo.public_slug}/dev</code>
            </>
          ) : null}
        </p>
      </div>

      <div className="flex items-center justify-between gap-4 border border-border px-4 py-3">
        <div>
          <p className="font-medium">Auto-publish</p>
          <p className="text-sm text-muted-foreground">
            {canAutoPublish(plan)
              ? "Publish high-confidence, non-breaking entries without review."
              : "Pro and Team can auto-publish. Uncertain or breaking entries still wait for review."}
          </p>
        </div>
        <Switch
          checked={autoPublish}
          disabled={!canAutoPublish(plan)}
          onCheckedChange={setAutoPublish}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="custom_domain">Custom domain</Label>
        <Input
          id="custom_domain"
          name="custom_domain"
          defaultValue={repo.custom_domain ?? ""}
          placeholder="changelog.acme.dev"
          disabled={!canUseCustomDomain(plan)}
        />
        <p className="text-xs text-muted-foreground">
          Point a CNAME at your Purser host after upgrading. DNS mapping is configured in your host dashboard.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="slack_webhook_url">Slack webhook</Label>
        <Input
          id="slack_webhook_url"
          name="slack_webhook_url"
          defaultValue={repo.slack_webhook_url ?? ""}
          placeholder="https://hooks.slack.com/services/..."
        />
        <p className="text-xs text-muted-foreground">
          Posted on publish, not on draft creation. Free posts a title and link. Pro posts the user note.
        </p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="discord_webhook_url">Discord webhook</Label>
        <Input
          id="discord_webhook_url"
          name="discord_webhook_url"
          defaultValue={repo.discord_webhook_url ?? ""}
          placeholder="https://discord.com/api/webhooks/..."
          disabled={!canNotifyDiscord(plan)}
        />
        {!canNotifyDiscord(plan) ? (
          <p className="text-xs text-muted-foreground">Discord posting is on the Team plan.</p>
        ) : (
          <p className="text-xs text-muted-foreground">Posted on publish, not on draft creation.</p>
        )}
      </div>

      <div className="border border-border p-4 text-sm">
        <p className="font-medium">In-app launcher</p>
        <pre className="mt-2 overflow-x-auto text-xs">{launcherSnippet}</pre>
        <p className="mt-4 font-medium">Docs feed</p>
        <pre className="mt-2 overflow-x-auto text-xs">{feedSnippet}</pre>
        <p className="mt-2 text-xs text-muted-foreground">
          RSS: {publicUrl}/rss.xml
        </p>
      </div>

      <div className="flex gap-3">
        <Button type="submit" disabled={pending}>
          Save
        </Button>
        <Button
          type="button"
          variant="destructive"
          disabled={pending}
          onClick={() => {
            if (!confirm("Disconnect this repo?")) return;
            startTransition(async () => {
              if (preview) {
                toast.message("Preview: the repo is not disconnected.");
                return;
              }
              const result = await deleteRepo(repo.id);
              if (result.error) toast.error(result.error);
              else window.location.href = "/dashboard/repos";
            });
          }}
        >
          Disconnect
        </Button>
      </div>
    </form>
  );
}
