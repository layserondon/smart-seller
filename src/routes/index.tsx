import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Loader2 } from "lucide-react";

import { AuthLayout } from "@/components/auth-layout";
import { GoogleButton } from "@/components/google-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { lovable } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { authErrorMessage } from "@/lib/auth-errors";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Entrar — Smart Seller",
      "Acesse seu espaço Smart Seller para organizar produtos e preparar divulgações.",
    ),
  component: Index,
});

function Index() {
  const navigate = useNavigate();
  const { session, loading: authLoading, refresh } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!authLoading && session) void navigate({ to: "/dashboard" });
  }, [authLoading, session, navigate]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (signInError) {
      setError(authErrorMessage(signInError));
      return;
    }
    await refresh();
    await navigate({ to: "/dashboard" });
  }

  async function handleGoogle() {
    setError("");
    setGoogleLoading(true);
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin,
      extraParams: { prompt: "select_account" },
    });
    if (result.error) {
      setError(authErrorMessage(result.error));
      setGoogleLoading(false);
      return;
    }
    if (result.redirected) return;
    await refresh();
    setGoogleLoading(false);
    await navigate({ to: "/dashboard" });
  }

  return (
    <AuthLayout
      eyebrow="Bem-vindo de volta"
      title="Entre no seu espaço"
      description="Continue organizando sua operação de divulgação."
    >
      <p className="mb-5 rounded-lg bg-primary/5 p-3 text-sm text-muted-foreground">Validação gratuita do Smart Seller. Sem cobrança, cartão ou assinatura paga automática.</p>
      <form className="space-y-5" onSubmit={(event) => void handleSubmit(event)}>
        <div className="space-y-2">
          <Label htmlFor="email">E-mail</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="voce@exemplo.com"
            className="h-11"
          />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Senha</Label>
            <Link
              to="/recuperar-senha"
              className="text-xs font-semibold text-primary hover:underline"
            >
              Esqueci minha senha
            </Link>
          </div>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="h-11"
          />
        </div>
        {error ? (
          <p
            role="alert"
            className="rounded-lg bg-destructive/10 p-3 text-sm leading-5 text-destructive"
          >
            {error}
          </p>
        ) : null}
        <Button
          type="submit"
          size="lg"
          className="h-11 w-full rounded-lg"
          disabled={loading || googleLoading || authLoading}
        >
          {loading ? <Loader2 className="animate-spin" /> : <ArrowRight />}
          {loading ? "Entrando..." : "Entrar"}
        </Button>
      </form>
      <div className="my-6 flex items-center gap-4 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        ou
        <span className="h-px flex-1 bg-border" />
      </div>
      <GoogleButton mode="sign-in" loading={googleLoading} onClick={() => void handleGoogle()} />
      <p className="mt-8 text-center text-sm text-muted-foreground">
        Ainda não tem uma conta?{" "}
        <Link to="/cadastro" className="font-semibold text-primary hover:underline">
          Criar conta
        </Link>
      </p>
    </AuthLayout>
  );
}
