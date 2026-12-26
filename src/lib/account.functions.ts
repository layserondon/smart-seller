import { accountSchema } from "@/lib/account-schema";
import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  generationAllowance,
  hasPremiumAccess,
  remainingGenerations,
  MVP_VALIDATION_ACTIVE,
} from "@/lib/plans";

export const getDashboard = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const { data: verified, error: authError } = await supabase.auth.getUser();
    if (authError || !verified.user) throw new Error("Acesso não autorizado");
    const { data: complete, error: completeError } = await supabase.rpc("has_complete_profile");
    if (completeError || !complete)
      throw new Error("Complete seu cadastro antes de acessar o painel.");
    const [products, favorites, shares, generations, profile, subscription] = await Promise.all([
      supabase.from("products").select("id", { count: "exact", head: true }),
      supabase
        .from("products")
        .select("id", { count: "exact", head: true })
        .eq("is_favorite", true),
      supabase.from("shares").select("id", { count: "exact", head: true }),
      supabase.rpc("count_monthly_generations"),
      supabase.from("profiles").select("display_name").eq("id", userId).single(),
      supabase
        .from("subscriptions")
        .select("plan, status, trial_ends_at, current_period_end")
        .eq("user_id", userId)
        .single(),
    ]);
    const error =
      products.error ??
      favorites.error ??
      shares.error ??
      generations.error ??
      profile.error ??
      subscription.error;
    if (error) throw error;
    const premium = hasPremiumAccess(subscription.data);
    return {
      products: products.count ?? 0,
      favorites: favorites.count ?? 0,
      shares: shares.count ?? 0,
      generations: Number(generations.data ?? 0),
      displayName: profile.data?.display_name ?? "",
      premium,
      validationMode: MVP_VALIDATION_ACTIVE,
      quotaLimit: generationAllowance(premium),
      remaining: remainingGenerations(premium, Number(generations.data ?? 0)),
    };
  });

export const getAccountSettings = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const { data: verified, error: authError } = await supabase.auth.getUser();
    if (authError || !verified.user) throw new Error("Acesso não autorizado");
    const [profile, platforms, settings] = await Promise.all([
      supabase
        .from("profiles")
        .select("display_name, phone, page_name, presentation, signature")
        .eq("id", userId)
        .single(),
      supabase.from("user_platforms").select("id, platform_key, custom_name").order("created_at"),
      supabase.from("user_settings").select("marketing_opt_in").eq("user_id", userId).single(),
    ]);
    const error = profile.error ?? platforms.error ?? settings.error;
    if (error) throw error;
    if (!profile.data || !platforms.data || !settings.data)
      throw new Error("Dados da conta incompletos");
    return {
      profile: profile.data,
      platforms: platforms.data,
      marketing: settings.data.marketing_opt_in,
    };
  });

export const saveAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => accountSchema.parse(input))
  .handler(async ({ context, data }) => {
    const { supabase, userId } = context;
    const { data: verified, error: authError } = await supabase.auth.getUser();
    if (authError || !verified.user) throw new Error("Acesso não autorizado");
    const { error } = await supabase.rpc("save_account_atomic", { payload: data });
    if (error)
      throw new Error("Não foi possível salvar as configurações. Nenhuma alteração foi aplicada.");
    return { success: true };
  });
