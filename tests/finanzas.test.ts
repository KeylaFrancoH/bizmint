import assert from "node:assert/strict";
import { test } from "node:test";
import { aconsejar } from "../src/lib/asesor";
import { conEjemplo, estadoInicial, migrarBizMint } from "../src/lib/datos";
import { aCentavos, formatear } from "../src/lib/dinero";
import { proximoDia, semanasDelMes, sumarMeses } from "../src/lib/fechas";
import {
  ahorrado, estadoDeuda, porCategoria, proximosPagos, saldoCuenta, saldoTotal, totalesDelMes,
} from "../src/lib/finanzas";

test("montos escritos a mano", () => {
  const casos: [string, number | null][] = [
    ["3,50", 350], ["3.5", 350], ["1.234,50", 123450], ["1,234.50", 123450], ["1,500", 150000],
    ["$ 20", 2000], [".50", 50], ["-10", -1000], ["", null], ["abc", null], ["1.2345", null],
  ];
  for (const [t, c] of casos) assert.equal(aCentavos(t), c, t);
  assert.equal(formatear(-123456789), "-$1,234,567.89");
  assert.equal(formatear(5), "$0.05");
});

test("fechas en meses cortos", () => {
  assert.equal(sumarMeses("2027-01-31", 1), "2027-02-28");
  assert.equal(sumarMeses("2026-12-10", 1), "2027-01-10");
  assert.equal(proximoDia(31, "2026-02-01"), "2026-02-28");
  assert.equal(proximoDia(5, "2026-12-29"), "2027-01-05");
  const s = semanasDelMes("2026-12");
  assert.equal(s[0][0], "2026-11-30");
  assert.equal(s.at(-1)![6], "2027-01-03");
});

for (const dia of ["2026-12-29", "2027-03-01"]) {
  test(`el ejemplo coincide con el diseño (${dia})`, () => {
    const e = conEjemplo(estadoInicial(), dia);
    assert.equal(saldoTotal(e), 184500);
    assert.equal(saldoCuenta(e, "ej-visa"), -35000);
    assert.deepEqual(totalesDelMes(e, dia.slice(0, 7)), { ingresos: 273500, gastos: 89000, ahorro: 40000 });
    assert.deepEqual(e.metas.map((m) => ahorrado(e, m)), [60000, 120000, 250000]);
    assert.equal(porCategoria(e, dia.slice(0, 7), "gasto")[0].porcentaje, 32);
    assert.equal(proximosPagos(e, dia)[0].id, "ej-visa");
  });
}

test("pagar una deuda baja el saldo, las cuotas y mueve el vencimiento", () => {
  const e = conEjemplo(estadoInicial(), "2026-12-29");
  e.movimientos.push({
    id: "p", tipo: "gasto", monto: 15000, fecha: "2026-12-29", nota: "", cuentaId: "ej-principal",
    categoriaId: "deudas", deudaId: "ej-epn",
  });
  assert.deepEqual(estadoDeuda(e, e.deudas[0]), {
    resta: 90000, pagada: false, cuotasRestantes: 6, vence: "2027-02-10",
  });
  assert.equal(saldoTotal(e), 169500);
});

test("asesor", () => {
  const e = conEjemplo(estadoInicial(), "2026-12-29");
  assert.equal(aconsejar(e, 1000, "alimentacion", "2026-12-29").veredicto, "si");
  assert.equal(aconsejar(e, 5000, "transporte", "2026-12-29").veredicto, "cuidado");
  assert.equal(aconsejar(e, 184501, null, "2026-12-29").veredicto, "no");
  assert.equal(aconsejar(estadoInicial(), 100, null).veredicto, "sin-datos");
});

test("migra BizMint v2 sin perder saldos", () => {
  const e = migrarBizMint({
    currency: "PEN",
    budget: { monthlyIncome: 1000, monthlyBudget: 0, savingsGoalPercent: 10 },
    accounts: [{ id: "a", name: "Efectivo", startBalance: 100.1 }, { id: "b", name: "Tarjeta", startBalance: 50 }],
    categories: [{ id: "c1", name: "Comida", limit: 200, color: "#111" }, { id: "c2", name: "Mascotas", limit: null, color: "#222" }],
    movements: [
      { id: "1", name: "Pan", amount: 10.2, kind: "gasto", date: "2026-12-01", settled: true, categoryId: "c1", accountId: "a" },
      { id: "2", name: "Sueldo", amount: 500, kind: "ingreso", date: "2026-12-01", settled: true, accountId: "b" },
      { id: "3", name: "", amount: 20, kind: "transferencia", date: "2026-12-02", settled: true, fromAccountId: "b", toAccountId: "a" },
      { id: "4", name: "Croquetas", amount: 30, kind: "gasto", date: "2026-12-03", settled: false, categoryId: "c2", accountId: "a" },
    ],
    reminders: [{ id: "r", name: "Luz", amount: 25, dueDay: 31 }],
    goals: [
      { id: "g1", name: "Viaje", kind: "ahorro", target: 300, entries: [{ id: "x", amount: 40, date: "2026-12-04" }] },
      { id: "g2", name: "Moto", kind: "deuda", target: 900, entries: [{ id: "y", amount: 100, date: "2026-12-04" }] },
    ],
  }, "2026-12-29");
  assert.equal(saldoCuenta(e, "a"), 10990);
  assert.equal(saldoCuenta(e, "b"), 53000);
  assert.equal(e.moneda, "PEN");
  assert.equal(e.limiteMensual, 90000);
  assert.equal(e.categorias.find((c) => c.id === "alimentacion")!.limite, 20000);
  assert.ok(e.categorias.some((c) => c.nombre === "Mascotas"));
  assert.equal(ahorrado(e, e.metas[0]), 4000);
  assert.equal(estadoDeuda(e, e.deudas[0]).resta, 80000);
  assert.equal(proximosPagos(e, "2026-12-29")[0].fecha, "2026-12-31");
});

test("migra BizMint v1", () => {
  const e = migrarBizMint({
    expenses: [{ id: "1", amount: 12.5, category: "Comida", note: "Almuerzo", date: "2026-09-08" }],
    budget: { monthlyBudget: 300, categoryBudgets: { Ocio: 40 } },
  });
  assert.equal(e.movimientos[0].monto, 1250);
  assert.equal(e.movimientos[0].categoriaId, "alimentacion");
  assert.equal(e.categorias.find((c) => c.id === "ocio")!.limite, 4000);
  assert.equal(e.limiteMensual, 30000);
});
