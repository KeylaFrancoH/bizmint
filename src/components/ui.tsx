import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { useNavigation } from "@react-navigation/native";
import React, { useEffect, useRef, useState } from "react";
import {
  KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput,
  View, type StyleProp, type TextInputProps, type TextProps, type TextStyle, type ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MESES_CORTOS, mesCorto, moverMes } from "../lib/fechas";
import { ANCHO, colores, fuente, sombra, tenue } from "../theme";
import { useMenu } from "./Menu";

type NombreIcono = keyof typeof MaterialCommunityIcons.glyphMap;

export function Icono({ n, t = 22, c = colores.tinta }: { n: string; t?: number; c?: string }) {
  return <MaterialCommunityIcons aria-hidden name={n as NombreIcono} size={t} color={c} />;
}

const estilosTexto = {
  normal: { fontFamily: fuente.normal, fontSize: 14, color: colores.tinta },
  media: { fontFamily: fuente.media, fontSize: 15, color: colores.tinta },
  fuerte: { fontFamily: fuente.fuerte, fontSize: 15, color: colores.tinta },
  titulo: { fontFamily: fuente.titulo, fontSize: 18, color: colores.tinta },
  gris: { fontFamily: fuente.normal, fontSize: 13, color: colores.gris },
} satisfies Record<string, TextStyle>;

export function T({ v = "normal", style, ...p }: TextProps & { v?: keyof typeof estilosTexto }) {
  return <Text maxFontSizeMultiplier={1.4} {...p} style={[estilosTexto[v], style]} />;
}

export function Tarjeta({ children, style, onPress, etiqueta }: {
  children: React.ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; etiqueta?: string;
}) {
  if (!onPress) return <View style={[s.tarjeta, style]}>{children}</View>;
  return (
    <Pressable
      accessibilityRole="button" accessibilityLabel={etiqueta} onPress={onPress}
      style={({ pressed }) => [s.tarjeta, style, pressed && s.presionado]}
    >
      {children}
    </Pressable>
  );
}

export function Cuadro({ icono, color, t = 42 }: { icono: string; color: string; t?: number }) {
  return (
    <View style={[s.cuadro, { width: t, height: t, borderRadius: t * 0.3, backgroundColor: tenue(color) }]}>
      <Icono n={icono} c={color} t={t * 0.55} />
    </View>
  );
}

export function Boton({ titulo, onPress, icono, tipo = "primario", style, disabled }: {
  titulo: string; onPress: () => void; icono?: string; disabled?: boolean;
  tipo?: "primario" | "suave" | "texto" | "peligro"; style?: StyleProp<ViewStyle>;
}) {
  const color = { primario: "#fff", suave: colores.tinta, texto: colores.primario, peligro: colores.rojo }[tipo];
  const fondo = { primario: colores.primario, suave: colores.primarioSuave, texto: "transparent", peligro: "transparent" }[tipo];
  return (
    <Pressable
      accessibilityRole="button" onPress={onPress} disabled={disabled}
      style={({ pressed }) => [s.boton, { backgroundColor: fondo }, style, (pressed || disabled) && s.presionado]}
    >
      {icono && <Icono n={icono} c={color} t={20} />}
      <T v="fuerte" style={{ color, fontSize: 16 }}>{titulo}</T>
    </Pressable>
  );
}

/** Pide un segundo toque antes de borrar. */
export function BotonBorrar({ titulo, onPress }: { titulo: string; onPress: () => void }) {
  const [seguro, setSeguro] = useState(false);
  useEffect(() => {
    if (!seguro) return;
    const t = setTimeout(() => setSeguro(false), 4000);
    return () => clearTimeout(t);
  }, [seguro]);
  return (
    <Boton
      tipo="peligro" titulo={seguro ? "Toca otra vez para confirmar" : titulo}
      onPress={() => (seguro ? onPress() : setSeguro(true))}
    />
  );
}

export function BotonIcono({ n, etiqueta, onPress, c, punto }: {
  n: string; etiqueta: string; onPress: () => void; c?: string; punto?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button" accessibilityLabel={etiqueta} onPress={onPress}
      style={({ pressed }) => [s.botonIcono, pressed && s.presionado]}
    >
      <Icono n={n} t={26} c={c} />
      {punto && <View style={s.punto} />}
    </Pressable>
  );
}

export function Segmentos<K extends string>({ opciones, valor, onCambio }: {
  opciones: { k: K; t: string }[]; valor: K; onCambio: (k: K) => void;
}) {
  return (
    <View style={s.segmentos} accessibilityRole="tablist">
      {opciones.map((o) => (
        <Pressable
          key={o.k} accessibilityRole="tab" accessibilityState={{ selected: o.k === valor }}
          onPress={() => onCambio(o.k)} style={[s.segmento, o.k === valor && s.segmentoActivo]}
        >
          <T v="media" numberOfLines={1} adjustsFontSizeToFit style={{ fontSize: 14, color: o.k === valor ? "#fff" : colores.tinta }}>{o.t}</T>
        </Pressable>
      ))}
    </View>
  );
}

