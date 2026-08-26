import { describe, expect, it } from "vitest";
import { buildNotifyText } from "@/lib/notify";

describe("buildNotifyText", () => {
  it("uses a branded title and link on free", () => {
    expect(
      buildNotifyText({
        plan: "free",
        fullName: "acme/api",
        publicSlug: "acme",
        summary: "Exports finish twice as fast.",
        category: "feature",
        slackWebhookUrl: "https://hooks.slack.com/services/x",
        discordWebhookUrl: null,
      })
    ).toBe("Purser: acme/api published an update\nhttp://localhost:3000/c/acme\nvia Purser");
  });

  it("posts the user note, category, and breaking flag on Pro", () => {
    expect(
      buildNotifyText({
        plan: "pro",
        fullName: "acme/api",
        publicSlug: "acme",
        summary: "Orders now require an idempotency key.",
        category: "breaking",
        isBreaking: true,
        slackWebhookUrl: "https://hooks.slack.com/services/x",
        discordWebhookUrl: null,
      })
    ).toBe(
      "Breaking change\nbreaking\nOrders now require an idempotency key.\nhttp://localhost:3000/c/acme"
    );
  });
});
