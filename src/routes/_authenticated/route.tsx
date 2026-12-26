import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { hasRequiredAcceptances } from "@/lib/legal";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async ({ location }) => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) throw redirect({ to: "/auth" });
    if (location.pathname !== "/boas-vindas") {
      const { data: acceptances, error: acceptanceError } = await supabase
        .from("legal_acceptances")
        .select("document_type, document_version");
      if (acceptanceError) throw acceptanceError;
      const { data: complete, error: profileError } = await supabase.rpc("has_complete_profile");
      if (profileError) throw profileError;
      if (!hasRequiredAcceptances(acceptances) || !complete) throw redirect({ to: "/boas-vindas" });
    }
    return { user: data.user };
  },
  component: () => <Outlet />,
});
