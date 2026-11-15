import { createFileRoute, Outlet, redirect, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/app/AppShell";
import { Button } from "@/components/ui/button";
import { perfilQuery } from "@/lib/monitoreo";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async ({ context }) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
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
          Tu correo no está asociado a un usuario activo del sistema. Pide al Administrador que revise tu cuenta.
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
