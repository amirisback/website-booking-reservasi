"use client";

import Link from "next/link";
import {
  buildWhatsAppBookingUrl,
  formatDisplayDate,
  formatRupiah,
} from "@/lib/booking-engine";
import { AVAILABILITY_CONFIG } from "@/lib/booking-data";
import { findBookingByCode } from "@/lib/booking-storage";
import { useBookings } from "../../_hooks/use-bookings";
import type { BookingRecord } from "@/types/booking";
import {
  CheckIcon,
  ClockIcon,
  MapPinIcon,
  MessageIcon,
  PrinterIcon,
} from "../../_components/icons";

interface ConfirmationClientProps {
  code: string;
  initialBooking?: BookingRecord;
}

export function ConfirmationClient({
  code,
  initialBooking,
}: ConfirmationClientProps) {
  const { bookings, isHydrated } = useBookings();
  const booking = findBookingByCode(code, bookings) ?? initialBooking;
  const hydrated = isHydrated || Boolean(initialBooking);

  if (!hydrated) {
    return (
      <div className="rounded-2xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
        Memuat detail reservasi...
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="rounded-2xl border border-border bg-card p-8 text-center sm:p-12">
        <p className="font-mono text-sm text-muted-foreground">{code}</p>
        <h1 className="mt-2 font-serif text-2xl font-medium text-foreground">
          Kode reservasi tidak ditemukan
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
          Pastikan kode booking sudah benar atau reservasi dibuat pada browser
          ini. Anda dapat mencarinya menggunakan nomor HP pemesan.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/cek-booking"
            className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground"
          >
            Cek Status Booking
          </Link>
          <Link
            href="/booking"
            className="inline-flex h-11 items-center justify-center rounded-full border border-border bg-card px-6 text-sm font-medium text-foreground"
          >
            Buat Reservasi Baru
          </Link>
        </div>
      </div>
    );
  }

  const whatsappUrl = buildWhatsAppBookingUrl(
    booking,
    AVAILABILITY_CONFIG.whatsappNumber
  );

  return (
    <div className="space-y-6">
      <div className="print-card overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
        {/* Top confirmation banner */}
        <div className="flex flex-col justify-between gap-4 border-b border-border bg-primary px-6 py-7 text-primary-foreground sm:flex-row sm:items-center sm:px-8">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium opacity-90">
              <CheckIcon className="h-4 w-4" />
              Reservasi Terkonfirmasi
            </span>
            <h1 className="font-serif text-2xl font-medium tracking-tight sm:text-3xl">
              {booking.unitName}
            </h1>
          </div>
          <div className="rounded-2xl bg-primary-foreground/15 px-4 py-3 text-left sm:text-right">
            <p className="text-xs opacity-85">Kode Booking</p>
            <p className="font-mono text-xl font-semibold tracking-wide">
              {booking.code}
            </p>
          </div>
        </div>

        {/* Body */}
        <div className="grid grid-cols-1 gap-8 p-6 sm:p-8 md:grid-cols-12">
          <div className="space-y-6 md:col-span-7">
            <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-border bg-background p-4">
                <dt className="text-xs text-muted-foreground">Check-in</dt>
                <dd className="mt-1 font-medium text-foreground">
                  {formatDisplayDate(booking.checkIn)}
                </dd>
                <dd className="text-xs text-muted-foreground">
                  Slot {booking.checkInSlot}
                </dd>
              </div>
              <div className="rounded-xl border border-border bg-background p-4">
                <dt className="text-xs text-muted-foreground">Check-out</dt>
                <dd className="mt-1 font-medium text-foreground">
                  {formatDisplayDate(booking.checkOut)}
                </dd>
                <dd className="text-xs text-muted-foreground">
                  Slot {booking.checkOutSlot}
                </dd>
              </div>
              <div className="rounded-xl border border-border bg-background p-4">
                <dt className="text-xs text-muted-foreground">Tamu Pemesan</dt>
                <dd className="mt-1 font-medium text-foreground">
                  {booking.guest.fullName}
                </dd>
                <dd className="text-xs text-muted-foreground">
                  {booking.guest.phone}
                </dd>
              </div>
              <div className="rounded-xl border border-border bg-background p-4">
                <dt className="text-xs text-muted-foreground">
                  Durasi & Kapasitas
                </dt>
                <dd className="mt-1 font-medium text-foreground">
                  {booking.nights} malam · {booking.guests} tamu
                </dd>
                <dd className="text-xs text-muted-foreground">
                  {booking.guest.email}
                </dd>
              </div>
            </dl>

            {booking.addonNames.length > 0 ? (
              <div>
                <h2 className="text-sm font-semibold text-foreground">
                  Add-on Terpilih
                </h2>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {booking.addonNames.map((name) => (
                    <li
                      key={name}
                      className="rounded-full border border-border bg-secondary px-3 py-1 text-xs font-medium text-foreground"
                    >
                      {name}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {booking.guest.specialRequest ? (
              <div className="rounded-xl bg-secondary/50 p-4 text-sm">
                <p className="text-xs font-medium text-muted-foreground">
                  Permintaan khusus
                </p>
                <p className="mt-1 text-foreground">
                  {booking.guest.specialRequest}
                </p>
              </div>
            ) : null}

            <div className="space-y-2.5 border-t border-border pt-5">
              <h2 className="text-sm font-semibold text-foreground">
                Instruksi Check-in
              </h2>
              <p className="flex items-start gap-2 text-sm text-muted-foreground">
                <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>
                  Jl. Raya Sanggingan No. 28, Kedewatan, Ubud, Gianyar, Bali
                  80571 (tersedia parkir privat di halaman depan).
                </span>
              </p>
              <p className="flex items-start gap-2 text-sm text-muted-foreground">
                <ClockIcon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>
                  Tunjukkan kode booking <strong>{booking.code}</strong> serta
                  identitas diri (KTP/Paspor) di meja resepsionis.
                </span>
              </p>
            </div>
          </div>

          <div className="space-y-4 rounded-2xl border border-border bg-secondary/40 p-5 md:col-span-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-foreground">
                Ringkasan Pembayaran
              </h2>
              <span
                className={`rounded-full px-3 py-1 text-xs font-medium ${
                  booking.paymentStatus === "fully_paid"
                    ? "border border-status-available-border bg-status-available-bg text-status-available-fg"
                    : "border border-status-limited-border bg-status-limited-bg text-status-limited-fg"
                }`}
              >
                {booking.paymentStatus === "fully_paid"
                  ? "Lunas"
                  : `DP ${booking.pricing.dpPercentage}%`}
              </span>
            </div>

            <dl className="space-y-2.5 text-sm">
              <div className="flex justify-between gap-2">
                <dt className="text-muted-foreground">
                  Akomodasi ({booking.nights} malam)
                </dt>
                <dd className="tabular-nums text-foreground">
                  {formatRupiah(booking.pricing.accommodationSubtotal)}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-muted-foreground">Add-on</dt>
                <dd className="tabular-nums text-foreground">
                  {formatRupiah(booking.pricing.addonsSubtotal)}
                </dd>
              </div>
              <div className="flex justify-between gap-2 border-t border-border pt-2.5 text-base font-semibold">
                <dt className="text-foreground">Total Reservasi</dt>
                <dd className="tabular-nums text-foreground">
                  {formatRupiah(booking.pricing.totalAmount)}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-muted-foreground">Telah Dibayar</dt>
                <dd className="font-semibold tabular-nums text-primary">
                  {formatRupiah(booking.pricing.paidAmount)}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-muted-foreground">Sisa saat Check-in</dt>
                <dd className="font-semibold tabular-nums text-foreground">
                  {formatRupiah(booking.pricing.remainingBalance)}
                </dd>
              </div>
            </dl>

            <div className="rounded-xl border border-status-available-border bg-status-available-bg px-3.5 py-2.5 text-xs text-status-available-fg">
              Tanggal menginap Anda sudah terkunci di kalender. Hemat{" "}
              {formatRupiah(booking.pricing.directSavings)} dibanding tarif OTA.
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-border bg-card px-5 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
          >
            <PrinterIcon className="h-4 w-4" />
            Cetak / Simpan Tiket
          </button>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            <MessageIcon className="h-4 w-4" />
            Kirim ke WhatsApp
          </a>
        </div>

        <Link
          href="/cek-booking"
          className="text-sm font-medium text-primary hover:underline"
        >
          Cek status reservasi lain
        </Link>
      </div>
    </div>
  );
}
