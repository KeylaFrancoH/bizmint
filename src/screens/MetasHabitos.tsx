import React, { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Formulario } from "../components/Formulario";
import { Barra, Boton, BotonIcono, Icono, Pantalla, T, Tarjeta, Vacio } from "../components/ui";
import { aFecha, fechaCorta, hoy, sumarDias } from "../lib/fechas";
import { ahorrado } from "../lib/finanzas";
import { irA } from "../navigation/rutas";
import { useApp } from "../state/AppContext";
import type { Habito } from "../types";
import { colores } from "../theme";

/** Días seguidos hasta hoy; si hoy falta, se cuenta hasta ayer. */
function racha(h: Habito): number {
  const dias = new Set(h.dias);
  let f = dias.has(hoy()) ? hoy() : sumarDias(hoy(), -1);
  let n = 0;
  while (dias.has(f)) {
    n++;
    f = sumarDias(f, -1);
  }
  return n;
}

export default function MetasHabitos() {
  const { estado, guardar, borrar } = useApp();
  const [edita, setEdita] = useState<Habito | "nuevo" | null>(null);
  const previo = edita === "nuevo" ? null : edita;
  const lunes = sumarDias(hoy(), -((aFecha(hoy()).getDay() + 6) % 7));
  const semana = Array.from({ length: 7 }, (_, i) => sumarDias(lunes, i));
  const marcar = (h: Habito, f: string) =>
    guardar("habitos", { ...h, dias: h.dias.includes(f) ? h.dias.filter((x) => x !== f) : [...h.dias, f] });

  return (
    <Pantalla titulo="Metas y hábitos">
      <T v="titulo" style={{ fontSize: 17 }}>Metas de ahorro</T>
      <Tarjeta onPress={() => irA("Ahorros")} etiqueta="Ver mis metas de ahorro" style={{ gap: 12 }}>
        {estado.metas.map((m) => {
          const p = ahorrado(estado, m) / m.objetivo;
          return (
            <View key={m.id} style={{ gap: 5 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                <T v="media">{m.nombre}</T><T v="gris">{Math.floor(p * 100)}%</T>
              </View>
              <Barra parte={p} color={colores.verde} />
            </View>
          );
        })}
        {!estado.metas.length && <T v="gris">Aún no tienes metas. Toca para crear una.</T>}
      </Tarjeta>

      <T v="titulo" style={{ fontSize: 17, marginTop: 6 }}>Hábitos de esta semana</T>
      {estado.habitos.map((h) => {
        const n = racha(h);
        return (
          <Tarjeta key={h.id} style={{ gap: 6 }}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <View style={{ flex: 1 }}>
                <T v="fuerte">{h.nombre}</T>
                <T v="gris">{n ? `${n} ${n === 1 ? "día seguido" : "días seguidos"}` : "Marca los días que lo cumplas"}</T>
              </View>
              <BotonIcono n="pencil-outline" etiqueta={`Editar ${h.nombre}`} c={colores.gris} onPress={() => setEdita(h)} />
            </View>
            <View style={{ flexDirection: "row" }}>
              {semana.map((f, i) => {
                const si = h.dias.includes(f);
                const futuro = f > hoy();
                return (
                  <Pressable
                    key={f} disabled={futuro} onPress={() => marcar(h, f)} style={s.celda} accessibilityRole="checkbox"
                    accessibilityState={{ checked: si, disabled: futuro }} accessibilityLabel={`${h.nombre}, ${fechaCorta(f)}`}
                  >
                    <View style={[s.dia, si && { backgroundColor: colores.verde, borderColor: colores.verde }, futuro && { opacity: 0.4 }]}>
                      {si ? <Icono n="check" c="#fff" t={18} /> : <T v="gris">{"LMMJVSD"[i]}</T>}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </Tarjeta>
        );
      })}
      {!estado.habitos.length && <Vacio icono="bullseye-arrow" t="Agrega un hábito, como anotar tus gastos cada día." />}
      <Boton titulo="Nuevo hábito" icono="plus" onPress={() => setEdita("nuevo")} style={{ alignSelf: "center" }} />
      {edita && (
        <Formulario
          titulo={previo ? "Editar hábito" : "Nuevo hábito"} onCerrar={() => setEdita(null)}
          campos={[{ k: "nombre", etiqueta: "¿Qué quieres lograr?", ejemplo: "Cocinar en casa" }]}
          inicial={{ nombre: previo?.nombre ?? "" }}
          onGuardar={(v) => guardar("habitos", { id: previo?.id, nombre: v.nombre, dias: previo?.dias ?? [] })}
          onBorrar={previo ? () => borrar("habitos", previo.id) : undefined}
        />
      )}
    </Pantalla>
  );
}

const s = StyleSheet.create({
  celda: { flex: 1, minHeight: 44, alignItems: "center", justifyContent: "center" },
  dia: {
    width: 34, height: 34, borderRadius: 17, borderWidth: 1.5, borderColor: colores.borde,
    alignItems: "center", justifyContent: "center",
  },
});
