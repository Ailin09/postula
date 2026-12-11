import { withComponentInputBinding } from '@angular/router';
import { SvgImages } from '@ng-native/icons';
import { provideNativeRouter, withSvgIcons, withTabDefaults } from '@ng-native/router';
import { postulaTokens } from './core/theme/tokens.ts';
import { routes } from './app.routes.ts';

/** Shared mount/test providers for native navigation + POSTULA tab chrome. */
export const appProviders = [
  provideNativeRouter(
    routes,
    withComponentInputBinding(),
    withSvgIcons(SvgImages),
    withTabDefaults({
      tintColor: postulaTokens.accent,
      backgroundColor: postulaTokens.surface,
      colorScheme: 'dark',
    }),
  ),
];
