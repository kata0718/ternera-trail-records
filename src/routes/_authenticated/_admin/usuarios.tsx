import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { Loader2, Pencil } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader, RouteError } from "@/components/app/RouteError";
import { formatearFechaHora, usuariosQuery } from "@/lib/monitoreo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/_admin/usuarios")({
  head: () => ({
    meta: [
      { title: "Usuarios — Monitoreo de la ternerera" },
      { name: "description", content: "Listado de usuarios del sistema con su rol y estado." },
      { property: "og:title", content: "Usuarios — Monitoreo de la ternerera" },
      { property: "og:description", content: "Edita nombre, rol y estado de los usuarios." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: ({ context: { queryClient } }) => queryClient.ensureQueryData(usuariosQuery),
  errorComponent: RouteError,
  component: Usuarios,
});

type Usuario = Awaited<ReturnType<NonNullable<typeof usuariosQuery.queryFn>>>[number];

function Usuarios() {
  const { data: usuarios } = useSuspenseQuery(usuariosQuery);
  const { perfil } = Route.useRouteContext();
  const [editando, setEditando] = useState<Usuario | null>(null);

  return (
    <div>
      <PageHeader titulo="Usuarios" descripcion="Los usuarios nuevos se crean fuera de esta aplicación." />
      <div className="overflow-hidden rounded-lg border bg-card">
        <div className="hidden grid-cols-[1.5fr_1.5fr_1fr_1fr_1.2fr_auto] gap-4 border-b bg-muted px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground md:grid">
          <span>Nombre</span>
          <span>Correo</span>
          <span>Rol</span>
          <span>Estado</span>
          <span>Último acceso</span>
          <span className="w-20" />
        </div>
        <ul className="divide-y">
          {usuarios.map((u) => (
            <li key={u.id} className="grid gap-2 px-4 py-3 text-sm md:grid-cols-[1.5fr_1.5fr_1fr_1fr_1.2fr_auto] md:items-center md:gap-4">
              <span className="font-semibold">
                {u.nombre} {u.id === perfil?.id && <span className="font-normal text-muted-foreground">(tú)</span>}
              </span>
              <span className="truncate text-muted-foreground">{u.correo}</span>
              <span>{u.rol}</span>
              <span>
                <span
                  className={cn(
                    "inline-flex rounded-full border px-2 py-0.5 text-xs font-semibold",
                    u.estado === "Activo" ? "bg-verde-soft text-verde-fg border-verde/30" : "bg-muted text-muted-foreground",
                  )}
                >
                  {u.estado}
                </span>
              </span>
              <span className="text-muted-foreground">{formatearFechaHora(u.ultimo_acceso)}</span>
              <Button variant="outline" size="sm" className="w-full md:w-20" onClick={() => setEditando(u)}>
                <Pencil /> Editar
              </Button>
            </li>
          ))}
        </ul>
      </div>
      {editando && (
        <EditarUsuario usuario={editando} esUnoMismo={editando.id === perfil?.id} onClose={() => setEditando(null)} />
      )}
    </div>
  );
}

function EditarUsuario({ usuario, esUnoMismo, onClose }: { usuario: Usuario; esUnoMismo: boolean; onClose: () => void }) {
  const queryClient = useQueryClient();
  const [nombre, setNombre] = useState(usuario.nombre);
  const [rol, setRol] = useState(usuario.rol);
  const [estado, setEstado] = useState(usuario.estado);

  const guardar = useMutation({
    mutationFn: async () => {
      const limpio = nombre.trim();
      if (limpio.length < 1 || limpio.length > 80) throw new Error("El nombre debe tener entre 1 y 80 caracteres.");
      const cambios = esUnoMismo ? { nombre: limpio } : { nombre: limpio, rol, estado };
      const { data, error } = await supabase.from("usuarios").update(cambios).eq("id", usuario.id).select("id");
      if (error) throw new Error(error.message);
      if (!data?.length) throw new Error("No tienes permiso para editar usuarios.");
    },
    onSuccess: () => {
      toast.success("Usuario actualizado");
      queryClient.invalidateQueries({ queryKey: ["usuarios"] });
      queryClient.invalidateQueries({ queryKey: ["perfil"] });
      onClose();
    },
    onError: (e) => toast.error(e.message),
  });

  function enviar(e: FormEvent) {
    e.preventDefault();
    guardar.mutate();
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Editar usuario</DialogTitle>
        </DialogHeader>
        <form onSubmit={enviar} className="space-y-4">
          <p className="text-sm text-muted-foreground">{usuario.correo}</p>
          <div className="space-y-1.5">
            <Label htmlFor="nombre">Nombre</Label>
            <Input id="nombre" value={nombre} maxLength={80} required onChange={(e) => setNombre(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Rol</Label>
              <Select value={rol} onValueChange={setRol} disabled={esUnoMismo}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Encargado">Encargado</SelectItem>
                  <SelectItem value="Administrador">Administrador</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Estado</Label>
              <Select value={estado} onValueChange={setEstado} disabled={esUnoMismo}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Activo">Activo</SelectItem>
                  <SelectItem value="Inactivo">Inactivo</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          {esUnoMismo && (
            <p className="text-xs text-muted-foreground">
              No puedes cambiar tu propio rol ni estado, para no quedarte sin acceso.
            </p>
          )}
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={guardar.isPending}>
              {guardar.isPending && <Loader2 className="animate-spin" />} Guardar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
