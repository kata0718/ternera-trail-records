import { describe, expect, it, vi } from "vitest";
vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
import { REFRESCO_MS, alertasHoraQuery, criticasActivas, estadoAutomatico, evolucionQuery, lecturasDe, nuevasCriticas, zonaIdeal } from "@/lib/seguimiento";
import { alertasActivasQuery, alertasQuery, corralesQuery, resumenDiaQuery, ternerosQuery, ultimaLecturaQuery } from "@/lib/monitoreo";
describe("Seguimiento de la ternerera", () => {
  it("refresca Dashboard, Alertas y Corrales cada 10 segundos", () => {
    expect(REFRESCO_MS).toBe(10000);
    for (const q of [resumenDiaQuery, alertasActivasQuery, alertasQuery("Activa"), corralesQuery, ultimaLecturaQuery, ternerosQuery, evolucionQuery(), alertasHoraQuery]) expect(q.refetchInterval).toBe(10000);
  });
  it("dibuja la zona ideal entre ideal menos rango e ideal más rango", () => { expect(zonaIdeal(22,4)).toEqual([18,26]); });
  it("cuenta solo alertas Críticas activas", () => {
    expect(criticasActivas([{ severidad: "Crítico", estado: "Activa" }, { severidad: "Advertencia", estado: "Activa" }, { severidad: "Crítico", estado: "Reconocida" }])).toHaveLength(1);
  });
  it("avisa solo de nuevas críticas, sin repetir ni avisar de advertencias", () => {
    const a = [{ id: "1", severidad: "Crítico", estado: "Activa" }, { id: "2", severidad: "Crítico", estado: "Activa" }, { id: "3", severidad: "Advertencia", estado: "Activa" }];
    expect(nuevasCriticas(a, new Set(["1"])).map(x => x.id)).toEqual(["2"]);
    expect(nuevasCriticas(a, new Set(["1","2"]))).toEqual([]);
  });
  it("conserva el estado calculado por la base en los puntos", () => {
    expect(lecturasDe([{ variable: "Temperatura", fecha_hora: "2026-11-22T15:00:00", valor: 30, estado: "Rojo" }, { variable: "Humedad", fecha_hora: "2026-11-22T15:00:00", valor: 60 }], "Temperatura")).toEqual([{ hora: "2026-11-22T15:00:00", valor: 30, estado: "Rojo" }]);
  });
  it("interpreta el estado automático sin confundir falso con desconocido", () => {
    expect(estadoAutomatico(true)).toBe(true); expect(estadoAutomatico(false)).toBe(false);
    expect(estadoAutomatico([{ activo: false }])).toBe(false); expect(estadoAutomatico({ desconocido: true })).toBeNull();
  });
});