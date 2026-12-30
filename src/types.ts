// Todos los montos son centavos enteros. Todas las fechas son "AAAA-MM-DD" en hora local.

export type TipoMovimiento = "gasto" | "ingreso" | "transferencia" | "ahorro";
export type TipoCuenta = "banco" | "tarjeta" | "efectivo" | "billetera";

export interface Cuenta {
  id: string;
  nombre: string;
  tipo: TipoCuenta;
  detalle: string; // banco, marca de la tarjeta…
  saldoInicial: number; // negativo si es una tarjeta con deuda
  diaPago?: number | null; // solo tarjetas, 1-31
  pagoMinimo?: number | null; // solo tarjetas
}

export interface Categoria {
  id: string;
  nombre: string;
  tipo: "gasto" | "ingreso";
  icono: string;
  color: string;
  limite: number | null; // presupuesto mensual
}

export interface Movimiento {
  id: string;
  tipo: TipoMovimiento;
  monto: number; // positivo; solo "ahorro" puede ser negativo (retiro)
  fecha: string;
  nota: string;
  pendiente?: boolean; // anotado pero todavía no pagado: no afecta saldos ni totales
  categoriaId?: string | null; // gasto e ingreso
  cuentaId?: string | null; // de dónde sale (o a dónde entra, en un ingreso)
  cuentaDestinoId?: string | null; // transferencia
  metaId?: string | null; // ahorro
  deudaId?: string | null; // gasto que paga una deuda
}

export interface Deuda {
  id: string;
  nombre: string;
  icono: string;
  saldoInicial: number; // lo que se debía al registrarla
  cuotas: number | null; // cuotas que faltaban al registrarla
  cuota: number | null; // valor de cada cuota
  vence: string | null; // primer vencimiento; avanza un mes por pago
}

export interface Meta {
  id: string;
  nombre: string;
  icono: string;
  objetivo: number;
  ahorroInicial: number;
}

export interface Inversion {
  id: string;
  nombre: string;
  invertido: number;
  valorActual: number;
}

export interface Habito {
  id: string;
  nombre: string;
  dias: string[]; // fechas en que se cumplió
}

export interface Recordatorio {
  id: string;
  nombre: string;
  monto: number | null;
  fecha: string; // primera fecha
  mensual: boolean;
  hechos: number; // cuántas veces se marcó como hecho
}

export interface Perfil {
  nombre: string;
  tienePin: boolean;
}

export interface Estado {
  perfil: Perfil | null;
  sesionAbierta: boolean;
  moneda: string;
  ocultarSaldo: boolean;
  avisos: boolean;
  limiteMensual: number | null;
  cuentas: Cuenta[];
  categorias: Categoria[];
  movimientos: Movimiento[];
  deudas: Deuda[];
  metas: Meta[];
  inversiones: Inversion[];
  habitos: Habito[];
  recordatorios: Recordatorio[];
}

export type Coleccion =
  | "cuentas" | "categorias" | "movimientos" | "deudas"
  | "metas" | "inversiones" | "habitos" | "recordatorios";
