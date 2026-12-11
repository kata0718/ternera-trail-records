import { cn } from "@/lib/utils";

export function LogoTernero({ className, decorativo = false }: { className?: string; decorativo?: boolean }) {
  return <span role={decorativo ? undefined : "img"} aria-label={decorativo ? undefined : "Ternero San Carlos"} aria-hidden={decorativo || undefined} className={cn("relative inline-block shrink-0 overflow-hidden rounded-full bg-forest", className)}><span className="ternero-mark absolute inset-0 bg-forest-foreground" /></span>;
}