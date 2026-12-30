import React from "react";
import Svg, { Circle, Ellipse, G, Path, Rect } from "react-native-svg";
import { colores } from "../theme";

export function Logo({ t = 56 }: { t?: number }) {
  return (
    <Svg width={t} height={t} viewBox="0 0 48 48">
      <Rect x={4} y={26} width={11} height={18} rx={2.5} fill="#B9A9EC" />
      <Rect x={18.5} y={16} width={11} height={28} rx={2.5} fill="#8A70D6" />
      <Rect x={33} y={4} width={11} height={40} rx={2.5} fill={colores.primario} />
    </Svg>
  );
}

/** El gatito dormido sobre los libros, junto a la taza y la laptop. */
export function Gatito({ ancho }: { ancho: number }) {
  const tinta = "#241B4E";
  const linea = { stroke: tinta, strokeWidth: 3, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return (
    <Svg width={ancho} height={ancho * 0.6} viewBox="0 0 340 204" accessibilityLabel="Un gatito dormido sobre unos libros junto a una laptop">
      <Path d="M20 170C10 110 70 100 110 74c40-28 60-50 116-48 60 2 100 40 108 92 4 26 0 44-10 56z" fill="#E6E0FA" />
      <Ellipse cx={172} cy={186} rx={160} ry={11} fill="#D6CDF4" />

      {/* Planta */}
      <G fill="#6DB58B">
        <Path d="M42 132C20 116 6 96 8 74c20 8 34 30 34 58z" />
        <Path d="M44 132C32 100 34 62 54 40c14 26 10 66-10 92z" fill="#4F9E74" />
        <Path d="M46 132c4-30 20-50 42-56 0 24-16 48-42 56z" fill="#86C9A2" />
      </G>
      <Path d="M44 130C40 100 44 74 52 54M44 130C36 108 24 92 14 82M46 130c8-22 20-36 34-46" stroke="#3B8560" strokeWidth={1.6} fill="none" />
      <Path d="M20 130h50l-6 50a5 5 0 0 1-5 4H31a5 5 0 0 1-5-4z" fill="#F0D3C2" />
      <Path d="M20 130h50l-1.500 11h-47z" fill="#E3BDA8" />

      {/* Cola y cuerpo */}
      <Path d="M100 118c-26 10-30 42-14 58" stroke={tinta} strokeWidth={17} strokeLinecap="round" fill="none" />
      <Path d="M100 118c-26 10-30 42-14 58" stroke="#A9A6BC" strokeWidth={11} strokeLinecap="round" fill="none" />
      <Path d="M92 142c-6-40 22-66 62-66 40 0 62 26 60 66z" fill="#fff" {...linea} />
      <Path d="M97 112c8-20 24-33 46-35-2 18-20 34-46 35z" fill="#A9A6BC" />
      <Path d="M152 77c12-1 22 2 30 7-6 12-20 14-30-7z" fill="#8D89A6" />
      <Path d="M92 142c-6-40 22-66 62-66" fill="none" {...linea} />

      {/* Libros */}
      <Rect x={98} y={138} width={92} height={20} rx={6} fill="#F6B04A" {...linea} />
      <Path d="M112 144h76v8h-76z" fill="#FFF4DF" />
      <Rect x={90} y={160} width={98} height={22} rx={6} fill="#F2994A" {...linea} />
      <Path d="M104 167h82v8h-82z" fill="#FFF4DF" />

      {/* Cabeza */}
      <Path d="M166 82l2-28 22 14M226 66l20-16 5 28" fill="#A9A6BC" {...linea} />
      <Path d="M172 72l1-10 9 6M236 66l7-6 2 11" fill="#F6B8C2" />
      <Path d="M160 104c0-26 20-40 48-40s49 14 49 40c0 24-20 36-49 36s-48-12-48-36z" fill="#fff" {...linea} />
      <Path d="M190 67c10-3 26-3 36 0-2 12-8 20-18 22-10-2-16-10-18-22z" fill="#A9A6BC" />
      <Path d="M200 68v10M208 67v14M216 68v10" stroke="#6E6A8C" strokeWidth={3} strokeLinecap="round" />
      <Path d="M178 104c4 5 12 5 16 0M222 104c4 5 12 5 16 0" fill="none" {...linea} />
      <Path d="M204 111h8l-4 5z" fill="#F08CA0" stroke={tinta} strokeWidth={1.5} strokeLinejoin="round" />
      <Path d="M208 116c0 6-8 7-10 3M208 116c0 6 8 7 10 3" fill="none" stroke={tinta} strokeWidth={2} strokeLinecap="round" />
      <Ellipse cx={176} cy={116} rx={6} ry={3.500} fill="#FBD3DA" />
      <Ellipse cx={240} cy={116} rx={6} ry={3.500} fill="#FBD3DA" />
      <Path d="M168 142c0-9 24-10 26 0 1 7-26 8-26 0z" fill="#fff" {...linea} />

      {/* Taza */}
      <Path d="M228 156c16-3 16 20-2 18" fill="none" stroke={tinta} strokeWidth={3.500} />
      <Path d="M192 150h36v22c0 8-5 12-12 12h-12c-7 0-12-4-12-12z" fill="#fff" {...linea} />
      <Path d="M210 158c3-5 10-2 7 4-1 3-4 5-7 7-3-2-6-4-7-7-3-6 4-9 7-4z" fill="#B9A9EC" />

      {/* Laptop */}
      <Path d="M250 182l16-66a6 6 0 0 1 6-4h50a5 5 0 0 1 5 6l-15 64z" fill="#A7A1D8" {...linea} />
      <Path d="M258 176l13-55a4 4 0 0 1 4-3h42a3 3 0 0 1 3 4l-13 54z" fill="#BDB7E8" />
      <Circle cx={289} cy={148} r={5} fill="#8E87C9" />
      <Path d="M232 182h84v3a3 3 0 0 1-3 3h-78a3 3 0 0 1-3-3z" fill="#7F78BD" {...linea} />

      {/* Sueño */}
      <Path d="M262 44h12l-12 14h12M282 20h16l-16 18h16" fill="none" stroke="#8A70D6" strokeWidth={3.500} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

/** Gráfico de dona. */
export function Dona({ partes, t, grosor, children }: {
  partes: { color: string; total: number }[]; t: number; grosor: number; children?: React.ReactNode;
}) {
  const r = (t - grosor) / 2;
  const largo = 2 * Math.PI * r;
  const todo = partes.reduce((a, p) => a + p.total, 0);
  let antes = 0;
  return (
    <Svg width={t} height={t} viewBox={`0 0 ${t} ${t}`}>
      <Circle cx={t / 2} cy={t / 2} r={r} fill="none" stroke={colores.pista} strokeWidth={grosor} />
      {todo > 0 && partes.map((p, i) => {
        const arco = (p.total / todo) * largo;
        const hueco = partes.length > 1 ? 2 : 0;
        const inicio = antes;
        antes += arco;
        return (
          <Circle
            key={i} cx={t / 2} cy={t / 2} r={r} fill="none" stroke={p.color} strokeWidth={grosor}
            strokeDasharray={`${Math.max(arco - hueco, 0.5)} ${largo}`} strokeDashoffset={-inicio}
            transform={`rotate(-90 ${t / 2} ${t / 2})`}
          />
        );
      })}
      {children}
    </Svg>
  );
}
