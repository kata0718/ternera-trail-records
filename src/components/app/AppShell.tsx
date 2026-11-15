import { useState, type ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import {
  Bell,
  FlaskConical,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  SlidersHorizontal,
  Users,
  Warehouse,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import type { Perfil } from "@/lib/monitoreo";

const enlaces = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, admin: false },
  { to: "/corrales", label: "Corrales", icon: Warehouse, admin: false },
  { to: "/alertas", label: "Alertas", icon: Bell, admin: false },
  { to: "/historial", label: "Historial", icon: History, admin: false },
  { to: "/parametros", label: "Parámetros", icon: SlidersHorizontal, admin: true },
  { to: "/usuarios", label: "Usuarios", icon: Users, admin: true },
  { to: "/simulador", label: "Simulador", icon: FlaskConical, admin: true },
] as const;

function Marca() {
  return (
    <div className="flex items-center gap-2.5">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground">
        <Warehouse className="h-5 w-5" />
      </span>
      <div className="leading-tight">
        <p className="text-sm font-bold">Monitoreo de la ternerera</p>
        <p className="text-xs text-muted-foreground">Fundo San Carlos</p>
      </div>
    </div>
  );
}

function Navegacion({ perfil, alNavegar }: { perfil: Perfil; alNavegar?: () => void }) {
  const esAdmin = perfil.rol === "Administrador";
  return (
    <nav className="flex flex-col gap-1">
      {enlaces
        .filter((e) => !e.admin || esAdmin)
        .map((e, i, arr) => (
          <div key={e.to}>
            {e.admin && !arr[i - 1]?.admin && (
              <p className="mb-1 mt-4 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Administración
              </p>
            )}
            <Link
              to={e.to}
              onClick={alNavegar}
              activeOptions={{ exact: e.to === "/" }}
              className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground data-[status=active]:bg-accent data-[status=active]:text-accent-foreground"
            >
              <e.icon className="h-4 w-4" />
              {e.label}
            </Link>
          </div>
        ))}
    </nav>
  );
}

function Usuario({ perfil }: { perfil: Perfil }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  async function salir() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }
  return (
    <div className="border-t pt-4">
      <p className="truncate text-sm font-semibold">{perfil.nombre}</p>
      <p className="text-xs text-muted-foreground">{perfil.rol}</p>
      <Button variant="outline" size="sm" className="mt-3 w-full" onClick={salir}>
        <LogOut /> Cerrar sesión
      </Button>
    </div>
  );
}

export function AppShell({ perfil, children }: { perfil: Perfil; children: ReactNode }) {
  const [abierto, setAbierto] = useState(false);
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[15rem_1fr]">
      <aside className="sticky top-0 hidden h-screen flex-col justify-between border-r bg-card p-4 lg:flex">
        <div className="space-y-6">
          <Marca />
          <Navegacion perfil={perfil} />
        </div>
        <Usuario perfil={perfil} />
      </aside>

      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b bg-card px-4 lg:hidden">
        <Marca />
        <Sheet open={abierto} onOpenChange={setAbierto}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Abrir menú">
              <Menu />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="flex w-72 flex-col justify-between">
            <div className="space-y-6">
              <SheetTitle className="sr-only">Menú</SheetTitle>
              <Marca />
              <Navegacion perfil={perfil} alNavegar={() => setAbierto(false)} />
            </div>
            <Usuario perfil={perfil} />
          </SheetContent>
        </Sheet>
      </header>

      <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
    </div>
  );
}
