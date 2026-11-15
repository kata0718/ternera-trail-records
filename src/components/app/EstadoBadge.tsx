import { Badge } from "@/components/ui/badge";
import type { Estado, TipoRegistro } from "@/lib/ternera-data";

const estadoVariante = {
  Lactancia: "straw",
  Destete: "accent",
  Recría: "success",
  "En tratamiento": "destructive",
} as const;

export function EstadoBadge({ estado }: { estado: Estado }) {
  return <Badge variant={estadoVariante[estado]}>{estado}</Badge>;
}

const tipoVariante = {
  Vacuna: "success",
  Tratamiento: "accent",
  Revisión: "secondary",
} as const;

export function TipoBadge({ tipo }: { tipo: TipoRegistro }) {
  return <Badge variant={tipoVariante[tipo]}>{tipo}</Badge>;
}
