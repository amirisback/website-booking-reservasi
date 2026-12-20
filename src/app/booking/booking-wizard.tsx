"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  calculatePriceBreakdown,
  formatDisplayDate,
  formatRupiah,
  generateBookingCode,
  getNightsCount,
  getTodayIso,
  hasBookingConflict,
  isValidDateRange,
} from "@/lib/booking-engine";
import { AVAILABILITY_CONFIG, BOOKING_ADDONS } from "@/lib/booking-data";
import { getAllBookings, saveLocalBooking } from "@/lib/booking-storage";
import { useBookings } from "../_hooks/use-bookings";
import type {
  BookingRecord,
  GuestInfo,
  PaymentOption,
  VillaUnit,
} from "@/types/booking";
import { AvailabilityCalendar } from "../_components/availability-calendar";
import { BookingSummary } from "../_components/booking-summary";
import {
  BedIcon,
  CheckIcon,
  MaximizeIcon,
  ShieldCheckIcon,
  UsersIcon,
} from "../_components/icons";

interface BookingWizardProps {
  units: VillaUnit[];
  initialUnitId?: string;
  initialCheckIn?: string;
  initialCheckOut?: string;
  initialGuests?: number;
}

const STEPS = [
  { id: 1, label: "Pilih Unit" },
  { id: 2, label: "Tanggal & Add-on" },
  { id: 3, label: "Data Pemesan" },
  { id: 4, label: "Bayar & Konfirmasi" },
] as const;

