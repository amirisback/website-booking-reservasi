import type {
  AvailabilityConfig,
  BookingAddon,
  BookingRecord,
  DayAvailabilityStatus,
  NightRateItem,
  PaymentOption,
  PriceBreakdown,
  VillaUnit,
} from "@/types/booking";

const MS_PER_DAY = 86_400_000;

/**
 * Parse YYYY-MM-DD strictly in UTC midnight to prevent timezone drift.
 */
export function parseIsoDate(dateStr: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) {
    throw new Error(`Invalid ISO date string: ${dateStr}`);
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    throw new Error(`Non-existent calendar date: ${dateStr}`);
  }
  return date;
}

export function formatIsoDate(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function addDaysIso(dateStr: string, days: number): string {
  const base = parseIsoDate(dateStr);
  return formatIsoDate(new Date(base.getTime() + days * MS_PER_DAY));
}

export function getTodayIso(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function isValidDateRange(checkIn: string, checkOut: string): boolean {
  try {
    const start = parseIsoDate(checkIn);
    const end = parseIsoDate(checkOut);
    return end.getTime() > start.getTime();
  } catch {
    return false;
  }
}

export function getNightsCount(checkIn: string, checkOut: string): number {
  if (!isValidDateRange(checkIn, checkOut)) return 0;
  const start = parseIsoDate(checkIn);
  const end = parseIsoDate(checkOut);
  return Math.round((end.getTime() - start.getTime()) / MS_PER_DAY);
}

/**
 * Returns every occupied night date (check-in inclusive, check-out exclusive).
 */
export function enumerateStayNights(
  checkIn: string,
  checkOut: string
): string[] {
  const nights = getNightsCount(checkIn, checkOut);
  const dates: string[] = [];
  for (let i = 0; i < nights; i += 1) {
    dates.push(addDaysIso(checkIn, i));
  }
  return dates;
}

/**
 * Weekend pricing applies to Friday (5) and Saturday (6) nights.
 */
export function isWeekendNight(dateStr: string): boolean {
  const day = parseIsoDate(dateStr).getUTCDay();
  return day === 5 || day === 6;
}

/**
 * Half-open interval overlap check [startA, endA) vs [startB, endB).
 * Back-to-back checkout/check-in on the same date is ALLOWED.
 */
export function doDateRangesOverlap(
  startA: string,
  endA: string,
  startB: string,
  endB: string
): boolean {
  if (!isValidDateRange(startA, endA) || !isValidDateRange(startB, endB)) {
    return false;
  }
  return startA < endB && startB < endA;
}

export function isDateBookedForUnit(
  unitId: string,
  dateStr: string,
  bookings: BookingRecord[],
  config: AvailabilityConfig
): boolean {
  const hasBooking = bookings.some(
    (b) => b.unitId === unitId && b.checkIn <= dateStr && dateStr < b.checkOut
  );
  if (hasBooking) return true;

  return config.maintenanceBlocks.some(
    (block) =>
      block.unitId === unitId &&
      block.checkIn <= dateStr &&
      dateStr < block.checkOut
  );
}

export function hasBookingConflict(
  unitId: string,
  checkIn: string,
  checkOut: string,
  bookings: BookingRecord[],
  config: AvailabilityConfig
): boolean {
  if (!isValidDateRange(checkIn, checkOut)) return true;

  const conflictsWithBooking = bookings.some(
    (b) =>
      b.unitId === unitId &&
      doDateRangesOverlap(checkIn, checkOut, b.checkIn, b.checkOut)
  );
  if (conflictsWithBooking) return true;

  return config.maintenanceBlocks.some(
    (block) =>
      block.unitId === unitId &&
      doDateRangesOverlap(checkIn, checkOut, block.checkIn, block.checkOut)
  );
}

export function getDayAvailabilityStatus(
  unitId: string,
  dateStr: string,
  bookings: BookingRecord[],
  config: AvailabilityConfig
): DayAvailabilityStatus {
  if (isDateBookedForUnit(unitId, dateStr, bookings, config)) {
    return "booked";
  }

  const isLimitedDate = config.limitedDates.some((d) => d.date === dateStr);
  if (isLimitedDate) return "limited";

  // High-demand signal if another unit is already booked on the same night
  const otherUnitsBookedCount = new Set(
    bookings
      .filter(
        (b) =>
          b.unitId !== unitId && b.checkIn <= dateStr && dateStr < b.checkOut
      )
      .map((b) => b.unitId)
  ).size;

  if (otherUnitsBookedCount >= 1 && isWeekendNight(dateStr)) {
    return "limited";
  }

  return "available";
}

export function getUnitRangeStatus(
  unitId: string,
  checkIn: string,
  checkOut: string,
  bookings: BookingRecord[],
  config: AvailabilityConfig
): DayAvailabilityStatus {
  if (!isValidDateRange(checkIn, checkOut)) return "available";
  const nights = enumerateStayNights(checkIn, checkOut);
  let hasLimited = false;
  for (const night of nights) {
    const status = getDayAvailabilityStatus(unitId, night, bookings, config);
    if (status === "booked") return "booked";
    if (status === "limited") hasLimited = true;
  }
  return hasLimited ? "limited" : "available";
}

export function calculatePriceBreakdown(
  unit: VillaUnit,
  checkIn: string,
  checkOut: string,
  addons: BookingAddon[],
  paymentOption: PaymentOption,
  dpPercentage: number
): PriceBreakdown {
  const stayNights = enumerateStayNights(checkIn, checkOut);
  const nightlyRates: NightRateItem[] = stayNights.map((date) => {
    const weekend = isWeekendNight(date);
    return {
      date,
      isWeekend: weekend,
      rate: weekend ? unit.weekendRate : unit.weekdayRate,
    };
  });

  const weekdayNights = nightlyRates.filter((item) => !item.isWeekend).length;
  const weekendNights = nightlyRates.filter((item) => item.isWeekend).length;
  const accommodationSubtotal = nightlyRates.reduce(
    (sum, item) => sum + item.rate,
    0
  );
  const addonsSubtotal = addons.reduce((sum, addon) => sum + addon.price, 0);
  const totalAmount = accommodationSubtotal + addonsSubtotal;
  const otaEstimate = unit.otaRate * stayNights.length + addonsSubtotal;
  const directSavings = Math.max(0, otaEstimate - totalAmount);
  const dpAmount = Math.round((totalAmount * dpPercentage) / 100);
  const paidAmount = paymentOption === "dp" ? dpAmount : totalAmount;
  const remainingBalance = Math.max(0, totalAmount - paidAmount);

  return {
    nights: stayNights.length,
    weekdayNights,
    weekendNights,
    nightlyRates,
    accommodationSubtotal,
    addonsSubtotal,
    totalAmount,
    otaEstimate,
    directSavings,
    dpPercentage,
    dpAmount,
    paidAmount,
    remainingBalance,
  };
}

export function generateBookingCode(existingCodes: string[]): string {
  const year = new Date().getFullYear();
  const existingSet = new Set(
    existingCodes.map((code) => code.trim().toUpperCase())
  );

  for (let attempt = 0; attempt < 50; attempt += 1) {
    const randomPart = String(Math.floor(1000 + Math.random() * 9000));
    const candidate = `ARU-${year}-${randomPart}`;
    if (!existingSet.has(candidate)) {
      return candidate;
    }
  }

  const fallback = String(Date.now()).slice(-4);
  return `ARU-${year}-${fallback}`;
}

export function normalizePhoneDigits(phone: string): string {
  return phone.replace(/\D/g, "");
}

export function searchBookings(
  bookings: BookingRecord[],
  rawQuery: string
): BookingRecord[] {
  const query = rawQuery.trim();
  if (!query) return [];

  const upperQuery = query.toUpperCase();
  const digitsQuery = normalizePhoneDigits(query);

  return bookings.filter((booking) => {
    const matchesCode = booking.code.toUpperCase().includes(upperQuery);
    const phoneDigits = normalizePhoneDigits(booking.guest.phone);
    const matchesPhone =
      digitsQuery.length >= 4 && phoneDigits.includes(digitsQuery);
    return matchesCode || matchesPhone;
  });
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDisplayDate(
  dateStr: string,
  locale: "id" | "en" = "id"
): string {
  try {
    const date = parseIsoDate(dateStr);
    return new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }).format(date);
  } catch {
    return dateStr;
  }
}

export function buildWhatsAppBookingUrl(
  booking: BookingRecord,
  whatsappNumber: string
): string {
  const statusLabel =
    booking.paymentStatus === "fully_paid"
      ? "LUNAS"
      : `DP ${booking.pricing.dpPercentage}% Terbayar`;

  const lines = [
    `Halo Villa Arunika Ubud, berikut bukti reservasi langsung saya:`,
    ``,
    `Kode Booking: ${booking.code}`,
    `Unit: ${booking.unitName}`,
    `Check-in: ${formatDisplayDate(booking.checkIn)} (${booking.checkInSlot})`,
    `Check-out: ${formatDisplayDate(booking.checkOut)} (${booking.checkOutSlot})`,
    `Durasi & Tamu: ${booking.nights} malam, ${booking.guests} tamu`,
    `Nama Tamu: ${booking.guest.fullName}`,
    `No. HP: ${booking.guest.phone}`,
    booking.addonNames.length > 0
      ? `Add-on: ${booking.addonNames.join(", ")}`
      : `Add-on: Tanpa tambahan`,
    `Status Pembayaran: ${statusLabel}`,
    `Total: ${formatRupiah(booking.pricing.totalAmount)}`,
    booking.pricing.remainingBalance > 0
      ? `Sisa Pelunasan saat Check-in: ${formatRupiah(booking.pricing.remainingBalance)}`
      : `Sisa Pelunasan: Rp0`,
  ];

  const cleanNumber = whatsappNumber.replace(/\D/g, "");
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(lines.join("\n"))}`;
}

export function getMonthCalendarDays(
  year: number,
  monthIndex: number
): (string | null)[] {
  const firstDay = new Date(Date.UTC(year, monthIndex, 1));
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  // Monday-first grid (0 = Monday, 6 = Sunday)
  const startOffset = (firstDay.getUTCDay() + 6) % 7;

  const cells: (string | null)[] = [];
  for (let i = 0; i < startOffset; i += 1) {
    cells.push(null);
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(formatIsoDate(new Date(Date.UTC(year, monthIndex, day))));
  }
  return cells;
}
