import { createFileRoute } from "@tanstack/react-router";

import { accountSettingsOptions } from "@/lib/account-queries";
import { AccountRouteError, AccountNotFound } from "@/components/route-error";
import { AccountSettingsForm } from "@/components/account-settings-form";
import { AppShell } from "@/components/app-shell";
import { ThemeToggle } from "@/components/theme-toggle";
import { useAuth } from "@/lib/auth";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/configuracoes")({
  head: () =>
    pageHead(
      "Configurações — Smart Seller",
      "Edite seus dados, plataformas, assinatura e preferências da conta.",
    ),
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(accountSettingsOptions(context.user.id)),
  errorComponent: AccountRouteError,
  notFoundComponent: AccountNotFound,
  component: SettingsPage,
});

function SettingsPage() {
  const { user } = useAuth();
  const userName = user?.user_metadata["name"] || user?.email?.split("@")[0] || "Afiliado";

  return (
    <AppShell userName={userName}>
      <div className="mx-auto max-w-4xl px-5 py-8 sm:px-8 lg:py-10">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Sua conta</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">
          Configurações
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Mantenha seus dados e preferências atualizados.
        </p>
        <section className="my-6 flex items-center justify-between rounded-2xl border border-border bg-card p-5 sm:p-6">
          <div>
            <h2 className="text-lg font-semibold">Aparência</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Alterne entre claro e escuro. A escolha fica salva na sua conta.
            </p>
          </div>
          <ThemeToggle />
        </section>
        <AccountSettingsForm />
      </div>
    </AppShell>
  );
}
