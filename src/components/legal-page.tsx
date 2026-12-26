import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { Link } from "@tanstack/react-router";

import { Brand } from "@/components/brand";
import { ThemeToggle } from "@/components/theme-toggle";
import { LEGAL_VERSION } from "@/lib/legal";

export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-5 py-5">
          <Link to="/" aria-label="Voltar ao Smart Seller">
            <Brand />
          </Link>
          <ThemeToggle />
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-5 py-10 sm:py-16">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
        >
          <ArrowLeft className="h-4 w-4" /> Voltar
        </Link>
        <p className="mt-10 text-xs font-bold uppercase tracking-[0.18em] text-primary">
          Documento legal
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-[-0.04em]">{title}</h1>
        <div className="mt-5 rounded-lg border border-border bg-secondary p-4 text-sm leading-6 text-secondary-foreground">
          Minuta preliminar ({LEGAL_VERSION}), sujeita à revisão da AvengerCode antes da publicação
          comercial.
        </div>
        <article className="mt-10 space-y-8 text-sm leading-7 text-muted-foreground [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2]:text-foreground [&_li]:mt-2">
          {children}
        </article>
      </main>
    </div>
  );
}
