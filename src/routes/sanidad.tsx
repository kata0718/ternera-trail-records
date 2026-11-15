import { createFileRoute } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TipoBadge } from "@/components/app/EstadoBadge";
import { NuevoRegistroDialog } from "@/components/app/NuevoRegistroDialog";
import { diasHasta, formatearFecha } from "@/lib/ternera-data";
import { useTernera } from "@/lib/ternera-store";

export const Route = createFileRoute("/sanidad")({
  head: () => ({
    meta: [
      { title: "Sanidad — La Ternerera" },
      { name: "description", content: "Vacunas, tratamientos y revisiones de cada ternero con su próximo control." },
      { property: "og:title", content: "Calendario sanitario — La Ternerera" },
      { property: "og:description", content: "Lleva el historial de vacunas y tratamientos de tus terneros." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Sanidad,
});

function Sanidad() {
  const { terneros, registros } = useTernera();
  const porId = new Map(terneros.map((t) => [t.id, t]));
  const ordenados = [...registros].sort((a, b) => (a.fecha < b.fecha ? 1 : -1));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-semibold">Sanidad</h1>
          <p className="mt-1 text-muted-foreground">Vacunas, tratamientos y revisiones</p>
        </div>
        <NuevoRegistroDialog />
      </div>

      <Card className="mt-6 overflow-hidden shadow-soft">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Fecha</TableHead>
              <TableHead>Ternero</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Descripción</TableHead>
              <TableHead>Próximo control</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {ordenados.length === 0 && (
              <TableRow><TableCell colSpan={5} className="py-10 text-center text-muted-foreground">Aún no hay registros.</TableCell></TableRow>
            )}
            {ordenados.map((r) => {
              const t = porId.get(r.terneroId);
              const dias = r.proximaFecha ? diasHasta(r.proximaFecha) : null;
              return (
                <TableRow key={r.id}>
                  <TableCell className="whitespace-nowrap">{formatearFecha(r.fecha)}</TableCell>
                  <TableCell className="font-medium">{t ? `#${t.arete} · ${t.nombre}` : "—"}</TableCell>
                  <TableCell><TipoBadge tipo={r.tipo} /></TableCell>
                  <TableCell className="max-w-sm text-sm">{r.descripcion}</TableCell>
                  <TableCell className="whitespace-nowrap">
                    {r.proximaFecha ? (
                      <span className={dias !== null && dias <= 1 ? "font-semibold text-destructive" : ""}>
                        {formatearFecha(r.proximaFecha)}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
