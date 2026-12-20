import unitsData from "@/data/units.json";
import addonsData from "@/data/addons.json";
import availabilityData from "@/data/availability.json";
import seedBookingsData from "@/data/seed-bookings.json";
import reviewsData from "@/data/reviews.json";
import type {
  AvailabilityConfig,
  BookingAddon,
  BookingRecord,
  ComparisonPoint,
  GuestReview,
  VillaUnit,
} from "@/types/booking";

export const VILLA_UNITS = unitsData as VillaUnit[];
export const BOOKING_ADDONS = addonsData as BookingAddon[];
export const AVAILABILITY_CONFIG = availabilityData as AvailabilityConfig;
export const SEED_BOOKINGS = seedBookingsData as BookingRecord[];
export const GUEST_REVIEWS = reviewsData.reviews as GuestReview[];
export const DIRECT_COMPARISON = reviewsData.comparison as ComparisonPoint[];

export function getUnitById(unitId: string): VillaUnit | undefined {
  return VILLA_UNITS.find((unit) => unit.id === unitId);
}

export function getAddonsByIds(addonIds: string[]): BookingAddon[] {
  const idSet = new Set(addonIds);
  return BOOKING_ADDONS.filter((addon) => idSet.has(addon.id));
}
