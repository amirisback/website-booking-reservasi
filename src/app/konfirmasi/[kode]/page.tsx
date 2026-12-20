import type { Metadata } from "next";
import { getCurrentDictionary } from "@/lib/i18n-server";
import { generatePageSeo } from "@/lib/seo";
import { SEED_BOOKINGS } from "@/lib/booking-data";
import { SiteShell } from "../../_components/site-shell";
import { ConfirmationClient } from "./confirmation-client";

interface ConfirmationPageProps {
  params: Promise<{ kode: string }>;
}

export async function generateMetadata({
  params,
}: ConfirmationPageProps): Promise<Metadata> {
  const { kode } = await params;
  const { locale, dict } = await getCurrentDictionary();
  return generatePageSeo({
    title: `${dict.confirmation.pageTitle} ${decodeURIComponent(kode).toUpperCase()}`,
    description: dict.metadata.description,
    locale,
    pathname: `/konfirmasi/${kode}`,
    noIndex: true,
  });
}

export default async function ConfirmationPage({
  params,
}: ConfirmationPageProps) {
  const { kode } = await params;
  const normalized = decodeURIComponent(kode).trim().toUpperCase();
  const initialBooking = SEED_BOOKINGS.find(
    (b) => b.code.toUpperCase() === normalized
  );

  return (
    <SiteShell>
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
        <ConfirmationClient code={normalized} initialBooking={initialBooking} />
      </div>
    </SiteShell>
  );
}
