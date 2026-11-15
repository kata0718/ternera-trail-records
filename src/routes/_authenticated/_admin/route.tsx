import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

// Solo Administrador. La base de datos también lo exige con sus políticas.
export const Route = createFileRoute("/_authenticated/_admin")({
  beforeLoad: ({ context }) => {
    if (context.perfil?.rol !== "Administrador") throw redirect({ to: "/" });
  },
  component: () => <Outlet />,
});
