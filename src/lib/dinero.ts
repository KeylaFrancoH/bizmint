export const MONEDAS: { codigo: string; nombre: string; simbolo: string }[] = [
  { codigo: "USD", nombre: "Dólar", simbolo: "$" },
  { codigo: "EUR", nombre: "Euro", simbolo: "€" },
  { codigo: "MXN", nombre: "Peso mexicano", simbolo: "$" },
  { codigo: "COP", nombre: "Peso colombiano", simbolo: "$" },
  { codigo: "PEN", nombre: "Sol peruano", simbolo: "S/" },
  { codigo: "CLP", nombre: "Peso chileno", simbolo: "$" },
  { codigo: "ARS", nombre: "Peso argentino", simbolo: "$" },
  { codigo: "BRL", nombre: "Real brasileño", simbolo: "R$" },
  { codigo: "BOB", nombre: "Boliviano", simbolo: "Bs" },
  { codigo: "UYU", nombre: "Peso uruguayo", simbolo: "$" },
  { codigo: "GTQ", nombre: "Quetzal", simbolo: "Q" },
  { codigo: "CRC", nombre: "Colón", simbolo: "₡" },
  { codigo: "DOP", nombre: "Peso dominicano", simbolo: "RD$" },
  { codigo: "GBP", nombre: "Libra esterlina", simbolo: "£" },
  { codigo: "CAD", nombre: "Dólar canadiense", simbolo: "$" },
];

export const simbolo = (moneda: string) => MONEDAS.find((m) => m.codigo === moneda)?.simbolo ?? "$";

/** 184500 -> "$1,845.00" */
export function formatear(centavos: number, moneda = "USD"): string {
  const abs = Math.abs(Math.round(centavos));
  const entero = String(Math.floor(abs / 100)).replace(/\B(?=(\d{3})+$)/g, ",");
  const signo = centavos < 0 ? "-" : "";
  return `${signo}${simbolo(moneda)}${entero}.${String(abs % 100).padStart(2, "0")}`;
}

/** Texto para precargar un campo: 350 -> "3.50" */
export const aCampo = (centavos: number | null | undefined) =>
  centavos == null ? "" : (centavos / 100).toFixed(2);

/**
 * Lee lo que se escribe a mano: "3,50", "3.50", "1.234,50", "1,234.50" y "1,500".
 * Con un solo separador seguido de tres cifras se entiende como miles.
 * Devuelve null si no es un monto.
 */
export function aCentavos(texto: string): number | null {
  const t = texto.replace(/[^\d.,-]/g, "");
  const negativo = t.startsWith("-");
  const s = negativo ? t.slice(1) : t;
  if (!/^(\d[\d.,]*|[.,]\d{1,2})$/.test(s)) return null;
  const corte = Math.max(s.lastIndexOf("."), s.lastIndexOf(","));
  let entero = s;
  let decimales = "";
  if (corte >= 0 && s.length - corte - 1 !== 3) {
    entero = s.slice(0, corte);
    decimales = s.slice(corte + 1);
    if (decimales.length > 2) return null;
  }
  const total = Number(entero.replace(/[.,]/g, "") || 0) * 100 + Number(decimales.padEnd(2, "0"));
  if (!Number.isSafeInteger(total)) return null;
  return negativo ? -total : total;
}
