export type SubscriptionSnapshot = {
  plan: string;
  status: string;
  trial_ends_at: string | null;
  current_period_end: string | null;
} | null;

export function isPremiumActive(subscription: SubscriptionSnapshot, now = Date.now()): boolean {
  if (!subscription || subscription.plan !== "premium") return false;
  if (subscription.status === "trialing") {
    return subscription.trial_ends_at !== null && Date.parse(subscription.trial_ends_at) > now;
  }
  if (subscription.status === "active" || subscription.status === "cancelled") {
    const end =
      subscription.current_period_end ??
      (subscription.status === "cancelled" ? subscription.trial_ends_at : null);
    return end !== null && Date.parse(end) > now;
  }
  return false;
}

export function generationAllowance(premium: boolean): number {
  return premium ? 100 : 5;
}

export function remainingGenerations(premium: boolean, used: number): number {
  return Math.max(0, generationAllowance(premium) - Math.max(0, used));
}

// Only an explicit AvengerCode commercial decision may disable free MVP validation.
export const MVP_VALIDATION_ACTIVE = true;
export const MVP_VALIDATION_PREMIUM_ACCESS = true;

export function hasPremiumAccess(subscription: SubscriptionSnapshot, now = Date.now()): boolean {
  return MVP_VALIDATION_ACTIVE ? MVP_VALIDATION_PREMIUM_ACCESS : isPremiumActive(subscription, now);
}

export function canRenewSubscription(
  subscription: SubscriptionSnapshot & { cancel_at_period_end?: boolean },
  validationActive = MVP_VALIDATION_ACTIVE,
): boolean {
  return (
    !validationActive &&
    subscription !== null &&
    subscription.status === "active" &&
    subscription.cancel_at_period_end === false &&
    subscription.current_period_end !== null
  );
}