export function BookingWizard({
  units,
  initialUnitId,
  initialCheckIn,
  initialCheckOut,
  initialGuests,
}: BookingWizardProps) {
  const router = useRouter();
  const todayIso = useMemo(() => getTodayIso(), []);

  const matchedInitialUnit = units.find((u) => u.id === initialUnitId);
  const [step, setStep] = useState<number>(matchedInitialUnit ? 2 : 1);
  const { bookings } = useBookings();

  const [selectedUnitId, setSelectedUnitId] = useState<string>(
    matchedInitialUnit?.id ?? units[0]?.id ?? ""
  );
  const [checkIn, setCheckIn] = useState<string>(
    initialCheckIn && initialCheckIn >= todayIso ? initialCheckIn : ""
  );
  const [checkOut, setCheckOut] = useState<string>(
    initialCheckIn &&
      initialCheckOut &&
      isValidDateRange(initialCheckIn, initialCheckOut)
      ? initialCheckOut
      : ""
  );
  const [guests, setGuests] = useState<number>(() => {
    const maxCap = matchedInitialUnit?.capacity ?? units[0]?.capacity ?? 2;
    if (initialGuests && initialGuests >= 1) {
      return Math.min(initialGuests, maxCap);
    }
    return Math.min(2, maxCap);
  });
  const [checkInSlot, setCheckInSlot] = useState<string>(
    AVAILABILITY_CONFIG.checkInSlots[0] ?? "14:00 WITA"
  );
  const [checkOutSlot, setCheckOutSlot] = useState<string>(
    AVAILABILITY_CONFIG.checkOutSlots[2] ?? "12:00 WITA"
  );
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);
  const [paymentOption, setPaymentOption] = useState<PaymentOption>("dp");
  const [paymentMethod, setPaymentMethod] = useState<string>("qris");

  const [guest, setGuest] = useState<GuestInfo>({
    fullName: "",
    email: "",
    phone: "",
    originCity: "",
    specialRequest: "",
  });

  const [warning, setWarning] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const selectedUnit =
    units.find((unit) => unit.id === selectedUnitId) ?? units[0];

  const selectedAddons = useMemo(() => {
    const set = new Set(selectedAddonIds);
    return BOOKING_ADDONS.filter((addon) => set.has(addon.id));
  }, [selectedAddonIds]);

  const nights = useMemo(
    () =>
      isValidDateRange(checkIn, checkOut)
        ? getNightsCount(checkIn, checkOut)
        : 0,
    [checkIn, checkOut]
  );

  const rangeConflict = useMemo(() => {
    if (!checkIn || !checkOut || !selectedUnit) return false;
    return hasBookingConflict(
      selectedUnit.id,
      checkIn,
      checkOut,
      bookings,
      AVAILABILITY_CONFIG
    );
  }, [checkIn, checkOut, selectedUnit, bookings]);

  const pricing = useMemo(() => {
    if (!selectedUnit || nights <= 0 || rangeConflict) return null;
    return calculatePriceBreakdown(
      selectedUnit,
      checkIn,
      checkOut,
      selectedAddons,
      paymentOption,
      AVAILABILITY_CONFIG.dpPercentage
    );
  }, [
    selectedUnit,
    nights,
    rangeConflict,
    checkIn,
    checkOut,
    selectedAddons,
    paymentOption,
  ]);

  const toggleAddon = (addonId: string) => {
    setSelectedAddonIds((prev) =>
      prev.includes(addonId)
        ? prev.filter((id) => id !== addonId)
        : [...prev, addonId]
    );
  };

  const handleSelectUnit = (unit: VillaUnit) => {
    setSelectedUnitId(unit.id);
    if (guests > unit.capacity) setGuests(unit.capacity);
    if (
      checkIn &&
      checkOut &&
      hasBookingConflict(
        unit.id,
        checkIn,
        checkOut,
        bookings,
        AVAILABILITY_CONFIG
      )
    ) {
      setCheckIn("");
      setCheckOut("");
      setWarning(
        `Tanggal sebelumnya sudah terisi untuk ${unit.name}. Silakan pilih ulang di kalender.`
      );
    } else {
      setWarning(null);
    }
  };

  const handleNextFromSchedule = () => {
    if (!checkIn || !checkOut || nights <= 0) {
      setWarning(
        "Silakan pilih tanggal check-in dan check-out pada kalender terlebih dahulu."
      );
      return;
    }
    if (rangeConflict) {
      setWarning(
        "Rentang tanggal bertabrakan dengan reservasi yang sudah terkunci. Pilih tanggal kosong lain."
      );
      return;
    }
    if (selectedUnit && nights < selectedUnit.minNights) {
      setWarning(
        `${selectedUnit.name} memerlukan minimal menginap ${selectedUnit.minNights} malam.`
      );
      return;
    }
    setWarning(null);
    setStep(3);
  };

  const handleNextFromGuest = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (guest.fullName.trim().length < 2) {
      setWarning("Nama lengkap pemesan wajib diisi.");
      return;
    }
    if (!guest.email.includes("@")) {
      setWarning("Masukkan alamat email yang valid untuk pengiriman tiket.");
      return;
    }
    if (guest.phone.replace(/\D/g, "").length < 9) {
      setWarning("Masukkan nomor WhatsApp/HP aktif yang valid.");
      return;
    }
    setWarning(null);
    setStep(4);
  };

  const handleConfirmBooking = () => {
    if (!selectedUnit || !pricing) {
      setWarning("Data reservasi belum lengkap. Periksa kembali jadwal Anda.");
      return;
    }

    setIsSubmitting(true);
    const latestBookings = getAllBookings();

    // Final anti-double-booking gate right before commit
    if (
      hasBookingConflict(
        selectedUnit.id,
        checkIn,
        checkOut,
        latestBookings,
        AVAILABILITY_CONFIG
      )
    ) {
      setWarning(
        "Maaf, tanggal tersebut baru saja terkunci oleh reservasi lain. Silakan pilih tanggal baru."
      );
      setIsSubmitting(false);
      setStep(2);
      return;
    }

    const code = generateBookingCode(latestBookings.map((b) => b.code));
    const record: BookingRecord = {
      code,
      unitId: selectedUnit.id,
      unitName: selectedUnit.name,
      checkIn,
      checkOut,
      nights: pricing.nights,
      guests,
      checkInSlot,
      checkOutSlot,
      addonIds: selectedAddons.map((addon) => addon.id),
      addonNames: selectedAddons.map((addon) => addon.name),
      guest: {
        fullName: guest.fullName.trim(),
        email: guest.email.trim(),
        phone: guest.phone.trim(),
        originCity: guest.originCity.trim(),
        specialRequest: guest.specialRequest.trim(),
      },
      paymentOption,
      paymentStatus: paymentOption === "full" ? "fully_paid" : "dp_paid",
      pricing,
      createdAt: new Date().toISOString(),
      source: "local",
    };

    saveLocalBooking(record);
    router.push(`/konfirmasi/${encodeURIComponent(code)}`);
  };

  if (!selectedUnit) return null;

  return (
    <div className="space-y-8">
      {/* Stepper */}
      <ol
        aria-label="Langkah reservasi"
        className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3"
      >
        {STEPS.map((item) => {
          const isCurrent = step === item.id;
          const isDone = step > item.id;
          return (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => {
                  if (item.id <= step) {
                    setWarning(null);
                    setStep(item.id);
                  }
                }}
                disabled={item.id > step}
                className={`flex w-full items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-sm transition-colors ${
                  isCurrent
                    ? "border-primary bg-primary text-primary-foreground font-medium"
                    : isDone
                      ? "border-primary/40 bg-secondary text-foreground hover:bg-secondary/80"
                      : "border-border bg-card text-muted-foreground cursor-not-allowed"
                }`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                    isCurrent
                      ? "bg-primary-foreground text-primary"
                      : isDone
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                  }`}
                >
                  {isDone ? <CheckIcon className="h-3.5 w-3.5" /> : item.id}
                </span>
                <span className="truncate">{item.label}</span>
              </button>
            </li>
          );
        })}
      </ol>

      {warning ? (
        <div
          role="alert"
          className="rounded-xl border border-status-booked-border bg-status-booked-bg px-4 py-3 text-sm font-medium text-status-booked-fg"
        >
          {warning}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Main Wizard Step */}
        <div className="min-w-0 lg:col-span-8">
          {/* STEP 1: Choose Unit */}
          {step === 1 ? (
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {units.map((unit) => {
                  const selected = unit.id === selectedUnitId;
                  return (
                    <button
                      key={unit.id}
                      type="button"
                      onClick={() => handleSelectUnit(unit)}
                      className={`group flex flex-col overflow-hidden rounded-2xl border text-left transition-colors ${
                        selected
                          ? "border-primary ring-2 ring-primary/25 bg-card"
                          : "border-border bg-card hover:border-primary/50"
                      }`}
                    >
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-secondary">
                        <Image
                          src={unit.image}
                          alt={unit.name}
                          fill
                          sizes="(max-width: 640px) 100vw, 40vw"
                          unoptimized
                          className="object-cover"
                        />
                        {selected ? (
                          <span className="absolute top-3 right-3 inline-flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground">
                            <CheckIcon className="h-4 w-4" />
                          </span>
                        ) : null}
                      </div>

                      <div className="flex flex-1 flex-col p-4">
                        <p className="text-xs font-medium text-warm">
                          {unit.categoryLabel}
                        </p>
                        <h2 className="mt-0.5 font-serif text-lg font-medium text-foreground">
                          {unit.name}
                        </h2>
                        <div className="mt-2.5 flex flex-wrap gap-3 text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-1">
                            <UsersIcon className="h-3.5 w-3.5" />
                            {unit.capacity} tamu
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <BedIcon className="h-3.5 w-3.5" />
                            {unit.bedrooms} kamar
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MaximizeIcon className="h-3.5 w-3.5" />
                            {unit.areaSqm} m²
                          </span>
                        </div>
                        <div className="mt-auto border-t border-border pt-3 mt-4 text-sm">
                          <span className="font-semibold tabular-nums text-foreground">
                            {formatRupiah(unit.weekdayRate)}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {" "}
                            / malam weekday
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setWarning(null);
                    setStep(2);
                  }}
                  className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-7 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
                >
                  Lanjut ke Kalender Tanggal
                </button>
              </div>
            </div>
          ) : null}

          {/* STEP 2: Calendar & Add-ons */}
          {step === 2 ? (
            <div className="space-y-6">
              <AvailabilityCalendar
                unitId={selectedUnit.id}
                checkIn={checkIn}
                checkOut={checkOut}
                bookings={bookings}
                config={AVAILABILITY_CONFIG}
                onSelectRange={(nextIn, nextOut) => {
                  setCheckIn(nextIn);
                  setCheckOut(nextOut);
                }}
                onConflictWarning={setWarning}
              />

              {rangeConflict ? (
                <div className="rounded-xl border border-status-booked-border bg-status-booked-bg p-4 text-sm text-status-booked-fg">
                  Tanggal yang Anda bawa sebelumnya (
                  {formatDisplayDate(checkIn)} – {formatDisplayDate(checkOut)})
                  sudah terisi untuk <strong>{selectedUnit.name}</strong>.
                  Silakan pilih tanggal kosong lain di kalender.
                </div>
              ) : null}

              {/* Slots & Guest Count */}
              <div className="grid grid-cols-1 gap-4 rounded-2xl border border-border bg-card p-5 sm:grid-cols-3">
                <label className="flex flex-col gap-1.5 text-xs font-medium text-muted-foreground">
                  <span>Slot Check-in</span>
                  <select
                    value={checkInSlot}
                    onChange={(event) => setCheckInSlot(event.target.value)}
                    className="h-11 rounded-lg border border-input bg-background px-3 text-sm font-medium text-foreground"
                  >
                    {AVAILABILITY_CONFIG.checkInSlots.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1.5 text-xs font-medium text-muted-foreground">
                  <span>Slot Check-out</span>
                  <select
                    value={checkOutSlot}
                    onChange={(event) => setCheckOutSlot(event.target.value)}
                    className="h-11 rounded-lg border border-input bg-background px-3 text-sm font-medium text-foreground"
                  >
                    {AVAILABILITY_CONFIG.checkOutSlots.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1.5 text-xs font-medium text-muted-foreground">
                  <span>Jumlah Tamu (maks. {selectedUnit.capacity})</span>
                  <select
                    value={guests}
                    onChange={(event) => setGuests(Number(event.target.value))}
                    className="h-11 rounded-lg border border-input bg-background px-3 text-sm font-medium text-foreground"
                  >
                    {Array.from(
                      { length: selectedUnit.capacity },
                      (_, i) => i + 1
                    ).map((num) => (
                      <option key={num} value={num}>
                        {num} tamu
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {/* Add-ons */}
              <div className="rounded-2xl border border-border bg-card p-5">
                <h3 className="font-serif text-lg font-medium text-foreground">
                  Tambahan Pengalaman (Opsional)
                </h3>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Layanan disiapkan tim villa sesuai jadwal menginap Anda.
                </p>

                <div className="mt-4 space-y-2.5">
                  {BOOKING_ADDONS.map((addon) => {
                    const checked = selectedAddonIds.includes(addon.id);
                    return (
                      <label
                        key={addon.id}
                        className={`flex cursor-pointer items-start justify-between gap-4 rounded-xl border p-3.5 transition-colors ${
                          checked
                            ? "border-primary bg-secondary/70"
                            : "border-border bg-background hover:bg-secondary/40"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleAddon(addon.id)}
                            className="mt-1 h-4 w-4 accent-primary"
                          />
                          <div>
                            <p className="text-sm font-medium text-foreground">
                              {addon.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {addon.description} ({addon.duration})
                            </p>
                          </div>
                        </div>
                        <span className="shrink-0 text-sm font-semibold tabular-nums text-foreground">
                          {formatRupiah(addon.price)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setWarning(null);
                    setStep(1);
                  }}
                  className="inline-flex h-11 items-center justify-center rounded-full border border-border bg-card px-6 text-sm font-medium text-foreground hover:bg-secondary"
                >
                  Kembali
                </button>
                <button
                  type="button"
                  onClick={handleNextFromSchedule}
                  className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-7 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
                >
                  Lanjut ke Data Pemesan
                </button>
              </div>
            </div>
          ) : null}

          {/* STEP 3: Guest Details */}
          {step === 3 ? (
            <form
              onSubmit={handleNextFromGuest}
              className="space-y-5 rounded-2xl border border-border bg-card p-6"
            >
              <div>
                <h2 className="font-serif text-xl font-medium text-foreground">
                  Data Pemesan
                </h2>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  Kode booking dan instruksi check-in akan dikaitkan dengan
                  nomor WhatsApp ini.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="flex flex-col gap-1.5 text-sm font-medium text-foreground sm:col-span-2">
                  <span>Nama Lengkap *</span>
                  <input
                    type="text"
                    required
                    value={guest.fullName}
                    onChange={(event) =>
                      setGuest((prev) => ({
                        ...prev,
                        fullName: event.target.value,
                      }))
                    }
                    placeholder="Contoh: Bima Mahendra"
                    className="h-11 rounded-lg border border-input bg-background px-3.5 text-sm font-normal text-foreground"
                  />
                </label>

                <label className="flex flex-col gap-1.5 text-sm font-medium text-foreground">
                  <span>Email *</span>
                  <input
                    type="email"
                    required
                    value={guest.email}
                    onChange={(event) =>
                      setGuest((prev) => ({
                        ...prev,
                        email: event.target.value,
                      }))
                    }
                    placeholder="nama@email.com"
                    className="h-11 rounded-lg border border-input bg-background px-3.5 text-sm font-normal text-foreground"
                  />
                </label>

                <label className="flex flex-col gap-1.5 text-sm font-medium text-foreground">
                  <span>Nomor WhatsApp / HP *</span>
                  <input
                    type="tel"
                    required
                    value={guest.phone}
                    onChange={(event) =>
                      setGuest((prev) => ({
                        ...prev,
                        phone: event.target.value,
                      }))
                    }
                    placeholder="081234567890"
                    className="h-11 rounded-lg border border-input bg-background px-3.5 text-sm font-normal text-foreground"
                  />
                </label>

                <label className="flex flex-col gap-1.5 text-sm font-medium text-foreground sm:col-span-2">
                  <span>Kota Asal</span>
                  <input
                    type="text"
                    value={guest.originCity}
                    onChange={(event) =>
                      setGuest((prev) => ({
                        ...prev,
                        originCity: event.target.value,
                      }))
                    }
                    placeholder="Contoh: Jakarta / Bandung / Surabaya"
                    className="h-11 rounded-lg border border-input bg-background px-3.5 text-sm font-normal text-foreground"
                  />
                </label>

                <label className="flex flex-col gap-1.5 text-sm font-medium text-foreground sm:col-span-2">
                  <span>Permintaan Khusus (Opsional)</span>
                  <textarea
                    rows={3}
                    value={guest.specialRequest}
                    onChange={(event) =>
                      setGuest((prev) => ({
                        ...prev,
                        specialRequest: event.target.value,
                      }))
                    }
                    placeholder="Contoh: preferensi sarapan vegetarian, dekorasi ulang tahun, atau waktu tiba malam."
                    className="rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm font-normal text-foreground"
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
                <button
                  type="button"
                  onClick={() => {
                    setWarning(null);
                    setStep(2);
                  }}
                  className="inline-flex h-11 items-center justify-center rounded-full border border-border bg-card px-6 text-sm font-medium text-foreground hover:bg-secondary"
                >
                  Kembali
                </button>
                <button
                  type="submit"
                  className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-7 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
                >
                  Lanjut ke Pembayaran
                </button>
              </div>
            </form>
          ) : null}

          {/* STEP 4: Payment Option & Instant Confirmation */}
          {step === 4 && pricing ? (
            <div className="space-y-6 rounded-2xl border border-border bg-card p-6">
              <div>
                <h2 className="font-serif text-xl font-medium text-foreground">
                  Pilih Skema Pembayaran
                </h2>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  Tanggal akan langsung terkunci pada kalender begitu reservasi
                  dikonfirmasi (simulasi penyimpanan lokal anti-double booking).
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setPaymentOption("dp")}
                  className={`flex flex-col rounded-2xl border p-5 text-left transition-colors ${
                    paymentOption === "dp"
                      ? "border-primary bg-secondary/70 ring-2 ring-primary/20"
                      : "border-border bg-background hover:border-primary/40"
                  }`}
                >
                  <span className="text-xs font-medium text-warm">
                    Paling Fleksibel
                  </span>
                  <span className="mt-1 font-serif text-lg font-medium text-foreground">
                    Bayar DP {pricing.dpPercentage}%
                  </span>
                  <span className="mt-2 text-2xl font-semibold tabular-nums text-primary">
                    {formatRupiah(pricing.dpAmount)}
                  </span>
                  <span className="mt-1.5 text-xs text-muted-foreground">
                    Sisa {formatRupiah(pricing.totalAmount - pricing.dpAmount)}{" "}
                    dibayarkan saat check-in di villa.
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentOption("full")}
                  className={`flex flex-col rounded-2xl border p-5 text-left transition-colors ${
                    paymentOption === "full"
                      ? "border-primary bg-secondary/70 ring-2 ring-primary/20"
                      : "border-border bg-background hover:border-primary/40"
                  }`}
                >
                  <span className="text-xs font-medium text-primary">
                    Check-in Lebih Cepat
                  </span>
                  <span className="mt-1 font-serif text-lg font-medium text-foreground">
                    Bayar Lunas 100%
                  </span>
                  <span className="mt-2 text-2xl font-semibold tabular-nums text-primary">
                    {formatRupiah(pricing.totalAmount)}
                  </span>
                  <span className="mt-1.5 text-xs text-muted-foreground">
                    Tanpa sisa pembayaran saat tiba. Langsung terima kunci
                    villa.
                  </span>
                </button>
              </div>

              <div className="space-y-2.5 border-t border-border pt-5">
                <p className="text-sm font-medium text-foreground">
                  Metode Pembayaran (Simulasi Instan)
                </p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {[
                    { id: "qris", label: "QRIS Instan" },
                    { id: "va-bca", label: "Virtual Account BCA" },
                    { id: "va-mandiri", label: "Virtual Account Mandiri" },
                  ].map((method) => (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => setPaymentMethod(method.id)}
                      className={`h-11 rounded-xl border px-3.5 text-sm font-medium transition-colors ${
                        paymentMethod === method.id
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-background text-foreground hover:bg-secondary"
                      }`}
                    >
                      {method.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-start gap-2.5 rounded-xl border border-status-available-border bg-status-available-bg p-3.5 text-xs text-status-available-fg">
                <ShieldCheckIcon className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  Verifikasi anti-double booking dijalankan ulang sebelum kode
                  diterbitkan. Setelah terkonfirmasi, tanggal Anda tidak bisa
                  dipilih oleh tamu lain di browser ini.
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
                <button
                  type="button"
                  onClick={() => {
                    setWarning(null);
                    setStep(3);
                  }}
                  className="inline-flex h-11 items-center justify-center rounded-full border border-border bg-card px-6 text-sm font-medium text-foreground hover:bg-secondary"
                >
                  Kembali
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleConfirmBooking}
                  className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-7 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
                >
                  {isSubmitting
                    ? "Mengunci tanggal..."
                    : `Konfirmasi & Kunci Jadwal (${formatRupiah(pricing.paidAmount)})`}
                </button>
              </div>
            </div>
          ) : null}
        </div>

        {/* Right Sticky Summary */}
        <div className="min-w-0 lg:col-span-4">
          <div className="lg:sticky lg:top-24">
            <BookingSummary
              unit={selectedUnit}
              checkIn={checkIn}
              checkOut={checkOut}
              guests={guests}
              selectedAddons={selectedAddons}
              paymentOption={paymentOption}
              pricing={pricing}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
