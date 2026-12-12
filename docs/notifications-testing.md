# Probar notificaciones en POSTULA

## Por qué no te llegó el aviso en Expo Go

En **Android + Expo Go + SDK 53+**, `expo-notifications` **no programa ni muestra** notificaciones.  
El warning en Metro es esperado. Guardar “15 m antes” en la entrevista **sí** guarda el dato; el sistema operativo **no** dispara el aviso dentro de Expo Go.

## Cómo probar de verdad

### A) Development build local (recomendado si tenés Android Studio)

En la carpeta del proyecto (rama `cursor/expo-console-deps-9694`):

```bat
npx expo install expo-dev-client
npx expo run:android
```

Eso instala **POSTULA** (no Expo Go) en el celular/emulador. Después:

```bat
npx expo start --dev-client
```

Abrí la app instalada → Inicio → **Probar aviso en 15 s** → dejá la app en segundo plano ~15 s.

### B) APK con EAS (sin Android Studio)

```bat
npm i -g eas-cli
eas login
eas init
eas build -p android --profile development
```

Cuando termine, descargá el APK desde expo.dev, instalalo en el celular y abrilo (con Metro o build embebido según el perfil).

## Prueba rápida en la app

En **Inicio** hay un botón **“Probar aviso en 15 s”**.  
- En Expo Go: vas a ver un mensaje diciendo que no se puede.  
- En development build: debería llegar la notificación.

Para una entrevista real: elegí recordatorio (15 m / 1 h / etc.) y la fecha/hora tiene que ser **en el futuro** (el disparo = horario − minutos). Si el momento ya pasó, no se programa nada.
