import React, { createContext, useContext, useMemo, useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { irA, type Seccion } from "../navigation/rutas";
import { useApp } from "../state/AppContext";
import { colores } from "../theme";
import { Logo } from "./Dibujos";
import { Icono, T } from "./ui";

const SECCIONES: [Seccion, string][] = [
  ["Inicio", "home-outline"],
  ["Movimientos", "swap-horizontal"],
  ["Presupuestos", "chart-donut"],
  ["Cuentas", "bank-outline"],
  ["Deudas", "file-document-outline"],
  ["Ahorros", "piggy-bank-outline"],
  ["Calendario", "calendar-month-outline"],
  ["Estadísticas", "chart-bar"],
  ["¿Puedo gastarlo?", "help-circle-outline"],
  ["Más", "dots-horizontal"],
];

const Contexto = createContext({ abrir: () => {} });
export const useMenu = () => useContext(Contexto);

export function MenuProvider({ children }: { children: React.ReactNode }) {
  const [visible, setVisible] = useState(false);
  const { estado } = useApp();
  const { top, bottom } = useSafeAreaInsets();
  const valor = useMemo(() => ({ abrir: () => setVisible(true) }), []);
  return (
    <Contexto.Provider value={valor}>
      {children}
      <Modal visible={visible} transparent animationType="fade" onRequestClose={() => setVisible(false)} statusBarTranslucent navigationBarTranslucent>
        <View style={s.fondo}>
          <View style={[s.panel, { paddingTop: top + 20 }]}>
            <View style={s.marca}>
              <Logo t={34} />
              <View style={{ flex: 1 }}>
                <T v="titulo">Mi Finanza</T>
                <T v="gris" numberOfLines={1}>{estado.perfil?.nombre}</T>
              </View>
            </View>
            <ScrollView contentContainerStyle={{ paddingBottom: bottom + 16 }}>
              {SECCIONES.map(([ruta, icono]) => (
                <Pressable
                  key={ruta} accessibilityRole="button"
                  onPress={() => { setVisible(false); irA(ruta); }}
                  style={({ pressed }) => [s.item, pressed && { backgroundColor: colores.primarioSuave }]}
                >
                  <Icono n={icono} c={colores.primario} t={24} />
                  <T v="media" style={{ fontSize: 16 }}>{ruta}</T>
                </Pressable>
              ))}
            </ScrollView>
          </View>
          <Pressable accessibilityLabel="Cerrar menú" style={{ flex: 1 }} onPress={() => setVisible(false)} />
        </View>
      </Modal>
    </Contexto.Provider>
  );
}

const s = StyleSheet.create({
  fondo: { flex: 1, flexDirection: "row", backgroundColor: "rgba(30, 20, 87, 0.45)" },
  panel: { width: "78%", maxWidth: 320, backgroundColor: colores.tarjeta, borderTopRightRadius: 24, borderBottomRightRadius: 24 },
  marca: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 20, paddingBottom: 18 },
  item: { flexDirection: "row", alignItems: "center", gap: 16, minHeight: 50, paddingHorizontal: 20 },
});
