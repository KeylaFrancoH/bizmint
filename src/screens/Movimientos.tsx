import React, { useMemo, useState } from "react";
import { SectionList, View } from "react-native";
import { Campo, Fila, Pantalla, Segmentos, SelectorMes, T, Vacio } from "../components/ui";
import { fechaLarga, mesActual, mesDe } from "../lib/fechas";
import { SIN_CATEGORIA } from "../lib/finanzas";
import { irAMovimiento } from "../navigation/rutas";
import { useApp } from "../state/AppContext";
import type { Estado, Movimiento } from "../types";
import { ANCHO, colores } from "../theme";

/** Cómo se muestra un movimiento en cualquier lista. */
export function describir(e: Estado, m: Movimiento) {
  const cuenta = (id?: string | null) => e.cuentas.find((c) => c.id === id)?.nombre;
  if (m.tipo === "transferencia") {
    return {
      icono: "swap-horizontal", color: "#7A8BA8", titulo: m.nota || "Transferencia",
      sub: `${cuenta(m.cuentaId) ?? "Cuenta borrada"} → ${cuenta(m.cuentaDestinoId) ?? "Cuenta borrada"}`, signo: "",
    };
  }
  if (m.tipo === "ahorro") {
    const meta = e.metas.find((x) => x.id === m.metaId);
    return {
      icono: meta?.icono ?? "piggy-bank", color: colores.primario, titulo: m.nota || (m.monto < 0 ? "Retiro de ahorro" : "Ahorro"),
      sub: [meta?.nombre, cuenta(m.cuentaId)].filter(Boolean).join(" · "), signo: m.monto < 0 ? "+" : "-",
    };
  }
  const c = e.categorias.find((x) => x.id === m.categoriaId) ?? SIN_CATEGORIA;
  return {
    icono: c.icono, color: c.color, titulo: m.nota || c.nombre,
    sub: [m.pendiente && "Pendiente", m.nota && c.nombre, cuenta(m.cuentaId)].filter(Boolean).join(" · "),
    signo: m.tipo === "ingreso" ? "+" : "-",
  };
}

export function FilaMovimiento({ m }: { m: Movimiento }) {
  const { estado, $ } = useApp();
  const d = describir(estado, m);
  return (
    <Fila
      icono={d.icono} color={d.color} titulo={d.titulo} sub={d.sub} monto={d.signo + $(Math.abs(m.monto))}
      montoColor={d.signo === "+" ? colores.verdeTexto : undefined} onPress={() => irAMovimiento(m.id)}
    />
  );
}

type Filtro = "todos" | "gasto" | "ingreso" | "otros";

export default function Movimientos() {
  const { estado, $ } = useApp();
  const [mes, setMes] = useState(mesActual());
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const [busca, setBusca] = useState("");

  const dias = useMemo(() => {
    const q = busca.trim().toLowerCase();
    const lista = estado.movimientos
      .map((m, i) => ({ m, i }))
      .filter(({ m }) => mesDe(m.fecha) === mes
        && (filtro === "todos" || (filtro === "otros" ? m.tipo === "transferencia" || m.tipo === "ahorro" : m.tipo === filtro)))
      .filter(({ m }) => {
        if (!q) return true;
        const d = describir(estado, m);
        return `${d.titulo} ${d.sub}`.toLowerCase().includes(q);
      })
      .sort((a, b) => b.m.fecha.localeCompare(a.m.fecha) || b.i - a.i);
    const grupos: { title: string; data: Movimiento[] }[] = [];
    for (const { m } of lista) {
      if (grupos.at(-1)?.title !== m.fecha) grupos.push({ title: m.fecha, data: [] });
      grupos.at(-1)!.data.push(m);
    }
    return grupos;
  }, [estado, mes, filtro, busca]);

  return (
    <Pantalla titulo="Movimientos" fijo>
      <SectionList
        sections={dias} keyExtractor={(m) => m.id} stickySectionHeadersEnabled={false}
        keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 16, paddingTop: 8, paddingBottom: 32, gap: 8, width: "100%", maxWidth: ANCHO, alignSelf: "center" }}
        ListHeaderComponent={
          <View style={{ gap: 14 }}>
            <SelectorMes mes={mes} onCambio={setMes} />
            <Segmentos
              valor={filtro} onCambio={setFiltro}
              opciones={[{ k: "todos", t: "Todos" }, { k: "gasto", t: "Gastos" }, { k: "ingreso", t: "Ingresos" }, { k: "otros", t: "Otros" }]}
            />
            <Campo etiqueta="Buscar" value={busca} onChangeText={setBusca} placeholder="Almuerzo, taxi…" />
          </View>
        }
        renderSectionHeader={({ section }) => {
          const gastado = section.data.filter((m) => m.tipo === "gasto" && !m.pendiente).reduce((a, m) => a + m.monto, 0);
          return (
            <View style={{ flexDirection: "row", justifyContent: "space-between", paddingTop: 8 }}>
              <T v="fuerte">{fechaLarga(section.title)}</T>
              {gastado > 0 && <T v="gris">Gastado {$(gastado)}</T>}
            </View>
          );
        }}
        renderItem={({ item }) => <FilaMovimiento m={item} />}
        ListEmptyComponent={<Vacio icono="swap-horizontal" t={busca ? "Nada coincide con la búsqueda." : "No hay movimientos en este mes. Toca + para anotar uno."} />}
      />
    </Pantalla>
  );
}
