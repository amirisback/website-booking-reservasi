import type { Metadata } from "next";
import { getCurrentDictionary } from "@/lib/i18n-server";
import { generatePageSeo } from "@/lib/seo";
import { VILLA_UNITS } from "@/lib/booking-data";
import { SiteShell } from "../_components/site-shell";
import { BookingWizard } from "./booking-wizard";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getCurrentDictionary();
  return generatePageSeo({
    title: dict.booking.pageTitle,
    description: dict.booking.pageSubtitle,
    locale,
    pathname: "/booking",
  });
}

interface BookingPageProps {
  searchParams: Promise<{
    unit?: string;
    checkIn?: string;
    checkOut?: string;
    guests?: string;
  }>;
}

export default async function BookingPage({ searchParams }: BookingPageProps) {
  const { dict } = await getCurrentDictionary();
  const params = await searchParams;
  const parsedGuests = params.guests ? Number(params.guests) : undefined;

  return (
    <SiteShell>
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <header className="mb-8 max-w-2xl space-y-2.5">
          <h1 className="font-serif text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
            {dict.booking.pageTitle}
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            {dict.booking.pageSubtitle}
          </p>
        </header>

        <BookingWizard
          units={VILLA_UNITS}
          initialUnitId={params.unit}
          initialCheckIn={params.checkIn}
          initialCheckOut={params.checkOut}
          initialGuests={
            parsedGuests && Number.isFinite(parsedGuests)
              ? parsedGuests
              : undefined
          }
        />
      </div>
    </SiteShell>
  );
}
