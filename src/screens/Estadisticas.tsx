import React, { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Dona } from "../components/Dibujos";
import { Cuadro, Pantalla, Segmentos, SelectorMes, T, Vacio } from "../components/ui";
import { mesActual } from "../lib/fechas";
import { porCategoria } from "../lib/finanzas";
import { useApp } from "../state/AppContext";
import { colores, fuente } from "../theme";

export default function Estadisticas() {
  const { estado, $ } = useApp();
  const [mes, setMes] = useState(mesActual());
  const [tipo, setTipo] = useState<"gasto" | "ingreso">("gasto");
  const partes = porCategoria(estado, mes, tipo);
  const total = partes.reduce((a, p) => a + p.total, 0);
  const que = tipo === "gasto" ? "gastos" : "ingresos";
  return (
    <Pantalla titulo="Estadísticas">
      <SelectorMes mes={mes} onCambio={setMes} />
      <Segmentos valor={tipo} onCambio={setTipo} opciones={[{ k: "gasto", t: "Gastos" }, { k: "ingreso", t: "Ingresos" }]} />
      {!total ? <Vacio icono="chart-donut" t={`No hay ${que} en este mes.`} /> : (
        <>
          <View style={{ alignSelf: "center", marginVertical: 6 }}>
            <Dona partes={partes} t={216} grosor={36} />
            <View style={[StyleSheet.absoluteFill, { alignItems: "center", justifyContent: "center", paddingHorizontal: 42 }]}>
              <T numberOfLines={1} adjustsFontSizeToFit style={{ fontFamily: fuente.titulo, fontSize: 23 }}>{$(total)}</T>
              <T v="gris">Total de {que}</T>
            </View>
          </View>
          <View>
            {partes.map((p) => (
              <View key={p.id} style={s.fila}>
                <Cuadro icono={p.icono} color={p.color} t={34} />
                <T v="media" style={{ flex: 1 }}>{p.nombre}</T>
                <T v="media">{$(p.total)}</T>
                <T v="gris" style={{ width: 44, textAlign: "right", fontSize: 14 }}>{p.porcentaje} %</T>
              </View>
            ))}
          </View>
        </>
      )}
    </Pantalla>
  );
}

const s = StyleSheet.create({
  fila: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 52, borderBottomWidth: 1, borderColor: colores.borde },
});