export function Ficha({ t, activa, onPress, icono }: {
  t: string; activa: boolean; onPress: () => void; icono?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button" accessibilityState={{ selected: activa }} onPress={onPress}
      style={[s.ficha, activa && { backgroundColor: colores.primario, borderColor: colores.primario }]}
    >
      {icono && <Icono n={icono} t={18} c={activa ? "#fff" : colores.tinta} />}
      <T v="media" style={{ fontSize: 14, color: activa ? "#fff" : colores.tinta }}>{t}</T>
    </Pressable>
  );
}

export function Barra({ parte, color }: { parte: number; color: string }) {
  const p = Math.round(Math.min(Math.max(parte, 0), 1) * 100);
  return (
    <View style={s.pista} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: p }}>
      <View style={{ width: `${p}%`, height: "100%", borderRadius: 5, backgroundColor: color }} />
    </View>
  );
}

export function Campo({ etiqueta, error, style, ...p }: TextInputProps & { etiqueta: string; error?: string }) {
  return (
    <View style={{ gap: 6 }}>
      <T v="fuerte">{etiqueta}</T>
      <TextInput
        accessibilityLabel={etiqueta} placeholderTextColor="#857EA3" maxFontSizeMultiplier={1.4}
        {...p} style={[s.campo, !!error && { borderColor: colores.rojo }, style]}
      />
      {!!error && <ErrorTexto t={error} />}
    </View>
  );
}

export const ErrorTexto = ({ t }: { t: string }) =>
  <T v="media" accessibilityLiveRegion="polite" style={{ color: colores.rojo, fontSize: 14 }}>{t}</T>;

export function Vacio({ icono, t }: { icono: string; t: string }) {
  return (
    <View style={s.vacio}>
      <Cuadro icono={icono} color={colores.primario} t={64} />
      <T v="gris" style={{ textAlign: "center", fontSize: 15, maxWidth: 280 }}>{t}</T>
    </View>
  );
}

/** Marco común: barra superior con menú (o volver), título y contenido desplazable. */
export function Pantalla({ titulo, children, volver, derecha, fijo }: {
  titulo: string; children: React.ReactNode; volver?: boolean;
  derecha?: React.ReactNode; fijo?: boolean;
}) {
  const nav = useNavigation();
  const menu = useMenu();
  const { top, bottom } = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colores.fondo }}
      behavior={Platform.OS === "web" ? undefined : "padding"}
    >
      <View style={[s.cabecera, { paddingTop: top + 4 }]}>
        {volver
          ? <BotonIcono n="arrow-left" etiqueta="Volver" onPress={() => nav.goBack()} />
          : <BotonIcono n="menu" etiqueta="Abrir menú" onPress={menu.abrir} />}
        <T v="titulo" accessibilityRole="header" style={{ flex: 1, textAlign: "center", fontSize: 19 }}>{titulo}</T>
        {derecha ?? <View style={{ width: 44 }} />}
      </View>
      {fijo ? children : (
        <ScrollView
          contentContainerStyle={[s.contenido, volver && { paddingBottom: bottom + 24 }]}
          keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      )}
    </KeyboardAvoidingView>
  );
}

/** Hoja que sube desde abajo. */
export function Hoja({ visible, titulo, onCerrar, children }: {
  visible: boolean; titulo: string; onCerrar: () => void; children: React.ReactNode;
}) {
  const { bottom, top } = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onCerrar} statusBarTranslucent navigationBarTranslucent>
      <KeyboardAvoidingView
        behavior={Platform.OS === "web" ? undefined : "padding"}
        style={[s.fondoHoja, { paddingTop: top + 24 }]}
      >
        <Pressable accessibilityLabel="Cerrar" onPress={onCerrar} style={StyleSheet.absoluteFill} />
        <View style={s.hoja}>
          <View style={s.cabeceraHoja}>
            <T v="titulo" style={{ flex: 1 }}>{titulo}</T>
            <BotonIcono n="close" etiqueta="Cerrar" onPress={onCerrar} />
          </View>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ gap: 16, paddingHorizontal: 20, paddingBottom: bottom + 24 }}
          >
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export function SelectorMes({ mes, onCambio }: { mes: string; onCambio: (m: string) => void }) {
  const [abierto, setAbierto] = useState(false);
  const [anio, setAnio] = useState(Number(mes.slice(0, 4)));
  return (
    <>
      <Pressable
        accessibilityRole="button" accessibilityLabel={`Mes: ${mesCorto(mes)}. Cambiar`}
        onPress={() => { setAnio(Number(mes.slice(0, 4))); setAbierto(true); }} style={s.mes}
      >
        <T v="media" style={{ fontSize: 14 }}>{mesCorto(mes)}</T>
        <Icono n="chevron-down" t={18} c={colores.gris} />
      </Pressable>
      <Hoja visible={abierto} titulo="Elige el mes" onCerrar={() => setAbierto(false)}>
        <View style={s.fila}>
          <BotonIcono n="chevron-left" etiqueta="Año anterior" onPress={() => setAnio(anio - 1)} />
          <T v="titulo" style={{ flex: 1, textAlign: "center" }}>{anio}</T>
          <BotonIcono n="chevron-right" etiqueta="Año siguiente" onPress={() => setAnio(anio + 1)} />
        </View>
        <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 10 }}>
          {MESES_CORTOS.map((m, i) => {
            const clave = moverMes(`${anio}-01`, i);
            const activo = clave === mes;
            return (
              <Pressable
                key={m} accessibilityRole="button" accessibilityState={{ selected: activo }}
                onPress={() => { onCambio(clave); setAbierto(false); }}
                style={[s.celdaMes, activo && { backgroundColor: colores.primario }]}
              >
                <T v="media" style={{ color: activo ? "#fff" : colores.tinta }}>{m[0].toUpperCase() + m.slice(1)}</T>
              </Pressable>
            );
          })}
        </View>
      </Hoja>
    </>
  );
}

