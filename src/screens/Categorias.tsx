import React, { useState } from "react";
import { Formulario } from "../components/Formulario";
import { Boton, Fila, Pantalla, Segmentos } from "../components/ui";
import { PALETA } from "../lib/datos";
import { useApp } from "../state/AppContext";
import type { Categoria } from "../types";

export default function Categorias() {
  const { estado, guardar, borrar } = useApp();
  const [tipo, setTipo] = useState<Categoria["tipo"]>("gasto");
  const [edita, setEdita] = useState<Categoria | "nueva" | null>(null);
  const previa = edita === "nueva" ? null : edita;
  const lista = estado.categorias.filter((c) => c.tipo === tipo);
  return (
    <Pantalla titulo="Categorías">
      <Segmentos valor={tipo} onCambio={setTipo} opciones={[{ k: "gasto", t: "De gastos" }, { k: "ingreso", t: "De ingresos" }]} />
      {lista.map((c) => (
        <Fila key={c.id} icono={c.icono} color={c.color} titulo={c.nombre} flecha onPress={() => setEdita(c)} />
      ))}
      <Boton titulo="Nueva categoría" icono="plus" onPress={() => setEdita("nueva")} style={{ alignSelf: "center" }} />
      {edita && (
        <Formulario
          titulo={previa ? "Editar categoría" : "Nueva categoría"} onCerrar={() => setEdita(null)}
          campos={[{ k: "nombre", etiqueta: "Nombre", ejemplo: "Mascotas" }, { k: "icono", etiqueta: "Ícono", tipo: "icono" }]}
          inicial={{ nombre: previa?.nombre ?? "", icono: previa?.icono ?? "tag" }}
          onGuardar={(v) => {
            if (lista.some((c) => c.id !== previa?.id && c.nombre.toLowerCase() === v.nombre.toLowerCase())) {
              return "Ya tienes una categoría con ese nombre.";
            }
            guardar("categorias", {
              id: previa?.id, tipo, nombre: v.nombre, icono: v.icono,
              color: previa?.color ?? PALETA[lista.length % PALETA.length], limite: previa?.limite ?? null,
            });
          }}
          onBorrar={previa && lista.length > 1 ? () => borrar("categorias", previa.id) : undefined}
          textoBorrar="Borrar categoría (sus movimientos se quedan)"
        />
      )}
    </Pantalla>
  );
}
