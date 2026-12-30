import React, { useState } from "react";
import { View } from "react-native";
import { Formulario, type CampoDef } from "../components/Formulario";
import { Boton, Cuadro, Pantalla, Segmentos, T, Tarjeta, Vacio } from "../components/ui";
import { aCampo, aCentavos } from "../lib/dinero";
import { fechaCorta, hoy, proximoDia } from "../lib/fechas";
import { estadoDeuda, saldoCuenta } from "../lib/finanzas";
import { useApp } from "../state/AppContext";
import type { Cuenta, Deuda } from "../types";
import { colores } from "../theme";
import { iconoCuenta } from "./Cuentas";

const CAMPOS: CampoDef[] = [
  { k: "nombre", etiqueta: "¿Qué debes?", ejemplo: "Laptop" },
  { k: "resta", etiqueta: "¿Cuánto debes hoy?", tipo: "monto" },
  { k: "cuota", etiqueta: "Valor de cada cuota", tipo: "monto", opcional: true },
  { k: "cuotas", etiqueta: "Cuotas que faltan", tipo: "entero", opcional: true },
  { k: "vence", etiqueta: "Próximo vencimiento", tipo: "fecha", opcional: true },
  { k: "icono", etiqueta: "Ícono", tipo: "icono" },
];

type Abierto =
  | { tipo: "nueva" } | { tipo: "editar"; d: Deuda }
  | { tipo: "pagar"; d: Deuda } | { tipo: "tarjeta"; c: Cuenta };

