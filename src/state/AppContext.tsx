import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { borrarTodo, cargar, guardar as guardarEstado } from "../lib/almacen";
import { programar } from "../lib/avisos";
import { estadoInicial, uid } from "../lib/datos";
import { formatear } from "../lib/dinero";
import { borrarPin } from "../lib/pin";
import type { Coleccion, Estado } from "../types";

type Elemento<C extends Coleccion> = Estado[C][number];

interface Valor {
  estado: Estado;
  listo: boolean;
  /** La sesión está abierta y, si hay PIN, ya se escribió en este arranque. */
  dentro: boolean;
  entrar: () => void;
  salir: () => void;
  cambiar: (parcial: Partial<Estado> | ((e: Estado) => Estado)) => void;
  /** Agrega, o reemplaza si ya existe un elemento con ese id. */
  guardar: <C extends Coleccion>(c: C, item: Omit<Elemento<C>, "id"> & { id?: string }) => void;
  borrar: (c: Coleccion, id: string) => void;
  reiniciar: () => Promise<void>;
  $: (centavos: number) => string;
}

const Contexto = createContext<Valor | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [estado, setEstado] = useState<Estado>(estadoInicial);
  const [listo, setListo] = useState(false);
  const [desbloqueado, setDesbloqueado] = useState(false);
  const [errorCarga, setErrorCarga] = useState<unknown>(null);

  useEffect(() => {
    cargar().then((e) => {
      setEstado(e);
      setListo(true);
    }, setErrorCarga);
  }, []);

  useEffect(() => {
    if (listo) guardarEstado(estado).catch((e) => console.warn("No se pudo guardar", e));
  }, [estado, listo]);

  const { avisos, moneda, movimientos, deudas, cuentas, recordatorios } = estado;
  useEffect(() => {
    if (listo) programar(estado);
    // Solo cuando cambia algo que mueve un pago.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listo, avisos, moneda, movimientos, deudas, cuentas, recordatorios]);

  const cambiar = useCallback<Valor["cambiar"]>((p) => {
    setEstado((e) => (typeof p === "function" ? p(e) : { ...e, ...p }));
  }, []);

  const guardar = useCallback<Valor["guardar"]>((c, item) => {
    setEstado((e) => {
      const lista = e[c] as { id: string }[];
      const existe = lista.some((x) => x.id === item.id);
      const nuevo = { ...item, id: item.id ?? uid() };
      return { ...e, [c]: existe ? lista.map((x) => (x.id === nuevo.id ? nuevo : x)) : [...lista, nuevo] };
    });
  }, []);

  const borrar = useCallback<Valor["borrar"]>((c, id) => {
    setEstado((e) => ({ ...e, [c]: (e[c] as { id: string }[]).filter((x) => x.id !== id) }));
  }, []);

  const entrar = useCallback(() => {
    setDesbloqueado(true);
    setEstado((e) => ({ ...e, sesionAbierta: true }));
  }, []);

  const salir = useCallback(() => {
    setDesbloqueado(false);
    setEstado((e) => ({ ...e, sesionAbierta: false }));
  }, []);

  const reiniciar = useCallback(async () => {
    await borrarPin();
    await borrarTodo();
    setDesbloqueado(false);
    setEstado(estadoInicial());
  }, []);

  const valor = useMemo<Valor>(() => ({
    estado,
    listo,
    dentro: !!estado.perfil && estado.sesionAbierta && (desbloqueado || !estado.perfil.tienePin),
    entrar, salir, cambiar, guardar, borrar, reiniciar,
    $: (n) => formatear(n, estado.moneda),
  }), [estado, listo, desbloqueado, entrar, salir, cambiar, guardar, borrar, reiniciar]);

  // Si el teléfono no deja leer los datos, es mejor fallar que mostrar la app vacía y sobrescribirlos.
  if (errorCarga) throw errorCarga;
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useApp(): Valor {
  const v = useContext(Contexto);
  if (!v) throw new Error("useApp debe usarse dentro de AppProvider");
  return v;
}
