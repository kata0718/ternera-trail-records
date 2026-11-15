import { Link } from "@tanstack/react-router";
import { Sprout } from "lucide-react";

const enlaces = [
  { to: "/", label: "Panel" },
  { to: "/terneros", label: "Terneros" },
  { to: "/sanidad", label: "Sanidad" },
] as const;

export function AppHeader() {
  return (
    <header className="sticky top-0 z-30 border-b bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-primary text-primary-foreground">
            <Sprout className="h-5 w-5" />
          </span>
          <span className="font-display text-xl font-semibold">La Ternerera</span>
        </Link>
        <nav className="flex items-center gap-1">
          {enlaces.map((e) => (
            <Link
              key={e.to}
              to={e.to}
              activeOptions={{ exact: e.to === "/" }}
              className="rounded-full px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground data-[status=active]:bg-secondary data-[status=active]:text-foreground"
            >
              {e.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