export default function Deudas() {
  const { estado, guardar, borrar, $ } = useApp();
  const [vista, setVista] = useState<"activas" | "pagadas">("activas");
  const [abierto, setAbierto] = useState<Abierto | null>(null);
  const cerrar = () => setAbierto(null);

  const deudas = estado.deudas.map((d) => ({ d, ...estadoDeuda(estado, d) }));
  const lista = deudas.filter((x) => x.pagada === (vista === "pagadas"));
  // Lo que se debe en las tarjetas sale del saldo de cada una: no hay que registrarlo aparte.
  const tarjetas = vista === "pagadas" ? [] : estado.cuentas
    .filter((c) => c.tipo === "tarjeta")
    .map((c) => ({ c, debe: -saldoCuenta(estado, c.id) }))
    .filter((x) => x.debe > 0);
  const desde = estado.cuentas.filter((c) => c.tipo !== "tarjeta");
  const campoCuenta: CampoDef = {
    k: "cuenta", etiqueta: "Pagas desde", tipo: "opciones",
    opciones: desde.map((c) => ({ k: c.id, t: c.nombre, icono: iconoCuenta[c.tipo].icono })),
  };
  const camposPago: CampoDef[] = [
    { k: "monto", etiqueta: "Monto del pago", tipo: "monto" }, campoCuenta,
    { k: "fecha", etiqueta: "Fecha", tipo: "fecha" },
  ];
  const previa = abierto?.tipo === "editar" ? abierto.d : null;

  return (
    <Pantalla titulo="Deudas">
      <Segmentos valor={vista} onCambio={setVista} opciones={[{ k: "activas", t: "Activas" }, { k: "pagadas", t: "Pagadas" }]} />

      {lista.map(({ d, resta, cuotasRestantes, vence, pagada }) => (
        <Item
          key={d.id} icono={d.icono} color="#5563D6" nombre={d.nombre} monto={pagada ? "Pagada" : $(resta)}
          lineas={[
            cuotasRestantes != null && !pagada && (cuotasRestantes === 1 ? "Resta 1 cuota" : `Restan ${cuotasRestantes} cuotas`),
            vence && `${vence < hoy() ? "Venció" : "Vence"}: ${fechaCorta(vence)}`,
          ]}
          alerta={!!vence && vence < hoy()}
          onPress={() => setAbierto({ tipo: pagada ? "editar" : "pagar", d })}
        />
      ))}
      {tarjetas.map(({ c, debe }) => (
        <Item
          key={c.id} icono="credit-card" color={colores.rojo} nombre={c.nombre} monto={$(debe)}
          lineas={[
            c.pagoMinimo != null && `Pago mínimo: ${$(Math.min(c.pagoMinimo, debe))}`,
            c.diaPago != null && `Vence: ${fechaCorta(proximoDia(c.diaPago, hoy()))}`,
          ]}
          onPress={() => setAbierto({ tipo: "tarjeta", c })}
        />
      ))}
      {!lista.length && !tarjetas.length && (
        <Vacio icono="file-document-outline" t={vista === "activas" ? "No tienes deudas activas." : "Aquí aparecerán las deudas que termines de pagar."} />
      )}
      {vista === "activas" && (
        <Boton titulo="Registrar deuda" icono="plus" onPress={() => setAbierto({ tipo: "nueva" })} style={{ alignSelf: "center", marginTop: 8 }} />
      )}

      {(abierto?.tipo === "nueva" || previa) && (
        <Formulario
          key="deuda" titulo={previa ? "Editar deuda" : "Registrar deuda"} campos={CAMPOS} onCerrar={cerrar}
          inicial={previa ? (() => {
            const x = estadoDeuda(estado, previa);
            return {
              nombre: previa.nombre, icono: previa.icono, resta: aCampo(x.resta), cuota: aCampo(previa.cuota),
              cuotas: x.cuotasRestantes == null ? "" : String(x.cuotasRestantes), vence: x.vence ?? "",
            };
          })() : { icono: "file-document-outline" }}
          onGuardar={(v) => {
            const resta = aCentavos(v.resta)!;
            if (resta <= 0 && !previa) return "El monto debe ser mayor que cero.";
            guardar("deudas", {
              // Al corregir una deuda con pagos se guarda como nueva referencia y los pagos quedan como gastos.
              id: previa?.id, nombre: v.nombre, icono: v.icono, saldoInicial: resta,
              cuota: v.cuota ? aCentavos(v.cuota) : null, cuotas: v.cuotas ? Number(v.cuotas) : null, vence: v.vence || null,
            });
            if (previa) {
              estado.movimientos.filter((m) => m.deudaId === previa.id)
                .forEach((m) => guardar("movimientos", { ...m, deudaId: null }));
            }
          }}
          onBorrar={previa ? () => borrar("deudas", previa.id) : undefined} textoBorrar="Borrar deuda"
        />
      )}

      {abierto?.tipo === "pagar" && (() => {
        const { d } = abierto;
        const { resta } = estadoDeuda(estado, d);
        return (
          <Formulario
            key="pago" titulo={`Pagar ${d.nombre}`} campos={camposPago} textoGuardar="Registrar pago" onCerrar={cerrar}
            inicial={{ monto: aCampo(Math.min(d.cuota ?? resta, resta)), cuenta: desde[0]?.id ?? "", fecha: hoy() }}
            onGuardar={(v) => {
              const monto = aCentavos(v.monto)!;
              if (monto <= 0) return "El pago debe ser mayor que cero.";
              if (monto > resta) return `Solo debes ${$(resta)}.`;
              guardar("movimientos", {
                tipo: "gasto", monto, fecha: v.fecha, nota: `Pago ${d.nombre}`, cuentaId: v.cuenta,
                categoriaId: estado.categorias.some((c) => c.id === "deudas") ? "deudas" : null, deudaId: d.id,
              });
            }}
            extra={
              // iOS no abre una hoja mientras otra se está cerrando.
              <Boton tipo="suave" titulo="Editar deuda" onPress={() => { cerrar(); setTimeout(() => setAbierto({ tipo: "editar", d }), 400); }} />
            }
          />
        );
      })()}

      {abierto?.tipo === "tarjeta" && (() => {
        const { c } = abierto;
        const debe = -saldoCuenta(estado, c.id);
        return (
          <Formulario
            key="tarjeta" titulo={`Pagar ${c.nombre}`} campos={camposPago} textoGuardar="Registrar pago" onCerrar={cerrar}
            inicial={{ monto: aCampo(Math.min(c.pagoMinimo ?? debe, debe)), cuenta: desde[0]?.id ?? "", fecha: hoy() }}
            onGuardar={(v) => {
              const monto = aCentavos(v.monto)!;
              if (monto <= 0) return "El pago debe ser mayor que cero.";
              // Transferencia y no gasto: las compras con la tarjeta ya se contaron.
              guardar("movimientos", {
                tipo: "transferencia", monto, fecha: v.fecha, nota: `Pago ${c.nombre}`, cuentaId: v.cuenta, cuentaDestinoId: c.id,
              });
            }}
          />
        );
      })()}
    </Pantalla>
  );
}

function Item({ icono, color, nombre, monto, lineas, alerta, onPress }: {
  icono: string; color: string; nombre: string; monto: string;
  lineas: (string | false | null)[]; alerta?: boolean; onPress: () => void;
}) {
  const visibles = lineas.filter((l): l is string => !!l);
  return (
    <Tarjeta onPress={onPress} etiqueta={[nombre, monto, ...visibles].join(", ")} style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
      <Cuadro icono={icono} color={color} />
      <View style={{ flex: 1 }}>
        <T v="fuerte">{nombre}</T>
        {visibles.map((l, i) => (
          <T key={l} v="gris" style={alerta && i === visibles.length - 1 && { color: colores.rojo, fontWeight: "700" }}>{l}</T>
        ))}
      </View>
      <T v="fuerte" style={{ fontSize: 16 }}>{monto}</T>
    </Tarjeta>
  );
}
