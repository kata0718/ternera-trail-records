import { Lightbulb } from "lucide-react";
export function Recomendacion({ texto }: { texto: string | null | undefined }) {
  if (!texto) return null;
  return <aside className="mt-3 rounded-md border border-amarillo/30 bg-amarillo-soft p-3 text-amarillo-fg"><p className="flex items-center gap-2 text-xs font-bold"><Lightbulb className="h-4 w-4" />Qué hacer</p><p className="mt-1 text-sm leading-relaxed">{texto}</p></aside>;
}