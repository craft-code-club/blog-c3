import { useSyncExternalStore } from 'react';

// Nothing to subscribe to: the value only differs between server/hydration and after.
const subscribeNever = () => () => {};

/**
 * `false` during server render and hydration, `true` afterwards. Lets a client
 * component render exactly what the static HTML contains first, then switch to
 * browser-dependent values (clock, timezone) without a hydration mismatch.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(subscribeNever, () => true, () => false);
}
