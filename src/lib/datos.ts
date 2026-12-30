import type { Categoria, Cuenta, Estado, Movimiento } from "../types";
import { aFecha, hoy, mesDe, moverMes, proximoDia } from "./fechas";
import { saldoCuenta } from "./finanzas";

export const uid = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;

export const PALETA = [
  "#22B07D", "#F5A623", "#5563D6", "#F2784B", "#8E6BD8", "#E5546B",
  "#2FA4D9", "#D65DB1", "#7A8BA8", "#B79CED",
];

const cat = (
  id: string, nombre: string, icono: string, color: string, tipo: Categoria["tipo"] = "gasto"
): Categoria => ({ id, nombre, icono, color, tipo, limite: null });

export const categoriasBase = (): Categoria[] => [
  cat("alimentacion", "Alimentación", "silverware-fork-knife", "#22B07D"),
  cat("transporte", "Transporte", "car", "#F5A623"),
  cat("estudios", "Estudios", "school", "#5563D6"),
  cat("servicios", "Servicios", "lightbulb-on-outline", "#F2784B"),
  cat("vivienda", "Vivienda", "home", "#8E6BD8"),
  cat("salud", "Salud", "heart-pulse", "#E5546B"),
  cat("ocio", "Ocio", "gamepad-variant", "#2FA4D9"),
  cat("compras", "Compras", "shopping", "#D65DB1"),
  cat("deudas", "Deudas", "file-document-outline", "#7A8BA8"),
  cat("otros", "Otros", "dots-horizontal-circle-outline", "#B79CED"),
  cat("sueldo", "Sueldo", "cash", "#22B07D", "ingreso"),
  cat("ventas", "Ventas", "tag", "#F2784B", "ingreso"),
  cat("extra", "Trabajo extra", "briefcase", "#5563D6", "ingreso"),
  cat("otros-ingresos", "Otros ingresos", "plus-circle-outline", "#B79CED", "ingreso"),
];

export const estadoInicial = (): Estado => ({
  perfil: null,
  sesionAbierta: false,
  moneda: "USD",
  ocultarSaldo: false,
  avisos: false,
  limiteMensual: null,
  cuentas: [
    { id: "efectivo", nombre: "Efectivo", tipo: "efectivo", detalle: "", saldoInicial: 0 },
  ],
  categorias: categoriasBase(),
  movimientos: [],
  deudas: [],
  metas: [],
  inversiones: [],
  habitos: [],
  recordatorios: [],
});

