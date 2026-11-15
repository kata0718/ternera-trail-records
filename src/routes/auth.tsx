import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Loader2, Warehouse } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Iniciar sesión — Monitoreo de la ternerera" },
      { name: "description", content: "Acceso al monitoreo de corrales de la ternerera del Fundo San Carlos." },
      { property: "og:title", content: "Monitoreo de la ternerera - Fundo San Carlos" },
      { property: "og:description", content: "Temperatura, humedad y pH de los corrales en tiempo real." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Auth,
});

function Auth() {
  const navigate = useNavigate();
  const [correo, setCorreo] = useState("");
  const [clave, setClave] = useState("");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/", replace: true });
    });
  }, [navigate]);

  async function entrar(e: FormEvent) {
    e.preventDefault();
    setCargando(true);
    setError(null);
    const { error } = await supabase.auth.signInWithPassword({ email: correo.trim(), password: clave });
    setCargando(false);
    if (error) {
      setError(
        error.message.toLowerCase().includes("invalid")
          ? "Correo o contraseña incorrectos."
          : error.message.toLowerCase().includes("not confirmed")
            ? "Tu correo aún no está confirmado."
            : "No se pudo iniciar sesión. Intenta de nuevo.",
      );
      return;
    }
    navigate({ to: "/", replace: true });
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-primary text-primary-foreground">
            <Warehouse className="h-6 w-6" />
          </span>
          <h1 className="mt-4 text-xl font-bold">Monitoreo de la ternerera</h1>
          <p className="text-sm text-muted-foreground">Fundo San Carlos</p>
        </div>
        <form onSubmit={entrar} className="space-y-4 rounded-lg border bg-card p-6">
          <div className="space-y-1.5">
            <Label htmlFor="correo">Correo</Label>
            <Input id="correo" type="email" autoComplete="email" required value={correo} onChange={(e) => setCorreo(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="clave">Contraseña</Label>
            <Input id="clave" type="password" autoComplete="current-password" required value={clave} onChange={(e) => setClave(e.target.value)} />
          </div>
          {error && (
            <p role="alert" className="rounded-md border border-rojo/30 bg-rojo-soft px-3 py-2 text-sm text-rojo-fg">
              {error}
            </p>
          )}
          <Button type="submit" className="w-full" disabled={cargando}>
            {cargando && <Loader2 className="animate-spin" />} Iniciar sesión
          </Button>
        </form>
      </div>
    </div>
  );
}
