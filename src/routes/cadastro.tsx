import { useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Check, Loader2, MailCheck } from "lucide-react";

import { AuthLayout } from "@/components/auth-layout";
import { GoogleButton } from "@/components/google-button";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { lovable } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { accountSchema } from "@/lib/account-schema";
import { authErrorMessage } from "@/lib/auth-errors";
import { AFFILIATE_PLATFORMS, isPlatformKey } from "@/lib/platforms";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/cadastro")({
  head: () =>
    pageHead(
      "Criar conta — Smart Seller",
      "Cadastre-se no Smart Seller e organize sua rotina de divulgação como afiliado.",
    ),
  component: SignUpPage,
});

function SignUpPage() {
  const navigate = useNavigate();
  const { refresh } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [platforms, setPlatforms] = useState<string[]>([]);
  const [customPlatform, setCustomPlatform] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");
  const [emailSent, setEmailSent] = useState(false);

  function togglePlatform(value: string, checked: boolean) {
    setPlatforms((current) =>
      checked ? [...current, value] : current.filter((item) => item !== value),
    );
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    const custom = customPlatform.trim();
    if (!platforms.some((item) => item !== "other") && !(platforms.includes("other") && custom)) {
      setError("Selecione ao menos uma plataforma ou informe outra manualmente.");
      return;
    }
    if (platforms.includes("other") && !custom) {
      setError("Informe o nome da outra plataforma.");
      return;
    }

    const validation = accountSchema.safeParse({
      name,
      phone,
      pageName: "",
      presentation: "",
      signature: "",
      platforms: platforms.filter(isPlatformKey),
      customPlatforms: platforms.includes("other") ? [custom] : [],
      marketing: false,
    });
    if (!validation.success) {
      setError(validation.error.issues[0]?.message ?? "Revise os dados cadastrais.");
      return;
    }
    setLoading(true);
    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: window.location.origin,
        data: {
          name: name.trim(),
          phone: phone.trim(),
          platforms: platforms.filter(isPlatformKey),
          custom_platforms: platforms.includes("other") ? [custom] : [],
        },
      },
    });
    setLoading(false);
    if (signUpError) {
      setError(authErrorMessage(signUpError));
      return;
    }
    if (!data.session) {
      setEmailSent(true);
      return;
    }
    await refresh();
    await navigate({ to: "/boas-vindas" });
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
    await navigate({ to: "/boas-vindas" });
  }

  if (emailSent) {
    return (
      <AuthLayout
        eyebrow="Confirmação necessária"
        title="Veja seu e-mail"
        description="Sua conta foi criada, mas o acesso só será liberado após a confirmação."
      >
        <div className="rounded-2xl border border-primary/25 bg-primary/5 p-6 text-center">
          <MailCheck className="mx-auto h-9 w-9 text-primary" />
          <p className="mt-5 text-sm leading-7 text-foreground">
            Enviamos um link de confirmação para <strong>{email}</strong>.
          </p>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Abra o link neste dispositivo para continuar, ler os documentos e aceitar os termos.
          </p>
        </div>
        <Link
          to="/"
          className="mt-6 inline-flex h-11 items-center justify-center rounded-lg border border-input text-sm font-semibold hover:bg-accent"
        >
          Voltar para entrar
        </Link>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      eyebrow="Comece gratuitamente"
      title="Crie sua conta"
      description="Seu espaço para tirar a divulgação do modo repetitivo."
    >
      <form className="space-y-4" onSubmit={(event) => void handleSubmit(event)}>
        <div className="space-y-2">
          <Label htmlFor="name">Nome</Label>
          <Input
            id="name"
            autoComplete="name"
            required
            maxLength={100}
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="h-11"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="signup-email">E-mail</Label>
            <Input
              id="signup-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="h-11"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Telefone</Label>
            <Input
              id="phone"
              type="tel"
              autoComplete="tel"
              required
              maxLength={30}
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="(11) 99999-9999"
              className="h-11"
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="new-password">Senha</Label>
          <Input
            id="new-password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="h-11"
          />
          <p className="text-xs text-muted-foreground">Use pelo menos 8 caracteres.</p>
        </div>
        <fieldset className="rounded-xl border border-border p-4">
          <legend className="px-1 text-sm font-semibold">Onde você é afiliado?</legend>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {AFFILIATE_PLATFORMS.map((platform) => (
              <label
                key={platform.value}
                className="flex cursor-pointer items-center gap-2 text-sm"
              >
                <Checkbox
                  checked={platforms.includes(platform.value)}
                  onCheckedChange={(checked) => togglePlatform(platform.value, checked === true)}
                />
                {platform.label}
              </label>
            ))}
            <label className="col-span-2 flex cursor-pointer items-center gap-2 text-sm">
              <Checkbox
                checked={platforms.includes("other")}
                onCheckedChange={(checked) => togglePlatform("other", checked === true)}
              />
              Outra plataforma
            </label>
          </div>
          {platforms.includes("other") ? (
            <Input
              aria-label="Nome da outra plataforma"
              required
              maxLength={80}
              value={customPlatform}
              onChange={(event) => setCustomPlatform(event.target.value)}
              className="mt-4"
              placeholder="Nome da plataforma"
            />
          ) : null}
        </fieldset>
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
          disabled={loading || googleLoading}
        >
          {loading ? <Loader2 className="animate-spin" /> : <ArrowRight />}
          {loading ? "Criando conta..." : "Criar conta"}
        </Button>
        <p className="text-center text-xs leading-5 text-muted-foreground">
          Depois de confirmar o acesso, você poderá ler e aceitar os{" "}
          <Link to="/termos" className="underline">
            Termos
          </Link>{" "}
          e a{" "}
          <Link to="/privacidade" className="underline">
            Política de Privacidade
          </Link>
          .
        </p>
      </form>
      <div className="my-5 flex items-center gap-4 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        ou
        <span className="h-px flex-1 bg-border" />
      </div>
      <GoogleButton mode="sign-up" loading={googleLoading} onClick={() => void handleGoogle()} />
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Já tem uma conta?{" "}
        <Link to="/" className="font-semibold text-primary hover:underline">
          Entrar
        </Link>
      </p>
      <div className="mt-6 flex items-center justify-center gap-2 text-xs text-muted-foreground">
        <Check className="h-3.5 w-3.5 text-primary" />
        Validação gratuita, sem cobrança ou cartão.
      </div>
    </AuthLayout>
  );
}
