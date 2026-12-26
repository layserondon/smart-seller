import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Loader2, MailCheck } from "lucide-react";

import { AuthLayout } from "@/components/auth-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { authErrorMessage } from "@/lib/auth-errors";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/recuperar-senha")({
  head: () =>
    pageHead(
      "Recuperar senha — Smart Seller",
      "Receba um link seguro para redefinir sua senha do Smart Seller.",
    ),
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (resetError) {
        setError(authErrorMessage(resetError));
        return;
      }
      setSent(true);
    } catch {
      setError("Não foi possível solicitar o link. Verifique sua conexão e tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      eyebrow="Recuperação de acesso"
      title={sent ? "Link enviado" : "Redefina sua senha"}
      description={
        sent
          ? "Confira sua caixa de entrada e também a pasta de spam."
          : "Informe seu e-mail para receber um link seguro de redefinição."
      }
    >
      {sent ? (
        <div className="rounded-2xl border border-primary/25 bg-primary/5 p-6 text-center">
          <MailCheck className="mx-auto h-9 w-9 text-primary" />
          <p className="mt-4 text-sm leading-6">
            Se houver uma conta para <strong>{email}</strong>, o link será enviado.
          </p>
        </div>
      ) : (
        <form className="space-y-5" onSubmit={(event) => void handleSubmit(event)}>
          <div className="space-y-2">
            <Label htmlFor="recovery-email">E-mail</Label>
            <Input
              id="recovery-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="h-11"
            />
          </div>
          {error ? (
            <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </p>
          ) : null}
          <Button type="submit" className="h-11 w-full rounded-lg" disabled={loading}>
            {loading ? <Loader2 className="animate-spin" /> : null}
            {loading ? "Enviando..." : "Enviar link de recuperação"}
          </Button>
        </form>
      )}
      <Link
        to="/"
        className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Voltar para entrar
      </Link>
    </AuthLayout>
  );
}
