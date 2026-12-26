import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, Clock3, Layers3, Package, Send, Sparkles } from "lucide-react";

import { AppShell } from "@/components/app-shell";
import { dashboardOptions } from "@/lib/account-queries";
import { AccountRouteError, AccountNotFound } from "@/components/route-error";
import { useAuth } from "@/lib/auth";

import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () =>
    pageHead(
      "Visão geral — Smart Seller",
      "Acompanhe seus produtos, franquia de IA e divulgações iniciadas.",
    ),
  loader: ({ context }) => context.queryClient.ensureQueryData(dashboardOptions(context.user.id)),
  errorComponent: AccountRouteError,
  notFoundComponent: AccountNotFound,
  component: DashboardPage,
});

function DashboardPage() {
  const { user } = useAuth();
  const dashboardQuery = useSuspenseQuery(dashboardOptions(user?.id));
  const data = dashboardQuery.data;
  const premium = data.premium;
  const quotaLimit = data.quotaLimit;
  const used = data.generations;
  const remaining = data.remaining;
  const userName =
    data?.displayName || user?.user_metadata["name"] || user?.email?.split("@")[0] || "Afiliado";

  return (
    <AppShell userName={userName}>
      <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8 lg:py-10">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">
              Visão geral
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">
              Olá, {userName}.
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Sua operação, sem informações inventadas ou promessas de vendas.
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold">
            <span className="h-2 w-2 rounded-full bg-primary" />
            {data.validationMode
              ? "Validação gratuita"
              : `Plano ${premium ? "Premium" : "Gratuito"}`}
          </span>
        </div>

        {data.validationMode ? (
          <p className="mt-4 text-sm text-muted-foreground">
            Acesso gratuito durante a validação. Sem cobrança, cartão ou conversão automática em
            assinatura paga.
          </p>
        ) : null}

        {dashboardQuery.isError ? (
          <div
            role="alert"
            className="mt-8 rounded-xl border border-destructive/30 bg-destructive/5 p-5 text-sm text-destructive"
          >
            Não foi possível carregar os números da conta.{" "}
            <button
              className="font-semibold underline"
              onClick={() => void dashboardQuery.refetch()}
            >
              Tentar novamente
            </button>
          </div>
        ) : null}

        <section className="mt-8 grid gap-4 sm:grid-cols-3" aria-label="Resumo da conta">
          <article className="rounded-2xl border border-border bg-card p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-muted-foreground">Produtos</p>
              <Package className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-5 text-3xl font-semibold tracking-tight">
              {dashboardQuery.isPending ? "—" : (data?.products ?? 0)}
              <span className="ml-2 text-sm font-normal text-muted-foreground">
                / {premium ? "4 ativos" : "2 ativos"}
              </span>
            </p>
            <p className="mt-2 text-xs text-muted-foreground">{data?.favorites ?? 0} favoritos</p>
          </article>
          <article className="rounded-2xl border border-border bg-card p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-muted-foreground">Gerações restantes</p>
              <Sparkles className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-5 text-3xl font-semibold tracking-tight">
              {dashboardQuery.isPending ? "—" : remaining}
              <span className="ml-2 text-sm font-normal text-muted-foreground">
                de {quotaLimit}
              </span>
            </p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${Math.min(100, (used / quotaLimit) * 100)}%` }}
              />
            </div>
          </article>
          <article className="rounded-2xl border border-border bg-card p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-muted-foreground">Divulgações iniciadas</p>
              <Send className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-5 text-3xl font-semibold tracking-tight">
              {dashboardQuery.isPending ? "—" : (data?.shares ?? 0)}
            </p>
            <p className="mt-2 text-xs text-muted-foreground">Sem métricas de vendas ou cliques</p>
          </article>
        </section>

        <section className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <article className="relative overflow-hidden rounded-2xl bg-hero p-6 text-hero-foreground sm:p-8">
            <div className="relative z-10">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-signal">
                <Layers3 className="h-3.5 w-3.5" />
                Fundação concluída
              </span>
              <h2 className="mt-6 max-w-md text-2xl font-semibold tracking-[-0.035em]">
                Seu catálogo está pronto para começar.
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-6 text-white/60">
                Cadastre produtos, preserve seus links de afiliado, organize categorias e envie imagens.
              </p>
              <div className="mt-7 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-signal">
                <Link to="/produtos" className="inline-flex items-center gap-2">Abrir catálogo<ArrowRight className="h-4 w-4" /></Link>
              </div>
            </div>
          </article>
          <article className="rounded-2xl border border-border bg-card p-6">
            <h2 className="text-lg font-semibold tracking-tight">Complete seu perfil comercial</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Revise telefone, plataformas, apresentação e assinatura usados nas futuras mensagens.
            </p>
            <Link
              to="/configuracoes"
              className="mt-6 inline-flex h-10 items-center gap-2 rounded-lg border border-input px-4 text-sm font-semibold hover:bg-accent"
            >
              Revisar configurações
              <ArrowRight className="h-4 w-4" />
            </Link>
          </article>
        </section>

        <section className="mt-6 rounded-2xl border border-border bg-card p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold tracking-tight">Últimas divulgações</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Seu histórico real aparecerá aqui.
              </p>
            </div>
            <Clock3 className="h-5 w-5 text-muted-foreground" />
          </div>
          <div className="mt-6 rounded-xl border border-dashed border-border py-10 text-center">
            <Send className="mx-auto h-6 w-6 text-muted-foreground" />
            <p className="mt-3 text-sm font-medium">Nenhuma divulgação iniciada</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Os recursos de geração e compartilhamento serão validados nas próximas etapas.
            </p>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
