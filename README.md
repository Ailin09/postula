# POSTULA

**Tu búsqueda laboral, bajo control.**

App móvil (Android primero) para organizar postulaciones, entrevistas y recordatorios en un solo lugar — con UI nativa, no un sitio empaquetado.

---

## Qué es

POSTULA es un **job tracker / agenda de búsqueda laboral**: cargás empresas y puestos, seguís el estado de cada postulación, agendás entrevistas con avisos, y mirás un resumen de tu progreso.

Pensada para usarse con el dedo, tipografía grande y feedback claro (accesible 40+).

## Problema / para quién

Buscar trabajo suele fragmentarse entre mails, notas y calendarios. POSTULA concentra lo esencial:

- Personas en búsqueda activa que quieren **ver de un vistazo** qué está vivo y qué viene.
- Quienes necesitan **recordatorios** de entrevistas sin depender solo de Expo Go (ver notificaciones abajo).
- Portfolio / demos de **Angular Native** en un producto real, no un CRUD genérico.

## Features MVP

- Onboarding con datos demo eliminables
- CRUD de **postulaciones** (empresa, puesto, estado, fecha amigable DD/MM)
- **Agenda** de entrevistas (fecha/hora con calendario modal, modalidad, avisos)
- Dashboard: activas, próximas, recientes, avisos programados
- Estadísticas básicas de la búsqueda
- Validación de formularios con mensajes claros (sin ISO tipado a mano)
- Haptics y recordatorios locales (requieren build nativo; en Expo Go Android SDK 53+ las push/local notifs están limitadas)

## Stack

| Pieza | Versión / nota |
| --- | --- |
| **Angular Native** (`@ng-native/*`) | 0.33 — componentes → vistas nativas |
| **Angular** | ^22 |
| **Expo SDK** | ~58 |
| **React Native** | 0.88 (Fabric) |
| **SQLite** | `expo-sqlite` (persistencia local) |
| **Notificaciones** | `expo-notifications` (en development/preview build) |
| **Node** | ≥ 22.18 |

Docs oficiales Angular Native: [ng-native.com](https://ng-native.com/)

## Por qué Angular Native (y no Ionic / WebView)

| Enfoque | Qué implica |
| --- | --- |
| **Angular Native** | Templates Angular compilados a **UI nativa** (RCT views) vía React Native Fabric. Gestos, scroll, teclado y accesibilidad del sistema. |
| **Expo modules** | Cámara, SQLite, notificaciones, etc. como en una app Expo moderna. |
| **Ionic / Capacitor / WebView** | HTML/CSS dentro de un WebView: bueno para web-first, distinto tacto y rendimiento en listas/calendarios nativos. |

POSTULA elige Angular Native para que una app de **agenda** se sienta como producto móvil: filas, hojas modales, tabs nativos — no un dashboard web incrustado.

## Cómo correr

```sh
npm install
npx expo run:android      # recomendado: build nativo con expo-sqlite
# o UI rápida (Expo Go SDK 58 actualizado):
npm start
# Si PC y celular no comparten Wi‑Fi:
npx expo start --tunnel ngrok
```

```sh
npm run typecheck
npm test                  # Vitest (Node)
```

**SQLite:** la app usa `@ng-native/expo/database` → `expo-sqlite`. En SDK 58 está incluido en Expo Go; si el cliente no trae el módulo, POSTULA muestra una pantalla en español (no crashea) y pide `npx expo run:android` o APK EAS.

Guías en el repo / store del proyecto:

- [`docs/run-on-pc.md`](docs/run-on-pc.md) — Windows: branch tip + Expo Go vs `run:android`
- [`docs/notifications-testing.md`](docs/notifications-testing.md) — límites de Expo Go vs build
- [`docs/eas-apk.md`](docs/eas-apk.md) — generar APK **preview** con EAS (lo construís vos; no hay APK prepublicado inventado)

> **Nota:** “Create project” en Expo Application Services **no** es Expo Go. Para notificaciones OS reales y SQLite garantizado, usá development build / EAS preview.

## Estructura breve

```
src/app/
  core/           # DB SQLite, repos, servicios (store, reminders, onboarding)
  shared/         # UI (card, date-field, enter…), modelos, validación
  features/       # dashboard, postulaciones, agenda, analytics, onboarding, tabs
  app.routes.ts
  app.ts
assets/           # icono, splash, brand/
docs/             # guías de corrida / EAS
```

`AGENTS.md` resume convenciones de Angular Native para agentes de código.
