import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Icono, Pantalla, T, Tarjeta } from "../components/ui";
import { irA, type Seccion } from "../navigation/rutas";
import { colores } from "../theme";

const OPCIONES: [Seccion, string, string][] = [
  ["Inversiones", "trending-up", "#1FAF74"],
  ["Metas y hábitos", "bullseye-arrow", "#E5546B"],
  ["Reportes", "chart-bar", "#5563D6"],
  ["¿Puedo gastarlo?", "help-circle-outline", "#8E6BD8"],
  ["Categorías", "tag-outline", "#7A8BA8"],
  ["Recordatorios", "bell", "#F2784B"],
  ["Configuración", "cog-outline", "#655E86"],
];

export default function Mas() {
  return (
    <Pantalla titulo="Más">
      <Tarjeta style={{ paddingVertical: 4 }}>
        {OPCIONES.map(([ruta, icono, color], i) => (
          <Pressable
            key={ruta} accessibilityRole="button" onPress={() => irA(ruta)}
            style={({ pressed }) => [s.fila, i > 0 && s.linea, pressed && { opacity: 0.5 }]}
          >
            <Icono n={icono} c={color} t={26} />
            <View style={{ flex: 1 }}><T v="media" style={{ fontSize: 17 }}>{ruta}</T></View>
            <Icono n="chevron-right" c={colores.gris} />
          </Pressable>
        ))}
      </Tarjeta>
    </Pantalla>
  );
}

const s = StyleSheet.create({
  fila: { flexDirection: "row", alignItems: "center", gap: 16, minHeight: 58 },
  linea: { borderTopWidth: 1, borderColor: colores.borde },
});
