import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Apariencia } from "@/components/app/Apariencia";
import { BotonInstalar } from "@/components/app/BotonInstalar";
import { LogoTernero } from "@/components/app/LogoTernero";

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
  const [modo, setModo] = useState<"entrar" | "registro">("entrar");
  const [nombre, setNombre] = useState("");
  const [aviso, setAviso] = useState<string | null>(null);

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

  async function registrar(e: FormEvent) {
    e.preventDefault();
    setCargando(true);
    setError(null);
    setAviso(null);
    const { data, error } = await supabase.auth.signUp({
      email: correo.trim(),
      password: clave,
      options: {
        data: { nombre: nombre.trim(), registro_propio: true },
        emailRedirectTo: window.location.origin,
      },
    });
    setCargando(false);
    if (error) {
      const m = error.message.toLowerCase();
      setError(
        m.includes("already")
          ? "Ese correo ya está registrado. Inicia sesión."
          : m.includes("password")
            ? "La contraseña es muy débil. Usa al menos 8 caracteres."
            : "No se pudo crear la cuenta. Intenta de nuevo.",
      );
      return;
    }
    if (data.session) {
      navigate({ to: "/", replace: true });
      return;
    }
    setAviso("Cuenta creada. Revisa tu correo para confirmarla. Después, un administrador debe aprobar tu acceso.");
    setModo("entrar");
    setClave("");
  }

  const registro = modo === "registro";

  return (
    <div className="relative flex min-h-screen items-center justify-center p-4 pt-20">
      <div className="absolute right-4 top-4"><Apariencia /></div>
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <LogoTernero className="h-24 w-24" />
          <h1 className="mt-4 font-display text-3xl font-medium">Ternerera San Carlos</h1>
          <p className="text-sm text-muted-foreground">Fundo San Carlos</p>
        </div>
        <form onSubmit={registro ? registrar : entrar} className="space-y-4 rounded-lg border bg-card p-6 shadow-field">
          {registro && (
            <div className="space-y-1.5">
              <Label htmlFor="nombre">Nombre</Label>
              <Input id="nombre" autoComplete="name" required maxLength={80} value={nombre} onChange={(e) => setNombre(e.target.value)} />
            </div>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="correo">Correo</Label>
            <Input id="correo" type="email" autoComplete="email" required value={correo} onChange={(e) => setCorreo(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="clave">Contraseña</Label>
            <Input id="clave" type="password" autoComplete={registro ? "new-password" : "current-password"} required minLength={registro ? 8 : undefined} value={clave} onChange={(e) => setClave(e.target.value)} />
          </div>
          {aviso && (
            <p role="status" className="rounded-md border border-verde/30 bg-verde-soft px-3 py-2 text-sm text-verde-fg">
              {aviso}
            </p>
          )}
          {error && (
            <p role="alert" className="rounded-md border border-rojo/30 bg-rojo-soft px-3 py-2 text-sm text-rojo-fg">
              {error}
            </p>
          )}
          <Button type="submit" className="w-full" disabled={cargando}>
            {cargando && <Loader2 className="animate-spin" />} {registro ? "Crear cuenta" : "Iniciar sesión"}
          </Button>
          <button
            type="button"
            className="w-full text-center text-sm text-primary underline-offset-4 hover:underline"
            onClick={() => {
              setModo(registro ? "entrar" : "registro");
              setError(null);
              setAviso(null);
            }}
          >
            {registro ? "Ya tengo cuenta. Iniciar sesión" : "¿No tienes cuenta? Crear cuenta con tu correo"}
          </button>
        </form>
        <div className="mt-4 flex justify-center">
          <BotonInstalar />
        </div>
      </div>
    </div>
  );
}
