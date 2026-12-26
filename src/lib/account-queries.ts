import { queryOptions } from "@tanstack/react-query";
import { getAccountSettings, getDashboard } from "@/lib/account.functions";

export function dashboardOptions(userId: string | undefined) {
  return queryOptions({ queryKey: ["dashboard", userId], queryFn: () => getDashboard() });
}

export function accountSettingsOptions(userId: string | undefined) {
  return queryOptions({
    queryKey: ["account-settings", userId],
    queryFn: () => getAccountSettings(),
  });
}
