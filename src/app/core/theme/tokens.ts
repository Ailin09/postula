/**
 * POSTULA design tokens from the master prompt palette.
 *
 * CSS custom properties that mirror these values (plus type scale vars) live inline
 * in `app.ts` `styles` — Angular Native forbids importing values into a component's
 * `styles`/`host`. Use this object for TypeScript call sites (tab defaults, status colors).
 */
export const postulaTokens = {
  background: '#17191D',
  surface: '#292B30',
  surfaceSecondary: '#34363C',
  text: '#F6F1E8',
  textSecondary: '#B8B5AE',
  accent: '#F2A04A',
  success: '#66B58A',
  alert: '#E47777',
  /** Softer than v1 #45474B — less “boxed” on mobile. */
  border: '#3A3C41',
} as const;
