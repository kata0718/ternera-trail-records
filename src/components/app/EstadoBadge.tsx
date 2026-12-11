import { AlertTriangle, CheckCircle2, CircleAlert, CircleDashed, Eye, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

const estilosEstado = {
  Verde: { clase: "bg-verde-soft text-verde-fg border-verde/30", Icono: CheckCircle2 },
  Amarillo: { clase: "bg-amarillo-soft text-amarillo-fg border-amarillo/50", Icono: AlertTriangle },
  Rojo: { clase: "bg-rojo-soft text-rojo-fg border-rojo/30", Icono: CircleAlert },
} as const;

/** Muestra el estado calculado por la base (Verde / Amarillo / Rojo), siempre con texto. */
export function EstadoMedicionBadge({ estado, className }: { estado: string | null | undefined; className?: string }) {
  const e = estado && estado in estilosEstado ? estilosEstado[estado as keyof typeof estilosEstado] : null;
  if (!e) {
    return (
      <span className={cn("inline-flex items-center gap-1 rounded-full border bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground", className)}>
        <CircleDashed className="h-3.5 w-3.5" /> Sin datos
      </span>
    );
  }
  const { clase, Icono } = e;
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold", clase, className)}>
      <Icono className="h-3.5 w-3.5" /> {estado}
    </span>
  );
}

export function SeveridadBadge({ severidad }: { severidad: string | null }) {
  const critico = severidad === "Crítico";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold",
        critico ? "bg-rojo-soft text-rojo-fg border-rojo/30" : "bg-amarillo-soft text-amarillo-fg border-amarillo/50",
      )}
    >
      {critico ? <CircleAlert className="h-3.5 w-3.5" /> : <AlertTriangle className="h-3.5 w-3.5" />}
      {severidad ?? "—"}
    </span>
  );
}

export function EstadoAlertaBadge({ estado }: { estado: string | null }) {
  const Icono = estado === "Activa" ? CircleAlert : estado === "Reconocida" ? Eye : ShieldCheck;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium",
        estado === "Activa" ? "border-rojo/30 text-rojo-fg" : "bg-muted text-muted-foreground",
      )}
    >
      <Icono className="h-3.5 w-3.5" /> {estado ?? "—"}
    </span>
  );
}
