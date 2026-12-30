const MESES = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];
const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
export const MESES_CORTOS = MESES.map((m) => m.slice(0, 3));

const dos = (n: number) => String(n).padStart(2, "0");
const mayuscula = (s: string) => s[0].toUpperCase() + s.slice(1);

export const aISO = (d: Date) => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
export const hoy = () => aISO(new Date());
export const mesDe = (fecha: string) => fecha.slice(0, 7);
export const mesActual = () => mesDe(hoy());

export function aFecha(iso: string): Date {
  const [a, m, d] = iso.split("-").map(Number);
  return new Date(a, m - 1, d || 1);
}

/** Suma meses conservando el día; el 31 pasa al último día si el mes es más corto. */
export function sumarMeses(iso: string, n: number): string {
  const d = aFecha(iso);
  const ultimo = new Date(d.getFullYear(), d.getMonth() + n + 1, 0);
  ultimo.setDate(Math.min(d.getDate(), ultimo.getDate()));
  return aISO(ultimo);
}

export function sumarDias(iso: string, n: number): string {
  const d = aFecha(iso);
  d.setDate(d.getDate() + n);
  return aISO(d);
}

export const moverMes = (mes: string, n: number) => mesDe(sumarMeses(`${mes}-01`, n));

/** Próxima fecha (hoy incluido) que cae en ese día del mes. */
export function proximoDia(dia: number, desde: string): string {
  for (const n of [0, 1]) {
    const mes = moverMes(mesDe(desde), n);
    const [a, m] = mes.split("-").map(Number);
    const f = `${mes}-${dos(Math.min(dia, new Date(a, m, 0).getDate()))}`;
    if (f >= desde) return f;
  }
  return desde;
}

/** "29 dic 2026" */
export function fechaCorta(iso: string): string {
  const d = aFecha(iso);
  return `${dos(d.getDate())} ${MESES_CORTOS[d.getMonth()]} ${d.getFullYear()}`;
}

/** "Hoy", "Ayer" o "Lunes 28 de diciembre" */
export function fechaLarga(iso: string): string {
  if (iso === hoy()) return "Hoy";
  if (iso === sumarDias(hoy(), -1)) return "Ayer";
  const d = aFecha(iso);
  return `${mayuscula(DIAS[d.getDay()])} ${d.getDate()} de ${MESES[d.getMonth()]}`;
}

/** "Dic 2026" */
export const mesCorto = (mes: string) =>
  `${mayuscula(MESES_CORTOS[Number(mes.slice(5)) - 1])} ${mes.slice(0, 4)}`;

/** "Diciembre 2026" */
export const mesLargo = (mes: string) =>
  `${mayuscula(MESES[Number(mes.slice(5)) - 1])} ${mes.slice(0, 4)}`;

/** Semanas de lunes a domingo que cubren el mes. */
export function semanasDelMes(mes: string): string[][] {
  const primero = `${mes}-01`;
  const siguiente = `${moverMes(mes, 1)}-01`;
  let f = sumarDias(primero, -((aFecha(primero).getDay() + 6) % 7));
  const semanas: string[][] = [];
  while (f < siguiente) {
    semanas.push(Array.from({ length: 7 }, (_, i) => sumarDias(f, i)));
    f = sumarDias(f, 7);
  }
  return semanas;
}
