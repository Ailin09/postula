# Cómo levantar POSTULA en tu PC (para capturar fallas)

## Requisitos

- Node.js 22+
- Git
- Expo Go en el celular

## Pasos

```bat
git clone https://origin.cursor.com/git/ail-n-rutchle/postula-angular-native-project.git
cd postula-angular-native-project
git checkout cursor/expo-console-deps-9694
npm install
npm start
```

1. Abrí **Expo Go** en el celular.
2. Escaneá el QR de **esa** terminal Metro.
3. Si no están en la misma red: `npx expo start --tunnel`.

## Capturas

Mandá screenshot + qué pantalla / qué tocaste.

## No hace falta

- Crear un proyecto nuevo en Expo Application Services
- Sass / Tailwind (no aplican en Angular Native)
