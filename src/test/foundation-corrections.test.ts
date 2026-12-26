import { describe, expect, it, vi } from "vitest";
import { accountSchema } from "@/lib/account-schema";
import { hasRequiredAcceptances, LEGAL_VERSION } from "@/lib/legal";
import { canRenewSubscription, hasPremiumAccess, isPremiumActive } from "@/lib/plans";
import { canResetPassword, performLogout } from "@/lib/auth-actions";

const now = Date.parse("2026-12-22T12:00:00Z");
const account = {
  name: "Ana",
  phone: "(11) 99999-9999",
  pageName: "",
  presentation: "",
  signature: "",
  platforms: ["amazon"],
  customPlatforms: [],
  marketing: false,
};
const subscription = {
  plan: "premium",
  status: "cancelled",
  trial_ends_at: null,
  current_period_end: "2026-12-30T12:00:00Z",
  cancel_at_period_end: true,
};

describe("Current legal documents", () => {
  it("refuses old versions even when both document types exist", () => {
    expect(
      hasRequiredAcceptances([
        { document_type: "terms", document_version: "old" },
        { document_type: "privacy", document_version: LEGAL_VERSION },
      ]),
    ).toBe(false);
  });
  it("requires both current versions", () => {
    expect(
      hasRequiredAcceptances([
        { document_type: "terms", document_version: LEGAL_VERSION },
        { document_type: "privacy", document_version: LEGAL_VERSION },
      ]),
    ).toBe(true);
  });
});
describe("Registration for email and Google", () => {
  it("requires a valid phone for every saved account", () => {
    expect(accountSchema.safeParse(account).success).toBe(true);
    expect(accountSchema.safeParse({ ...account, phone: "" }).success).toBe(false);
    expect(accountSchema.safeParse({ ...account, phone: "abc" }).success).toBe(false);
  });
  it("requires at least one known or custom platform", () => {
    expect(accountSchema.safeParse({ ...account, platforms: [] }).success).toBe(false);
    expect(
      accountSchema.safeParse({ ...account, platforms: [], customPlatforms: ["Loja própria"] })
        .success,
    ).toBe(true);
  });
  it("rejects forged ownership or plan fields", () => {
    expect(accountSchema.safeParse({ ...account, user_id: "another-user" }).success).toBe(false);
    expect(accountSchema.safeParse({ ...account, plan: "premium" }).success).toBe(false);
  });
});
describe("Cancelled Premium and free MVP validation", () => {
  it("keeps paid benefits until the contractual end", () => {
    expect(isPremiumActive(subscription, now)).toBe(true);
    expect(isPremiumActive(subscription, Date.parse(subscription.current_period_end))).toBe(false);
  });
  it("keeps a cancelled trial only until its trial end", () => {
    const trial = {
      ...subscription,
      current_period_end: null,
      trial_ends_at: "2026-12-25T12:00:00Z",
    };
    expect(isPremiumActive(trial, now)).toBe(true);
    expect(isPremiumActive(trial, Date.parse(trial.trial_ends_at))).toBe(false);
  });
  it("does not give perpetual commercial Premium without an end date", () => {
    expect(
      isPremiumActive({ ...subscription, status: "active", current_period_end: null }, now),
    ).toBe(false);
  });
  it("never renews a cancelled subscription", () => {
    expect(canRenewSubscription(subscription, false)).toBe(false);
  });
  it("gives validation access without converting a free account to paid", () => {
    const free = { plan: "free", status: "free", current_period_end: null, trial_ends_at: null };
    expect(hasPremiumAccess(free, now)).toBe(true);
    expect(free.plan).toBe("free");
  });
  it("disables all renewal during validation", () => {
    expect(
      canRenewSubscription({ ...subscription, status: "active", cancel_at_period_end: false }),
    ).toBe(false);
  });
});
describe("Logout and password recovery", () => {
  it("does not navigate when logout returns an error", async () => {
    const navigate = vi.fn();
    await expect(
      performLogout({
        cancelQueries: async () => {},
        clearCache: vi.fn(),
        signOut: async () => ({ error: new Error("offline") }),
        navigate,
      }),
    ).rejects.toThrow("Não foi possível sair");
    expect(navigate).not.toHaveBeenCalled();
  });
  it("cancels queries and clears cache before logging out and navigating", async () => {
    const calls: string[] = [];
    await performLogout({
      cancelQueries: async () => {
        calls.push("cancel");
      },
      clearCache: () => {
        calls.push("clear");
      },
      signOut: async () => {
        calls.push("logout");
        return { error: null };
      },
      navigate: async () => {
        calls.push("navigate");
      },
    });
    expect(calls).toEqual(["cancel", "clear", "logout", "navigate"]);
  });
  it("requires recovery event and authenticated session, not an address marker", () => {
    expect(canResetPassword(false, true)).toBe(false);
    expect(canResetPassword(true, false)).toBe(false);
    expect(canResetPassword(true, true)).toBe(true);
  });
});
