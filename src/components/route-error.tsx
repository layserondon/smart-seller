import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

export function AccountRouteError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <main className="grid min-h-screen place-items-center px-5 text-center">
      <div>
        <h1 className="text-2xl font-semibold">Não foi possível carregar sua conta</h1>
        <p className="mt-3 text-sm text-muted-foreground">Confira sua conexão e tente novamente.</p>
        <Button
          className="mt-5"
          onClick={() => {
            void router.invalidate();
            reset();
          }}
        >
          Tentar novamente
        </Button>
      </div>
    </main>
  );
}

export function AccountNotFound() {
  return (
    <main className="grid min-h-screen place-items-center">
      <Link to="/dashboard" className="font-semibold text-primary">
        Voltar ao painel
      </Link>
    </main>
  );
}
