import { useState, type FormEvent } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TIPOS_REGISTRO, hoyISO, nuevoId, type TipoRegistro } from "@/lib/ternera-data";
import { agregarRegistro, useTernera } from "@/lib/ternera-store";

export function NuevoRegistroDialog() {
  const { terneros } = useTernera();
  const [abierto, setAbierto] = useState(false);
  const [terneroId, setTerneroId] = useState("");
  const [tipo, setTipo] = useState<TipoRegistro>("Vacuna");

  function guardar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!terneroId) {
      toast.error("Elige un ternero");
      return;
    }
    const f = new FormData(e.currentTarget);
    const proxima = String(f.get("proximaFecha") || "");
    agregarRegistro({
      id: nuevoId("r"),
      terneroId,
      tipo,
      fecha: String(f.get("fecha")),
      descripcion: String(f.get("descripcion")).trim(),
      ...(proxima ? { proximaFecha: proxima } : {}),
    });
    toast.success("Registro sanitario guardado");
    setAbierto(false);
    setTerneroId("");
  }

  return (
    <Dialog open={abierto} onOpenChange={setAbierto}>
      <DialogTrigger asChild>
        <Button>
          <Plus /> Nuevo registro
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">Registro sanitario</DialogTitle>
        </DialogHeader>
        <form onSubmit={guardar} className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label>Ternero</Label>
            <Select value={terneroId} onValueChange={setTerneroId}>
              <SelectTrigger><SelectValue placeholder="Elegir…" /></SelectTrigger>
              <SelectContent>
                {terneros.map((t) => (
                  <SelectItem key={t.id} value={t.id}>
                    {t.arete} · {t.nombre || "Sin nombre"}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Tipo</Label>
            <Select value={tipo} onValueChange={(v) => setTipo(v as TipoRegistro)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {TIPOS_REGISTRO.map((t) => (
                  <SelectItem key={t} value={t}>{t}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="fecha">Fecha</Label>
            <Input id="fecha" name="fecha" type="date" defaultValue={hoyISO()} required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="proximaFecha">Próximo control</Label>
            <Input id="proximaFecha" name="proximaFecha" type="date" />
          </div>
          <div className="col-span-2 space-y-1.5">
            <Label htmlFor="descripcion">Descripción</Label>
            <Textarea id="descripcion" name="descripcion" placeholder="Producto, dosis, observaciones…" required />
          </div>
          <DialogFooter className="col-span-2 mt-2">
            <Button type="submit">Guardar</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
