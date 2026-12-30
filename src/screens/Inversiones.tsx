import React, { useState } from "react";
import { Formulario } from "../components/Formulario";
import { Boton, Fila, Pantalla, T, Tarjeta, Vacio } from "../components/ui";
import { aCampo, aCentavos } from "../lib/dinero";
import { useApp } from "../state/AppContext";
import type { Inversion } from "../types";
import { colores, fuente } from "../theme";

export default function Inversiones() {
  const { estado, guardar, borrar, $ } = useApp();
  const [edita, setEdita] = useState<Inversion | "nueva" | null>(null);
  const previa = edita === "nueva" ? null : edita;
  const invertido = estado.inversiones.reduce((a, i) => a + i.invertido, 0);
  const actual = estado.inversiones.reduce((a, i) => a + i.valorActual, 0);
  const cambio = (i: { invertido: number; valorActual: number }) => {
    const n = i.valorActual - i.invertido;
    return `${n >= 0 ? "Ganas" : "Pierdes"} ${$(Math.abs(n))} (${((n / i.invertido) * 100).toFixed(1)} %)`;
  };

  return (
    <Pantalla titulo="Inversiones">
      {invertido > 0 && (
        <Tarjeta style={{ gap: 2, padding: 18 }}>
          <T v="gris" style={{ fontSize: 14 }}>Valor de hoy</T>
          <T style={{ fontFamily: fuente.titulo, fontSize: 28 }}>{$(actual)}</T>
          <T v="media" style={{ color: actual >= invertido ? colores.verdeTexto : colores.rojo }}>
            {cambio({ invertido, valorActual: actual })}
          </T>
        </Tarjeta>
      )}
      {estado.inversiones.map((i) => (
        <Fila
          key={i.id} icono="trending-up" color={i.valorActual >= i.invertido ? colores.verde : colores.rojo}
          titulo={i.nombre} sub={cambio(i)} monto={$(i.valorActual)} onPress={() => setEdita(i)}
        />
      ))}
      {!estado.inversiones.length && <Vacio icono="trending-up" t="Anota pólizas, fondos o acciones y actualiza su valor cuando cambie." />}
      <Boton titulo="Agregar inversión" icono="plus" onPress={() => setEdita("nueva")} style={{ alignSelf: "center", marginTop: 8 }} />
      <T v="gris">No se suman a tu saldo total.</T>
      {edita && (
        <Formulario
          titulo={previa ? "Editar inversión" : "Agregar inversión"} onCerrar={() => setEdita(null)}
          campos={[
            { k: "nombre", etiqueta: "Nombre", ejemplo: "Póliza a plazo fijo" },
            { k: "invertido", etiqueta: "¿Cuánto invertiste?", tipo: "monto" },
            { k: "actual", etiqueta: "¿Cuánto vale hoy?", tipo: "monto" },
          ]}
          inicial={previa ? { nombre: previa.nombre, invertido: aCampo(previa.invertido), actual: aCampo(previa.valorActual) } : {}}
          onGuardar={(v) => {
            const n = aCentavos(v.invertido)!;
            const hoyVale = aCentavos(v.actual)!;
            if (n <= 0 || hoyVale < 0) return "Los montos deben ser positivos.";
            guardar("inversiones", { id: previa?.id, nombre: v.nombre, invertido: n, valorActual: hoyVale });
          }}
          onBorrar={previa ? () => borrar("inversiones", previa.id) : undefined}
        />
      )}
    </Pantalla>
  );
}
