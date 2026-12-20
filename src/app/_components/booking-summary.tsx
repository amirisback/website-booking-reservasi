import Image from "next/image";
import { formatDisplayDate, formatRupiah } from "@/lib/booking-engine";
import type {
  BookingAddon,
  PaymentOption,
  PriceBreakdown,
  VillaUnit,
} from "@/types/booking";

interface BookingSummaryProps {
  unit: VillaUnit;
  checkIn: string;
  checkOut: string;
  guests: number;
  selectedAddons: BookingAddon[];
  paymentOption: PaymentOption;
  pricing: PriceBreakdown | null;
}

export function BookingSummary({
  unit,
  checkIn,
  checkOut,
  guests,
  selectedAddons,
  paymentOption,
  pricing,
}: BookingSummaryProps) {
  return (
    <aside className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
      <div className="flex items-start gap-3.5 border-b border-border pb-4">
        <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-border">
          <Image
            src={unit.image}
            alt={unit.name}
            fill
            sizes="96px"
            unoptimized
            className="object-cover"
          />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-medium text-warm">{unit.categoryLabel}</p>
          <h3 className="font-serif text-lg leading-snug font-medium text-foreground">
            {unit.name}
          </h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Maks. {unit.capacity} tamu · {unit.areaSqm} m²
          </p>
        </div>
      </div>

      <dl className="space-y-2.5 border-b border-border py-4 text-sm">
        <div className="flex justify-between gap-2">
          <dt className="text-muted-foreground">Check-in</dt>
          <dd className="font-medium text-foreground">
            {checkIn ? formatDisplayDate(checkIn) : "Belum dipilih"}
          </dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-muted-foreground">Check-out</dt>
          <dd className="font-medium text-foreground">
            {checkOut ? formatDisplayDate(checkOut) : "Belum dipilih"}
          </dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-muted-foreground">Jumlah tamu</dt>
          <dd className="font-medium text-foreground">{guests} tamu</dd>
        </div>
      </dl>

      {pricing && pricing.nights > 0 ? (
        <div className="space-y-3 pt-4 text-sm">
          {pricing.weekdayNights > 0 ? (
            <div className="flex justify-between gap-2">
              <span className="text-muted-foreground">
                Weekday ({pricing.weekdayNights} malam)
              </span>
              <span className="tabular-nums text-foreground">
                {formatRupiah(pricing.weekdayNights * unit.weekdayRate)}
              </span>
            </div>
          ) : null}

          {pricing.weekendNights > 0 ? (
            <div className="flex justify-between gap-2">
              <span className="text-muted-foreground">
                Weekend ({pricing.weekendNights} malam)
              </span>
              <span className="tabular-nums text-foreground">
                {formatRupiah(pricing.weekendNights * unit.weekendRate)}
              </span>
            </div>
          ) : null}

          {selectedAddons.map((addon) => (
            <div key={addon.id} className="flex justify-between gap-2">
              <span className="truncate text-muted-foreground">
                {addon.name}
              </span>
              <span className="shrink-0 tabular-nums text-foreground">
                {formatRupiah(addon.price)}
              </span>
            </div>
          ))}

          <div className="flex justify-between gap-2 border-t border-border pt-3 text-base font-semibold">
            <span className="text-foreground">Total Tarif</span>
            <span className="tabular-nums text-foreground">
              {formatRupiah(pricing.totalAmount)}
            </span>
          </div>

          <div className="rounded-xl border border-status-available-border bg-status-available-bg px-3.5 py-2.5 text-xs text-status-available-fg">
            Hemat {formatRupiah(pricing.directSavings)} dibanding tarif OTA
            (tanpa komisi pihak ketiga).
          </div>

          <div className="space-y-1.5 rounded-xl bg-secondary/70 p-3.5 text-sm">
            <div className="flex justify-between gap-2">
              <span className="text-muted-foreground">
                {paymentOption === "dp"
                  ? `Bayar sekarang (DP ${pricing.dpPercentage}%)`
                  : "Bayar sekarang (Lunas)"}
              </span>
              <span className="font-semibold tabular-nums text-primary">
                {formatRupiah(pricing.paidAmount)}
              </span>
            </div>
            <div className="flex justify-between gap-2 text-xs">
              <span className="text-muted-foreground">Sisa saat check-in</span>
              <span className="font-medium tabular-nums text-foreground">
                {formatRupiah(pricing.remainingBalance)}
              </span>
            </div>
          </div>
        </div>
      ) : (
        <p className="pt-4 text-sm text-muted-foreground">
          Pilih tanggal check-in dan check-out pada kalender untuk melihat
          rincian tarif weekday/weekend dan nominal DP otomatis.
        </p>
      )}
    </aside>
  );
}
