# Probar notificaciones en POSTULA

## Por qué no te llega el aviso en Expo Go

En **Android + Expo Go + SDK 53+**, `expo-notifications` **no programa ni muestra** notificaciones.  
El warning en Metro es esperado. Guardar un recordatorio en la entrevista **sí** guarda el dato; el sistema operativo **no** dispara el aviso dentro de Expo Go.

## Cómo probar de verdad

### A) Development build local (recomendado si tenés Android Studio)

```bat
npx expo install expo-dev-client
npx expo run:android
npx expo start --dev-client
```

Eso instala **POSTULA** (no Expo Go) en el celular/emulador.

### B) APK con EAS (sin Android Studio)

Ver [`eas-apk.md`](eas-apk.md). Descargá el APK preview, instalalo y abrí la app nativa.

## Prueba con una entrevista real

1. Creá o editá una entrevista con fecha/hora **en el futuro**.
2. Elegí un recordatorio (15 m / 1 h / etc.).
3. Guardá. El disparo = horario de la entrevista − minutos del aviso.
4. Dejá la app en segundo plano hasta ese momento.

Si el momento del recordatorio ya pasó, no se programa nada. Sin permiso de notificaciones, la entrevista se guarda igual y verás el mensaje en el flujo de guardado.
