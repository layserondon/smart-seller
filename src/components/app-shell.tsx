import { useState, type ReactNode } from "react";
import { LayoutDashboard, LogOut, Package, Send, Settings, Workflow } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";

import { Brand, BrandMark } from "@/components/brand";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { performLogout } from "@/lib/auth-actions";
import { supabase } from "@/integrations/supabase/client";

const upcoming = [
  { icon: Package, label: "Produtos", stage: "" },
  { icon: Send, label: "Divulgação", stage: "Etapa 4" },
  { icon: Workflow, label: "Esteira Inteligente", stage: "Etapa futura" },
];

export function AppShell({ children, userName }: { children: ReactNode; userName: string }) {
  const queryClient = useQueryClient();
  const location = useLocation();
  const navigate = useNavigate();
  const initials = userName.trim().slice(0, 1).toUpperCase() || "S";

  const [signingOut, setSigningOut] = useState(false);
  async function signOut() {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await performLogout({
        cancelQueries: () => queryClient.cancelQueries(),
        clearCache: () => queryClient.clear(),
        signOut: () => supabase.auth.signOut(),
        navigate: () => navigate({ to: "/auth", replace: true }),
      });
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Não foi possível sair. Tente novamente.",
      );
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-sidebar-border bg-sidebar lg:flex">
        <div className="px-6 py-7">
          <Link to="/dashboard">
            <Brand />
          </Link>
        </div>
        <nav className="flex-1 px-4" aria-label="Navegação principal">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
            Seu espaço
          </p>
          <Link
            to="/dashboard"
            aria-current={location.pathname === "/dashboard" ? "page" : undefined}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold ${location.pathname === "/dashboard" ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-muted-foreground hover:bg-sidebar-accent/60"}`}
          >
            <LayoutDashboard className="h-4 w-4" />
            Visão geral
          </Link>
          <div className="mb-3 mt-8 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
            Operação
          </div>
          <div className="space-y-1">
            {upcoming.map((item) => item.label === "Produtos" ? (
              <Link key={item.label} to="/produtos" aria-current={location.pathname === "/produtos" ? "page" : undefined}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-semibold ${location.pathname === "/produtos" ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-muted-foreground hover:bg-sidebar-accent/60"}`}>
                <item.icon className="h-4 w-4" /><span className="min-w-0 flex-1 truncate">{item.label}</span>
              </Link>
            ) : (
              <button key={item.label} type="button" disabled className="flex w-full cursor-not-allowed items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-muted-foreground/65">
                <item.icon className="h-4 w-4" /><span className="min-w-0 flex-1 truncate">{item.label}</span><span className="text-[9px] font-semibold uppercase tracking-wide">{item.stage}</span>
              </button>
            ))}
          </div>
          <div className="mb-3 mt-8 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
            Conta
          </div>
          <Link
            to="/configuracoes"
            aria-current={location.pathname === "/configuracoes" ? "page" : undefined}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold ${location.pathname === "/configuracoes" ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-muted-foreground hover:bg-sidebar-accent/60"}`}
          >
            <Settings className="h-4 w-4" />
            Configurações
          </Link>
        </nav>
        <div className="m-4 rounded-xl border border-sidebar-border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{userName}</p>
              <p className="text-xs text-muted-foreground">Sua conta</p>
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="mt-3 w-full justify-start px-0 text-muted-foreground"
            disabled={signingOut}
            onClick={() => void signOut()}
          >
            <LogOut />
            Sair da conta
          </Button>
        </div>
      </aside>

      <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-border bg-background/95 px-5 backdrop-blur lg:ml-64 lg:justify-end">
        <div className="lg:hidden">
          <Link to="/dashboard">
            <BrandMark className="text-primary" />
          </Link>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="lg:hidden"
            disabled={signingOut}
            onClick={() => void signOut()}
            aria-label="Sair da conta"
          >
            <LogOut />
          </Button>
        </div>
      </header>
      <main className="pb-24 lg:ml-64 lg:pb-0">{children}</main>

      <nav
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 border-t border-border bg-background/95 p-2 backdrop-blur lg:hidden"
        aria-label="Navegação móvel"
      >
        <Link
          to="/dashboard"
          className={`flex flex-col items-center gap-1 rounded-lg py-2 text-xs font-semibold ${location.pathname === "/dashboard" ? "text-primary" : "text-muted-foreground"}`}
        >
          <LayoutDashboard className="h-5 w-5" />
          Visão geral
        </Link>
        <Link
          to="/produtos"
          className={`flex flex-col items-center gap-1 rounded-lg py-2 text-xs font-semibold ${location.pathname === "/produtos" ? "text-primary" : "text-muted-foreground"}`}
        >
          <Package className="h-5 w-5" />
          Produtos
        </Link>
        <Link
          to="/configuracoes"
          className={`flex flex-col items-center gap-1 rounded-lg py-2 text-xs font-semibold ${location.pathname === "/configuracoes" ? "text-primary" : "text-muted-foreground"}`}
        >
          <Settings className="h-5 w-5" />
          Configurações
        </Link>
      </nav>
    </div>
  );
}
