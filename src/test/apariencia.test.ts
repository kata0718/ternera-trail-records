import { describe, expect, it } from "vitest";
import { COLORES, esOscuro, leerPreferencias } from "@/lib/apariencia";

describe("Preferencias de apariencia", () => {
  it("ofrece cuatro colores", () => { expect(COLORES).toEqual(["verde", "azul", "terracota", "grafito"]); });
  it("usa por defecto el tema del dispositivo y el verde", () => { expect(leerPreferencias(null)).toEqual({ modo: "sistema", color: "verde" }); });
  it("conserva la elección al leerla de nuevo", () => { expect(leerPreferencias(JSON.stringify({ modo: "oscuro", color: "azul" }))).toEqual({ modo: "oscuro", color: "azul" }); });
  it("el modo predeterminado sigue al dispositivo", () => { expect(esOscuro("sistema", true)).toBe(true); expect(esOscuro("sistema", false)).toBe(false); });
  it("el modo oscuro no depende del dispositivo", () => { expect(esOscuro("oscuro", false)).toBe(true); });
  it("el modo claro no depende del dispositivo", () => { expect(esOscuro("claro", true)).toBe(false); });
  it("tolera preferencias corruptas o desconocidas", () => { expect(leerPreferencias("malformed")).toEqual({ modo: "sistema", color: "verde" }); expect(leerPreferencias('{"modo":"otro","color":"rosa"}')).toEqual({ modo: "sistema", color: "verde" }); });
});