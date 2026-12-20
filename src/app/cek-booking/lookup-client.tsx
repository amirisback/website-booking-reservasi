"use client";

import { useState } from "react";
import Link from "next/link";
import {
  formatDisplayDate,
  formatRupiah,
  searchBookings,
} from "@/lib/booking-engine";
import { useBookings } from "../_hooks/use-bookings";
import type { BookingRecord } from "@/types/booking";
import { ArrowRightIcon, SearchIcon } from "../_components/icons";

export function LookupClient() {
  const [query, setQuery] = useState<string>("");
  const [submittedQuery, setSubmittedQuery] = useState<string>("");
  const { bookings: allBookings } = useBookings();
  const [results, setResults] = useState<BookingRecord[]>([]);

  const runSearch = (raw: string) => {
    setQuery(raw);
    setSubmittedQuery(raw.trim());
    setResults(searchBookings(allBookings, raw));
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    runSearch(query);
  };

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:p-6"
      >
        <div className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Contoh: ARU-2026-8412 atau 081234567890"
            aria-label="Kode booking atau nomor HP"
            className="h-12 w-full rounded-xl border border-input bg-background pr-4 pl-10 text-sm text-foreground"
          />
        </div>
        <button
          type="submit"
          className="inline-flex h-12 shrink-0 items-center justify-center rounded-full bg-primary px-7 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
        >
          Cari Reservasi
        </button>
      </form>

      {/* Quick try codes */}
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <span>Coba kode contoh:</span>
        {allBookings.slice(0, 4).map((item) => (
          <button
            key={item.code}
            type="button"
            onClick={() => runSearch(item.code)}
            className="rounded-full border border-border bg-secondary px-3 py-1 font-mono text-foreground transition-colors hover:border-primary"
          >
            {item.code}
          </button>
        ))}
      </div>

      {/* Results */}
      {submittedQuery ? (
        results.length > 0 ? (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Ditemukan <strong>{results.length}</strong> reservasi untuk{" "}
              <span className="font-mono text-foreground">
                {submittedQuery}
              </span>
              .
            </p>
            {results.map((booking) => (
              <article
                key={booking.code}
                className="flex flex-col justify-between gap-5 rounded-2xl border border-border bg-card p-6 sm:flex-row sm:items-center"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-sm font-semibold text-primary">
                      {booking.code}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        booking.paymentStatus === "fully_paid"
                          ? "border border-status-available-border bg-status-available-bg text-status-available-fg"
                          : "border border-status-limited-border bg-status-limited-bg text-status-limited-fg"
                      }`}
                    >
                      {booking.paymentStatus === "fully_paid"
                        ? "Lunas"
                        : `DP ${booking.pricing.dpPercentage}%`}
                    </span>
                    {booking.source === "local" ? (
                      <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs text-muted-foreground">
                        Reservasi baru
                      </span>
                    ) : null}
                  </div>
                  <h2 className="font-serif text-xl font-medium text-foreground">
                    {booking.unitName}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    {formatDisplayDate(booking.checkIn)} –{" "}
                    {formatDisplayDate(booking.checkOut)} ({booking.nights}{" "}
                    malam) · {booking.guest.fullName}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Total {formatRupiah(booking.pricing.totalAmount)} · Sisa
                    check-in{" "}
                    <strong className="text-foreground">
                      {formatRupiah(booking.pricing.remainingBalance)}
                    </strong>
                  </p>
                </div>

                <Link
                  href={`/konfirmasi/${encodeURIComponent(booking.code)}`}
                  className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
                >
                  Lihat Tiket
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-border bg-card p-8 text-center">
            <h2 className="font-serif text-xl font-medium text-foreground">
              Reservasi tidak ditemukan
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Tidak ada data cocok untuk &ldquo;{submittedQuery}&rdquo;. Periksa
              kembali kode booking atau nomor HP yang digunakan saat reservasi.
            </p>
          </div>
        )
      ) : (
        <div className="rounded-2xl border border-dashed border-border bg-secondary/25 p-8 text-center text-sm text-muted-foreground">
          Masukkan kode booking atau nomor HP pemesan untuk menampilkan status
          DP, sisa pelunasan, dan tiket digital Anda.
        </div>
      )}
    </div>
  );
}
