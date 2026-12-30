import { useNavigation, type StaticScreenProps } from "@react-navigation/native";
import React, { useState } from "react";
import { ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Gatito, Logo } from "../components/Dibujos";
import { Boton, BotonBorrar, Campo, Pantalla, T, Tarjeta } from "../components/ui";
import { borrarPin, guardarPin, leerPin } from "../lib/pin";
import { useApp } from "../state/AppContext";
import { colores, fuente } from "../theme";

export function Bienvenida() {
  const nav = useNavigation();
  const { estado, entrar } = useApp();
  const { width } = useWindowDimensions();
  const { top, bottom } = useSafeAreaInsets();
  const perfil = estado.perfil;
  const iniciar = () => (perfil && !perfil.tienePin ? entrar() : nav.navigate("Acceso", { modo: "entrar" }));
  return (
    <ScrollView
      style={{ backgroundColor: colores.fondo }}
      contentContainerStyle={[s.bienvenida, { paddingTop: top + 32, paddingBottom: bottom + 24 }]}
    >
      <View style={{ alignItems: "center", gap: 12 }}>
        <Logo t={52} />
        <T style={{ fontFamily: fuente.titulo, fontSize: 36 }} accessibilityRole="header">Mi Finanza</T>
        <T style={{ fontSize: 17, textAlign: "center", lineHeight: 25, maxWidth: 270 }}>
          Organiza tus gastos, ahorros, metas y mucho más
        </T>
      </View>
      <Gatito ancho={Math.min(width - 24, 420)} />
      <View style={s.botones}>
        <Boton titulo="Iniciar sesión" onPress={iniciar} />
        <Boton titulo="Crear cuenta" tipo="suave" onPress={() => nav.navigate("Acceso", { modo: "crear" })} />
      </View>
    </ScrollView>
  );
}

export function Acceso({ route }: StaticScreenProps<{ modo: "entrar" | "crear" }>) {
  const { estado } = useApp();
  // Hay una sola cuenta por teléfono: lo que exista decide qué se muestra.
  return estado.perfil
    ? <Entrar aviso={route.params.modo === "crear"} />
    : <Crear aviso={route.params.modo === "entrar"} />;
}

const soloPin = (t: string) => t.replace(/\D/g, "").slice(0, 4);

function Crear({ aviso }: { aviso: boolean }) {
  const { estado, cambiar, entrar } = useApp();
  const [nombre, setNombre] = useState("");
  const [pin, setPin] = useState("");
  const [error, setError] = useState<{ nombre?: string; pin?: string }>({});
  const migrados = estado.movimientos.length;

  const crear = async () => {
    if (!nombre.trim()) return setError({ nombre: "Escribe tu nombre." });
    if (pin && pin.length !== 4) return setError({ pin: "El PIN debe tener 4 números." });
    try {
      await (pin ? guardarPin(pin) : borrarPin());
    } catch {
      return setError({ pin: "No se pudo guardar el PIN en este teléfono. Intenta sin PIN." });
    }
    cambiar({ perfil: { nombre: nombre.trim(), tienePin: !!pin } });
    entrar();
  };

  return (
    <Pantalla titulo="Crear cuenta" volver>
      {aviso && <T v="media">Todavía no hay una cuenta en este teléfono. Créala aquí.</T>}
      {migrados > 0 && (
        <Tarjeta>
          <T v="fuerte">Tus datos de BizMint ya están aquí</T>
          <T v="gris">{migrados === 1 ? "1 movimiento importado." : `${migrados} movimientos importados.`}</T>
        </Tarjeta>
      )}
      <Campo
        etiqueta="¿Cómo te llamas?" value={nombre} onChangeText={setNombre} error={error.nombre}
        maxLength={30} autoCapitalize="words" autoComplete="given-name"
      />
      <Campo
        etiqueta="PIN de 4 números (opcional)" value={pin} onChangeText={(t) => setPin(soloPin(t))}
        error={error.pin} keyboardType="number-pad" secureTextEntry style={s.pin}
      />
      <T v="gris">Con PIN, la app lo pide cada vez que la abres.</T>
      <Boton titulo="Crear cuenta" onPress={crear} />
      <T v="gris" style={{ textAlign: "center" }}>
        Tus datos se guardan solo en este teléfono. Si lo pierdes o borras la app, se pierden también.
      </T>
    </Pantalla>
  );
}

function Entrar({ aviso }: { aviso: boolean }) {
  const { estado, cambiar, entrar, reiniciar } = useApp();
  const [error, setError] = useState("");
  const [pin, setPin] = useState("");
  const [fallos, setFallos] = useState(0);
  const [espera, setEspera] = useState(false);
  const perfil = estado.perfil!;

  const escribir = async (t: string) => {
    const nuevo = soloPin(t);
    setPin(nuevo);
    setError("");
    if (nuevo.length < 4) return;
    let real: string | null;
    try {
      real = await leerPin();
    } catch {
      return setError("No se pudo leer el PIN. Cierra la app y ábrela otra vez.");
    }
    if (real === null) {
      // Al pasar a otro teléfono desde una copia de seguridad, el PIN no viaja.
      cambiar({ perfil: { ...perfil, tienePin: false } });
      return entrar();
    }
    if (nuevo === real) return entrar();
    setPin("");
    setFallos(fallos + 1);
    if ((fallos + 1) % 5 === 0) {
      setEspera(true);
      setError("Demasiados intentos. Espera 30 segundos.");
      setTimeout(() => { setEspera(false); setError(""); }, 30000);
    } else {
      setError("Ese no es el PIN.");
    }
  };

  return (
    <Pantalla titulo="Iniciar sesión" volver>
      <T v="titulo" style={{ textAlign: "center", marginTop: 16, fontSize: 24 }}>Hola, {perfil.nombre}</T>
      {aviso && <T v="gris" style={{ textAlign: "center" }}>Ya hay una cuenta en este teléfono.</T>}
      {perfil.tienePin ? (
        <>
          <Campo
            etiqueta="Tu PIN" value={pin} onChangeText={escribir} error={error} editable={!espera}
            keyboardType="number-pad" secureTextEntry autoFocus style={s.pin}
          />
          {fallos > 0 && (
            <>
              <T v="gris" style={{ textAlign: "center" }}>
                Si olvidaste el PIN, la única salida es borrar los datos y empezar de cero.
              </T>
              <BotonBorrar titulo="Borrar mis datos" onPress={reiniciar} />
            </>
          )}
        </>
      ) : <Boton titulo="Entrar" onPress={entrar} />}
    </Pantalla>
  );
}

const s = StyleSheet.create({
  bienvenida: { flexGrow: 1, justifyContent: "space-between", alignItems: "center", gap: 28 },
  botones: { width: "100%", maxWidth: 420, paddingHorizontal: 24, gap: 12 },
  pin: { textAlign: "center", fontSize: 26, letterSpacing: 12 },
});