/** Datos de ejemplo del diseño, siempre en torno al mes en curso. Conserva perfil y ajustes. */
export function conEjemplo(base: Estado, dia = hoy()): Estado {
  const mes = mesDe(dia);
  const tope = aFecha(dia).getDate();
  const movimientos: Movimiento[] = [];
  const poner = (
    m: string, d: number, tipo: Movimiento["tipo"], dolares: number, nota: string, extra: Partial<Movimiento>
  ) => {
    const n = m === mes ? Math.min(d, tope) : d;
    movimientos.push({
      id: `ej${movimientos.length}`, tipo, monto: Math.round(dolares * 100), nota,
      fecha: `${m}-${String(n).padStart(2, "0")}`, cuentaId: "ej-principal", ...extra,
    });
  };
  const gasto = (m: string, d: number, n: number, nota: string, categoriaId: string, cuentaId = "ej-principal") =>
    poner(m, d, "gasto", n, nota, { categoriaId, cuentaId });

  [[-5, 2300, 0.92], [-4, 2300, 1.1], [-3, 2450, 0.97], [-2, 2400, 1.24], [-1, 2600, 1.05]].forEach(([n, ing, k]) => {
    const m = moverMes(mes, n);
    poner(m, 1, "ingreso", ing, "Sueldo", { categoriaId: "sueldo" });
    gasto(m, 6, 290 * k, "Supermercado", "alimentacion");
    gasto(m, 12, 150 * k, "Gasolina", "transporte");
    gasto(m, 15, 150, "Mensualidad", "estudios");
    gasto(m, 20, 115 * k, "Luz e internet", "servicios");
    gasto(m, 24, 180 * k, "Varios", "otros");
  });
  poner(mes, 1, "ingreso", 2400, "Sueldo", { categoriaId: "sueldo" });
  poner(mes, 15, "ingreso", 335, "Clases particulares", { categoriaId: "extra", cuentaId: "ej-digital" });
  gasto(mes, 3, 162.4, "Supermercado", "alimentacion");
  gasto(mes, 11, 84.6, "Mercado", "alimentacion", "ej-efectivo");
  gasto(mes, 28, 38, "Almuerzo", "alimentacion", "ej-visa");
  gasto(mes, 5, 110, "Gasolina", "transporte", "ej-visa");
  gasto(mes, 19, 50, "Taxis", "transporte", "ej-efectivo");
  gasto(mes, 9, 140, "Libros y copias", "estudios");
  gasto(mes, 18, 110, "Luz e internet", "servicios");
  gasto(mes, 22, 195, "Regalos", "otros", "ej-visa");
  poner(mes, 2, "ahorro", 250, "", { metaId: "ej-fondo" });
  poner(mes, 16, "ahorro", 150, "", { metaId: "ej-japon" });

  const cuentas: Cuenta[] = [
    { id: "ej-principal", nombre: "Cuenta principal", tipo: "banco", detalle: "Banco Pichincha", saldoInicial: 0 },
    { id: "ej-visa", nombre: "Tarjeta de crédito", tipo: "tarjeta", detalle: "Visa", saldoInicial: 0, diaPago: 5, pagoMinimo: 5000 },
    { id: "ej-efectivo", nombre: "Efectivo", tipo: "efectivo", detalle: "", saldoInicial: 0 },
    { id: "ej-digital", nombre: "Billetera digital", tipo: "billetera", detalle: "PayPhone", saldoInicial: 0 },
  ];
  const limites: Record<string, number> = { alimentacion: 40000, transporte: 20000, estudios: 20000, servicios: 15000 };

  const e: Estado = {
    ...base,
    cuentas,
    movimientos,
    categorias: categoriasBase().map((c) => ({ ...c, limite: limites[c.id] ?? null })),
    deudas: [
      { id: "ej-epn", nombre: "Maestría EPN", icono: "school", saldoInicial: 105000, cuotas: 7, cuota: 15000, vence: proximoDia(10, dia) },
      { id: "ej-laptop", nombre: "Laptop", icono: "laptop", saldoInicial: 62000, cuotas: 5, cuota: 12400, vence: proximoDia(20, dia) },
    ],
    metas: [
      { id: "ej-fondo", nombre: "Fondo de emergencia", icono: "shield-check", objetivo: 100000, ahorroInicial: 35000 },
      { id: "ej-japon", nombre: "Viaje a Japón", icono: "airplane", objetivo: 300000, ahorroInicial: 105000 },
      { id: "ej-doc", nombre: "Doctorado", icono: "school", objetivo: 500000, ahorroInicial: 250000 },
    ],
    inversiones: [
      { id: "ej-poliza", nombre: "Póliza a plazo fijo", invertido: 100000, valorActual: 104200 },
    ],
    habitos: [
      { id: "ej-h1", nombre: "Anotar mis gastos", dias: [] },
      { id: "ej-h2", nombre: "Cocinar en casa", dias: [] },
    ],
    recordatorios: [
      { id: "ej-r1", nombre: "Pagar internet", monto: 3200, fecha: proximoDia(18, dia), mensual: true, hechos: 0 },
    ],
  };
  // El saldo inicial se calcula para que hoy cada cuenta termine en el saldo del diseño.
  const finales: Record<string, number> = {
    "ej-principal": 120000, "ej-visa": -35000, "ej-efectivo": 15000, "ej-digital": 49500,
  };
  return { ...e, cuentas: cuentas.map((c) => ({ ...c, saldoInicial: finales[c.id] - saldoCuenta(e, c.id) })) };
}

const cent = (n: unknown) => Math.round((Number(n) || 0) * 100);

const parecida = (nombre: string) => {
  const n = nombre.trim().toLowerCase();
  const alias: Record<string, string> = { comida: "alimentacion", universidad: "estudios" };
  return categoriasBase().find((c) => c.tipo === "gasto" && (c.nombre.toLowerCase() === n || c.id === alias[n]));
};

