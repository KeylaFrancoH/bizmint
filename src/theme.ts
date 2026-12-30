import { Platform } from "react-native";

export const colores = {
  primario: "#5A3FB0",
  primarioSuave: "#E3DDF8",
  fondo: "#F6F4FE",
  tarjeta: "#FFFFFF",
  tinta: "#1E1457",
  gris: "#655E86",
  borde: "#E2DDF3",
  pista: "#E6E4EE",
  verde: "#1FAF74",
  verdeTexto: "#0F7A4E",
  ambar: "#F5A623",
  rojo: "#D93B4F",
};

export const fuente = {
  normal: "NunitoSans_400Regular",
  media: "NunitoSans_600SemiBold",
  fuerte: "NunitoSans_700Bold",
  titulo: "NunitoSans_800ExtraBold",
};

export const sombra = Platform.select({
  web: { boxShadow: "0 3px 12px rgba(60, 40, 130, 0.08)" } as object,
  default: {
    shadowColor: "#3C2882", shadowOpacity: 0.08, shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 }, elevation: 2,
  },
});

/** Fondo claro de un color, para los cuadros de los íconos. */
export const tenue = (hex: string) => `${hex}22`;

/** En tabletas el contenido no se estira más que esto. */
export const ANCHO = 560;

export const PALETA_METAS = ["#1FAF74", "#E5546B", "#5563D6", "#F5A623", "#8E6BD8", "#2FA4D9"];
