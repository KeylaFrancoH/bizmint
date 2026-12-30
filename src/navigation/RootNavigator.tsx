import { createBottomTabNavigator, type BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { DefaultTheme, NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MenuProvider } from "../components/Menu";
import { Icono, T } from "../components/ui";
import { Acceso, Bienvenida } from "../screens/Acceso";
import Ahorros from "../screens/Ahorros";
import Asesor from "../screens/Asesor";
import CalendarioPagos from "../screens/CalendarioPagos";
import Categorias from "../screens/Categorias";
import Configuracion from "../screens/Configuracion";
import Cuentas from "../screens/Cuentas";
import Deudas from "../screens/Deudas";
import Estadisticas from "../screens/Estadisticas";
import Inicio from "../screens/Inicio";
import Inversiones from "../screens/Inversiones";
import Mas from "../screens/Mas";
import MetasHabitos from "../screens/MetasHabitos";
import Movimiento from "../screens/Movimiento";
import Movimientos from "../screens/Movimientos";
import Presupuestos from "../screens/Presupuestos";
import Recordatorios from "../screens/Recordatorios";
import Reportes from "../screens/Reportes";
import { useApp } from "../state/AppContext";
import { ANCHO, colores } from "../theme";
import { irA, irAMovimiento, navegacion, type Rutas, type Seccion } from "./rutas";

const Stack = createNativeStackNavigator<Rutas>();
const Tab = createBottomTabNavigator<Record<Seccion, undefined>>();

const tema = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: colores.fondo, primary: colores.primario, text: colores.tinta },
};

const PANTALLAS: [Seccion, React.ComponentType][] = [
  ["Inicio", Inicio], ["Movimientos", Movimientos], ["Estadísticas", Estadisticas], ["Más", Mas],
  ["Presupuestos", Presupuestos], ["Cuentas", Cuentas], ["Deudas", Deudas], ["Ahorros", Ahorros],
  ["Calendario", CalendarioPagos], ["Inversiones", Inversiones], ["Metas y hábitos", MetasHabitos],
  ["Reportes", Reportes], ["Categorías", Categorias], ["Recordatorios", Recordatorios],
  ["Configuración", Configuracion], ["¿Puedo gastarlo?", Asesor],
];

// Todas las secciones conservan la barra inferior; solo estas cuatro tienen botón en ella.
const EN_BARRA: [Seccion, string, string][] = [
  ["Inicio", "home-outline", "home"],
  ["Movimientos", "swap-horizontal", "swap-horizontal-bold"],
  ["Estadísticas", "chart-bar", "chart-bar"],
  ["Más", "menu", "menu"],
];

function Barra({ state }: BottomTabBarProps) {
  const { bottom } = useSafeAreaInsets();
  const actual = state.routes[state.index].name;
  const boton = ([ruta, icono, lleno]: (typeof EN_BARRA)[number]) => {
    const activo = ruta === actual;
    const c = activo ? colores.primario : colores.tinta;
    return (
      <Pressable
        key={ruta} accessibilityRole="tab" accessibilityLabel={ruta} accessibilityState={{ selected: activo }}
        onPress={() => irA(ruta)} style={s.boton}
      >
        <Icono n={activo ? lleno : icono} c={c} t={25} />
        <T v={activo ? "fuerte" : "normal"} numberOfLines={1} maxFontSizeMultiplier={1.1} style={{ fontSize: 11.5, color: c }}>{ruta}</T>
      </Pressable>
    );
  };
  return (
    <View style={[s.barra, { paddingBottom: Math.max(bottom, 6) }]}>
      <View style={s.centro}>
        {EN_BARRA.slice(0, 2).map(boton)}
        <Pressable
          accessibilityRole="button" accessibilityLabel="Nuevo movimiento" onPress={() => irAMovimiento()}
          style={({ pressed }) => [s.mas, pressed && { opacity: 0.7 }]}
        >
          <Icono n="plus" c="#fff" t={30} />
        </Pressable>
        {EN_BARRA.slice(2).map(boton)}
      </View>
    </View>
  );
}

const Secciones = () => (
  <MenuProvider>
    <Tab.Navigator backBehavior="history" screenOptions={{ headerShown: false }} tabBar={(p) => <Barra {...p} />}>
      {PANTALLAS.map(([nombre, pantalla]) => <Tab.Screen key={nombre} name={nombre} component={pantalla} />)}
    </Tab.Navigator>
  </MenuProvider>
);

export default function RootNavigator() {
  const { dentro } = useApp();
  return (
    <NavigationContainer ref={navegacion} theme={tema} documentTitle={{ formatter: () => "Mi Finanza" }}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {dentro ? (
          <>
            <Stack.Screen name="Secciones" component={Secciones} />
            <Stack.Screen name="Movimiento" component={Movimiento} />
          </>
        ) : (
          <>
            <Stack.Screen name="Bienvenida" component={Bienvenida} />
            <Stack.Screen name="Acceso" component={Acceso} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const s = StyleSheet.create({
  barra: { backgroundColor: colores.tarjeta, borderTopWidth: 1, borderColor: colores.borde, paddingTop: 6 },
  centro: { flexDirection: "row", alignItems: "center", width: "100%", maxWidth: ANCHO, alignSelf: "center" },
  boton: { flex: 1, minHeight: 48, alignItems: "center", justifyContent: "center", gap: 2 },
  mas: {
    width: 52, height: 52, borderRadius: 26, backgroundColor: colores.primario, marginHorizontal: 4,
    alignItems: "center", justifyContent: "center",
  },
});
