import type { Estado } from "../types";
import { formatear } from "./dinero";
import { aFecha, hoy, mesDe } from "./fechas";
import { gastoEn, saldoTotal, totalesDelMes } from "./finanzas";

export interface Consejo {
  veredicto: "si" | "cuidado" | "no" | "sin-datos";
  titulo: string;
  razones: string[];
}

/**
 * "¿Puedo gastar esto?": aritmética sobre los datos del teléfono, sin conexión.
 * El límite del mes es el que fijó la persona; si no hay, los ingresos del mes.
 */
export function aconsejar(e: Estado, monto: number, categoriaId: string | null, dia = hoy()): Consejo {
  const $ = (n: number) => formatear(n, e.moneda);
  const mes = mesDe(dia);
  const { ingresos, gastos, ahorro } = totalesDelMes(e, mes);
  const limite = e.limiteMensual ?? Math.max(ingresos - ahorro, 0);
  const saldo = saldoTotal(e);

  if (limite <= 0) {
    return {
      veredicto: "sin-datos",
      titulo: "Todavía no puedo responder",
      razones: ["Registra tus ingresos del mes o pon un límite mensual en Configuración."],
    };
  }

  const f = aFecha(dia);
  const dias = new Date(f.getFullYear(), f.getMonth() + 1, 0).getDate() - f.getDate() + 1;
  const queda = limite - gastos;
  const porDia = Math.max(Math.floor(queda / dias), 0);
  const razones = [
    `Este mes llevas ${$(gastos)} de ${$(limite)}.`,
    queda > 0
      ? `Te quedan ${$(queda)} para ${dias} ${dias === 1 ? "día" : "días"}.`
      : `Ya pasaste tu límite por ${$(-queda)}.`,
  ];

  if (monto > saldo) {
    return { veredicto: "no", titulo: "No te alcanza", razones: [`Tu saldo total es ${$(saldo)}.`, ...razones] };
  }
  if (monto > queda) {
    return { veredicto: "no", titulo: "Mejor no: te pasas del mes", razones };
  }
  const cat = e.categorias.find((c) => c.id === categoriaId);
  if (cat?.limite != null) {
    const quedaCat = cat.limite - gastoEn(e, mes, cat);
    if (monto > quedaCat) {
      return {
        veredicto: "cuidado",
        titulo: `Te alcanza, pero te pasas en ${cat.nombre}`,
        razones: [`En ${cat.nombre} te quedan ${$(Math.max(quedaCat, 0))}.`, ...razones],
      };
    }
  }
  if (monto > porDia) {
    return {
      veredicto: "cuidado",
      titulo: "Puedes, pero ajustando los próximos días",
      razones: [...razones, `Tu ritmo cómodo es de ${$(porDia)} por día.`],
    };
  }
  return { veredicto: "si", titulo: "Sí, adelante", razones: [...razones, `Está dentro de tus ${$(porDia)} por día.`] };
}
