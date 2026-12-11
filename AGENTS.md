## Project rules
- The database is the user's own Supabase project and is read-only for schema: never create/alter/drop tables, views or policies; propose SQL to the user instead. Why: the user owns and manages the schema.
- All data access runs in the browser through the generated Supabase client so RLS (rol_actual / usuario_actual_id) enforces permissions; no server functions or admin client. Why: every permission rule already lives in the database.
- Signed-in pages live under `src/routes/_authenticated/` (ssr: false, loads the `usuarios` profile into route context); Administrador-only pages live under `_authenticated/_admin/`, which redirects other roles. Shared query options live in `src/lib/monitoreo.ts`.
- Browser tracking queries and pure chart/alert normalization live in `src/lib/seguimiento.ts`; keep new-view adapters separate from integration-generated types so schema ownership stays external.
- Mount one critical-alert observer in the authenticated shell, baseline existing alerts on entry, and deduplicate by ID; this avoids duplicate notifications across pages and devices.
- Enrich both alert view queries with ID-batched browser reads of `alertas.recomendacion`; the externally managed views omit the guidance, so its source stays in the database under RLS.
- Keep appearance in one root provider with validated browser-local preferences and semantic CSS overrides; system mode follows device changes and status colors never change with the selected palette.
- Render the shared calf logo using an alpha mask from the original bitmap and semantic foreground/background tokens; the same artwork follows palette changes on sign-in and every navigation layout.
