# Cómo levantar POSTULA en tu PC (para capturar fallas)

## Requisitos

- Node.js 22+
- Git
- Android Studio / SDK **o** Expo Go actualizado (SDK 58)
- Emulador Android o celular USB / Wi‑Fi

## Rama correcta

```bat
git fetch
git checkout cursor/mailto-gmail-9694
npm install
```

## Camino recomendado (sin el crash de SQLite)

`expo-sqlite` **sí** viene en Expo Go de SDK 58, pero si tu Expo Go está viejo (u otro cliente sin el módulo), Angular Native lanza `MissingModuleError`: *expo-sqlite is not in this build*. POSTULA ya no crashea: muestra una pantalla en español con la salida.

Para abrir **sin** ese error en Windows:

```powershell
cd C:\Users\Ailin\postula-angular-native-project
git fetch
git checkout cursor/mailto-gmail-9694
npm install
npx expo run:android
```

Eso genera / usa un development build con SQLite nativo (emulador o dispositivo USB). Emulador y APK preview siguen siendo el camino estable.

Alternativa APK instalable:

```powershell
npm run build:preview
```

(Ver `docs/eas-apk.md`.)

## Expo Go (solo UI rápida)

1. Actualizá **Expo Go** desde Play Store (debe soportar **Expo SDK 58**).
2. Luego:

```bat
npm start
```

Escaneá el QR de **esa** terminal Metro. Si PC y celular no comparten Wi‑Fi: `npx expo start --tunnel ngrok`.

Si aparece la pantalla “Falta SQLite en este cliente”, volvé al camino `npx expo run:android` / EAS — el QR de la nube solo sirve el branch cloud; un Metro local viejo también puede mentir sobre la UI.

## Capturas

Mandá screenshot + qué pantalla / qué tocaste.

## No hace falta

- Crear un proyecto nuevo en Expo Application Services solo para “probar”
- Sass / Tailwind (no aplican en Angular Native)
