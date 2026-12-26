<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Smart Seller architecture

- Use React, TypeScript, Tailwind CSS v4 and TanStack Start with the fixed file router; this is the supported web stack.
- Use Lovable Cloud for PostgreSQL, app-owned Auth and private Storage; enforce ownership with RLS and composite foreign keys.
- Use authenticated TanStack server functions for app operations and file server routes for external callers, not Edge Functions; these boundaries match the deployed runtime.
- Keep protected pages under `_authenticated/route.tsx` with client-only session verification; the server cannot read browser-held Auth sessions.
- Resolve plan and quota from backend records; subscription and generation writes are backend-only to prevent forged browser values.
- Keep Lovable AI Gateway calls and credentials on the server; only add inference in the approved AI phase.
- Use Lovable Payments with Stripe only after eligibility, explicit confirmation and enablement; billing belongs to the monetization phase.
- Use manifest-only PWA installation unless offline support is explicitly authorized; installation belongs to finalization.
- Persist batch progress in Cloud and use durable, idempotent execution; browser timers must not own the Esteira.

- Keep generation identities and successful consumption immutable; validate historical references on insert rather than cascading catalog deletion, so deletion never refunds quota.
- Save account settings through the owner-scoped transactional database function, called by an authenticated server function; its narrow definer privilege replaces direct account writes.
- Keep MVP validation free with automatic renewal disabled in the server and database; monetization requires an explicit future commercial decision.
