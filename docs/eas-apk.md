# Generar APK de POSTULA con EAS (Windows)

Este APK **preview** sirve para testers e incluye SQLite + notificaciones (no dependás de Expo Go para eso).

## Requisitos

- Proyecto clonado y en la rama `cursor/mailto-gmail-9694`
- Cuenta Expo (la misma con la que entrás a expo.dev, ej. `ailin09`)
- Node 22+

## Por qué no solo Expo Go

- En SDK 58, `expo-sqlite` **está documentado como incluido en Expo Go**.
- Si igual ves *expo-sqlite is not in this build*, el binario del cliente no trae el módulo (Expo Go desactualizado u otro build).
- `@ng-native/expo/database` falla en alto (`MissingModuleError`) en lugar de fingir datos vacíos; POSTULA muestra una pantalla en español y pide un build nativo.
- Camino estable: `npx expo run:android` (emulador/USB) o este APK preview.

## Pasos (PowerShell)

```powershell
cd C:\Users\Ailin\postula-angular-native-project

git fetch
git checkout cursor/mailto-gmail-9694

npm install
npm i -g eas-cli

eas login
```

Cuando pida cuenta: usá **ailin09** / tu cuenta Expo.

Primera vez en este proyecto:

```powershell
eas init
```

Si pregunta “create a new project” / linkear a Expo: **Yes**.  
Si pregunta generar `eas.json`: ya existe, no lo sobrescribas si te ofrece dejar el actual.

**Nota:** `@ng-native/metro` va en `metro.config.js`, **no** en `plugins` de `app.json`. Si EAS se queja de ese package, ya está corregido en la rama; hacé `git pull` / `git fetch`.

Lanzar el build:

```powershell
eas build -p android --profile preview
```

- Si pregunta generar keystore de Android: **Yes** (EAS la guarda).
- El build corre **en la nube** (10–20+ min). No cierres la cuenta Expo.

Al terminar:

1. Te da un **URL** o aparecerá en https://expo.dev → tu proyecto → Builds
2. Descargá el **.apk**
3. Pasalo al celular e instalalo (puede pedir “instalar apps desconocidas”)
4. Abrí **POSTULA** (ícono de la app, no Expo Go)
5. Creá/editá una entrevista futura con recordatorio y dejá la app en segundo plano hasta el aviso

## Comandos cortos (después del primer setup)

```powershell
npm run build:preview
```

## Notas

- `preview` = APK instalable con JS embebido → ideal para probar avisos + SQLite.
- `development` = necesita Metro (`npm run build:dev`); más para desarrollo diario (`npx expo run:android`).
- Este entorno cloud **no** puede hacer `eas login` por vos: el login y el build se disparan en **tu PC**.
