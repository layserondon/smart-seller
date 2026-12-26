import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, Loader2 } from "lucide-react";

import { AuthLayout } from "@/components/auth-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { canResetPassword } from "@/lib/auth-actions";
import { authErrorMessage } from "@/lib/auth-errors";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/reset-password")({
  head: () =>
    pageHead(
      "Definir nova senha — Smart Seller",
      "Defina uma nova senha para recuperar seu acesso ao Smart Seller.",
    ),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const { recovery, session, loading: authLoading, clearRecovery } = useAuth();
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (!canResetPassword(recovery, Boolean(session))) {
      setError("Solicite um novo link de recuperação.");
      return;
    }
    if (password.length < 8) {
      setError("Use pelo menos 8 caracteres.");
      return;
    }
    if (password !== confirmation) {
      setError("As senhas não coincidem.");
      return;
    }
    setLoading(true);
    try {
      const { data: verified, error: verifyError } = await supabase.auth.getUser();
      if (verifyError || !verified.user) throw new Error("Solicite um novo link de recuperação.");
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) {
        setError(authErrorMessage(updateError));
        return;
      }
      clearRecovery();
      setSuccess(true);
    } catch {
      setError(
        "Não foi possível validar o link ou atualizar a senha. Solicite um novo link e tente novamente.",
      );
    } finally {
      setLoading(false);
    }
  }

  const canReset = canResetPassword(recovery, Boolean(session));

  return (
    <AuthLayout
      eyebrow="Nova senha"
      title={success ? "Senha atualizada" : "Escolha uma nova senha"}
      description={
        success
          ? "Seu acesso já pode continuar com a nova senha."
          : "A nova senha precisa ter pelo menos 8 caracteres."
      }
    >
      {success ? (
        <div className="text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-primary" />
          <Link
            to="/dashboard"
            className="mt-7 inline-flex h-11 w-full items-center justify-center rounded-lg bg-primary text-sm font-semibold text-primary-foreground"
          >
            Acessar meu painel
          </Link>
        </div>
      ) : authLoading ? (
        <div className="flex justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
          <span className="sr-only">Validando link</span>
        </div>
      ) : canReset ? (
        <form className="space-y-5" onSubmit={(event) => void handleSubmit(event)}>
          <div className="space-y-2">
            <Label htmlFor="reset-password">Nova senha</Label>
            <Input
              id="reset-password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="h-11"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirm-password">Repita a nova senha</Label>
            <Input
              id="confirm-password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              value={confirmation}
              onChange={(event) => setConfirmation(event.target.value)}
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
            {loading ? "Salvando..." : "Salvar nova senha"}
          </Button>
        </form>
      ) : (
        <div className="rounded-xl border border-border p-5">
          <p className="text-sm leading-6 text-muted-foreground">
            Este link de recuperação é inválido ou já expirou. Solicite um novo para continuar.
          </p>
          <Link
            to="/recuperar-senha"
            className="mt-5 inline-flex font-semibold text-primary hover:underline"
          >
            Solicitar novo link
          </Link>
        </div>
      )}
    </AuthLayout>
  );
}