/** Fila de lista con ícono, dos textos y un monto. */
export function Fila({ icono, color, titulo, sub, monto, montoColor, onPress, flecha }: {
  icono: string; color: string; titulo: string; sub?: string; monto?: string;
  montoColor?: string; onPress?: () => void; flecha?: boolean;
}) {
  return (
    <Tarjeta onPress={onPress} etiqueta={[titulo, sub, monto].filter(Boolean).join(", ")} style={s.fila}>
      <Cuadro icono={icono} color={color} />
      <View style={{ flex: 1 }}>
        <T v="fuerte">{titulo}</T>
        {!!sub && <T v="gris">{sub}</T>}
      </View>
      {!!monto && <T v="fuerte" style={{ fontSize: 16, color: montoColor ?? colores.tinta }}>{monto}</T>}
      {flecha && <Icono n="chevron-right" c={colores.gris} />}
    </Tarjeta>
  );
}

/** Ejecuta algo una sola vez aunque se toque dos veces seguidas. */
export function useUnaVez() {
  const hecho = useRef(false);
  return (f: () => void) => {
    if (hecho.current) return;
    hecho.current = true;
    f();
  };
}

const s = StyleSheet.create({
  tarjeta: { backgroundColor: colores.tarjeta, borderRadius: 16, padding: 14, ...sombra },
  presionado: { opacity: 0.6 },
  cuadro: { alignItems: "center", justifyContent: "center" },
  boton: {
    minHeight: 50, borderRadius: 14, paddingHorizontal: 22, flexDirection: "row",
    alignItems: "center", justifyContent: "center", gap: 8,
  },
  botonIcono: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  punto: {
    position: "absolute", top: 9, right: 10, width: 10, height: 10, borderRadius: 5,
    backgroundColor: colores.rojo, borderWidth: 2, borderColor: colores.fondo,
  },
  segmentos: { flexDirection: "row", backgroundColor: colores.tarjeta, borderRadius: 14, padding: 4, ...sombra },
  segmento: { flex: 1, minHeight: 42, borderRadius: 11, alignItems: "center", justifyContent: "center", paddingHorizontal: 4 },
  segmentoActivo: { backgroundColor: colores.primario },
  ficha: {
    flexDirection: "row", gap: 6, minHeight: 42, borderRadius: 21, paddingHorizontal: 15, alignItems: "center",
    justifyContent: "center", backgroundColor: colores.tarjeta, borderWidth: 1, borderColor: colores.borde,
  },
  pista: { height: 10, borderRadius: 5, backgroundColor: colores.pista, overflow: "hidden" },
  campo: {
    minHeight: 50, borderRadius: 13, borderWidth: 1, borderColor: colores.borde, backgroundColor: colores.tarjeta,
    paddingHorizontal: 14, paddingVertical: 10, fontFamily: fuente.media, fontSize: 16, color: colores.tinta,
  },
  vacio: { alignItems: "center", gap: 14, paddingVertical: 36 },
  cabecera: { flexDirection: "row", alignItems: "center", paddingHorizontal: 8, paddingBottom: 4 },
  contenido: { padding: 16, paddingTop: 8, paddingBottom: 32, gap: 14, width: "100%", maxWidth: ANCHO, alignSelf: "center" },
  fondoHoja: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(30, 20, 87, 0.45)" },
  hoja: {
    backgroundColor: colores.fondo, borderTopLeftRadius: 26, borderTopRightRadius: 26, flexShrink: 1,
    width: "100%", maxWidth: ANCHO, alignSelf: "center",
  },
  cabeceraHoja: { flexDirection: "row", alignItems: "center", paddingLeft: 20, paddingRight: 10, paddingVertical: 10 },
  mes: {
    flexDirection: "row", alignItems: "center", gap: 8, minHeight: 42, borderRadius: 13, paddingHorizontal: 14,
    backgroundColor: colores.tarjeta, borderWidth: 1, borderColor: colores.borde, alignSelf: "center",
  },
  celdaMes: {
    width: "31%", minHeight: 48, borderRadius: 13, alignItems: "center", justifyContent: "center",
    backgroundColor: colores.tarjeta,
  },
  fila: { flexDirection: "row", alignItems: "center", gap: 12 },
});
