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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ESTADOS, hoyISO, nuevoId, type Estado, type Sexo } from "@/lib/ternera-data";
import { agregarTernero } from "@/lib/ternera-store";

export function NuevoTerneroDialog() {
  const [abierto, setAbierto] = useState(false);
  const [sexo, setSexo] = useState<Sexo>("Hembra");
  const [estado, setEstado] = useState<Estado>("Lactancia");

  function guardar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const pesoNacer = Number(f.get("pesoNacer"));
    const pesoActual = Number(f.get("pesoActual") || pesoNacer);
    agregarTernero({
      id: nuevoId("t"),
      arete: String(f.get("arete")).trim(),
      nombre: String(f.get("nombre")).trim(),
      sexo,
      raza: String(f.get("raza")).trim(),
      fechaNacimiento: String(f.get("fechaNacimiento")),
      pesoNacer,
      pesoActual,
      madre: String(f.get("madre")).trim(),
      estado,
      guachera: String(f.get("guachera")).trim(),
    });
    toast.success("Ternero registrado");
    setAbierto(false);
  }

  return (
    <Dialog open={abierto} onOpenChange={setAbierto}>
      <DialogTrigger asChild>
        <Button>
          <Plus /> Nuevo ternero
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">Registrar ternero</DialogTitle>
        </DialogHeader>
        <form onSubmit={guardar} className="grid grid-cols-2 gap-4">
          <Campo id="arete" label="N° de arete" required />
          <Campo id="nombre" label="Nombre" />
          <div className="space-y-1.5">
            <Label>Sexo</Label>
            <Select value={sexo} onValueChange={(v) => setSexo(v as Sexo)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="Hembra">Hembra</SelectItem>
                <SelectItem value="Macho">Macho</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Campo id="raza" label="Raza" defaultValue="Holstein" required />
          <Campo id="fechaNacimiento" label="Fecha de nacimiento" type="date" defaultValue={hoyISO()} required />
          <Campo id="madre" label="Madre (arete)" />
          <Campo id="pesoNacer" label="Peso al nacer (kg)" type="number" step="0.1" min="0" required />
          <Campo id="pesoActual" label="Peso actual (kg)" type="number" step="0.1" min="0" />
          <Campo id="guachera" label="Guachera / corral" defaultValue="G-01" />
          <div className="space-y-1.5">
            <Label>Estado</Label>
            <Select value={estado} onValueChange={(v) => setEstado(v as Estado)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {ESTADOS.map((e) => (
                  <SelectItem key={e} value={e}>{e}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter className="col-span-2 mt-2">
            <Button type="submit">Guardar</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function Campo({ id, label, ...props }: { id: string; label: string } & React.ComponentProps<typeof Input>) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} name={id} {...props} />
    </div>
  );
}
