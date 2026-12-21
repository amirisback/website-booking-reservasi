import Image from "next/image";
import Link from "next/link";
import { getCurrentDictionary } from "@/lib/i18n-server";
import {
  DIRECT_COMPARISON,
  GUEST_REVIEWS,
  VILLA_UNITS,
} from "@/lib/booking-data";
import { formatRupiah } from "@/lib/booking-engine";
import { SiteShell } from "./_components/site-shell";
import { QuickCheckWidget } from "./_components/quick-check-widget";
import {
  ArrowRightIcon,
  BedIcon,
  CheckIcon,
  MaximizeIcon,
  ShieldCheckIcon,
  StarIcon,
  UsersIcon,
} from "./_components/icons";

const GALLERY_ITEMS = [
  {
    src: "/images/villa-pool-deck.webp",
    alt: "Sarapan terapung di atas kolam batu alam Villa Arunika Ubud",
    caption: "Floating breakfast pagi hari",
  },
  {
    src: "/images/villa-spa-pavilion.webp",
    alt: "Bathtub batu alam terbuka dengan kelopak frangipani di paviliun spa",
    caption: "Paviliun spa & batu alam",
  },
  {
    src: "/images/villa-dining.webp",
    alt: "Makan malam berlilin di dek kayu tropis saat senja di Ubud",
    caption: "Makan malam teras privat",
  },
];

