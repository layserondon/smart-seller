import type { ReactNode } from "react";
import { Check, Link2, Sparkles } from "lucide-react";

import { Brand } from "@/components/brand";
import { ThemeToggle } from "@/components/theme-toggle";

type AuthLayoutProps = {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
};

export function AuthLayout({ eyebrow, title, description, children }: AuthLayoutProps) {
  return (
    <main className="grid min-h-screen bg-background lg:grid-cols-[1.04fr_0.96fr]">
      <aside className="signal-field relative hidden overflow-hidden bg-hero text-hero-foreground lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16">
        <Brand inverted />
        <div className="relative z-10 max-w-xl">
          <div className="mb-8 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-signal">
            <span className="h-px w-10 bg-signal" />
            Divulgação em fluxo
          </div>
          <h2 className="max-w-lg text-5xl font-semibold leading-[1.04] tracking-[-0.055em] xl:text-6xl">
            Menos repetição.
            <br />
            Mais tempo para vender.
          </h2>
          <p className="mt-6 max-w-md text-base leading-7 text-white/65">
            Organize produtos, adapte mensagens e prepare sua divulgação sem refazer o mesmo
            trabalho.
          </p>
          <div className="mt-10 grid max-w-lg grid-cols-3 gap-3">
            {[
              { icon: Link2, label: "Links organizados" },
              { icon: Sparkles, label: "Conteúdo com IA" },
              { icon: Check, label: "Revisão humana" },
            ].map((item) => (
              <div key={item.label} className="border-t border-white/15 pt-4">
                <item.icon className="h-4 w-4 text-signal" />
                <p className="mt-3 text-xs leading-5 text-white/70">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
        <p className="relative z-10 text-xs text-white/40">
          Produtividade para afiliados, sem promessas de resultados comerciais.
        </p>
      </aside>

      <section className="flex min-h-screen flex-col px-5 py-5 sm:px-8 lg:px-12">
        <div className="flex items-center justify-between">
          <div className="lg:hidden">
            <Brand />
          </div>
          <div className="ml-auto">
            <ThemeToggle />
          </div>
        </div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <div className="mb-8">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-primary">
              {eyebrow}
            </p>
            <h1 className="text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-4xl">
              {title}
            </h1>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">{description}</p>
          </div>
          {children}
        </div>
      </section>
    </main>
  );
}
