import { createFileRoute, Outlet, redirect, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/app/AppShell";
import { Button } from "@/components/ui/button";
import { perfilQuery } from "@/lib/monitoreo";

// Sin señal (o con señal inestable) se usa la sesión guardada en el dispositivo en vez de preguntar al servidor.
async function usuarioActual() {
  const sesionLocal = async () => (await supabase.auth.getSession()).data.session?.user ?? null;
  if (typeof navigator !== "undefined" && !navigator.onLine) return sesionLocal();
  const { data, error } = await supabase.auth.getUser();
  if (error && (error.status === undefined || error.status === 0 || error.status >= 500)) return sesionLocal();
  return data.user;
}

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async ({ context }) => {
    const user = await usuarioActual();
    if (!user) throw redirect({ to: "/auth" });
    const perfil = await context.queryClient.ensureQueryData(perfilQuery(user.id));
    return { perfil };
  },
  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  const { perfil } = Route.useRouteContext();
  if (!perfil || perfil.estado !== "Activo") return <SinAcceso />;
  return (
    <AppShell perfil={perfil}>
      <Outlet />
    </AppShell>
  );
}

function SinAcceso() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="max-w-sm rounded-lg border bg-card p-6 text-center">
        <h1 className="text-lg font-bold">Tu cuenta no tiene acceso</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Tu cuenta está pendiente de aprobación o no está activa. Pide al Administrador que la revise desde la pantalla Usuarios.
        </p>
        <Button
          className="mt-4"
          onClick={async () => {
            queryClient.clear();
            await supabase.auth.signOut();
            navigate({ to: "/auth", replace: true });
          }}
        >
          Volver al inicio de sesión
        </Button>
      </div>
    </div>
  );
}
