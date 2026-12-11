import { describe, expect, it } from "vitest";
import { calcularZonas, textoZonas, validarCorral } from "@/lib/rangos-corral";

const base = {
  temperatura_ideal: "22",
  rango_temperatura: "4",
  humedad_ideal: "60",
  rango_humedad: "10",
  ph_ideal: "7",
  rango_ph: "0,5",
};

describe("zonas de un corral", () => {
  it("límites son ideal ± rango y la advertencia es el 40 % del rango hacia adentro", () => {
    expect(calcularZonas(22, 4)).toEqual({ x: 18, a: 19.6, b: 24.4, y: 26 });
  });

  it("arma el texto Verde / Amarillo / Rojo", () => {
    expect(textoZonas(calcularZonas(7, 0.5))).toBe(
      "Verde: de 6,7 a 7,3. Amarillo: de 6,5 a 6,7 y de 7,3 a 7,5. Rojo: menos de 6,5 o más de 7,5",
    );
  });
});

describe("validación de valores", () => {
  it("acepta valores dentro de los límites (y coma decimal)", () => {
    const r = validarCorral(base);
    expect(r.ok && r.valores.rango_ph).toBe(0.5);
  });

  it("temperatura ideal debe estar entre -20 y 60", () => {
    expect(validarCorral({ ...base, temperatura_ideal: "-20" }).ok).toBe(true);
    expect(validarCorral({ ...base, temperatura_ideal: "60.1" }).ok).toBe(false);
    expect(validarCorral({ ...base, temperatura_ideal: "-21" }).ok).toBe(false);
  });

  it("rango de temperatura debe estar entre 0 y 40", () => {
    expect(validarCorral({ ...base, rango_temperatura: "40" }).ok).toBe(true);
    expect(validarCorral({ ...base, rango_temperatura: "41" }).ok).toBe(false);
    expect(validarCorral({ ...base, rango_temperatura: "-1" }).ok).toBe(false);
  });

  it("rango de humedad debe estar entre 0 y 50", () => {
    expect(validarCorral({ ...base, rango_humedad: "50" }).ok).toBe(true);
    expect(validarCorral({ ...base, rango_humedad: "50.5" }).ok).toBe(false);
  });

  it("rango de pH debe estar entre 0 y 7", () => {
    expect(validarCorral({ ...base, rango_ph: "0" }).ok).toBe(true);
    expect(validarCorral({ ...base, rango_ph: "7.1" }).ok).toBe(false);
  });

  it("rechaza campos vacíos o no numéricos", () => {
    expect(validarCorral({ ...base, humedad_ideal: "" }).ok).toBe(false);
    expect(validarCorral({ ...base, ph_ideal: "abc" }).ok).toBe(false);
  });
});
