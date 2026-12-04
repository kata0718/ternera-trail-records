import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Check, Monitor, Moon, Palette, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { APARIENCIA_KEY, esOscuro, leerPreferencias, type Preferencias } from "@/lib/apariencia";
import { cn } from "@/lib/utils";

const Contexto = createContext<{ preferencias: Preferencias; cambiar: (p: Preferencias) => void } | null>(null);
export function AparienciaProvider({ children }: { children: ReactNode }) {
  const [preferencias, setPreferencias] = useState<Preferencias>({ modo: "sistema", color: "verde" });
  const [listo, setListo] = useState(false);
  useEffect(() => {
    try { setPreferencias(leerPreferencias(localStorage.getItem(APARIENCIA_KEY))); } catch { /* Storage may be disabled. */ }
    setListo(true);
  }, []);
  useEffect(() => {
    if (!listo) return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    function aplicar() {
      const root = document.documentElement;
      root.classList.toggle("dark", esOscuro(preferencias.modo, media.matches));
      root.dataset["color"] = preferencias.color;
    }
    aplicar();
    media.addEventListener("change", aplicar);
    try { localStorage.setItem(APARIENCIA_KEY, JSON.stringify(preferencias)); } catch { /* Theme still works for this visit. */ }
    return () => media.removeEventListener("change", aplicar);
  }, [preferencias, listo]);
  return <Contexto.Provider value={{ preferencias, cambiar: setPreferencias }}>{children}</Contexto.Provider>;
}

const modos = [{ valor: "claro", nombre: "Claro", Icono: Sun }, { valor: "oscuro", nombre: "Oscuro", Icono: Moon }, { valor: "sistema", nombre: "Predeterminado", Icono: Monitor }] as const;
const colores = [{ valor: "verde", nombre: "Verde", clase: "bg-paleta-verde" }, { valor: "azul", nombre: "Azul", clase: "bg-paleta-azul" }, { valor: "terracota", nombre: "Terracota", clase: "bg-paleta-terracota" }, { valor: "morado", nombre: "Morado", clase: "bg-paleta-morado" }] as const;
export function Apariencia() {
  const contexto = useContext(Contexto);
  if (!contexto) return null;
  const { preferencias, cambiar } = contexto;
  return <Popover><PopoverTrigger asChild><Button variant="outline" size="icon" aria-label="Apariencia" title="Apariencia" className="shrink-0 bg-card text-primary"><Palette className="h-4 w-4" /></Button></PopoverTrigger><PopoverContent align="end" className="w-[min(350px,calc(100vw-2rem))] p-5">
    <h2 className="text-xl">Apariencia</h2>
    <p className="mb-3 mt-4 text-xs font-semibold text-muted-foreground">Modo</p>
    <div role="group" aria-label="Modo de apariencia" className="grid grid-cols-[1fr_1fr_1.5fr] gap-1 rounded-md bg-muted p-1">{modos.map(({ valor, nombre, Icono }) => <Button key={valor} variant="ghost" aria-pressed={preferencias.modo === valor} onClick={() => cambiar({ ...preferencias, modo: valor })} className={cn("h-14 min-w-0 flex-col gap-1 px-1 text-[11px]", preferencias.modo === valor && "bg-card text-primary shadow-sm")}><Icono className="h-4 w-4" />{nombre}</Button>)}</div>
    <p className="mb-3 mt-5 text-xs font-semibold text-muted-foreground">Color</p>
    <div role="group" aria-label="Color de la aplicación" className="grid grid-cols-4 gap-2">{colores.map(({ valor, nombre, clase }) => <div key={valor} className="flex flex-col items-center gap-2"><Button variant="ghost" size="icon" aria-label={nombre} aria-pressed={preferencias.color === valor} onClick={() => cambiar({ ...preferencias, color: valor })} className={cn("h-10 w-10 rounded-full border-2 border-transparent p-1", preferencias.color === valor && "border-primary")}><span className={cn("grid h-7 w-7 place-items-center rounded-full text-paleta-foreground", clase)}>{preferencias.color === valor && <Check className="h-4 w-4" />}</span></Button><span className="text-[11px] text-muted-foreground">{nombre}</span></div>)}</div>
  </PopoverContent></Popover>;
}