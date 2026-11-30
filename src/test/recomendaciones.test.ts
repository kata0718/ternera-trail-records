import { describe, expect, it, vi } from "vitest";
const from = vi.fn();
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: (...args: unknown[]) => from(...args) } }));
import { conRecomendaciones, unirRecomendaciones } from "@/lib/recomendaciones";

describe("Indicaciones de cuidado de la base", () => {
  it("une el mensaje de pH por ID, no por orden ni corral", () => {
    const agua = "URGENTE: cambia el agua de los bebederos de inmediato, límpialos y desinféctalos, y usa otra fuente de agua segura mientras se revisa.";
    expect(unirRecomendaciones([{ id: "ph" }, { id: "temperatura" }], [{ id: "temperatura", recomendacion: "Abre cortinas o puertas para ventilar." }, { id: "ph", recomendacion: agua }]).map(a => a.recomendacion)).toEqual([agua, "Abre cortinas o puertas para ventilar."]);
  });
  it("no inventa una recomendación cuando no está registrada", () => {
    expect(unirRecomendaciones([{ id: "sin-mensaje" }], [])[0]?.recomendacion).toBeNull();
  });
  it("consulta únicamente recomendaciones de las alertas mostradas", async () => {
    const ids = vi.fn().mockResolvedValue({ data: [{ id: "humedad", recomendacion: "Cambia la paja húmeda por paja seca." }], error: null });
    const select = vi.fn().mockReturnValue({ in: ids });
    from.mockReturnValue({ select });
    expect((await conRecomendaciones([{ id: "humedad" }]))[0]?.recomendacion).toBe("Cambia la paja húmeda por paja seca.");
    expect(from).toHaveBeenCalledWith("alertas");
    expect(select).toHaveBeenCalledWith("id, recomendacion");
    expect(ids).toHaveBeenCalledWith("id", ["humedad"]);
  });
  it("no oculta un error de acceso a las recomendaciones", async () => {
    from.mockReturnValue({ select: () => ({ in: () => Promise.resolve({ data: null, error: { message: "permiso denegado" } }) }) });
    await expect(conRecomendaciones([{ id: "1" }])).rejects.toThrow("permiso denegado");
  });
});