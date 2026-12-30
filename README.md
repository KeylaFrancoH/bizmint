# Mi Finanza

App de finanzas personales para Android e iOS, hecha con Expo (SDK 57) y React Native.
Reemplaza a BizMint: conserva el identificador `com.bizmint.app`, así que se instala
encima, y la primera vez que se abre importa sus datos.

## Qué hace

- **Inicio**: saldo total, ingresos, gastos y ahorro del mes, y gastos por categoría.
- **Movimientos**: gastos, ingresos y transferencias; buscar, filtrar, editar y borrar.
- **Presupuestos**: tope mensual por categoría (ámbar desde el 80 %, rojo al pasarse).
- **Cuentas**: bancos, tarjetas, efectivo y billeteras digitales.
- **Deudas**: cuotas y vencimientos. Lo que debes en las tarjetas aparece solo.
- **Ahorros**: metas con aportes y retiros.
- **Calendario** y **Recordatorios**: próximos pagos, con avisos en el teléfono.
- **Estadísticas** y **Reportes**: por categoría, últimos seis meses, compartir y CSV.
- **Más**: inversiones, hábitos, categorías, "¿Puedo gastarlo?" y configuración.

### Reglas que conviene conocer

- El **saldo total** no incluye tarjetas de crédito: su saldo es una deuda.
- Pagar una tarjeta es una transferencia, no un gasto: las compras ya se contaron.
- Pagar una cuota de una deuda sí es un gasto (categoría Deudas).
- Un movimiento importado como pendiente no afecta saldos hasta marcarlo como hecho.

## Datos y privacidad

Todo se guarda en el teléfono con AsyncStorage; no hay servidor. La "cuenta" es un perfil
local con PIN opcional (guardado en el llavero de iOS o el Keystore de Android). El PIN
protege la entrada a la app, no cifra los datos. Si se borra la app, los datos se pierden.

## Probarla

En un iPhone o Android, con [Expo Go](https://expo.dev/go) y la computadora en la misma red:

```bash
npm install
npm start
```

**APK de Android**: cada push a `main` lo genera en GitHub, pestaña *Actions* >
*Build Android APK* > *Artifacts* > `mi-finanza-apk`.

```bash
npm test          # cálculos, fechas y migración desde BizMint
npm run typecheck
```

## Publicarla

Hacen falta cuentas propias: Google Play Console (pago único), Apple Developer (anual) y
una gratuita de Expo. El identificador no se puede cambiar después de publicar.

```bash
npm install -g eas-cli
eas login
eas build --platform all --profile production
eas submit --platform all
```

Las dos tiendas piden una política de privacidad.

## Estructura

```
src/
  types.ts       modelo de datos (montos en centavos, fechas AAAA-MM-DD)
  theme.ts       colores, fuentes y sombras
  lib/           cálculos, fechas, dinero, migración, avisos, PIN (sin interfaz)
  state/         estado global y guardado
  components/    piezas de interfaz, formularios, calendario, dibujos
  navigation/    barra inferior, menú y rutas
  screens/       una por sección
tests/           pruebas de src/lib
```
