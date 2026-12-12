# POSTULA

Tu búsqueda laboral, bajo control.

Aplicación mobile-first con **Angular Native** (vistas nativas reales vía Expo / Fabric — no WebView, no Ionic). Android primero.

## Stack (verificado)

| Pieza | Versión |
| --- | --- |
| Angular Native (`@ng-native/*`) | 0.33.0 |
| Angular | ^22 |
| Expo SDK | ~58.1 |
| React Native | 0.88.1 |
| Node | ≥ 22.18 |

Docs oficiales: https://ng-native.com/

## Ejecutar (en tu PC, para capturar bugs)

```sh
npm install
npm start          # Metro → escaneá el QR con Expo Go en el celular
```

- Misma Wi‑Fi PC + celular. Si no: `npx expo start --tunnel`
- **No** uses “Create project” de Expo Application Services: ese panel no es Expo Go
- Guía paso a paso: [`docs/run-on-pc.md`](docs/run-on-pc.md)

```sh
npm run android    # Expo → emulador Android
npm test           # Vitest (Node)
npm run typecheck
```

**UI:** botón CTA = píldora ámbar; fila/card = riel naranja + chevron `›` + texto.

## Estructura

```
src/app/
  core/          # tema, servicios (SQLite/notif en fases siguientes)
  shared/        # modelos y componentes compartidos
  features/      # dashboard, postulaciones, agenda, estadísticas, tabs
  app.routes.ts
  app.ts
```

Fase actual: features MVP + SQLite (onboarding, CRUD postulaciones/entrevistas, estadísticas).  
Pendiente Phase 5: notificaciones locales y haptics.

`AGENTS.md` resume convenciones de Angular Native para agentes.
