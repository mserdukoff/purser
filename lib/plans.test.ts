import { describe, expect, it } from "vitest";
import {
  canNotify,
  canNotifyDiscord,
  canNotifyFull,
  canUseTechnical,
  showBranding,
} from "@/lib/plans";

describe("plan entitlements", () => {
  it("gives every plan basic Slack", () => {
    expect(canNotify("free")).toBe(true);
    expect(canNotify("pro")).toBe(true);
    expect(canNotify("team")).toBe(true);
  });

  it("reserves full Slack copy, technical notes, and Discord", () => {
    expect(canNotifyFull("free")).toBe(false);
    expect(canNotifyFull("pro")).toBe(true);
    expect(canUseTechnical("free")).toBe(false);
    expect(canUseTechnical("pro")).toBe(true);
    expect(canNotifyDiscord("pro")).toBe(false);
    expect(canNotifyDiscord("team")).toBe(true);
    expect(showBranding("free")).toBe(true);
    expect(showBranding("pro")).toBe(false);
  });
});
