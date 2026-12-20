import { describe, it, expect } from "vitest";
import {
  buildWhatsAppBookingUrl,
  calculatePriceBreakdown,
  doDateRangesOverlap,
  generateBookingCode,
  getDayAvailabilityStatus,
  getNightsCount,
  hasBookingConflict,
  isWeekendNight,
  searchBookings,
} from "../booking-engine";
import {
  AVAILABILITY_CONFIG,
  BOOKING_ADDONS,
  SEED_BOOKINGS,
  VILLA_UNITS,
} from "../booking-data";

describe("Booking Engine — Anti-Double Booking & Pricing", () => {
  const ridgeVilla = VILLA_UNITS[0];
  const floatingBreakfast = BOOKING_ADDONS[0];
  const airportPickup = BOOKING_ADDONS[2];

  it("calculates night count and detects weekend nights (Fri/Sat) accurately", () => {
    expect(getNightsCount("2026-12-24", "2026-12-27")).toBe(3);
    expect(getNightsCount("2026-12-27", "2026-12-27")).toBe(0);
    expect(isWeekendNight("2026-12-25")).toBe(true); // Friday
    expect(isWeekendNight("2026-12-26")).toBe(true); // Saturday
    expect(isWeekendNight("2026-12-24")).toBe(false); // Thursday
  });

  it("detects overlapping ranges while allowing back-to-back check-out/check-in", () => {
    expect(
      doDateRangesOverlap(
        "2026-12-24",
        "2026-12-26",
        "2026-12-25",
        "2026-12-28"
      )
    ).toBe(true);
    expect(
      doDateRangesOverlap(
        "2026-12-23",
        "2026-12-26",
        "2026-12-26",
        "2026-12-28"
      )
    ).toBe(false);
    expect(
      doDateRangesOverlap(
        "2026-12-20",
        "2026-12-23",
        "2026-12-23",
        "2026-12-26"
      )
    ).toBe(false);
  });

  it("blocks booked seed dates and maintenance dates from double booking", () => {
    // Seed booking exists for arunika-ridge-pool from 2026-12-23 to 2026-12-26
    expect(
      hasBookingConflict(
        "arunika-ridge-pool",
        "2026-12-24",
        "2026-12-27",
        SEED_BOOKINGS,
        AVAILABILITY_CONFIG
      )
    ).toBe(true);

    // Same-day check-in after check-out (2026-12-26) is allowed
    expect(
      hasBookingConflict(
        "arunika-ridge-pool",
        "2026-12-26",
        "2026-12-28",
        SEED_BOOKINGS,
        AVAILABILITY_CONFIG
      )
    ).toBe(false);

    // Maintenance block exists for arunika-ridge-pool from 2027-01-12 to 2027-01-14
    expect(
      hasBookingConflict(
        "arunika-ridge-pool",
        "2027-01-11",
        "2027-01-13",
        SEED_BOOKINGS,
        AVAILABILITY_CONFIG
      )
    ).toBe(true);
  });

  it("returns accurate availability statuses (available, limited, booked)", () => {
    expect(
      getDayAvailabilityStatus(
        "arunika-ridge-pool",
        "2026-12-24",
        SEED_BOOKINGS,
        AVAILABILITY_CONFIG
      )
    ).toBe("booked");

    expect(
      getDayAvailabilityStatus(
        "sawah-garden-suite",
        "2026-12-25",
        SEED_BOOKINGS,
        AVAILABILITY_CONFIG
      )
    ).toBe("limited");

    expect(
      getDayAvailabilityStatus(
        "teak-family-residence",
        "2026-12-22",
        SEED_BOOKINGS,
        AVAILABILITY_CONFIG
      )
    ).toBe("available");
  });

  it("computes weekday/weekend rates, add-ons, OTA savings, and DP 40% vs full payment", () => {
    const dpBreakdown = calculatePriceBreakdown(
      ridgeVilla,
      "2026-12-24", // Thu (weekday)
      "2026-12-27", // Sun -> nights: Thu, Fri, Sat (1 weekday, 2 weekend)
      [floatingBreakfast, airportPickup],
      "dp",
      40
    );

    expect(dpBreakdown.nights).toBe(3);
    expect(dpBreakdown.weekdayNights).toBe(1);
    expect(dpBreakdown.weekendNights).toBe(2);
    expect(dpBreakdown.accommodationSubtotal).toBe(1850000 + 2250000 + 2250000);
    expect(dpBreakdown.addonsSubtotal).toBe(320000 + 480000);
    expect(dpBreakdown.totalAmount).toBe(7150000);
    expect(dpBreakdown.dpAmount).toBe(2860000);
    expect(dpBreakdown.paidAmount).toBe(2860000);
    expect(dpBreakdown.remainingBalance).toBe(4290000);
    expect(dpBreakdown.directSavings).toBeGreaterThan(0);

    const fullBreakdown = calculatePriceBreakdown(
      ridgeVilla,
      "2026-12-24",
      "2026-12-27",
      [floatingBreakfast, airportPickup],
      "full",
      40
    );
    expect(fullBreakdown.paidAmount).toBe(7150000);
    expect(fullBreakdown.remainingBalance).toBe(0);
  });

  it("generates unique ARU booking codes and searches by code or phone", () => {
    const code = generateBookingCode(SEED_BOOKINGS.map((b) => b.code));
    expect(code).toMatch(/^ARU-\d{4}-\d{4}$/);
    expect(SEED_BOOKINGS.some((b) => b.code === code)).toBe(false);

    const byCode = searchBookings(SEED_BOOKINGS, "aru-2026-8412");
    expect(byCode.length).toBe(1);
    expect(byCode[0]?.guest.fullName).toBe("Nadia Prameswari");

    const byPhone = searchBookings(SEED_BOOKINGS, "0819-8765-4321");
    expect(byPhone.length).toBe(1);
    expect(byPhone[0]?.code).toBe("ARU-2026-9054");

    expect(searchBookings(SEED_BOOKINGS, "UNKNOWN-9999")).toHaveLength(0);
  });

  it("builds a valid WhatsApp confirmation link containing booking code", () => {
    const url = buildWhatsAppBookingUrl(
      SEED_BOOKINGS[0],
      AVAILABILITY_CONFIG.whatsappNumber
    );
    expect(url).toContain("https://wa.me/6281238904512?text=");
    expect(decodeURIComponent(url)).toContain("ARU-2026-8412");
    expect(decodeURIComponent(url)).toContain("Arunika Ridge Pool Villa");
  });
});
