import React, { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { aFecha, fechaCorta, hoy, mesDe, mesLargo, moverMes, semanasDelMes } from "../lib/fechas";
import { colores } from "../theme";
import { BotonIcono, T } from "./ui";

/** Mes completo, de lunes a domingo. `marcas` pone un punto bajo el día. */
export function Calendario({ valor, onCambio, marcas }: {
  valor: string; onCambio: (fecha: string) => void; marcas?: Set<string>;
}) {
  const [mes, setMes] = useState(mesDe(valor));
  const esHoy = hoy();
  return (
    <View>
      <View style={s.cabecera}>
        <BotonIcono n="chevron-left" etiqueta="Mes anterior" onPress={() => setMes(moverMes(mes, -1))} />
        <T v="fuerte" style={{ fontSize: 16 }}>{mesLargo(mes)}</T>
        <BotonIcono n="chevron-right" etiqueta="Mes siguiente" onPress={() => setMes(moverMes(mes, 1))} />
      </View>
      <View style={s.semana}>
        {["L", "M", "M", "J", "V", "S", "D"].map((d, i) => (
          <T key={i} v="gris" style={s.inicial}>{d}</T>
        ))}
      </View>
      {semanasDelMes(mes).map((semana) => (
        <View key={semana[0]} style={s.semana}>
          {semana.map((f) => {
            const activo = f === valor;
            const fuera = mesDe(f) !== mes;
            const marca = marcas?.has(f);
            return (
              <Pressable
                key={f} accessibilityRole="button" accessibilityState={{ selected: activo }}
                accessibilityLabel={fechaCorta(f) + (marca ? ", con pago" : "")}
                onPress={() => { setMes(mesDe(f)); onCambio(f); }} style={s.celda}
              >
                <View style={[s.dia, f === esHoy && s.hoy, activo && s.activo]}>
                  <T v="media" style={{ color: activo ? "#fff" : fuera ? "#A9A3C2" : colores.tinta }}>
                    {aFecha(f).getDate()}
                  </T>
                </View>
                <View style={[s.marca, marca && { backgroundColor: colores.rojo }]} />
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  cabecera: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  semana: { flexDirection: "row" },
  inicial: { flex: 1, textAlign: "center", paddingVertical: 6 },
  celda: { flex: 1, alignItems: "center", minHeight: 44, justifyContent: "center" },
  dia: { width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center" },
  hoy: { borderWidth: 1.5, borderColor: colores.primario },
  activo: { backgroundColor: colores.primario },
  marca: { width: 5, height: 5, borderRadius: 3, marginTop: 1 },
});
