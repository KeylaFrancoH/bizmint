import React, { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Dona } from "../components/Dibujos";
import { Boton, BotonIcono, Cuadro, Pantalla, SelectorMes, T, Tarjeta } from "../components/ui";
import { conEjemplo } from "../lib/datos";
import { hoy, mesActual, sumarDias } from "../lib/fechas";
import { porCategoria, proximosPagos, saldoTotal, totalesDelMes } from "../lib/finanzas";
import { irA, irAMovimiento } from "../navigation/rutas";
import { useApp } from "../state/AppContext";
import { colores, fuente } from "../theme";

export default function Inicio() {
  const { estado, cambiar, $ } = useApp();
  const [mes, setMes] = useState(mesActual());
  const t = totalesDelMes(estado, mes);
  const oculto = estado.ocultarSaldo;
  const ver = (n: number) => (oculto ? "••••" : $(n));

  // Las cuatro mayores y el resto junto, como en el diseño.
  const todas = porCategoria(estado, mes, "gasto");
  const partes = todas.length <= 5 ? todas : [
    ...todas.slice(0, 4),
    {
      id: "resto", nombre: "Resto", icono: "", color: "#9A93B8",
      total: todas.slice(4).reduce((a, p) => a + p.total, 0),
      porcentaje: Math.max(100 - todas.slice(0, 4).reduce((a, p) => a + p.porcentaje, 0), 0),
    },
  ];
  const urgente = proximosPagos(estado).some((p) => p.fecha <= sumarDias(hoy(), 3));
  const vacio = !estado.movimientos.length;

  return (
    <Pantalla
      titulo="Inicio"
      derecha={<BotonIcono n="bell-outline" etiqueta={urgente ? "Recordatorios, hay pagos cercanos" : "Recordatorios"} punto={urgente} onPress={() => irA("Recordatorios")} />}
    >
      <View style={s.saludo}>
        <T v="titulo" style={{ fontSize: 21, flex: 1 }}>¡Hola, {estado.perfil?.nombre}! 👋</T>
        <SelectorMes mes={mes} onCambio={setMes} />
      </View>

      <View style={s.saldo}>
        <View style={{ flex: 1 }}>
          <T style={{ color: "#E6DFFB", fontSize: 15 }}>Saldo total</T>
          <T numberOfLines={1} adjustsFontSizeToFit style={{ color: "#fff", fontFamily: fuente.titulo, fontSize: 32 }}>
            {ver(saldoTotal(estado))}
          </T>
        </View>
        <BotonIcono
          n={oculto ? "eye-off-outline" : "eye-outline"} c="#fff"
          etiqueta={oculto ? "Mostrar montos" : "Ocultar montos"}
          onPress={() => cambiar({ ocultarSaldo: !oculto })}
        />
      </View>

      <View style={{ flexDirection: "row", gap: 10 }}>
        {([
          ["Ingresos", t.ingresos, "trending-up", colores.verde, () => irA("Movimientos")],
          ["Gastos", t.gastos, "cart-outline", colores.rojo, () => irA("Estadísticas")],
          ["Ahorro", t.ahorro, "piggy-bank", colores.primario, () => irA("Ahorros")],
        ] as const).map(([nombre, n, icono, color, ir]) => (
          <Tarjeta key={nombre} onPress={ir} etiqueta={`${nombre}: ${ver(n)}`} style={s.dato}>
            <Cuadro icono={icono} color={color} t={34} />
            <T style={{ fontSize: 14 }}>{nombre}</T>
            <T v="fuerte" numberOfLines={1} adjustsFontSizeToFit>{ver(n)}</T>
          </Tarjeta>
        ))}
      </View>

      {vacio ? (
        <Tarjeta style={{ gap: 12, padding: 20 }}>
          <T v="titulo">Empieza por aquí</T>
          <T v="gris" style={{ fontSize: 15 }}>
            Anota cuánto dinero tienes en tus cuentas y luego tu primer movimiento.
          </T>
          <Boton titulo="Poner mis saldos" icono="bank-outline" onPress={() => irA("Cuentas")} />
          <Boton titulo="Anotar un movimiento" icono="plus" tipo="suave" onPress={() => irAMovimiento()} />
          <Boton titulo="Probar con datos de ejemplo" tipo="texto" onPress={() => cambiar(conEjemplo)} />
        </Tarjeta>
      ) : (
        <Tarjeta style={{ gap: 14, padding: 16 }}>
          <T v="titulo" style={{ fontSize: 17 }}>Gastos por categoría</T>
          {t.gastos === 0 ? <T v="gris">No hay gastos en este mes.</T> : (
            <Pressable accessibilityRole="button" accessibilityLabel="Ver estadísticas" onPress={() => irA("Estadísticas")} style={s.dona}>
              <View style={s.centrar}>
                <Dona partes={partes} t={136} grosor={24} />
                <View style={[StyleSheet.absoluteFill, s.centrar, { paddingHorizontal: 28 }]}>
                  <T v="fuerte" numberOfLines={1} adjustsFontSizeToFit>{ver(t.gastos)}</T>
                  <T v="gris">Total</T>
                </View>
              </View>
              <View style={{ flex: 1, gap: 9 }}>
                {partes.map((p) => (
                  <View key={p.id} style={s.leyenda}>
                    <View style={[s.punto, { backgroundColor: p.color }]} />
                    <T numberOfLines={1} style={{ flex: 1 }}>{p.nombre}</T>
                    <T v="media" style={{ fontSize: 14 }}>{p.porcentaje} %</T>
                  </View>
                ))}
              </View>
            </Pressable>
          )}
        </Tarjeta>
      )}
    </Pantalla>
  );
}

const s = StyleSheet.create({
  saludo: { flexDirection: "row", alignItems: "center", gap: 10 },
  saldo: { backgroundColor: colores.primario, borderRadius: 18, padding: 20, paddingRight: 12, flexDirection: "row", alignItems: "center" },
  dato: { flex: 1, alignItems: "center", gap: 4, paddingHorizontal: 6 },
  dona: { flexDirection: "row", alignItems: "center", gap: 16 },
  centrar: { alignItems: "center", justifyContent: "center" },
  leyenda: { flexDirection: "row", alignItems: "center", gap: 8 },
  punto: { width: 11, height: 11, borderRadius: 6 },
});
