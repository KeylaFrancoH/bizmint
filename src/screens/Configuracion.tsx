import React, { useState } from "react";
import { Formulario } from "../components/Formulario";
import { Boton, BotonBorrar, Fila, Pantalla, T } from "../components/ui";
import { conEjemplo } from "../lib/datos";
import { aCampo, aCentavos, MONEDAS } from "../lib/dinero";
import { borrarPin, guardarPin } from "../lib/pin";
import { useApp } from "../state/AppContext";
import { colores } from "../theme";

export default function Configuracion() {
  const { estado, cambiar, salir, reiniciar, $ } = useApp();
  const [abre, setAbre] = useState<"nombre" | "pin" | "moneda" | "limite" | null>(null);
  const [aviso, setAviso] = useState("");
  const cerrar = () => setAbre(null);
  const perfil = estado.perfil;
  if (!perfil) return null; // mientras se cierra la sesión
  const moneda = MONEDAS.find((m) => m.codigo === estado.moneda);

  const cambiarPin = async (pin: string) => {
    try {
      await (pin ? guardarPin(pin) : borrarPin());
      cambiar({ perfil: { ...perfil, tienePin: !!pin } });
      setAviso(pin ? "PIN guardado." : "PIN quitado.");
    } catch {
      setAviso("No se pudo cambiar el PIN en este teléfono.");
    }
  };

  return (
    <Pantalla titulo="Configuración">
      <Fila icono="account" color={colores.primario} titulo="Tu nombre" sub={perfil.nombre} flecha onPress={() => setAbre("nombre")} />
      <Fila icono="lock-outline" color="#5563D6" titulo="PIN" sub={perfil.tienePin ? "Activado" : "Sin PIN"} flecha onPress={() => setAbre("pin")} />
      <Fila icono="currency-usd" color={colores.verde} titulo="Moneda" sub={moneda?.nombre} flecha onPress={() => setAbre("moneda")} />
      <Fila
        icono="speedometer" color={colores.ambar} titulo="Límite de gasto al mes" flecha onPress={() => setAbre("limite")}
        sub={estado.limiteMensual ? $(estado.limiteMensual) : "Sin límite: se usan tus ingresos"}
      />
      {!!aviso && <T v="media" accessibilityLiveRegion="polite">{aviso}</T>}
      <T v="gris">
        Tus datos viven solo en este teléfono. Para tener una copia, usa Reportes, “Exportar todo”.
      </T>
      <Boton titulo="Cerrar sesión" tipo="suave" icono="logout" onPress={salir} />
      {!estado.movimientos.length && <Boton titulo="Cargar datos de ejemplo" tipo="suave" onPress={() => cambiar(conEjemplo)} />}
      <BotonBorrar titulo="Borrar todos mis datos" onPress={reiniciar} />

      {abre === "nombre" && (
        <Formulario
          titulo="Tu nombre" campos={[{ k: "nombre", etiqueta: "¿Cómo te llamas?" }]} inicial={{ nombre: perfil.nombre }}
          onGuardar={(v) => cambiar({ perfil: { ...perfil, nombre: v.nombre } })} onCerrar={cerrar}
        />
      )}
      {abre === "pin" && (
        <Formulario
          titulo={perfil.tienePin ? "Cambiar PIN" : "Poner PIN"} onCerrar={cerrar}
          campos={[{ k: "pin", etiqueta: "PIN nuevo de 4 números", ejemplo: "0000" }]}
          onGuardar={(v) => {
            if (!/^\d{4}$/.test(v.pin)) return "El PIN debe tener 4 números.";
            cambiarPin(v.pin);
          }}
          onBorrar={perfil.tienePin ? () => cambiarPin("") : undefined} textoBorrar="Quitar PIN"
        />
      )}
      {abre === "moneda" && (
        <Formulario
          titulo="Moneda" inicial={{ m: estado.moneda }} onCerrar={cerrar}
          campos={[{ k: "m", etiqueta: "Solo cambia el símbolo, no convierte montos", tipo: "opciones", opciones: MONEDAS.map((m) => ({ k: m.codigo, t: `${m.simbolo} ${m.nombre}` })) }]}
          onGuardar={(v) => cambiar({ moneda: v.m })}
        />
      )}
      {abre === "limite" && (
        <Formulario
          titulo="Límite de gasto al mes" inicial={{ n: aCampo(estado.limiteMensual) }} onCerrar={cerrar}
          campos={[{ k: "n", etiqueta: "Lo máximo que quieres gastar", tipo: "monto" }]}
          onGuardar={(v) => {
            const n = aCentavos(v.n)!;
            if (n <= 0) return "El límite debe ser mayor que cero.";
            cambiar({ limiteMensual: n });
          }}
          onBorrar={estado.limiteMensual ? () => cambiar({ limiteMensual: null }) : undefined} textoBorrar="Quitar límite"
        />
      )}
    </Pantalla>
  );
}
