import React, { useState } from "react";
import { View } from "react-native";
import { Formulario } from "../components/Formulario";
import { Barra, Boton, Cuadro, Pantalla, SelectorMes, T, Tarjeta, Vacio } from "../components/ui";
import { aCampo, aCentavos } from "../lib/dinero";
import { mesActual } from "../lib/fechas";
import { gastoEn } from "../lib/finanzas";
import { useApp } from "../state/AppContext";
import type { Categoria } from "../types";
import { colores } from "../theme";

export default function Presupuestos() {
  const { estado, guardar, $ } = useApp();
  const [mes, setMes] = useState(mesActual());
  const [edita, setEdita] = useState<Categoria | "nuevo" | null>(null);
  const gastos = estado.categorias.filter((c) => c.tipo === "gasto");
  const con = gastos.filter((c) => c.limite != null);
  const libres = gastos.filter((c) => c.limite == null);

  return (
    <Pantalla titulo="Presupuestos">
      <SelectorMes mes={mes} onCambio={setMes} />
      {con.map((c) => {
        const usado = gastoEn(estado, mes, c);
        const parte = usado / c.limite!;
        const color = parte > 1 ? colores.rojo : parte >= 0.8 ? colores.ambar : colores.verde;
        return (
          <Tarjeta key={c.id} onPress={() => setEdita(c)} etiqueta={`${c.nombre}: ${$(usado)} de ${$(c.limite!)}`} style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
            <Cuadro icono={c.icono} color={c.color} />
            <View style={{ flex: 1, gap: 5 }}>
              <T v="fuerte">{c.nombre}</T>
              <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                <T v="gris">{$(usado)} de {$(c.limite!)}</T>
                <T v="fuerte" style={{ fontSize: 14, color: parte > 1 ? colores.rojo : colores.tinta }}>{Math.round(parte * 100)}%</T>
              </View>
              <Barra parte={parte} color={color} />
              {parte > 1 && <T style={{ color: colores.rojo, fontSize: 13 }}>Te pasaste por {$(usado - c.limite!)}</T>}
            </View>
          </Tarjeta>
        );
      })}
      {!con.length && <Vacio icono="chart-donut" t="Pon un tope mensual a una categoría y mira cuánto te queda." />}
      {libres.length > 0 && (
        <Boton titulo="Crear presupuesto" icono="plus" onPress={() => setEdita("nuevo")} style={{ alignSelf: "center", marginTop: 8 }} />
      )}
      {edita && (
        <Formulario
          titulo={edita === "nuevo" ? "Crear presupuesto" : edita.nombre}
          campos={[
            ...(edita === "nuevo" ? [{
              k: "cat", etiqueta: "Categoría", tipo: "opciones" as const,
              opciones: libres.map((c) => ({ k: c.id, t: c.nombre, icono: c.icono })),
            }] : []),
            { k: "limite", etiqueta: "Límite por mes", tipo: "monto" },
          ]}
          inicial={edita === "nuevo" ? { cat: libres[0].id } : { limite: aCampo(edita.limite) }}
          onGuardar={(v) => {
            const limite = aCentavos(v.limite)!;
            if (limite <= 0) return "El límite debe ser mayor que cero.";
            guardar("categorias", { ...(edita === "nuevo" ? libres.find((c) => c.id === v.cat)! : edita), limite });
          }}
          onBorrar={edita === "nuevo" ? undefined : () => guardar("categorias", { ...edita, limite: null })}
          textoBorrar="Quitar presupuesto"
          onCerrar={() => setEdita(null)}
        />
      )}
    </Pantalla>
  );
}
