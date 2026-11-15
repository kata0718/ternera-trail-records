import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { EstadoBadge } from "@/components/app/EstadoBadge";
import { NuevoTerneroDialog } from "@/components/app/NuevoTerneroDialog";
import { ESTADOS, edadEnDias, gananciaDiaria, type Estado } from "@/lib/ternera-data";
import { actualizarTernero, eliminarTernero, useTernera } from "@/lib/ternera-store";

export const Route = createFileRoute("/terneros")({
  head: () => ({
    meta: [
      { title: "Terneros — La Ternerera" },
      { name: "description", content: "Registro de terneros: arete, raza, madre, pesos, estado y guachera." },
      { property: "og:title", content: "Registro de terneros — La Ternerera" },
      { property: "og:description", content: "Busca, registra y actualiza a cada ternero de tu crianza." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Terneros,
});

function Terneros() {
  const { terneros } = useTernera();
  const [busqueda, setBusqueda] = useState("");
  const [filtro, setFiltro] = useState<"todos" | Estado>("todos");

  const lista = useMemo(() => {
    const q = busqueda.toLowerCase().trim();
    return terneros.filter(
      (t) =>
        (filtro === "todos" || t.estado === filtro) &&
        (!q || [t.arete, t.nombre, t.raza, t.madre, t.guachera].some((v) => v.toLowerCase().includes(q))),
    );
  }, [terneros, busqueda, filtro]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-semibold">Terneros</h1>
          <p className="mt-1 text-muted-foreground">{terneros.length} animales registrados</p>
        </div>
        <NuevoTerneroDialog />
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Buscar por arete, nombre, madre…" className="pl-9" />
        </div>
        <Select value={filtro} onValueChange={(v) => setFiltro(v as typeof filtro)}>
          <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos los estados</SelectItem>
            {ESTADOS.map((e) => <SelectItem key={e} value={e}>{e}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <Card className="mt-6 overflow-hidden shadow-soft">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Arete</TableHead>
              <TableHead>Nombre</TableHead>
              <TableHead>Sexo / Raza</TableHead>
              <TableHead className="text-right">Edad</TableHead>
              <TableHead className="text-right">Peso</TableHead>
              <TableHead className="text-right">GDP</TableHead>
              <TableHead>Guachera</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {lista.length === 0 && (
              <TableRow><TableCell colSpan={9} className="py-10 text-center text-muted-foreground">Sin resultados.</TableCell></TableRow>
            )}
            {lista.map((t) => (
              <TableRow key={t.id}>
                <TableCell className="font-semibold">#{t.arete}</TableCell>
                <TableCell>
                  {t.nombre || "—"}
                  {t.madre && <p className="text-xs text-muted-foreground">Madre {t.madre}</p>}
                </TableCell>
                <TableCell>{t.sexo}<p className="text-xs text-muted-foreground">{t.raza}</p></TableCell>
                <TableCell className="text-right">{edadEnDias(t.fechaNacimiento)} d</TableCell>
                <TableCell className="text-right">
                  <Input
                    type="number"
                    defaultValue={t.pesoActual}
                    aria-label={`Peso actual de ${t.arete}`}
                    className="ml-auto h-8 w-20 text-right"
                    onBlur={(e) => {
                      const v = Number(e.target.value);
                      if (v > 0 && v !== t.pesoActual) {
                        actualizarTernero(t.id, { pesoActual: v });
                        toast.success(`Peso de #${t.arete} actualizado`);
                      }
                    }}
                  />
                </TableCell>
                <TableCell className="text-right text-sm">{gananciaDiaria(t).toFixed(2)} kg</TableCell>
                <TableCell>{t.guachera}</TableCell>
                <TableCell>
                  <Select value={t.estado} onValueChange={(v) => actualizarTernero(t.id, { estado: v as Estado })}>
                    <SelectTrigger className="h-8 w-auto border-none bg-transparent p-0 shadow-none" aria-label={`Estado de ${t.arete}`}>
                      <EstadoBadge estado={t.estado} />
                    </SelectTrigger>
                    <SelectContent>
                      {ESTADOS.map((e) => <SelectItem key={e} value={e}>{e}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Eliminar ${t.arete}`}
                    onClick={() => {
                      if (confirm(`¿Eliminar el ternero #${t.arete}?`)) eliminarTernero(t.id);
                    }}
                  >
                    <Trash2 />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
