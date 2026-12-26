import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const acceptDocuments = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z
      .object({
        terms: z.literal(true),
        privacy: z.literal(true),
        termsVersion: z.string().min(1).max(100),
        privacyVersion: z.string().min(1).max(100),
      })
      .strict(),
  )
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase.rpc("accept_current_documents", {
      terms_accepted: data.terms,
      privacy_accepted: data.privacy,
      terms_version: data.termsVersion,
      privacy_version: data.privacyVersion,
    });
    if (error)
      throw new Error(
        "Complete e salve seu cadastro. Se os documentos mudaram, recarregue a página e aceite a versão atual.",
      );
    return { success: true };
  });
