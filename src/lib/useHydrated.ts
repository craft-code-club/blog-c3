import { useSyncExternalStore } from 'react';
import { EVENT_TIME_ZONE, getVisitorTimeZone } from '@/lib/date';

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

/**
 * The timezone event dates and times are shown in: the authored one
 * (`EVENT_TIME_ZONE`) for the static HTML and hydration, the visitor's after.
 */
export function useEventTimeZone(): string {
  return useHydrated() ? getVisitorTimeZone() : EVENT_TIME_ZONE;
}
