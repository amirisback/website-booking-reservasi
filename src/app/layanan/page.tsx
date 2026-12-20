import type { Metadata } from "next";
import { getCurrentDictionary } from "@/lib/i18n-server";
import { generatePageSeo } from "@/lib/seo";
import { BOOKING_ADDONS, VILLA_UNITS } from "@/lib/booking-data";
import { SiteShell } from "../_components/site-shell";
import { ServicesCatalog } from "./services-catalog";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getCurrentDictionary();
  return generatePageSeo({
    title: dict.services.pageTitle,
    description: dict.services.pageSubtitle,
    locale,
    pathname: "/layanan",
  });
}

export default async function LayananPage() {
  const { dict } = await getCurrentDictionary();

  return (
    <SiteShell>
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <header className="mb-8 max-w-2xl space-y-2.5">
          <h1 className="font-serif text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
            {dict.services.pageTitle}
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            {dict.services.pageSubtitle}
          </p>
        </header>

        <ServicesCatalog units={VILLA_UNITS} addons={BOOKING_ADDONS} />
      </div>
    </SiteShell>
  );
}
