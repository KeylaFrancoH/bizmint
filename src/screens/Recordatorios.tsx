import React, { useState } from "react";
import { Platform, Switch, View } from "react-native";
import { Formulario } from "../components/Formulario";
import { Boton, ErrorTexto, Pantalla, T, Tarjeta, Vacio } from "../components/ui";
import { pedirPermiso } from "../lib/avisos";
import { aCampo, aCentavos } from "../lib/dinero";
import { hoy } from "../lib/fechas";
import { proximaFecha, proximosPagos } from "../lib/finanzas";
import { useApp } from "../state/AppContext";
import type { Recordatorio } from "../types";
import { colores } from "../theme";
import { FilaPago } from "./CalendarioPagos";

export default function Recordatorios() {
  const { estado, cambiar, guardar, borrar } = useApp();
  const [edita, setEdita] = useState<Recordatorio | "nuevo" | null>(null);
  const [error, setError] = useState("");
  const previo = edita === "nuevo" ? null : edita;
  const pagos = proximosPagos(estado);

  const avisar = async (si: boolean) => {
    setError("");
    if (!si) return cambiar({ avisos: false });
    const ok = await pedirPermiso().catch(() => false);
    if (ok) cambiar({ avisos: true });
    else setError(Platform.OS === "web"
      ? "Los avisos solo funcionan en la app instalada."
      : "El teléfono no dio permiso. Actívalo en Ajustes > Notificaciones > Mi Finanza.");
  };

  return (
    <Pantalla titulo="Recordatorios">
      <Tarjeta style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <View style={{ flex: 1 }}>
          <T v="fuerte">Avisarme en el teléfono</T>
          <T v="gris">Un día antes y el mismo día, a las 9:00.</T>
        </View>
        <Switch
          accessibilityLabel="Avisarme en el teléfono" value={estado.avisos} onValueChange={avisar}
          trackColor={{ true: colores.primario, false: "#CFC9E2" }} thumbColor="#fff"
        />
      </Tarjeta>
      {!!error && <ErrorTexto t={error} />}
      {pagos.map((p) => (
        <FilaPago
          key={p.clave} p={p}
          onPress={p.tipo === "recordatorio" ? () => setEdita(estado.recordatorios.find((r) => r.id === p.id)!) : undefined}
        />
      ))}
      {!pagos.length && <Vacio icono="bell-outline" t="Agrega pagos fijos como arriendo, luz o internet." />}
      <Boton titulo="Nuevo recordatorio" icono="plus" onPress={() => setEdita("nuevo")} style={{ alignSelf: "center" }} />
      {edita && (
        <Formulario
          titulo={previo ? previo.nombre : "Nuevo recordatorio"} onCerrar={() => setEdita(null)}
          campos={[
            { k: "nombre", etiqueta: "¿Qué te recuerdo?", ejemplo: "Pagar la luz" },
            { k: "monto", etiqueta: "Monto", tipo: "monto", opcional: true },
            { k: "fecha", etiqueta: "Fecha", tipo: "fecha" },
            { k: "mensual", etiqueta: "Repetir cada mes", tipo: "si" },
          ]}
          inicial={previo
            ? { nombre: previo.nombre, monto: aCampo(previo.monto), fecha: proximaFecha(previo) ?? previo.fecha, mensual: previo.mensual ? "1" : "" }
            : { fecha: hoy(), mensual: "1" }}
          onGuardar={(v) => {
            // Si la fecha no cambió se conserva la original, para no perder el día 31 en meses cortos.
            const igual = previo && v.fecha === proximaFecha(previo) && previo.mensual === !!v.mensual;
            guardar("recordatorios", {
              id: previo?.id, nombre: v.nombre, monto: v.monto ? aCentavos(v.monto) : null, mensual: !!v.mensual,
              fecha: igual ? previo.fecha : v.fecha, hechos: igual ? previo.hechos : 0,
            });
          }}
          onBorrar={previo ? () => borrar("recordatorios", previo.id) : undefined}
          extra={previo && (
            <Boton tipo="suave" icono="check" titulo="Ya lo hice" onPress={() => {
              if (previo.mensual) guardar("recordatorios", { ...previo, hechos: previo.hechos + 1 });
              else borrar("recordatorios", previo.id);
              setEdita(null);
            }} />
          )}
        />
      )}
    </Pantalla>
  );
}
