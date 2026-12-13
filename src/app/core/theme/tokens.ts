/**
 * POSTULA design tokens from the master prompt palette.
 *
 * CSS custom properties that mirror these values (plus type scale vars) live inline
 * in `app.ts` `styles` — Angular Native forbids importing values into a component's
 * `styles`/`host`. Use this object for TypeScript call sites (tab defaults, status colors).
 */
export const postulaTokens = {
  background: '#17191D',
  /** Slightly warmer than pure charcoal so amber accents read softer. */
  surface: '#2A2C31',
  surfaceSecondary: '#35373D',
  text: '#F6F1E8',
  textSecondary: '#B8B5AE',
  /** Amber — primary brand accent; keep hex in styles (AN forbids CSS vars from imports). */
  accent: '#F2A04A',
  success: '#66B58A',
  alert: '#E47777',
  /** Softer than v1 #45474B — less “boxed” on mobile. */
  border: '#3A3C41',
} as const;
