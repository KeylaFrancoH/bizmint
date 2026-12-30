import React, { useState } from "react";
import { View } from "react-native";
import { Boton, Campo, Ficha, Icono, Pantalla, T, Tarjeta } from "../components/ui";
import { aconsejar, type Consejo } from "../lib/asesor";
import { aCentavos } from "../lib/dinero";
import { useApp } from "../state/AppContext";
import { colores } from "../theme";

const ASPECTO: Record<Consejo["veredicto"], [string, string]> = {
  si: ["check-circle", colores.verdeTexto],
  cuidado: ["alert-circle", "#A86500"],
  no: ["close-circle", colores.rojo],
  "sin-datos": ["information", colores.primario],
};

export default function Asesor() {
  const { estado } = useApp();
  const [monto, setMonto] = useState("");
  const [categoria, setCategoria] = useState<string | null>(null);
  const [consejo, setConsejo] = useState<Consejo | null>(null);
  const [error, setError] = useState("");
  const preguntar = () => {
    const n = aCentavos(monto);
    if (!n || n < 0) return setError("Escribe un monto, por ejemplo 25.");
    setConsejo(aconsejar(estado, n, categoria));
  };
  return (
    <Pantalla titulo="¿Puedo gastarlo?">
      <Campo
        etiqueta="¿Cuánto cuesta?" value={monto} placeholder="0.00" keyboardType="decimal-pad" error={error}
        onChangeText={(t) => { setMonto(t); setError(""); setConsejo(null); }}
      />
      <T v="fuerte">¿En qué categoría?</T>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {estado.categorias.filter((c) => c.tipo === "gasto").map((c) => (
          <Ficha key={c.id} t={c.nombre} icono={c.icono} activa={c.id === categoria} onPress={() => { setCategoria(c.id); setConsejo(null); }} />
        ))}
      </View>
      <Boton titulo="Consultar" onPress={preguntar} />
      {consejo && (
        <Tarjeta style={{ gap: 8, padding: 18 }}>
          <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }} accessibilityLiveRegion="polite">
            <Icono n={ASPECTO[consejo.veredicto][0]} c={ASPECTO[consejo.veredicto][1]} t={30} />
            <T v="titulo" style={{ flex: 1, color: ASPECTO[consejo.veredicto][1] }}>{consejo.titulo}</T>
          </View>
          {consejo.razones.map((r) => <T key={r} style={{ fontSize: 15 }}>{r}</T>)}
        </Tarjeta>
      )}
    </Pantalla>
  );
}
