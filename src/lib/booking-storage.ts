import { SEED_BOOKINGS } from "@/lib/booking-data";
import type { BookingRecord } from "@/types/booking";

const STORAGE_KEY = "villa-arunika-bookings-v1";

type Listener = () => void;
const listeners = new Set<Listener>();

let cachedRaw: string | null = null;
let cachedBookings: BookingRecord[] = SEED_BOOKINGS;

function isBookingRecord(value: unknown): value is BookingRecord {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.code === "string" &&
    typeof candidate.unitId === "string" &&
    typeof candidate.checkIn === "string" &&
    typeof candidate.checkOut === "string" &&
    typeof candidate.guest === "object" &&
    candidate.guest !== null &&
    typeof candidate.pricing === "object" &&
    candidate.pricing !== null
  );
}

function mergeWithSeed(local: BookingRecord[]): BookingRecord[] {
  const seenCodes = new Set<string>();
  const merged: BookingRecord[] = [];

  for (const record of [...local, ...SEED_BOOKINGS]) {
    const normalized = record.code.toUpperCase();
    if (!seenCodes.has(normalized)) {
      seenCodes.add(normalized);
      merged.push(record);
    }
  }

  return merged;
}

export function readLocalBookings(): BookingRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isBookingRecord);
  } catch {
    return [];
  }
}

export function getAllBookings(): BookingRecord[] {
  return mergeWithSeed(readLocalBookings());
}

/**
 * Stable snapshot reader for React useSyncExternalStore.
 */
export function getBookingsSnapshot(): BookingRecord[] {
  if (typeof window === "undefined") return SEED_BOOKINGS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) {
      return cachedBookings;
    }
    cachedRaw = raw;
    if (!raw) {
      cachedBookings = SEED_BOOKINGS;
      return cachedBookings;
    }
    const parsed: unknown = JSON.parse(raw);
    const valid = Array.isArray(parsed) ? parsed.filter(isBookingRecord) : [];
    cachedBookings = mergeWithSeed(valid);
    return cachedBookings;
  } catch {
    return SEED_BOOKINGS;
  }
}

export function getBookingsServerSnapshot(): BookingRecord[] {
  return SEED_BOOKINGS;
}

export function subscribeToBookings(listener: Listener): () => void {
  listeners.add(listener);

  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) {
      cachedRaw = null;
      listener();
    }
  };

  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }

  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage);
    }
  };
}

function emitBookingsChange(): void {
  cachedRaw = null;
  for (const listener of listeners) {
    listener();
  }
}

export function saveLocalBooking(booking: BookingRecord): BookingRecord[] {
  const existing = readLocalBookings().filter(
    (item) => item.code.toUpperCase() !== booking.code.toUpperCase()
  );
  const next = [booking, ...existing];
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }
  emitBookingsChange();
  return getAllBookings();
}

export function findBookingByCode(
  code: string,
  bookings?: BookingRecord[]
): BookingRecord | undefined {
  const normalized = decodeURIComponent(code).trim().toUpperCase();
  const source = bookings ?? getAllBookings();
  return source.find((item) => item.code.toUpperCase() === normalized);
}
