import React, { useState } from "react";
import { View } from "react-native";
import { Formulario } from "../components/Formulario";
import { Barra, Boton, Cuadro, Pantalla, T, Tarjeta, Vacio } from "../components/ui";
import { aCampo, aCentavos } from "../lib/dinero";
import { hoy } from "../lib/fechas";
import { ahorrado } from "../lib/finanzas";
import { useApp } from "../state/AppContext";
import type { Meta } from "../types";
import { colores, PALETA_METAS } from "../theme";
import { iconoCuenta } from "./Cuentas";

type Abierto = { tipo: "nueva" } | { tipo: "editar" | "mover"; m: Meta };

export default function Ahorros() {
  const { estado, guardar, borrar, $ } = useApp();
  const [abierto, setAbierto] = useState<Abierto | null>(null);
  const cerrar = () => setAbierto(null);
  const previa = abierto?.tipo === "editar" ? abierto.m : null;
  const cuentas = estado.cuentas.filter((c) => c.tipo !== "tarjeta");

  return (
    <Pantalla titulo="Ahorros">
      {estado.metas.map((m, i) => {
        const van = ahorrado(estado, m);
        const parte = van / m.objetivo;
        return (
          <Tarjeta
            key={m.id} onPress={() => setAbierto({ tipo: "mover", m })} etiqueta={`${m.nombre}: ${$(van)} de ${$(m.objetivo)}`}
            style={{ flexDirection: "row", gap: 12, alignItems: "center" }}
          >
            <Cuadro icono={m.icono} color={PALETA_METAS[i % PALETA_METAS.length]} />
            <View style={{ flex: 1, gap: 5 }}>
              <T v="fuerte">{m.nombre}</T>
              <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                <T v="gris">{$(van)} de {$(m.objetivo)}</T>
                <T v="media" style={{ fontSize: 14 }}>{Math.floor(parte * 100)}%</T>
              </View>
              <Barra parte={parte} color={colores.verde} />
              {parte >= 1 && <T v="media" style={{ color: colores.verdeTexto, fontSize: 13 }}>¡Meta cumplida!</T>}
            </View>
          </Tarjeta>
        );
      })}
      {!estado.metas.length && <Vacio icono="piggy-bank-outline" t="Crea una meta, como un viaje o un fondo de emergencia, y ve sumando." />}
      <Boton titulo="Nueva meta de ahorro" icono="plus" onPress={() => setAbierto({ tipo: "nueva" })} style={{ alignSelf: "center", marginTop: 8 }} />

      {(abierto?.tipo === "nueva" || previa) && (
        <Formulario
          key="meta" titulo={previa ? "Editar meta" : "Nueva meta de ahorro"} onCerrar={cerrar}
          campos={[
            { k: "nombre", etiqueta: "Nombre", ejemplo: "Viaje a Japón" },
            { k: "objetivo", etiqueta: "¿Cuánto quieres juntar?", tipo: "monto" },
            { k: "van", etiqueta: "¿Cuánto llevas ahorrado?", tipo: "monto", opcional: true },
            { k: "icono", etiqueta: "Ícono", tipo: "icono" },
          ]}
          inicial={previa
            ? { nombre: previa.nombre, objetivo: aCampo(previa.objetivo), van: aCampo(ahorrado(estado, previa)), icono: previa.icono }
            : { icono: "piggy-bank" }}
          onGuardar={(v) => {
            const objetivo = aCentavos(v.objetivo)!;
            if (objetivo <= 0) return "La meta debe ser mayor que cero.";
            const movido = previa ? ahorrado(estado, previa) - previa.ahorroInicial : 0;
            guardar("metas", {
              id: previa?.id, nombre: v.nombre, icono: v.icono, objetivo,
              ahorroInicial: (v.van ? aCentavos(v.van)! : 0) - movido,
            });
          }}
          onBorrar={previa ? () => borrar("metas", previa.id) : undefined} textoBorrar="Borrar meta"
        />
      )}

      {abierto?.tipo === "mover" && (() => {
        const { m } = abierto;
        return (
          <Formulario
            key="mover" titulo={m.nombre} onCerrar={cerrar}
            campos={[
              { k: "que", etiqueta: "¿Qué quieres hacer?", tipo: "opciones", opciones: [{ k: "aportar", t: "Aportar" }, { k: "retirar", t: "Retirar" }] },
              { k: "monto", etiqueta: "Monto", tipo: "monto" },
              {
                k: "cuenta", etiqueta: "Cuenta", tipo: "opciones",
                opciones: cuentas.map((c) => ({ k: c.id, t: c.nombre, icono: iconoCuenta[c.tipo].icono })),
              },
              { k: "fecha", etiqueta: "Fecha", tipo: "fecha" },
            ]}
            inicial={{ que: "aportar", cuenta: cuentas[0]?.id ?? "", fecha: hoy() }}
            onGuardar={(v) => {
              const monto = aCentavos(v.monto)!;
              if (monto <= 0) return "El monto debe ser mayor que cero.";
              const van = ahorrado(estado, m);
              if (v.que === "retirar" && monto > van) return `En esta meta hay ${$(van)}.`;
              guardar("movimientos", {
                tipo: "ahorro", monto: v.que === "retirar" ? -monto : monto, fecha: v.fecha, nota: "",
                cuentaId: v.cuenta, metaId: m.id,
              });
            }}
            extra={<Boton tipo="suave" titulo="Editar meta" onPress={() => { cerrar(); setTimeout(() => setAbierto({ tipo: "editar", m }), 400); }} />}
          />
        );
      })()}
    </Pantalla>
  );
}
