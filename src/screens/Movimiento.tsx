import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useState } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";
import { CampoFecha } from "../components/Formulario";
import {
  Boton, BotonBorrar, Campo, Cuadro, ErrorTexto, Hoja, Icono, Pantalla, Segmentos, T, Tarjeta, useUnaVez,
} from "../components/ui";
import { aCampo, aCentavos, simbolo } from "../lib/dinero";
import { hoy } from "../lib/fechas";
import { SIN_CATEGORIA, saldoCuenta } from "../lib/finanzas";
import type { Rutas } from "../navigation/rutas";
import { useApp } from "../state/AppContext";
import type { TipoMovimiento } from "../types";
import { colores, fuente } from "../theme";
import { iconoCuenta } from "./Cuentas";

const TIPOS: { k: TipoMovimiento; t: string }[] = [
  { k: "gasto", t: "Gasto" }, { k: "ingreso", t: "Ingreso" }, { k: "transferencia", t: "Transferencia" },
];

export default function Movimiento({ route, navigation: nav }: NativeStackScreenProps<Rutas, "Movimiento">) {
  const unaVez = useUnaVez();
  const { estado, guardar, borrar, $ } = useApp();
  const previo = estado.movimientos.find((m) => m.id === route.params?.id);
  const ultimaCuenta = [...estado.movimientos].reverse().find((m) => m.cuentaId && m.tipo === "gasto")?.cuentaId;
  const primera = estado.cuentas.find((c) => c.id === ultimaCuenta)?.id ?? estado.cuentas[0]?.id ?? null;

  const [tipo, setTipo] = useState<TipoMovimiento>(previo?.tipo ?? "gasto");
  const [monto, setMonto] = useState(previo ? aCampo(Math.abs(previo.monto)) : "");
  const [categoriaId, setCategoria] = useState(previo?.categoriaId ?? null);
  const [cuentaId, setCuenta] = useState(previo ? previo.cuentaId ?? null : primera);
  const [destinoId, setDestino] = useState(previo?.cuentaDestinoId ?? null);
  const [fecha, setFecha] = useState(previo?.fecha ?? hoy());
  const [nota, setNota] = useState(previo?.nota ?? "");
  const [pendiente, setPendiente] = useState(!!previo?.pendiente);
  const [calendario, setCalendario] = useState(false);
  const [error, setError] = useState("");

  const conCategoria = tipo === "gasto" || tipo === "ingreso";
  const categorias = estado.categorias.filter((c) => c.tipo === tipo);
  // Al cambiar de gasto a ingreso, la categoría elegida deja de valer.
  const categoria = categorias.find((c) => c.id === categoriaId) ?? (previo?.tipo === tipo ? undefined : categorias[0]);
  const atado = previo?.deudaId || previo?.metaId; // pago de deuda o aporte: no cambia de tipo

  const cuentas = estado.cuentas.map((c) => ({
    id: c.id, nombre: c.nombre, sub: $(saldoCuenta(estado, c.id)), ...iconoCuenta[c.tipo],
  }));

  const enviar = () => {
    const n = aCentavos(monto);
    if (!n || n < 0) return setError("Escribe un monto mayor que cero, por ejemplo 12.50.");
    if (tipo === "transferencia") {
      if (!cuentaId || !destinoId) return setError("Elige la cuenta de origen y la de destino.");
      if (cuentaId === destinoId) return setError("Las dos cuentas deben ser distintas.");
    }
    unaVez(() => {
      guardar("movimientos", {
        ...previo, tipo, fecha, nota: nota.trim(), pendiente, cuentaId,
        monto: previo && previo.monto < 0 ? -n : n,
        categoriaId: conCategoria ? categoria?.id ?? null : null,
        cuentaDestinoId: tipo === "transferencia" ? destinoId : null,
      });
      nav.goBack();
    });
  };

  return (
    <Pantalla titulo={previo ? "Editar movimiento" : "Nuevo movimiento"} volver>
      {!atado && <Segmentos opciones={TIPOS} valor={tipo} onCambio={(k) => { setTipo(k); setError(""); }} />}

      <View style={{ gap: 6 }}>
        <T v="fuerte">Monto</T>
        <View style={s.monto}>
          <T style={s.numero}>{simbolo(estado.moneda)}</T>
          <TextInput
            accessibilityLabel="Monto" value={monto} onChangeText={(t) => { setMonto(t); setError(""); }}
            placeholder="0.00" placeholderTextColor="#857EA3" keyboardType="decimal-pad" autoFocus={!previo}
            style={[s.numero, { flex: 1, minWidth: 0, paddingVertical: 10, outlineWidth: 0 }]}
          />
        </View>
      </View>

      {conCategoria && (
        <Selector
          etiqueta="Categoría" elegido={categoria ?? SIN_CATEGORIA} opciones={categorias}
          onCambio={setCategoria}
        />
      )}
      <Selector
        etiqueta={tipo === "transferencia" ? "Desde" : tipo === "ingreso" ? "Entra a" : "Cuenta"}
        elegido={cuentas.find((c) => c.id === cuentaId)} opciones={cuentas} onCambio={setCuenta}
      />
      {tipo === "transferencia" && (
        <Selector etiqueta="Hacia" elegido={cuentas.find((c) => c.id === destinoId)} opciones={cuentas} onCambio={setDestino} />
      )}

      <View style={{ gap: 6 }}>
        <T v="fuerte">Fecha</T>
        <CampoFecha
          valor={fecha} abierto={calendario} onAbrir={() => setCalendario(!calendario)}
          onCambio={(f) => { setFecha(f); setCalendario(false); }}
        />
      </View>

      <Campo etiqueta="Descripción (opcional)" placeholder="Ej. Almuerzo" value={nota} onChangeText={setNota} maxLength={80} />

      {pendiente && (
        <Boton tipo="suave" icono="check" titulo="Pendiente: marcar como hecho" onPress={() => setPendiente(false)} />
      )}
      {!!error && <ErrorTexto t={error} />}
      <Boton titulo="Guardar" onPress={enviar} style={{ marginTop: 4 }} />
      {previo && (
        <BotonBorrar titulo="Borrar movimiento" onPress={() => unaVez(() => { borrar("movimientos", previo.id); nav.goBack(); })} />
      )}
    </Pantalla>
  );
}

