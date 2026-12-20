export type UnitCategory = "villa" | "suite" | "retreat";

export type DayAvailabilityStatus = "available" | "limited" | "booked";

export type PaymentOption = "dp" | "full";

export type BookingPaymentStatus = "dp_paid" | "fully_paid";

export interface VillaUnit {
  id: string;
  slug: string;
  name: string;
  category: UnitCategory;
  categoryLabel: string;
  tagline: string;
  description: string;
  image: string;
  gallery: string[];
  capacity: number;
  bedrooms: number;
  areaSqm: number;
  minNights: number;
  durationLabel: string;
  weekdayRate: number;
  weekendRate: number;
  otaRate: number;
  checkInSlot: string;
  checkOutSlot: string;
  facilities: string[];
  featured: boolean;
}

export interface BookingAddon {
  id: string;
  name: string;
  description: string;
  price: number;
  unitLabel: string;
  duration: string;
  category: "spa" | "dining" | "transport" | "wellness";
}

export interface AvailabilityConfig {
  dpPercentage: number;
  currency: string;
  whatsappNumber: string;
  checkInSlots: string[];
  checkOutSlots: string[];
  maintenanceBlocks: {
    unitId: string;
    checkIn: string;
    checkOut: string;
    reason: string;
  }[];
  limitedDates: {
    date: string;
    note: string;
  }[];
}

export interface GuestInfo {
  fullName: string;
  email: string;
  phone: string;
  originCity: string;
  specialRequest: string;
}

export interface BookingRecord {
  code: string;
  unitId: string;
  unitName: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  guests: number;
  checkInSlot: string;
  checkOutSlot: string;
  addonIds: string[];
  addonNames: string[];
  guest: GuestInfo;
  paymentOption: PaymentOption;
  paymentStatus: BookingPaymentStatus;
  pricing: PriceBreakdown;
  createdAt: string;
  source: "seed" | "local";
}

export interface NightRateItem {
  date: string;
  isWeekend: boolean;
  rate: number;
}

export interface PriceBreakdown {
  nights: number;
  weekdayNights: number;
  weekendNights: number;
  nightlyRates: NightRateItem[];
  accommodationSubtotal: number;
  addonsSubtotal: number;
  totalAmount: number;
  otaEstimate: number;
  directSavings: number;
  dpPercentage: number;
  dpAmount: number;
  paidAmount: number;
  remainingBalance: number;
}

export interface GuestReview {
  id: string;
  name: string;
  origin: string;
  unitName: string;
  stayMonth: string;
  rating: number;
  quote: string;
}

export interface ComparisonPoint {
  id: string;
  label: string;
  directValue: string;
  otaValue: string;
}
