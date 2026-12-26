import { z } from "zod";

export const accountSchema = z
  .object({
    name: z.string().trim().min(1).max(100),
    phone: z
      .string()
      .trim()
      .min(1)
      .max(30)
      .refine((value) => {
        const digits = value.replace(/\D/g, "").length;
        return digits >= 8 && digits <= 15;
      }, "Informe um telefone válido."),
    pageName: z.string().trim().max(100),
    presentation: z.string().trim().max(300),
    signature: z.string().trim().max(200),
    platforms: z
      .array(z.enum(["shopee", "amazon", "mercado_livre", "magalu", "aliexpress", "tiktok_shop"]))
      .max(6),
    customPlatforms: z.array(z.string().trim().min(1).max(80)).max(10),
    marketing: z.boolean(),
  })
  .strict()
  .refine((data) => data.platforms.length + data.customPlatforms.length > 0, {
    message: "Selecione ao menos uma plataforma.",
    path: ["platforms"],
  });
