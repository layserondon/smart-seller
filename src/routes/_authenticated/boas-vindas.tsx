import { Suspense, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, FileCheck2, Loader2, ShieldCheck } from "lucide-react";

import { Brand } from "@/components/brand";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useServerFn } from "@tanstack/react-start";
import { AccountSettingsForm } from "@/components/account-settings-form";
import { acceptDocuments } from "@/lib/legal.functions";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { hasRequiredAcceptances, LEGAL_VERSION, LEGAL_VERSIONS } from "@/lib/legal";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/boas-vindas")({
  head: () =>
    pageHead(
      "Boas-vindas — Smart Seller",
      "Revise os documentos e conclua a configuração inicial da sua conta Smart Seller.",
    ),
  component: WelcomePage,
});

function WelcomePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [terms, setTerms] = useState(false);
  const [privacy, setPrivacy] = useState(false);

  const [error, setError] = useState("");

  const documentsQuery = useQuery({
    queryKey: ["welcome-acceptances", user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      const { data, error: queryError } = await supabase
        .from("legal_acceptances")
        .select("document_type, document_version");
      if (queryError) throw queryError;
      return data;
    },
  });

  const alreadyAccepted = hasRequiredAcceptances(documentsQuery.data ?? []);

  const saveAcceptances = useServerFn(acceptDocuments);
  const acceptanceMutation = useMutation({
    mutationFn: async () => {
      setError("");
      await saveAcceptances({
        data: {
          terms:
            alreadyAccepted || terms
              ? true
              : (() => {
                  throw new Error("Aceite os Termos de Uso.");
                })(),
          privacy:
            alreadyAccepted || privacy
              ? true
              : (() => {
                  throw new Error("Aceite a Política de Privacidade.");
                })(),
          termsVersion: LEGAL_VERSIONS.terms,
          privacyVersion: LEGAL_VERSIONS.privacy,
        },
      });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["welcome-acceptances", user?.id] });
      await navigate({ to: "/dashboard" });
    },
    onError: (failure) =>
      setError(failure instanceof Error ? failure.message : "Não foi possível registrar o aceite."),
  });
  const loading = acceptanceMutation.isPending;

  return (
    <main className="min-h-screen bg-background px-5 py-5">
      <div className="mx-auto flex max-w-3xl items-center justify-between">
        <Brand />
        <ThemeToggle />
      </div>
      <section className="mx-auto max-w-2xl py-12 sm:py-20">
        <div className="mb-8 grid h-14 w-14 place-items-center rounded-2xl bg-primary text-primary-foreground">
          <ShieldCheck className="h-7 w-7" />
        </div>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">
          Só mais um passo
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-[-0.045em]">
          Transparência desde o começo
        </h1>
        <p className="mt-4 text-base leading-7 text-muted-foreground">
          Revise como o Smart Seller funciona e quais dados você compartilha. A autorização
          promocional é opcional e independente.
        </p>

        <section className="my-8" aria-label="Conclusão do cadastro">
          <h2 className="mb-3 text-lg font-semibold">Complete seu cadastro</h2>
          <p className="mb-5 text-sm leading-6 text-muted-foreground">
            Confira e salve nome, telefone e plataformas. Os mesmos dados são necessários para quem
            entra por e-mail ou Google.
          </p>
          <Suspense fallback={<p>Carregando configurações</p>}>
            <AccountSettingsForm />
          </Suspense>
        </section>

        {documentsQuery.isPending ? (
          <div className="my-10 flex justify-center">
            <Loader2 className="animate-spin text-primary" />
          </div>
        ) : alreadyAccepted ? (
          <div className="mt-8 rounded-xl border border-primary/25 bg-primary/5 p-5 text-sm leading-6">
            <FileCheck2 className="mb-3 h-5 w-5 text-primary" />
            Os documentos necessários já foram aceitos nesta conta.
          </div>
        ) : (
          <div className="mt-8 space-y-4">
            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-card p-5">
              <Checkbox
                className="mt-1"
                checked={terms}
                onCheckedChange={(checked) => setTerms(checked === true)}
              />
              <span className="text-sm leading-6">
                Li e aceito os{" "}
                <Link to="/termos" className="font-semibold text-primary underline">
                  Termos de Uso
                </Link>
                , incluindo a revisão humana antes de cada divulgação.
              </span>
            </label>
            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-card p-5">
              <Checkbox
                className="mt-1"
                checked={privacy}
                onCheckedChange={(checked) => setPrivacy(checked === true)}
              />
              <span className="text-sm leading-6">
                Li e aceito a{" "}
                <Link to="/privacidade" className="font-semibold text-primary underline">
                  Política de Privacidade
                </Link>{" "}
                e o tratamento dos dados necessários ao serviço.
              </span>
            </label>
          </div>
        )}

        {error ? (
          <p
            role="alert"
            className="mt-4 rounded-lg bg-destructive/10 p-3 text-sm text-destructive"
          >
            {error}
          </p>
        ) : null}
        <Button
          type="button"
          size="lg"
          className="mt-7 h-12 w-full rounded-lg"
          disabled={loading || documentsQuery.isPending}
          onClick={() => acceptanceMutation.mutate()}
        >
          {loading ? <Loader2 className="animate-spin" /> : <ArrowRight />}
          {loading ? "Salvando..." : "Concluir e acessar"}
        </Button>
        <p className="mt-4 text-center text-xs text-muted-foreground">
          Versão registrada: {LEGAL_VERSION}
        </p>
      </section>
    </main>
  );
}
