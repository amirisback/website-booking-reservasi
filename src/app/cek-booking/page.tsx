import type { Metadata } from "next";
import { getCurrentDictionary } from "@/lib/i18n-server";
import { generatePageSeo } from "@/lib/seo";
import { SiteShell } from "../_components/site-shell";
import { LookupClient } from "./lookup-client";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getCurrentDictionary();
  return generatePageSeo({
    title: dict.lookup.pageTitle,
    description: dict.lookup.pageSubtitle,
    locale,
    pathname: "/cek-booking",
  });
}

export default async function CekBookingPage() {
  const { dict } = await getCurrentDictionary();

  return (
    <SiteShell>
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
        <header className="mb-8 max-w-2xl space-y-2.5">
          <h1 className="font-serif text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
            {dict.lookup.pageTitle}
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            {dict.lookup.pageSubtitle}
          </p>
        </header>

        <LookupClient />
      </div>
    </SiteShell>
  );
}
