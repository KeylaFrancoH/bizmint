import React, { useState } from "react";
import { Share, StyleSheet, View } from "react-native";
import { Boton, ErrorTexto, Pantalla, SelectorMes, T, Tarjeta } from "../components/ui";
import { mesActual, mesCorto, mesLargo, moverMes } from "../lib/fechas";
import { aCSV, porCategoria, totalesDelMes } from "../lib/finanzas";
import { useApp } from "../state/AppContext";
import { colores } from "../theme";

export default function Reportes() {
  const { estado, $ } = useApp();
  const [mes, setMes] = useState(mesActual());
  const [error, setError] = useState("");
  const meses = Array.from({ length: 6 }, (_, i) => moverMes(mes, i - 5)).map((m) => ({ m, ...totalesDelMes(estado, m) }));
  const mayor = Math.max(...meses.flatMap((x) => [x.ingresos, x.gastos]), 1);
  const t = meses[5];
  const antes = meses[4];
  const queda = t.ingresos - t.gastos - t.ahorro;

  const compartir = async (message: string) => {
    setError("");
    try {
      await Share.share({ message });
    } catch {
      setError("Aquí no se puede compartir.");
    }
  };
  const resumen = () => [
    `Mi Finanza · ${mesLargo(mes)}`,
    `Ingresos: ${$(t.ingresos)}`, `Gastos: ${$(t.gastos)}`, `Ahorro: ${$(t.ahorro)}`, `Queda: ${$(queda)}`, "",
    ...porCategoria(estado, mes, "gasto").map((p) => `${p.nombre}: ${$(p.total)} (${p.porcentaje} %)`),
  ].join("\n");

  return (
    <Pantalla titulo="Reportes">
      <SelectorMes mes={mes} onCambio={setMes} />
      <Tarjeta style={{ gap: 14 }}>
        <T v="titulo" style={{ fontSize: 17 }}>Ingresos y gastos, 6 meses</T>
        <View style={{ flexDirection: "row", gap: 18 }}>
          <Clave color={colores.verde} t="Ingresos" /><Clave color={colores.primario} t="Gastos" />
        </View>
        <View style={{ flexDirection: "row", alignItems: "flex-end" }}>
          {meses.map((x) => (
            <View
              key={x.m} accessible style={{ flex: 1, alignItems: "center", gap: 6 }}
              accessibilityLabel={`${mesCorto(x.m)}: ingresos ${$(x.ingresos)}, gastos ${$(x.gastos)}`}
            >
              <View style={s.barras}>
                <View style={[s.barra, { height: (x.ingresos / mayor) * 130, backgroundColor: colores.verde }]} />
                <View style={[s.barra, { height: (x.gastos / mayor) * 130, backgroundColor: colores.primario }]} />
              </View>
              <T v={x.m === mes ? "fuerte" : "gris"} style={{ fontSize: 13 }}>{mesCorto(x.m).slice(0, 3)}</T>
            </View>
          ))}
        </View>
      </Tarjeta>

      <Tarjeta style={{ gap: 10 }}>
        <T v="titulo" style={{ fontSize: 17 }}>{mesLargo(mes)}</T>
        {([["Ingresos", t.ingresos], ["Gastos", t.gastos], ["Ahorro", t.ahorro]] as const).map(([k, n]) => (
          <View key={k} style={s.linea}><T style={{ fontSize: 15 }}>{k}</T><T v="media">{$(n)}</T></View>
        ))}
        <View style={[s.linea, s.total]}>
          <T v="fuerte">{queda >= 0 ? "Te queda" : "Te falta"}</T>
          <T v="fuerte" style={{ color: queda >= 0 ? colores.verdeTexto : colores.rojo }}>{$(Math.abs(queda))}</T>
        </View>
        {antes.gastos > 0 && t.gastos !== antes.gastos && (
          <T v="gris">
            Gastaste {$(Math.abs(t.gastos - antes.gastos))} {t.gastos > antes.gastos ? "más" : "menos"} que en {mesLargo(antes.m).split(" ")[0].toLowerCase()}.
          </T>
        )}
      </Tarjeta>
      <Boton titulo="Compartir resumen del mes" icono="share-variant" onPress={() => compartir(resumen())} />
      <Boton titulo="Exportar todo (CSV)" icono="table" tipo="suave" onPress={() => compartir(aCSV(estado))} />
      {!!error && <ErrorTexto t={error} />}
    </Pantalla>
  );
}

const Clave = ({ color, t }: { color: string; t: string }) => (
  <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
    <View style={{ width: 11, height: 11, borderRadius: 3, backgroundColor: color }} /><T>{t}</T>
  </View>
);

const s = StyleSheet.create({
  barras: { flexDirection: "row", alignItems: "flex-end", gap: 3, height: 130 },
  barra: { width: 14, minHeight: 2, borderTopLeftRadius: 4, borderTopRightRadius: 4 },
  linea: { flexDirection: "row", justifyContent: "space-between" },
  total: { borderTopWidth: 1, borderColor: colores.borde, paddingTop: 10 },
});