interface Opcion { id: string; nombre: string; icono: string; color: string; sub?: string }

function Selector({ etiqueta, elegido, opciones, onCambio }: {
  etiqueta: string; elegido?: Opcion; opciones: Opcion[]; onCambio: (id: string) => void;
}) {
  const [abierto, setAbierto] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      <T v="fuerte">{etiqueta}</T>
      <Pressable
        accessibilityRole="button" accessibilityLabel={`${etiqueta}: ${elegido?.nombre ?? "sin elegir"}`}
        onPress={() => setAbierto(true)} style={s.selector}
      >
        {elegido && <Cuadro icono={elegido.icono} color={elegido.color} t={32} />}
        <T v="media" style={{ flex: 1, fontSize: 16 }}>{elegido?.nombre ?? "Elige una cuenta"}</T>
        <Icono n="chevron-down" c={colores.gris} />
      </Pressable>
      <Hoja visible={abierto} titulo={etiqueta} onCerrar={() => setAbierto(false)}>
        <View style={{ gap: 8 }}>
          {opciones.map((o) => (
            <Tarjeta key={o.id} etiqueta={o.nombre} onPress={() => { onCambio(o.id); setAbierto(false); }} style={s.opcion}>
              <Cuadro icono={o.icono} color={o.color} t={36} />
              <T v="media" style={{ flex: 1 }}>{o.nombre}</T>
              {!!o.sub && <T v="gris">{o.sub}</T>}
              {o.id === elegido?.id && <Icono n="check" c={colores.primario} />}
            </Tarjeta>
          ))}
        </View>
      </Hoja>
    </View>
  );
}

const s = StyleSheet.create({
  monto: {
    flexDirection: "row", alignItems: "center", gap: 6, minHeight: 60, borderRadius: 13, borderWidth: 1,
    borderColor: colores.borde, backgroundColor: colores.tarjeta, paddingHorizontal: 14,
  },
  numero: { fontFamily: fuente.media, fontSize: 26, color: colores.tinta },
  selector: {
    flexDirection: "row", alignItems: "center", gap: 10, minHeight: 52, borderRadius: 13, borderWidth: 1,
    borderColor: colores.borde, backgroundColor: colores.tarjeta, paddingHorizontal: 12,
  },
  opcion: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 10 },
});
