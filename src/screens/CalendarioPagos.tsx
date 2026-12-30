import React, { useMemo, useState } from "react";
import { Calendario } from "../components/Calendario";
import { Fila, Pantalla, T, Tarjeta } from "../components/ui";
import { fechaCorta, fechaLarga, hoy } from "../lib/fechas";
import { proximosPagos, type Pago } from "../lib/finanzas";
import { irA } from "../navigation/rutas";
import { useApp } from "../state/AppContext";
import { colores } from "../theme";
import { FilaMovimiento } from "./Movimientos";

export function FilaPago({ p, onPress }: { p: Pago; onPress?: () => void }) {
  const { $ } = useApp();
  const vencido = p.fecha < hoy();
  return (
    <Fila
      icono={p.icono} color={vencido ? colores.rojo : p.tipo === "recordatorio" ? "#F2784B" : "#5563D6"} titulo={p.nombre} flecha
      sub={[(vencido ? "Venció el " : "") + fechaCorta(p.fecha), p.monto && $(p.monto)].filter(Boolean).join(" · ")}
      onPress={onPress ?? (() => irA(p.tipo === "recordatorio" ? "Recordatorios" : "Deudas"))}
    />
  );
}

export default function CalendarioPagos() {
  const { estado } = useApp();
  const [dia, setDia] = useState(hoy());
  const pagos = useMemo(() => proximosPagos(estado), [estado]);
  const marcas = useMemo(() => new Set(pagos.map((p) => p.fecha)), [pagos]);
  const delDia = estado.movimientos.filter((m) => m.fecha === dia);
  const vencen = pagos.filter((p) => p.fecha === dia);

  return (
    <Pantalla titulo="Calendario">
      <Tarjeta style={{ padding: 10 }}><Calendario valor={dia} onCambio={setDia} marcas={marcas} /></Tarjeta>
      {(delDia.length > 0 || vencen.length > 0 || dia !== hoy()) && (
        <>
          <T v="titulo" style={{ fontSize: 17 }}>{fechaLarga(dia)}</T>
          {vencen.map((p) => <FilaPago key={p.clave} p={p} />)}
          {delDia.map((m) => <FilaMovimiento key={m.id} m={m} />)}
          {!delDia.length && !vencen.length && <T v="gris">Nada este día.</T>}
        </>
      )}
      <T v="titulo" style={{ fontSize: 17 }}>Próximos pagos</T>
      {pagos.map((p) => <FilaPago key={p.clave} p={p} />)}
      {!pagos.length && <T v="gris">No tienes pagos por venir. Se llenan con tus deudas, tarjetas y recordatorios.</T>}
    </Pantalla>
  );
}
