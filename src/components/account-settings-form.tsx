import { useState } from "react";
import { useMutation, useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Plus, Save, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/lib/auth";
import { AFFILIATE_PLATFORMS, isPlatformKey } from "@/lib/platforms";
import { useServerFn } from "@tanstack/react-start";
import { accountSchema } from "@/lib/account-schema";
import { saveAccount } from "@/lib/account.functions";
import { toast } from "sonner";
import { accountSettingsOptions } from "@/lib/account-queries";

type SettingsData = {
  profile: {
    display_name: string | null;
    phone: string | null;
    page_name: string | null;
    presentation: string | null;
    signature: string | null;
  };
  platforms: Array<{ id: string; platform_key: string; custom_name: string | null }>;
  marketing: boolean;
};

export function AccountSettingsForm() {
  const { user } = useAuth();
  const settingsQuery = useSuspenseQuery(accountSettingsOptions(user?.id));

  if (settingsQuery.isPending)
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="animate-spin text-primary" />
        <span className="sr-only">Carregando configurações</span>
      </div>
    );
  if (settingsQuery.isError || !settingsQuery.data || !user)
    return (
      <div
        role="alert"
        className="rounded-xl border border-destructive/30 p-5 text-sm text-destructive"
      >
        Não foi possível carregar suas configurações.{" "}
        <button className="underline" onClick={() => void settingsQuery.refetch()}>
          Tentar novamente
        </button>
      </div>
    );
  return (
    <SettingsFields
      key={`${user.id}-${settingsQuery.dataUpdatedAt}`}
      userId={user.id}
      initial={settingsQuery.data}
    />
  );
}

function SettingsFields({ userId, initial }: { userId: string; initial: SettingsData }) {
  const queryClient = useQueryClient();
  const [name, setName] = useState(initial.profile.display_name ?? "");
  const [phone, setPhone] = useState(initial.profile.phone ?? "");
  const [pageName, setPageName] = useState(initial.profile.page_name ?? "");
  const [presentation, setPresentation] = useState(initial.profile.presentation ?? "");
  const [signature, setSignature] = useState(initial.profile.signature ?? "");
  const [selected, setSelected] = useState<string[]>(
    initial.platforms.map((row) => row.platform_key).filter(isPlatformKey),
  );
  const [customPlatforms, setCustomPlatforms] = useState<string[]>(
    initial.platforms
      .map((row) => row.custom_name)
      .filter((value): value is string => Boolean(value)),
  );
  const [newPlatform, setNewPlatform] = useState("");
  const [marketing, setMarketing] = useState(initial.marketing);

  function togglePlatform(value: string, checked: boolean) {
    setSelected((current) =>
      checked ? [...current, value] : current.filter((item) => item !== value),
    );
  }

  function addCustomPlatform() {
    const value = newPlatform.trim();
    if (!value) return;
    if (!customPlatforms.some((item) => item.toLocaleLowerCase() === value.toLocaleLowerCase())) {
      setCustomPlatforms((current) => [...current, value]);
    }
    setNewPlatform("");
  }

  const save = useServerFn(saveAccount);
  const saveMutation = useMutation({
    mutationFn: async () => {
      const result = accountSchema.safeParse({
        name,
        phone,
        pageName,
        presentation,
        signature,
        platforms: selected.filter(isPlatformKey),
        customPlatforms,
        marketing,
      });
      if (!result.success)
        throw new Error(result.error.issues[0]?.message ?? "Revise os dados cadastrais.");
      await save({
        data: {
          name,
          phone,
          pageName,
          presentation,
          signature,
          platforms: selected.filter(isPlatformKey),
          customPlatforms,
          marketing,
        },
      });
    },
    onSuccess: async () => {
      toast.success("Configurações salvas.");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["account-settings", userId] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard", userId] }),
      ]);
    },
    onError: (error) =>
      toast.error(
        error instanceof Error
          ? error.message
          : "Não foi possível salvar. Nenhuma alteração foi aplicada.",
      ),
  });

  return (
    <form
      className="space-y-6"
      onSubmit={(event) => {
        event.preventDefault();
        saveMutation.mutate();
      }}
    >
      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <h2 className="text-lg font-semibold">Dados cadastrais</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Informações da sua conta e identificação comercial.
        </p>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="settings-name">Nome</Label>
            <Input
              id="settings-name"
              required
              maxLength={100}
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="settings-phone">Telefone</Label>
            <Input
              id="settings-phone"
              required
              type="tel"
              maxLength={30}
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="page-name">Nome ou nome da página</Label>
            <Input
              id="page-name"
              maxLength={100}
              value={pageName}
              onChange={(event) => setPageName(event.target.value)}
              placeholder="Como você assina sua divulgação"
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="presentation">Texto curto de apresentação</Label>
            <Textarea
              id="presentation"
              maxLength={300}
              rows={3}
              value={presentation}
              onChange={(event) => setPresentation(event.target.value)}
              placeholder="Opcional"
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="signature">Assinatura</Label>
            <Textarea
              id="signature"
              maxLength={200}
              rows={2}
              value={signature}
              onChange={(event) => setSignature(event.target.value)}
              placeholder="Opcional; poderá ser removida antes de compartilhar"
            />
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <h2 className="text-lg font-semibold">Plataformas de afiliados</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Selecione as plataformas que você utiliza e adicione outras manualmente.
        </p>
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
          {AFFILIATE_PLATFORMS.map((platform) => (
            <label key={platform.value} className="flex cursor-pointer items-center gap-2 text-sm">
              <Checkbox
                checked={selected.includes(platform.value)}
                onCheckedChange={(checked) => togglePlatform(platform.value, checked === true)}
              />
              {platform.label}
            </label>
          ))}
        </div>
        <div className="mt-6 flex gap-2">
          <Input
            aria-label="Nova plataforma"
            maxLength={80}
            value={newPlatform}
            onChange={(event) => setNewPlatform(event.target.value)}
            placeholder="Outra plataforma"
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                addCustomPlatform();
              }
            }}
          />
          <Button
            type="button"
            variant="outline"
            onClick={addCustomPlatform}
            disabled={!newPlatform.trim()}
          >
            <Plus />
            Adicionar
          </Button>
        </div>
        {customPlatforms.length > 0 ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {customPlatforms.map((platform) => (
              <span
                key={platform}
                className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold"
              >
                {platform}
                <button
                  type="button"
                  aria-label={`Remover ${platform}`}
                  onClick={() =>
                    setCustomPlatforms((current) => current.filter((item) => item !== platform))
                  }
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        ) : null}
      </section>

      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <h2 className="text-lg font-semibold">Comunicações</h2>
        <label className="mt-4 flex cursor-pointer items-start gap-3">
          <Checkbox
            className="mt-1"
            checked={marketing}
            onCheckedChange={(checked) => setMarketing(checked === true)}
          />
          <span className="text-sm leading-6 text-muted-foreground">
            Autorizo receber novidades e comunicações promocionais. Esta escolha é opcional e
            separada dos documentos legais.
          </span>
        </label>
      </section>

      <Button
        type="submit"
        size="lg"
        className="h-11 w-full rounded-lg sm:w-auto"
        disabled={saveMutation.isPending}
      >
        {saveMutation.isPending ? <Loader2 className="animate-spin" /> : <Save />}
        {saveMutation.isPending ? "Salvando..." : "Salvar alterações"}
      </Button>
    </form>
  );
}
