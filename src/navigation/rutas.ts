import { createNavigationContainerRef } from "@react-navigation/native";

export type Seccion =
  | "Inicio" | "Movimientos" | "Estadísticas" | "Más" | "Presupuestos" | "Cuentas" | "Deudas" | "Ahorros"
  | "Calendario" | "Inversiones" | "Metas y hábitos" | "Reportes" | "Categorías" | "Recordatorios"
  | "Configuración" | "¿Puedo gastarlo?";

export type Rutas = {
  Bienvenida: undefined;
  Acceso: { modo: "entrar" | "crear" };
  Secciones: undefined;
  Movimiento: { id?: string } | undefined;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends Rutas {}
  }
}

const suelta = createNavigationContainerRef<any>();
export const navegacion = suelta;

export const irA = (s: Seccion) => suelta.isReady() && suelta.navigate("Secciones", { screen: s });
export const irAMovimiento = (id?: string) => suelta.isReady() && suelta.navigate("Movimiento", { id });
