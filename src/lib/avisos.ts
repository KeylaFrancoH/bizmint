import { Platform } from "react-native";
import type { Estado } from "../types";
import { formatear } from "./dinero";
import { aFecha, hoy, sumarDias } from "./fechas";
import { proximosPagos } from "./finanzas";

// Notificaciones locales: las programa el teléfono, sin servidor.
// Se carga solo al usarlo porque el módulo no existe en web.
type Modulo = typeof import("expo-notifications");
const CANAL = "pagos";
let modulo: Modulo | null = null;

function cargar(): Modulo | null {
  if (Platform.OS === "web") return null;
  if (!modulo) {
    try {
      modulo = require("expo-notifications") as Modulo;
      modulo.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false,
        }),
      });
    } catch {
      return null;
    }
  }
  return modulo;
}

export async function pedirPermiso(): Promise<boolean> {
  const n = cargar();
  if (!n) return false;
  // En Android 13+ el permiso solo aparece si ya existe un canal.
  await n.setNotificationChannelAsync(CANAL, {
    name: "Pagos y recordatorios",
    importance: n.AndroidImportance.DEFAULT,
  });
  const actual = await n.getPermissionsAsync();
  return actual.granted || (await n.requestPermissionsAsync()).granted;
}

let cola: Promise<void> = Promise.resolve();

/** Rehace todos los avisos: uno el día anterior y otro el mismo día, a las 9:00. */
export function programar(e: Estado): Promise<void> {
  cola = cola.then(() => reprogramar(e)).catch((error) => console.warn("Avisos", error));
  return cola;
}

async function reprogramar(e: Estado) {
  const n = cargar();
  if (!n) return;
  await n.cancelAllScheduledNotificationsAsync();
  if (!e.avisos) return;
  // iOS admite 64 avisos programados como máximo.
  for (const p of proximosPagos(e).filter((x) => x.fecha >= hoy()).slice(0, 30)) {
    for (const [dia, cuando] of [[sumarDias(p.fecha, -1), "mañana"], [p.fecha, "hoy"]]) {
      const date = aFecha(dia);
      date.setHours(9, 0, 0, 0);
      if (date.getTime() <= Date.now()) continue;
      await n.scheduleNotificationAsync({
        content: {
          title: p.nombre,
          body: p.monto ? `Vence ${cuando}: ${formatear(p.monto, e.moneda)}` : `Es ${cuando}`,
        },
        trigger: { type: n.SchedulableTriggerInputTypes.DATE, date, channelId: CANAL },
      });
    }
  }
}
