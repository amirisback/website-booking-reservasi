"use client";

import { useSyncExternalStore } from "react";
import {
  getBookingsServerSnapshot,
  getBookingsSnapshot,
  subscribeToBookings,
} from "@/lib/booking-storage";
import type { BookingRecord } from "@/types/booking";

const subscribeHydration = (): (() => void) => () => {};

/**
 * Returns live merged bookings (localStorage + seed) without cascading effects
 * or SSR hydration mismatches.
 */
export function useBookings(): {
  bookings: BookingRecord[];
  isHydrated: boolean;
} {
  const bookings = useSyncExternalStore(
    subscribeToBookings,
    getBookingsSnapshot,
    getBookingsServerSnapshot
  );

  const isHydrated = useSyncExternalStore(
    subscribeHydration,
    () => true,
    () => false
  );

  return { bookings, isHydrated };
}
