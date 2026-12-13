import { useState, type ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Bell, FlaskConical, History, LayoutDashboard, LogOut, MoreHorizontal, SlidersHorizontal, Users, Warehouse, Sprout } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { AvisosCriticos, useCriticas } from "@/components/app/AvisosCriticos";
import { Apariencia } from "@/components/app/Apariencia";
import { BotonInstalar } from "@/components/app/BotonInstalar";
import { LogoTernero } from "@/components/app/LogoTernero";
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
function Marca() { return <div className="flex items-center gap-3"><LogoTernero decorativo className="h-12 w-12" /><div><p className="font-display text-lg leading-tight text-forest-foreground">Ternerera<br />San Carlos</p><p className="mt-1 text-[10px] uppercase text-forest-muted">Fundo San Carlos</p></div></div>; }
function Cuenta({ cantidad }: { cantidad: number }) { return cantidad > 0 ? <span aria-label={`${cantidad} alertas críticas activas`} className="ml-auto grid h-5 min-w-5 place-items-center rounded-full bg-rojo px-1 text-[10px] font-bold text-destructive-foreground">{cantidad}</span> : null; }
function Navegacion({ perfil, cantidad, alNavegar }: { perfil: Perfil; cantidad: number; alNavegar?: () => void }) {
  return <nav className="flex flex-col gap-1.5">{enlaces.filter(e => !e.admin || perfil.rol === "Administrador").map((e,i,arr) => <div key={e.to}>{e.admin && !arr[i-1]?.admin && <p className="mb-2 mt-7 px-3 text-[10px] font-semibold uppercase text-forest-muted">Administración</p>}<Link to={e.to} onClick={alNavegar} activeOptions={{ exact: e.to === "/" }} className="flex items-center gap-3 rounded-md px-3 py-3 text-sm font-medium text-forest-muted transition-colors hover:bg-forest-active hover:text-forest-foreground data-[status=active]:bg-forest-active data-[status=active]:text-forest-foreground"><e.icon className="h-[18px] w-[18px]" strokeWidth={1.6} />{e.label}{e.to === "/alertas" && <Cuenta cantidad={cantidad} />}</Link></div>)}</nav>;
}
function Usuario({ perfil }: { perfil: Perfil }) {
 const navigate = useNavigate(); const queryClient = useQueryClient();
 async function salir() { await queryClient.cancelQueries(); queryClient.clear(); await supabase.auth.signOut(); navigate({ to: "/auth", replace: true }); }
 return <div className="border-t border-forest-muted/20 pt-5"><div className="flex items-center gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-forest-active font-display text-lg text-forest-foreground">{perfil.nombre.slice(0,1)}</span><div className="min-w-0"><p className="truncate text-sm font-semibold text-forest-foreground">{perfil.nombre}</p><p className="text-xs text-forest-muted">{perfil.rol}</p></div><Button variant="ghost" size="icon" aria-label="Cerrar sesión" title="Cerrar sesión" className="ml-auto shrink-0 text-forest-muted hover:bg-forest-active hover:text-forest-foreground" onClick={salir}><LogOut className="h-4 w-4" /></Button></div></div>;
}
export function AppShell({ perfil, children }: { perfil: Perfil; children: ReactNode }) {
 const [abierto, setAbierto] = useState(false); const { cantidad } = useCriticas();
 return <div className="min-h-screen lg:grid lg:grid-cols-[15.5rem_1fr]">
  <aside className="sticky top-0 hidden h-screen flex-col justify-between bg-forest px-5 py-7 lg:flex"><div><Marca /><div className="my-7 border-t border-forest-muted/20" /><Navegacion perfil={perfil} cantidad={cantidad} /></div><div className="space-y-4"><p className="flex items-center gap-2 px-3 text-xs text-forest-muted"><Sprout className="h-4 w-4" />Cuidado que crece día a día</p><Usuario perfil={perfil} /></div></aside>
  <div className="min-w-0"><header className="flex h-20 items-center justify-between bg-forest px-4 lg:hidden"><Marca /><p className="text-xs text-forest-muted">{perfil.nombre.split(" ")[0]}</p></header><div className="mx-auto flex w-full max-w-[1400px] items-center justify-end gap-3 px-4 pt-3 sm:px-7 lg:px-10"><BotonInstalar /><AvisosCriticos usuario={perfil.id} /><span className="h-6 border-l" /><Apariencia /></div><main className="mx-auto w-full max-w-[1400px] px-4 pb-28 pt-7 sm:px-7 lg:px-10 lg:py-10">{children}</main></div>
  <nav aria-label="Menú inferior" className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 border-t bg-card px-1 pb-[env(safe-area-inset-bottom)] shadow-field lg:hidden">{enlaces.slice(0,4).map(e => <Link key={e.to} to={e.to} activeOptions={{ exact: e.to === "/" }} className="relative flex h-16 min-w-0 flex-col items-center justify-center gap-1 text-[10px] font-medium text-muted-foreground data-[status=active]:text-primary"><e.icon className="h-5 w-5" strokeWidth={1.6} /><span>{e.label}</span>{e.to === "/alertas" && cantidad > 0 && <span className="absolute right-2 top-1"><Cuenta cantidad={cantidad} /></span>}</Link>)}<Sheet open={abierto} onOpenChange={setAbierto}><SheetTrigger asChild><Button variant="ghost" className="h-16 flex-col gap-1 rounded-none px-1 text-[10px] text-muted-foreground" aria-label="Más opciones"><MoreHorizontal className="h-5 w-5" />Más</Button></SheetTrigger><SheetContent side="bottom" className="max-h-[85dvh] overflow-y-auto bg-forest p-5"><SheetTitle className="sr-only">Menú San Carlos</SheetTitle><Marca /><div className="my-5"><Navegacion perfil={perfil} cantidad={cantidad} alNavegar={() => setAbierto(false)} /></div><Usuario perfil={perfil} /></SheetContent></Sheet></nav>
 </div>;
}
