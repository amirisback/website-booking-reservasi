"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AVAILABILITY_CONFIG } from "@/lib/booking-data";
import {
  addDaysIso,
  formatRupiah,
  getTodayIso,
  getUnitRangeStatus,
} from "@/lib/booking-engine";
import { useBookings } from "../_hooks/use-bookings";
import type { BookingAddon, UnitCategory, VillaUnit } from "@/types/booking";
import {
  BedIcon,
  CheckIcon,
  ClockIcon,
  MaximizeIcon,
  UsersIcon,
} from "../_components/icons";

interface ServicesCatalogProps {
  units: VillaUnit[];
  addons: BookingAddon[];
}

type CategoryFilter = "all" | UnitCategory;

const FILTER_OPTIONS: { id: CategoryFilter; label: string }[] = [
  { id: "all", label: "Semua" },
  { id: "villa", label: "Villa Privat" },
  { id: "suite", label: "Suite Taman" },
  { id: "retreat", label: "Paket Retreat" },
];

export function ServicesCatalog({ units, addons }: ServicesCatalogProps) {
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>("all");
  const { bookings } = useBookings();

  const previewWindow = useMemo(() => {
    const start = addDaysIso(getTodayIso(), 2);
    const end = addDaysIso(start, 2);
    return { start, end };
  }, []);

  const filteredUnits = useMemo(() => {
    if (activeCategory === "all") return units;
    return units.filter((unit) => unit.category === activeCategory);
  }, [units, activeCategory]);

  return (
    <div className="space-y-14">
      {/* Category Filter */}
      <div
        role="tablist"
        aria-label="Filter kategori unit"
        className="flex flex-wrap gap-2"
      >
        {FILTER_OPTIONS.map((option) => {
          const active = activeCategory === option.id;
          return (
            <button
              key={option.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveCategory(option.id)}
              className={`h-10 rounded-full px-5 text-sm font-medium transition-colors ${
                active
                  ? "bg-primary text-primary-foreground"
                  : "border border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      {/* Units List */}
      <div className="space-y-6">
        {filteredUnits.map((unit) => {
          const status = getUnitRangeStatus(
            unit.id,
            previewWindow.start,
            previewWindow.end,
            bookings,
            AVAILABILITY_CONFIG
          );

          const statusMeta =
            status === "available"
              ? {
                  label: "Tersedia minggu ini",
                  classes:
                    "border-status-available-border bg-status-available-bg text-status-available-fg",
                }
              : status === "limited"
                ? {
                    label: "Ketersediaan terbatas",
                    classes:
                      "border-status-limited-border bg-status-limited-bg text-status-limited-fg",
                  }
                : {
                    label: "Sebagian tanggal penuh",
                    classes:
                      "border-status-booked-border bg-status-booked-bg text-status-booked-fg",
                  };

          return (
            <article
              key={unit.id}
              className="grid grid-cols-1 overflow-hidden rounded-2xl border border-border bg-card lg:grid-cols-12"
            >
              <div className="relative min-h-[240px] w-full bg-secondary lg:col-span-5">
                <Image
                  src={unit.image}
                  alt={unit.name}
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  unoptimized
                  className="object-cover"
                />
                <span className="absolute top-3 left-3 rounded-full bg-background/92 px-3 py-1 text-xs font-medium text-foreground backdrop-blur-sm">
                  {unit.categoryLabel}
                </span>
              </div>

              <div className="flex flex-col p-6 lg:col-span-7">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="font-serif text-2xl font-medium text-foreground">
                      {unit.name}
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {unit.tagline}
                    </p>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center rounded-full border px-3 py-1 text-xs font-medium ${statusMeta.classes}`}
                  >
                    {statusMeta.label}
                  </span>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-foreground/90">
                  {unit.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <UsersIcon className="h-3.5 w-3.5 text-primary" />
                    Maks. {unit.capacity} tamu
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <BedIcon className="h-3.5 w-3.5 text-primary" />
                    {unit.bedrooms} kamar tidur
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MaximizeIcon className="h-3.5 w-3.5 text-primary" />
                    {unit.areaSqm} m²
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <ClockIcon className="h-3.5 w-3.5 text-primary" />
                    {unit.durationLabel}
                  </span>
                </div>

                <ul className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {unit.facilities.map((facility) => (
                    <li
                      key={facility}
                      className="flex items-center gap-2 text-sm text-foreground"
                    >
                      <CheckIcon className="h-4 w-4 shrink-0 text-primary" />
                      <span>{facility}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 flex flex-col justify-between gap-4 border-t border-border pt-5 sm:flex-row sm:items-end">
                  <div className="flex flex-wrap gap-6">
                    <div>
                      <p className="text-xs text-muted-foreground">
                        Weekday (Min–Kam)
                      </p>
                      <p className="text-lg font-semibold tabular-nums text-foreground">
                        {formatRupiah(unit.weekdayRate)}
                        <span className="text-xs font-normal text-muted-foreground">
                          {" "}
                          / malam
                        </span>
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">
                        Weekend (Jum–Sab)
                      </p>
                      <p className="text-lg font-semibold tabular-nums text-warm">
                        {formatRupiah(unit.weekendRate)}
                        <span className="text-xs font-normal text-muted-foreground">
                          {" "}
                          / malam
                        </span>
                      </p>
                    </div>
                  </div>

                  <Link
                    href={`/booking?unit=${unit.id}`}
                    className="inline-flex h-11 shrink-0 items-center justify-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
                  >
                    Pesan Sekarang
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Add-ons Catalog */}
      <section className="border-t border-border pt-12">
        <div className="mb-6 max-w-2xl space-y-1.5">
          <h2 className="font-serif text-2xl font-medium text-foreground">
            Tambahan Pengalaman (Add-on)
          </h2>
          <p className="text-sm text-muted-foreground">
            Pilih layanan spa, floating breakfast, atau antar-jemput bandara
            saat mengatur jadwal menginap di halaman booking.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {addons.map((addon) => (
            <div
              key={addon.id}
              className="flex flex-col rounded-2xl border border-border bg-card p-5"
            >
              <h3 className="font-medium text-foreground">{addon.name}</h3>
              <p className="mt-1.5 flex-1 text-sm leading-relaxed text-muted-foreground">
                {addon.description}
              </p>
              <div className="mt-4 flex items-end justify-between border-t border-border pt-3 text-sm">
                <span className="text-xs text-muted-foreground">
                  {addon.duration}
                </span>
                <span className="font-semibold tabular-nums text-primary">
                  {formatRupiah(addon.price)}
                  <span className="text-xs font-normal text-muted-foreground">
                    {" "}
                    {addon.unitLabel}
                  </span>
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
