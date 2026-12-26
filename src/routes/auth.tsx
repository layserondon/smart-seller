import { createFileRoute, redirect } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/auth")({
  head: () => pageHead("Entrar — Smart Seller", "Acesse sua conta Smart Seller."),
  beforeLoad: () => {
    throw redirect({ to: "/" });
  },
});
