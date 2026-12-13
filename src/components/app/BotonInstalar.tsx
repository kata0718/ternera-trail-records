import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { instalarApp, useEstadoInstalacion } from "@/lib/instalar-app";

// Botón "Instalar app". Solo aparece cuando el dispositivo puede instalarla y aún no lo está.
export function BotonInstalar({ className }: { className?: string }) {
  const estado = useEstadoInstalacion();
  if (estado === "instalada" || estado === "no") return null;

  if (estado === "disponible") {
    return (
      <Button variant="outline" size="sm" className={className} onClick={() => void instalarApp()}>
        <Download className="h-4 w-4" /> Instalar app
      </Button>
    );
  }

  // iPhone y iPad no permiten instalar con un botón: se muestran los pasos.
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className={className}>
          <Download className="h-4 w-4" /> Instalar app
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64 text-sm">
        En Safari, toca el botón Compartir y luego “Añadir a pantalla de inicio”.
      </PopoverContent>
    </Popover>
  );
}
