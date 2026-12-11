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

## Ejecutar

```sh
npm install
npm start          # Metro; QR con Expo Go, o `a` para emulador Android
npm run android    # Expo → Android
npm test           # Vitest (Node, sin emulador)
npm run typecheck
```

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
