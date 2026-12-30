import React, { useState } from "react";
import { Pressable, Switch, View } from "react-native";
import { aCentavos } from "../lib/dinero";
import { fechaCorta, hoy } from "../lib/fechas";
import { colores } from "../theme";
import { Calendario } from "./Calendario";
import { Boton, BotonBorrar, Campo, ErrorTexto, Ficha, Hoja, Icono, T, Tarjeta, useUnaVez } from "./ui";

export type Valores = Record<string, string>;

export interface CampoDef {
  k: string;
  etiqueta: string;
  /** "si" es un interruptor: vale "1" o "". */
  tipo?: "texto" | "monto" | "entero" | "fecha" | "opciones" | "icono" | "si";
  opciones?: { k: string; t: string; icono?: string }[];
  opcional?: boolean;
  ejemplo?: string;
  /** Muestra el campo solo si se cumple. */
  si?: (v: Valores) => boolean;
}

const ICONOS = [
  "tag", "silverware-fork-knife", "car", "home", "school", "heart-pulse", "shopping", "gamepad-variant",
  "airplane", "laptop", "cellphone", "shield-check", "piggy-bank", "gift", "paw", "dumbbell", "tshirt-crew",
  "music", "baby-carriage", "file-document-outline",
];

function revisar(c: CampoDef, texto: string): string | null {
  const t = texto.trim();
  if (!t) return c.opcional || c.tipo === "si" ? null : `Falta: ${c.etiqueta.toLowerCase()}.`;
  if (c.tipo === "monto" && aCentavos(t) === null) return `Revisa el monto en “${c.etiqueta}”, por ejemplo 12.50.`;
  if (c.tipo === "entero" && !/^\d{1,3}$/.test(t)) return `“${c.etiqueta}” debe ser un número entero.`;
  return null;
}

/** Hoja con campos. `onGuardar` puede devolver un mensaje de error para mantenerla abierta. */
export function Formulario({ titulo, campos, inicial, onGuardar, onCerrar, onBorrar, textoGuardar, textoBorrar, extra }: {
  titulo: string; campos: CampoDef[]; inicial?: Valores;
  onGuardar: (v: Valores) => string | void; onCerrar: () => void;
  onBorrar?: () => void; textoGuardar?: string; textoBorrar?: string; extra?: React.ReactNode;
}) {
  const [v, setV] = useState<Valores>(inicial ?? {});
  const [error, setError] = useState("");
  const [fechaAbierta, setFechaAbierta] = useState("");
  const unaVez = useUnaVez();

  const poner = (k: string, x: string) => { setError(""); setV((a) => ({ ...a, [k]: x })); };
  const activos = campos.filter((c) => !c.si || c.si(v));

  const enviar = () => {
    const limpio: Valores = {};
    for (const c of campos) limpio[c.k] = activos.includes(c) ? (v[c.k] ?? "").trim() : "";
    for (const c of activos) {
      const e = revisar(c, limpio[c.k]);
      if (e) return setError(e);
    }
    const e = onGuardar(limpio);
    if (e) setError(e); else unaVez(onCerrar);
  };

  return (
    <Hoja visible titulo={titulo} onCerrar={onCerrar}>
      {activos.map((c) => {
        const x = v[c.k] ?? "";
        if (c.tipo === "opciones" || c.tipo === "icono") {
          const ops = c.tipo === "icono" ? ICONOS.map((i) => ({ k: i, t: "", icono: i })) : c.opciones ?? [];
          return (
            <View key={c.k} style={{ gap: 8 }}>
              <T v="fuerte">{c.etiqueta}</T>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                {ops.map((o) => (
                  <Ficha key={o.k} t={o.t} icono={o.icono} activa={o.k === x} onPress={() => poner(c.k, o.k)} />
                ))}
              </View>
            </View>
          );
        }
        if (c.tipo === "si") {
          return (
            <View key={c.k} style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
              <T v="fuerte" style={{ flex: 1 }}>{c.etiqueta}</T>
              <Switch
                accessibilityLabel={c.etiqueta} value={!!x} onValueChange={(b) => poner(c.k, b ? "1" : "")}
                trackColor={{ true: colores.primario, false: "#CFC9E2" }} thumbColor="#fff"
              />
            </View>
          );
        }
        if (c.tipo === "fecha") {
          return (
            <View key={c.k} style={{ gap: 6 }}>
              <T v="fuerte">{c.etiqueta}</T>
              <CampoFecha
                valor={x} abierto={fechaAbierta === c.k} vacio={c.opcional ? "Sin fecha" : "Elige una fecha"}
                onAbrir={() => setFechaAbierta(fechaAbierta === c.k ? "" : c.k)}
                onCambio={(f) => { poner(c.k, f); setFechaAbierta(""); }}
              />
            </View>
          );
        }
        return (
          <Campo
            key={c.k} etiqueta={c.etiqueta + (c.opcional ? " (opcional)" : "")} value={x}
            onChangeText={(t) => poner(c.k, t)} maxLength={60}
            placeholder={c.ejemplo ?? (c.tipo === "monto" ? "0.00" : undefined)}
            keyboardType={c.tipo === "monto" ? "decimal-pad" : c.tipo === "entero" ? "number-pad" : "default"}
          />
        );
      })}
      {!!error && <ErrorTexto t={error} />}
      <Boton titulo={textoGuardar ?? "Guardar"} onPress={enviar} />
      {extra}
      {onBorrar && <BotonBorrar titulo={textoBorrar ?? "Borrar"} onPress={() => { onBorrar(); onCerrar(); }} />}
    </Hoja>
  );
}

/** Botón con la fecha que despliega un calendario debajo. */
export function CampoFecha({ valor, abierto, onAbrir, onCambio, vacio }: {
  valor: string; abierto: boolean; onAbrir: () => void; onCambio: (f: string) => void; vacio?: string;
}) {
  return (
    <>
      <Pressable
        accessibilityRole="button" accessibilityState={{ expanded: abierto }} onPress={onAbrir}
        style={{
          minHeight: 50, borderRadius: 13, borderWidth: 1, borderColor: colores.borde, paddingHorizontal: 14,
          backgroundColor: colores.tarjeta, flexDirection: "row", alignItems: "center", gap: 12,
        }}
      >
        <Icono n="calendar-month-outline" c={colores.gris} />
        <T v="media" style={{ fontSize: 16 }}>{valor ? fechaCorta(valor) : vacio}</T>
      </Pressable>
      {abierto && <Tarjeta><Calendario valor={valor || hoy()} onCambio={onCambio} /></Tarjeta>}
    </>
  );
}
