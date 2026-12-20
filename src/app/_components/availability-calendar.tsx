"use client";

import { useMemo, useState } from "react";
import {
  getDayAvailabilityStatus,
  getMonthCalendarDays,
  getTodayIso,
  hasBookingConflict,
  parseIsoDate,
} from "@/lib/booking-engine";
import type { AvailabilityConfig, BookingRecord } from "@/types/booking";
import { ChevronLeftIcon, ChevronRightIcon } from "./icons";

const WEEKDAY_LABELS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

const MONTH_NAMES_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

interface AvailabilityCalendarProps {
  unitId: string;
  checkIn: string;
  checkOut: string;
  bookings: BookingRecord[];
  config: AvailabilityConfig;
  onSelectRange: (nextCheckIn: string, nextCheckOut: string) => void;
  onConflictWarning: (message: string | null) => void;
}

export function AvailabilityCalendar({
  unitId,
  checkIn,
  checkOut,
  bookings,
  config,
  onSelectRange,
  onConflictWarning,
}: AvailabilityCalendarProps) {
  const todayIso = useMemo(() => getTodayIso(), []);
  const initialDate = useMemo(() => {
    try {
      return checkIn ? parseIsoDate(checkIn) : parseIsoDate(todayIso);
    } catch {
      return parseIsoDate(todayIso);
    }
  }, [checkIn, todayIso]);

  const [viewYear, setViewYear] = useState<number>(
    initialDate.getUTCFullYear()
  );
  const [viewMonth, setViewMonth] = useState<number>(initialDate.getUTCMonth());

  const cells = useMemo(
    () => getMonthCalendarDays(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleDayClick = (dateStr: string) => {
    if (dateStr < todayIso) return;
    const dayStatus = getDayAvailabilityStatus(
      unitId,
      dateStr,
      bookings,
      config
    );

    // If no check-in yet, or both dates are already picked, start a new range
    if (!checkIn || (checkIn && checkOut) || dateStr <= checkIn) {
      if (dayStatus === "booked") {
        onConflictWarning(
          "Tanggal tersebut sudah terisi untuk unit ini. Silakan pilih tanggal lain."
        );
        return;
      }
      onConflictWarning(null);
      onSelectRange(dateStr, "");
      return;
    }

    // Attempting to choose check-out date
    const conflicts = hasBookingConflict(
      unitId,
      checkIn,
      dateStr,
      bookings,
      config
    );
    if (conflicts) {
      onConflictWarning(
        "Rentang tanggal melewati jadwal yang sudah terpesan. Pilih tanggal check-out lebih awal agar tidak terjadi double booking."
      );
      return;
    }

    onConflictWarning(null);
    onSelectRange(checkIn, dateStr);
  };

  const isInSelectedRange = (dateStr: string): boolean => {
    if (!checkIn || !checkOut) return false;
    return dateStr > checkIn && dateStr < checkOut;
  };

  const isCheckoutCandidateAfterBookedNight = (dateStr: string): boolean => {
    if (!checkIn || checkOut || dateStr <= checkIn) return false;
    return !hasBookingConflict(unitId, checkIn, dateStr, bookings, config);
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-4 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h3 className="font-serif text-xl font-medium text-foreground">
            {MONTH_NAMES_ID[viewMonth]} {viewYear}
          </h3>
          <p className="text-xs text-muted-foreground">
            {checkIn && !checkOut
              ? "Pilih tanggal check-out pada hari kosong berikutnya."
              : "Pilih tanggal check-in lalu tanggal check-out."}
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handlePrevMonth}
            aria-label="Bulan sebelumnya"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-secondary"
          >
            <ChevronLeftIcon className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleNextMonth}
            aria-label="Bulan berikutnya"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-secondary"
          >
            <ChevronRightIcon className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mb-2 grid grid-cols-7 gap-1 text-center text-xs font-medium text-muted-foreground">
        {WEEKDAY_LABELS.map((label) => (
          <div key={label} className="py-1">
            {label}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {cells.map((dateStr, index) => {
          if (!dateStr) {
            return <div key={`empty-${index}`} className="h-11 sm:h-12" />;
          }

          const dayNum = Number(dateStr.slice(-2));
          const isPast = dateStr < todayIso;
          const status = getDayAvailabilityStatus(
            unitId,
            dateStr,
            bookings,
            config
          );
          const isStart = dateStr === checkIn;
          const isEnd = dateStr === checkOut;
          const inRange = isInSelectedRange(dateStr);
          const allowAsCheckout =
            status === "booked" && isCheckoutCandidateAfterBookedNight(dateStr);
          const disabled = isPast || (status === "booked" && !allowAsCheckout);

          let styleClasses =
            "border-status-available-border bg-status-available-bg text-status-available-fg hover:border-primary";

          if (isPast) {
            styleClasses =
              "border-transparent bg-muted/40 text-muted-foreground/50 cursor-not-allowed";
          } else if (isStart || isEnd) {
            styleClasses =
              "border-primary bg-primary text-primary-foreground font-semibold";
          } else if (inRange) {
            styleClasses =
              "border-primary/40 bg-secondary text-foreground font-medium";
          } else if (status === "booked" && !allowAsCheckout) {
            styleClasses =
              "border-status-booked-border bg-status-booked-bg text-status-booked-fg cursor-not-allowed line-through opacity-80";
          } else if (status === "limited") {
            styleClasses =
              "border-status-limited-border bg-status-limited-bg text-status-limited-fg hover:border-warm";
          }

          const statusLabel = isPast
            ? "Lewat"
            : allowAsCheckout
              ? "Boleh check-out"
              : status === "booked"
                ? "Penuh"
                : status === "limited"
                  ? "Terbatas"
                  : "Tersedia";

          return (
            <button
              key={dateStr}
              type="button"
              disabled={disabled}
              onClick={() => handleDayClick(dateStr)}
              aria-label={`${dayNum} ${MONTH_NAMES_ID[viewMonth]} ${viewYear} — ${statusLabel}`}
              aria-pressed={isStart || isEnd || inRange}
              className={`flex h-11 flex-col items-center justify-center rounded-lg border text-sm tabular-nums transition-colors sm:h-12 ${styleClasses}`}
            >
              <span>{dayNum}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border pt-4 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-2">
          <span className="h-3 w-3 rounded border border-status-available-border bg-status-available-bg" />
          Tersedia
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-3 w-3 rounded border border-status-limited-border bg-status-limited-bg" />
          Terbatas (high demand)
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-3 w-3 rounded border border-status-booked-border bg-status-booked-bg" />
          Penuh / Terkunci
        </span>
      </div>
    </div>
  );
}
