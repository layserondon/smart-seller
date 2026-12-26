import { describe, expect, it } from "vitest";

import { hasRequiredAcceptances, LEGAL_VERSION } from "@/lib/legal";
import { generationAllowance, isPremiumActive, remainingGenerations } from "@/lib/plans";

const NOW = Date.parse("2026-12-18T12:00:00.000Z");

describe("Legal acceptance gate", () => {
  it("requires both terms and privacy acceptance", () => {
    expect(
      hasRequiredAcceptances([{ document_type: "terms", document_version: LEGAL_VERSION }]),
    ).toBe(false);
    expect(
      hasRequiredAcceptances([{ document_type: "privacy", document_version: LEGAL_VERSION }]),
    ).toBe(false);
    expect(
      hasRequiredAcceptances([
        { document_type: "terms", document_version: LEGAL_VERSION },
        { document_type: "privacy", document_version: LEGAL_VERSION },
      ]),
    ).toBe(true);
  });
});

describe("V1 plan allowances", () => {
  it("gives the free plan five monthly generations", () => {
    expect(generationAllowance(false)).toBe(5);
    expect(remainingGenerations(false, 2)).toBe(3);
  });

  it("gives Premium one hundred monthly generations", () => {
    expect(generationAllowance(true)).toBe(100);
    expect(remainingGenerations(true, 100)).toBe(0);
  });

  it("keeps an unexpired seven-day trial Premium without a card requirement", () => {
    expect(
      isPremiumActive(
        {
          plan: "premium",
          status: "trialing",
          trial_ends_at: "2026-12-25T12:00:00.000Z",
          current_period_end: null,
        },
        NOW,
      ),
    ).toBe(true);
  });

  it("returns an expired trial to the free allowance", () => {
    expect(
      isPremiumActive(
        {
          plan: "premium",
          status: "trialing",
          trial_ends_at: "2026-12-17T12:00:00.000Z",
          current_period_end: null,
        },
        NOW,
      ),
    ).toBe(false);
  });

  it("does not treat a cancelled period as Premium after its paid end date", () => {
    expect(
      isPremiumActive(
        {
          plan: "premium",
          status: "active",
          trial_ends_at: null,
          current_period_end: "2026-12-17T12:00:00.000Z",
        },
        NOW,
      ),
    ).toBe(false);
  });
});

import { accountSchema } from "@/lib/account-schema";

describe("Profile input validation", () => {
  it("rejects missing names and overlong signature data", () => {
    const input = {
      name: "Ana",
      phone: "(11) 99999-9999",
      pageName: "",
      presentation: "",
      signature: "",
      platforms: ["amazon"],
      customPlatforms: [],
      marketing: false,
    };
    expect(accountSchema.safeParse(input).success).toBe(true);
    expect(accountSchema.safeParse({ ...input, name: " " }).success).toBe(false);
    expect(accountSchema.safeParse({ ...input, signature: "a".repeat(201) }).success).toBe(false);
  });
});
