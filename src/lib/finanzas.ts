import type { Categoria, Deuda, Estado, Meta, Movimiento, Recordatorio } from "../types";
import { hoy, mesDe, proximoDia, sumarMeses } from "./fechas";

const suma = (l: Movimiento[]) => l.reduce((t, m) => t + m.monto, 0);

export function saldoCuenta(e: Estado, id: string): number {
  let saldo = e.cuentas.find((c) => c.id === id)?.saldoInicial ?? 0;
  for (const m of e.movimientos) {
    if (m.pendiente) continue;
    if (m.cuentaId === id) saldo += m.tipo === "ingreso" ? m.monto : -m.monto;
    if (m.tipo === "transferencia" && m.cuentaDestinoId === id) saldo += m.monto;
  }
  return saldo;
}

/** Dinero disponible. Las tarjetas de crédito no suman ni restan: su saldo es una deuda. */
export const saldoTotal = (e: Estado) =>
  e.cuentas.filter((c) => c.tipo !== "tarjeta").reduce((t, c) => t + saldoCuenta(e, c.id), 0);

export const delMes = (e: Estado, mes: string) =>
  e.movimientos.filter((m) => !m.pendiente && mesDe(m.fecha) === mes);

export function totalesDelMes(e: Estado, mes: string) {
  const l = delMes(e, mes);
  return {
    ingresos: suma(l.filter((m) => m.tipo === "ingreso")),
    gastos: suma(l.filter((m) => m.tipo === "gasto")),
    ahorro: suma(l.filter((m) => m.tipo === "ahorro")),
  };
}

export interface Porcion {
  id: string;
  nombre: string;
  icono: string;
  color: string;
  total: number;
  porcentaje: number;
}

export const SIN_CATEGORIA = { id: "", nombre: "Sin categoría", icono: "shape-outline", color: "#9A93B8" };

export function porCategoria(e: Estado, mes: string, tipo: "gasto" | "ingreso"): Porcion[] {
  const totales = new Map<string, number>();
  for (const m of delMes(e, mes)) {
    if (m.tipo !== tipo) continue;
    const id = e.categorias.some((c) => c.id === m.categoriaId) ? m.categoriaId! : "";
    totales.set(id, (totales.get(id) ?? 0) + m.monto);
  }
  const todo = [...totales.values()].reduce((a, b) => a + b, 0);
  return [...totales]
    .map(([id, total]) => {
      const c = e.categorias.find((x) => x.id === id) ?? SIN_CATEGORIA;
      return {
        id, nombre: c.nombre, icono: c.icono, color: c.color, total,
        porcentaje: todo ? Math.round((total / todo) * 100) : 0,
      };
    })
    .sort((a, b) => b.total - a.total);
}

export const gastoEn = (e: Estado, mes: string, categoria: Categoria) =>
  suma(delMes(e, mes).filter((m) => m.tipo === "gasto" && m.categoriaId === categoria.id));

export function estadoDeuda(e: Estado, d: Deuda) {
  const pagos = e.movimientos.filter((m) => m.deudaId === d.id && !m.pendiente);
  const resta = Math.max(d.saldoInicial - suma(pagos), 0);
  return {
    resta,
    pagada: resta === 0,
    cuotasRestantes: d.cuotas == null ? null : Math.max(d.cuotas - pagos.length, 0),
    vence: d.vence && resta > 0 ? sumarMeses(d.vence, pagos.length) : null,
  };
}

export const ahorrado = (e: Estado, m: Meta) =>
  m.ahorroInicial + suma(e.movimientos.filter((x) => x.metaId === m.id && !x.pendiente));

/** null cuando ya no queda nada por hacer. */
export function proximaFecha(r: Recordatorio): string | null {
  if (r.mensual) return sumarMeses(r.fecha, r.hechos);
  return r.hechos > 0 ? null : r.fecha;
}

export interface Pago {
  clave: string;
  tipo: "deuda" | "tarjeta" | "recordatorio";
  id: string;
  nombre: string;
  icono: string;
  fecha: string;
  monto: number | null;
}

/** Lo que viene por pagar, en orden. Incluye lo vencido que sigue sin pagarse. */
export function proximosPagos(e: Estado, desde = hoy()): Pago[] {
  const pagos: Pago[] = [];
  for (const d of e.deudas) {
    const { vence, resta } = estadoDeuda(e, d);
    if (vence) {
      pagos.push({
        clave: `d${d.id}`, tipo: "deuda", id: d.id, nombre: d.nombre, icono: d.icono,
        fecha: vence, monto: Math.min(d.cuota ?? resta, resta),
      });
    }
  }
  for (const c of e.cuentas) {
    const debe = -saldoCuenta(e, c.id);
    if (c.tipo === "tarjeta" && c.diaPago && debe > 0) {
      pagos.push({
        clave: `c${c.id}`, tipo: "tarjeta", id: c.id, nombre: c.nombre, icono: "credit-card",
        fecha: proximoDia(c.diaPago, desde), monto: Math.min(c.pagoMinimo ?? debe, debe),
      });
    }
  }
  for (const r of e.recordatorios) {
    const fecha = proximaFecha(r);
    if (fecha) {
      pagos.push({
        clave: `r${r.id}`, tipo: "recordatorio", id: r.id, nombre: r.nombre, icono: "bell",
        fecha, monto: r.monto,
      });
    }
  }
  return pagos.sort((a, b) => a.fecha.localeCompare(b.fecha));
}

/** CSV con separador ";" y sin fórmulas ejecutables en las celdas. */
export function aCSV(e: Estado): string {
  const celda = (s: string) => `"${s.replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
  const nombre = (l: { id: string; nombre: string }[], id?: string | null) =>
    l.find((x) => x.id === id)?.nombre ?? "";
  const filas = [...e.movimientos]
    .sort((a, b) => a.fecha.localeCompare(b.fecha))
    .map((m) => [
      m.fecha, m.tipo, (m.monto / 100).toFixed(2),
      celda(nombre(e.categorias, m.categoriaId) || nombre(e.metas, m.metaId)),
      celda(nombre(e.cuentas, m.cuentaId)), celda(nombre(e.cuentas, m.cuentaDestinoId)),
      celda(m.nota), m.pendiente ? "si" : "no",
    ].join(";"));
  return ["Fecha;Tipo;Monto;Categoría;Cuenta;Destino;Descripción;Pendiente", ...filas].join("\n");
}