export default async function HomePage() {
  const { dict } = await getCurrentDictionary();

  return (
    <SiteShell>
      {/* Hero Section */}
      <section className="relative border-b border-border bg-background">
        <div className="mx-auto max-w-6xl px-4 pt-8 pb-12 sm:px-6 sm:pt-12 sm:pb-16">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="min-w-0 space-y-5 lg:col-span-5">
              <p className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-3.5 py-1 text-xs font-medium text-primary">
                <ShieldCheckIcon className="h-3.5 w-3.5" />
                {dict.home.description}
              </p>
              <h1 className="font-serif text-3xl leading-[1.15] font-medium tracking-tight text-foreground [overflow-wrap:break-word] sm:text-4xl lg:text-[2.75rem]">
                {dict.home.title}
              </h1>
              <p className="text-base leading-relaxed text-muted-foreground">
                {dict.home.subtitle}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/booking"
                  className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
                >
                  {dict.home.deployNow}
                </Link>
                <Link
                  href="/layanan"
                  className="inline-flex h-11 items-center justify-center rounded-full border border-border bg-card px-6 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
                >
                  {dict.home.documentation}
                </Link>
              </div>
            </div>

            <div className="min-w-0 lg:col-span-7">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-3xl border border-border bg-secondary">
                <Image
                  src="/images/hero-ubud-valley.webp"
                  alt="Pemandangan pagi Villa Arunika Ubud menghadap lembah hijau Sayan"
                  fill
                  preload
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  unoptimized
                  className="object-cover"
                />
              </div>
            </div>
          </div>

          <div className="mt-8 sm:mt-10">
            <QuickCheckWidget units={VILLA_UNITS} />
          </div>
        </div>
      </section>

      {/* Featured Units */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl space-y-2">
            <h2 className="font-serif text-2xl font-medium tracking-tight text-foreground sm:text-3xl">
              {dict.home.unitsHeading}
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              {dict.home.unitsSubheading}
            </p>
          </div>
          <Link
            href="/layanan"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-primary transition-opacity hover:opacity-80"
          >
            {dict.home.viewAllUnits}
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {VILLA_UNITS.map((unit) => (
            <article
              key={unit.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-primary/50"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-secondary">
                <Image
                  src={unit.image}
                  alt={unit.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  unoptimized
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <span className="absolute top-3 left-3 rounded-full bg-background/92 px-3 py-1 text-xs font-medium text-foreground backdrop-blur-sm">
                  {unit.categoryLabel}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h3 className="font-serif text-xl font-medium text-foreground">
                      {unit.name}
                    </h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {unit.tagline}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <UsersIcon className="h-3.5 w-3.5 text-primary" />
                    Maks. {unit.capacity} tamu
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <BedIcon className="h-3.5 w-3.5 text-primary" />
                    {unit.bedrooms} kamar
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MaximizeIcon className="h-3.5 w-3.5 text-primary" />
                    {unit.areaSqm} m²
                  </span>
                </div>

                <div className="mt-auto flex items-end justify-between gap-4 border-t border-border pt-4 mt-5">
                  <div>
                    <p className="text-xs text-muted-foreground">Mulai dari</p>
                    <p className="text-lg font-semibold tabular-nums text-foreground">
                      {formatRupiah(unit.weekdayRate)}
                      <span className="text-xs font-normal text-muted-foreground">
                        {" "}
                        / malam
                      </span>
                    </p>
                  </div>
                  <Link
                    href={`/booking?unit=${unit.id}`}
                    className="inline-flex h-10 items-center justify-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
                  >
                    Pesan
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Direct Booking vs OTA Comparison */}
      <section className="border-y border-border bg-secondary/45">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="mb-8 max-w-2xl space-y-2">
            <h2 className="font-serif text-2xl font-medium tracking-tight text-foreground sm:text-3xl">
              {dict.home.compareHeading}
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              {dict.home.compareSubheading}
            </p>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-border bg-card">
            <table className="w-full min-w-[600px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-secondary/60">
                  <th className="px-5 py-3.5 font-semibold text-foreground">
                    {dict.home.compareColFeature}
                  </th>
                  <th className="px-5 py-3.5 font-semibold text-primary">
                    {dict.home.compareColDirect}
                  </th>
                  <th className="px-5 py-3.5 font-medium text-muted-foreground">
                    {dict.home.compareColOta}
                  </th>
                </tr>
              </thead>
              <tbody>
                {DIRECT_COMPARISON.map((row) => (
                  <tr
                    key={row.id}
                    className="border-b border-border/70 last:border-b-0"
                  >
                    <td className="px-5 py-4 font-medium text-foreground">
                      {row.label}
                    </td>
                    <td className="px-5 py-4 text-foreground">
                      <span className="inline-flex items-center gap-2 font-medium text-primary">
                        <CheckIcon className="h-4 w-4 shrink-0" />
                        {row.directValue}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-muted-foreground">
                      {row.otaValue}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Gallery */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="mb-8 max-w-2xl space-y-2">
          <h2 className="font-serif text-2xl font-medium tracking-tight text-foreground sm:text-3xl">
            {dict.home.galleryHeading}
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            {dict.home.gallerySubheading}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          {GALLERY_ITEMS.map((item) => (
            <figure
              key={item.src}
              className="min-w-0 overflow-hidden rounded-2xl border border-border bg-card"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden">
                <Image
                  src={item.src}
                  alt={item.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, 33vw"
                  unoptimized
                  className="object-cover"
                />
              </div>
              <figcaption className="px-4 py-3 text-sm font-medium text-foreground">
                {item.caption}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Guest Reviews */}
      <section className="border-t border-border bg-secondary/35">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="mb-8 max-w-2xl space-y-2">
            <h2 className="font-serif text-2xl font-medium tracking-tight text-foreground sm:text-3xl">
              {dict.home.reviewsHeading}
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              {dict.home.reviewsSubheading}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {GUEST_REVIEWS.map((review) => (
              <blockquote
                key={review.id}
                className="flex flex-col rounded-2xl border border-border bg-card p-6"
              >
                <div
                  className="mb-3 flex items-center gap-0.5 text-warm"
                  aria-label={`${review.rating} dari 5 bintang`}
                >
                  {Array.from({ length: review.rating }).map((_, idx) => (
                    <StarIcon key={idx} className="h-4 w-4" />
                  ))}
                </div>
                <p className="flex-1 text-sm leading-relaxed text-foreground">
                  &ldquo;{review.quote}&rdquo;
                </p>
                <footer className="mt-5 border-t border-border pt-4">
                  <p className="text-sm font-semibold text-foreground">
                    {review.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {review.origin} — {review.unitName} ({review.stayMonth})
                  </p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-primary/20 bg-primary px-6 py-10 text-primary-foreground sm:px-10 md:flex-row md:items-center">
          <div className="max-w-xl space-y-2">
            <h2 className="font-serif text-2xl font-medium tracking-tight sm:text-3xl">
              {dict.home.ctaHeading}
            </h2>
            <p className="text-sm leading-relaxed opacity-90 sm:text-base">
              {dict.home.ctaSubheading}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link
              href="/booking"
              className="inline-flex h-11 items-center justify-center rounded-full bg-background px-6 text-sm font-medium text-foreground transition-opacity hover:opacity-90"
            >
              Mulai Reservasi
            </Link>
            <Link
              href="/cek-booking"
              className="inline-flex h-11 items-center justify-center rounded-full border border-primary-foreground/35 px-6 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-foreground/10"
            >
              Cek Kode Booking
            </Link>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
