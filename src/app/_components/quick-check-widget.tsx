"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  addDaysIso,
  getNightsCount,
  getTodayIso,
  getUnitRangeStatus,
  isValidDateRange,
} from "@/lib/booking-engine";
import { AVAILABILITY_CONFIG } from "@/lib/booking-data";
import { useBookings } from "../_hooks/use-bookings";
import type { VillaUnit } from "@/types/booking";
import { CalendarIcon, UsersIcon } from "./icons";

interface QuickCheckWidgetProps {
  units: VillaUnit[];
}

export function QuickCheckWidget({ units }: QuickCheckWidgetProps) {
  const router = useRouter();
  const todayIso = useMemo(() => getTodayIso(), []);
  const defaultCheckIn = useMemo(() => addDaysIso(todayIso, 2), [todayIso]);
  const defaultCheckOut = useMemo(() => addDaysIso(todayIso, 4), [todayIso]);

  const [unitId, setUnitId] = useState<string>(units[0]?.id ?? "");
  const [checkIn, setCheckIn] = useState<string>(defaultCheckIn);
  const [checkOut, setCheckOut] = useState<string>(defaultCheckOut);
  const [guests, setGuests] = useState<number>(2);
  const { bookings } = useBookings();

  const selectedUnit = units.find((u) => u.id === unitId) ?? units[0];
  const validRange = isValidDateRange(checkIn, checkOut);
  const nights = validRange ? getNightsCount(checkIn, checkOut) : 0;

  const rangeStatus = useMemo(() => {
    if (!validRange || !unitId) return null;
    return getUnitRangeStatus(
      unitId,
      checkIn,
      checkOut,
      bookings,
      AVAILABILITY_CONFIG
    );
  }, [validRange, unitId, checkIn, checkOut, bookings]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const params = new URLSearchParams({
      unit: unitId,
      checkIn,
      checkOut: validRange ? checkOut : addDaysIso(checkIn, 2),
      guests: String(guests),
    });
    router.push(`/booking?${params.toString()}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-foreground">
          Cek ketersediaan tanggal
        </p>
        {rangeStatus === "available" ? (
          <span className="inline-flex items-center rounded-full border border-status-available-border bg-status-available-bg px-3 py-1 text-xs font-medium text-status-available-fg">
            Tersedia ({nights} malam)
          </span>
        ) : rangeStatus === "limited" ? (
          <span className="inline-flex items-center rounded-full border border-status-limited-border bg-status-limited-bg px-3 py-1 text-xs font-medium text-status-limited-fg">
            Terbatas ({nights} malam)
          </span>
        ) : rangeStatus === "booked" ? (
          <span className="inline-flex items-center rounded-full border border-status-booked-border bg-status-booked-bg px-3 py-1 text-xs font-medium text-status-booked-fg">
            Tanggal terisi — pilih lain
          </span>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-12">
        <label className="flex flex-col gap-1.5 text-xs font-medium text-muted-foreground lg:col-span-4">
          <span>Pilihan Unit</span>
          <select
            value={unitId}
            onChange={(event) => {
              const nextUnitId = event.target.value;
              setUnitId(nextUnitId);
              const nextUnit = units.find((u) => u.id === nextUnitId);
              if (nextUnit && guests > nextUnit.capacity) {
                setGuests(nextUnit.capacity);
              }
            }}
            className="h-11 rounded-lg border border-input bg-background px-3 text-sm font-medium text-foreground focus-visible:border-primary"
          >
            {units.map((unit) => (
              <option key={unit.id} value={unit.id}>
                {unit.name}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5 text-xs font-medium text-muted-foreground lg:col-span-2">
          <span className="inline-flex items-center gap-1">
            <CalendarIcon className="h-3.5 w-3.5" /> Check-in
          </span>
          <input
            type="date"
            value={checkIn}
            min={todayIso}
            onChange={(event) => {
              const nextIn = event.target.value;
              setCheckIn(nextIn);
              if (nextIn && checkOut <= nextIn) {
                setCheckOut(addDaysIso(nextIn, 2));
              }
            }}
            required
            className="h-11 rounded-lg border border-input bg-background px-3 text-sm font-medium text-foreground"
          />
        </label>

        <label className="flex flex-col gap-1.5 text-xs font-medium text-muted-foreground lg:col-span-2">
          <span className="inline-flex items-center gap-1">
            <CalendarIcon className="h-3.5 w-3.5" /> Check-out
          </span>
          <input
            type="date"
            value={checkOut}
            min={addDaysIso(checkIn || todayIso, 1)}
            onChange={(event) => setCheckOut(event.target.value)}
            required
            className="h-11 rounded-lg border border-input bg-background px-3 text-sm font-medium text-foreground"
          />
        </label>

        <label className="flex flex-col gap-1.5 text-xs font-medium text-muted-foreground lg:col-span-2">
          <span className="inline-flex items-center gap-1">
            <UsersIcon className="h-3.5 w-3.5" /> Tamu
          </span>
          <select
            value={guests}
            onChange={(event) => setGuests(Number(event.target.value))}
            className="h-11 rounded-lg border border-input bg-background px-3 text-sm font-medium text-foreground"
          >
            {Array.from(
              { length: selectedUnit?.capacity ?? 4 },
              (_, i) => i + 1
            ).map((num) => (
              <option key={num} value={num}>
                {num} tamu
              </option>
            ))}
          </select>
        </label>

        <div className="flex items-end lg:col-span-2">
          <button
            type="submit"
            className="inline-flex h-11 w-full items-center justify-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            Lanjut Booking
          </button>
        </div>
      </div>
    </form>
  );
}
