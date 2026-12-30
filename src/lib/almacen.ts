import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Estado } from "../types";
import { estadoInicial, migrarBizMint } from "./datos";

const CLAVE = "mifinanza:v1:estado";
const CLAVES_BIZMINT = ["bizmint:v2:state", "bizmint:v1:state"];

export async function cargar(): Promise<Estado> {
  const guardado = await AsyncStorage.getItem(CLAVE);
  if (guardado) {
    try {
      return { ...estadoInicial(), ...JSON.parse(guardado) };
    } catch {
      // Se aparta una copia antes de empezar de cero, para no pisar datos recuperables.
      await AsyncStorage.setItem(`${CLAVE}:danado`, guardado);
      return estadoInicial();
    }
  }
  // Primera vez: se traen los datos de BizMint. Los originales no se borran.
  for (const clave of CLAVES_BIZMINT) {
    const viejo = await AsyncStorage.getItem(clave);
    if (!viejo) continue;
    try {
      return migrarBizMint(JSON.parse(viejo));
    } catch (error) {
      console.warn(`No se pudo migrar ${clave}`, error);
    }
  }
  return estadoInicial();
}

export const guardar = (e: Estado) => AsyncStorage.setItem(CLAVE, JSON.stringify(e));

/** Borra también lo de BizMint: si no, volvería a migrarse al abrir. */
export const borrarTodo = () =>
  AsyncStorage.multiRemove([CLAVE, `${CLAVE}:danado`, ...CLAVES_BIZMINT]);