/** Convierte los datos de BizMint: v2 (cuentas, metas, recordatorios) o v1 (solo gastos). */
export function migrarBizMint(v: any, dia = hoy()): Estado {
  const e = estadoInicial();
  const p = v.budget ?? {};
  const limite = p.monthlyBudget > 0
    ? p.monthlyBudget
    : (p.monthlyIncome || 0) * (1 - Math.min(Math.max(p.savingsGoalPercent || 0, 0), 100) / 100);
  e.limiteMensual = limite > 0 ? cent(limite) : null;
  e.moneda = v.currency ?? "USD";

  // Las categorías viejas se unen a la equivalente nueva; el resto se conserva.
  const ids = new Map<string, string>();
  const unir = (id: string, nombre: string, color: string, tope: number | null | undefined) => {
    const base = parecida(nombre);
    const actual = base && e.categorias.find((c) => c.id === base.id);
    ids.set(id, actual ? actual.id : id);
    if (actual) {
      if (tope) actual.limite = (actual.limite ?? 0) + cent(tope);
    } else {
      e.categorias.push({ id, nombre, icono: "tag", color, tipo: "gasto", limite: tope ? cent(tope) : null });
    }
  };

  if (Array.isArray(v.expenses)) {
    const nombres = new Set<string>(v.expenses.map((x: any) => x.category));
    Object.keys(p.categoryBudgets ?? {}).forEach((n) => nombres.add(n));
    [...nombres].forEach((n, i) => unir(`v1-${n}`, n, PALETA[i % PALETA.length], p.categoryBudgets?.[n]));
    // Sin cuenta: BizMint v1 no manejaba saldos.
    e.movimientos = v.expenses.map((x: any): Movimiento => ({
      id: x.id, tipo: "gasto", monto: cent(x.amount), nota: x.note ?? "", cuentaId: null,
      fecha: x.date.length > 10 ? isoLocal(x.date) : x.date, categoriaId: ids.get(`v1-${x.category}`),
    }));
    return e;
  }

  if (v.accounts?.length) {
    e.cuentas = v.accounts.map((a: any): Cuenta => ({
      id: a.id, nombre: a.name, detalle: "", saldoInicial: cent(a.startBalance),
      tipo: /efectivo/i.test(a.name) ? "efectivo" : "banco",
    }));
  }
  (v.categories ?? []).forEach((c: any) => unir(c.id, c.name, c.color, c.limit));
  e.movimientos = (v.movements ?? []).map((m: any): Movimiento => ({
    id: m.id, tipo: m.kind, monto: cent(m.amount), fecha: m.date, nota: m.name ?? "",
    pendiente: m.settled === false,
    categoriaId: m.kind === "transferencia" ? null
      : ids.get(m.categoryId) ?? (m.kind === "ingreso" ? "otros-ingresos" : "otros"),
    cuentaId: (m.kind === "transferencia" ? m.fromAccountId : m.accountId) ?? null,
    cuentaDestinoId: m.toAccountId ?? null,
  }));
  e.recordatorios = (v.reminders ?? []).map((r: any) => ({
    id: r.id, nombre: r.name, monto: r.amount ? cent(r.amount) : null,
    fecha: proximoDia(r.dueDay, dia), mensual: true, hechos: 0,
  }));
  for (const g of v.goals ?? []) {
    const abonos = g.entries ?? [];
    const total = cent(g.target);
    if (g.kind === "deuda") {
      const pagado = abonos.reduce((s: number, x: any) => s + cent(x.amount), 0);
      e.deudas.push({
        id: g.id, nombre: g.name, icono: "file-document-outline",
        saldoInicial: Math.max(total - pagado, 0), cuotas: null, cuota: null, vence: null,
      });
    } else {
      e.metas.push({ id: g.id, nombre: g.name, icono: "piggy-bank", objetivo: total, ahorroInicial: 0 });
      // Sin cuenta: en BizMint los abonos no salían de ninguna.
      abonos.forEach((x: any) => e.movimientos.push({
        id: x.id, tipo: "ahorro", monto: cent(x.amount), fecha: x.date, nota: "", cuentaId: null, metaId: g.id,
      }));
    }
  }
  return e;
}

function isoLocal(iso: string) {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
