import React, { useState } from "react";
import { ScrollView } from "react-native";
import { Formulario, type CampoDef } from "../components/Formulario";
import { Boton, Ficha, Fila, Pantalla, Vacio } from "../components/ui";
import { aCampo, aCentavos } from "../lib/dinero";
import { fechaCorta, hoy, proximoDia } from "../lib/fechas";
import { saldoCuenta } from "../lib/finanzas";
import { useApp } from "../state/AppContext";
import type { Cuenta, TipoCuenta } from "../types";
import { colores } from "../theme";

export const iconoCuenta: Record<TipoCuenta, { icono: string; color: string }> = {
  banco: { icono: "bank", color: "#5563D6" },
  tarjeta: { icono: "credit-card", color: "#5563D6" },
  efectivo: { icono: "cash", color: "#F5A623" },
  billetera: { icono: "wallet", color: "#1FAF74" },
};

const esTarjeta = (v: Record<string, string>) => v.tipo === "tarjeta";

const CAMPOS: CampoDef[] = [
  { k: "nombre", etiqueta: "Nombre", ejemplo: "Cuenta de ahorros" },
  {
    k: "tipo", etiqueta: "Tipo", tipo: "opciones",
    opciones: [
      { k: "banco", t: "Banco", icono: "bank" }, { k: "tarjeta", t: "Tarjeta de crédito", icono: "credit-card" },
      { k: "efectivo", t: "Efectivo", icono: "cash" }, { k: "billetera", t: "Billetera digital", icono: "wallet" },
    ],
  },
  { k: "detalle", etiqueta: "Banco o marca", opcional: true, ejemplo: "Banco Pichincha", si: (v) => v.tipo !== "efectivo" },
  { k: "saldo", etiqueta: "Saldo hoy", tipo: "monto", si: (v) => !esTarjeta(v) },
  { k: "debe", etiqueta: "¿Cuánto debes hoy?", tipo: "monto", si: esTarjeta },
  { k: "dia", etiqueta: "Día de pago (1 a 31)", tipo: "entero", opcional: true, si: esTarjeta },
  { k: "minimo", etiqueta: "Pago mínimo", tipo: "monto", opcional: true, si: esTarjeta },
];

type Filtro = "todas" | "bancos" | "tarjeta" | "efectivo";

export default function Cuentas() {
  const { estado, guardar, borrar, $ } = useApp();
  const [filtro, setFiltro] = useState<Filtro>("todas");
  const [edita, setEdita] = useState<Cuenta | "nueva" | null>(null);
  const previa = edita === "nueva" ? null : edita;
  const lista = estado.cuentas.filter((c) =>
    filtro === "todas" || (filtro === "bancos" ? c.tipo === "banco" || c.tipo === "billetera" : c.tipo === filtro));

  return (
    <Pantalla titulo="Cuentas">
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={{ gap: 8 }}>
        {([["todas", "Todas"], ["bancos", "Bancos"], ["tarjeta", "Tarjetas"], ["efectivo", "Efectivo"]] as const).map(([k, t]) => (
          <Ficha key={k} t={t} activa={filtro === k} onPress={() => setFiltro(k)} />
        ))}
      </ScrollView>
      {lista.map((c) => {
        const saldo = saldoCuenta(estado, c.id);
        const pago = c.tipo === "tarjeta" && c.diaPago ? `Pago: ${fechaCorta(proximoDia(c.diaPago, hoy())).slice(0, 6)}` : "";
        return (
          <Fila
            key={c.id} {...iconoCuenta[c.tipo]} titulo={c.nombre} sub={[c.detalle, pago].filter(Boolean).join(" · ")}
            monto={$(saldo)} montoColor={saldo < 0 ? colores.rojo : undefined} flecha onPress={() => setEdita(c)}
          />
        );
      })}
      {!lista.length && <Vacio icono="bank-outline" t="No hay cuentas de este tipo." />}
      <Boton titulo="Agregar cuenta" icono="plus" onPress={() => setEdita("nueva")} style={{ alignSelf: "center", marginTop: 8 }} />
      {edita && (
        <Formulario
          titulo={previa ? "Editar cuenta" : "Agregar cuenta"} campos={CAMPOS}
          inicial={previa ? {
            nombre: previa.nombre, tipo: previa.tipo, detalle: previa.detalle,
            saldo: aCampo(saldoCuenta(estado, previa.id)), debe: aCampo(-saldoCuenta(estado, previa.id)),
            dia: previa.diaPago ? String(previa.diaPago) : "", minimo: aCampo(previa.pagoMinimo),
          } : { tipo: "banco" }}
          onGuardar={(v) => {
            const dia = v.dia ? Number(v.dia) : null;
            if (dia !== null && (dia < 1 || dia > 31)) return "El día de pago va de 1 a 31.";
            const saldo = v.tipo === "tarjeta" ? -aCentavos(v.debe)! : aCentavos(v.saldo)!;
            // El saldo escrito es el de hoy: se ajusta el inicial para que cuadre con los movimientos.
            const movido = previa ? saldoCuenta(estado, previa.id) - previa.saldoInicial : 0;
            guardar("cuentas", {
              id: previa?.id, nombre: v.nombre, tipo: v.tipo as TipoCuenta, detalle: v.detalle,
              saldoInicial: saldo - movido, diaPago: dia, pagoMinimo: v.minimo ? aCentavos(v.minimo) : null,
            });
          }}
          onBorrar={previa && estado.cuentas.length > 1 ? () => borrar("cuentas", previa.id) : undefined}
          textoBorrar="Borrar cuenta (sus movimientos se quedan)"
          onCerrar={() => setEdita(null)}
        />
      )}
    </Pantalla>
  );
}
