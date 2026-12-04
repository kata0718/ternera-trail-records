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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- The database is the user's own Supabase project and is read-only for schema: never create/alter/drop tables, views or policies; propose SQL to the user instead. Why: the user owns and manages the schema.
- All data access runs in the browser through the generated Supabase client so RLS (rol_actual / usuario_actual_id) enforces permissions; no server functions or admin client. Why: every permission rule already lives in the database.
- Signed-in pages live under `src/routes/_authenticated/` (ssr: false, loads the `usuarios` profile into route context); Administrador-only pages live under `_authenticated/_admin/`, which redirects other roles. Shared query options live in `src/lib/monitoreo.ts`.
- Browser tracking queries and pure chart/alert normalization live in `src/lib/seguimiento.ts`; keep new-view adapters separate from integration-generated types so schema ownership stays external.
- Mount one critical-alert observer in the authenticated shell, baseline existing alerts on entry, and deduplicate by ID; this avoids duplicate notifications across pages and devices.
- Enrich both alert view queries with ID-batched browser reads of `alertas.recomendacion`; the externally managed views omit the guidance, so its source stays in the database under RLS.
- Keep appearance in one root provider with validated browser-local preferences and semantic CSS overrides; system mode follows device changes and status colors never change with the selected palette.
- Render the shared calf logo using an alpha mask from the original bitmap and semantic foreground/background tokens; the same artwork follows palette changes on sign-in and every navigation layout.
