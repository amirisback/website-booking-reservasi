import Link from "next/link";
import { BrandMarkIcon, ClockIcon, MapPinIcon } from "./icons";

export interface SiteFooterLabels {
  brandName: string;
  address: string;
  hours: string;
  navHeading: string;
  policyHeading: string;
  policyDp: string;
  policyReschedule: string;
  policyOta: string;
  copyright: string;
  home: string;
  services: string;
  booking: string;
  checkBooking: string;
}

interface SiteFooterProps {
  labels: SiteFooterLabels;
}

export function SiteFooter({ labels }: SiteFooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="no-print mt-auto border-t border-border bg-secondary/40">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 py-12 sm:px-6 md:grid-cols-12">
        <div className="space-y-4 md:col-span-5">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <BrandMarkIcon className="h-6 w-6 text-primary" />
            <span className="font-serif text-lg font-medium tracking-tight text-foreground">
              {labels.brandName}
            </span>
          </Link>
          <p className="flex items-start gap-2 text-sm leading-relaxed text-muted-foreground">
            <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <span>{labels.address}</span>
          </p>
          <p className="flex items-start gap-2 text-sm leading-relaxed text-muted-foreground">
            <ClockIcon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <span>{labels.hours}</span>
          </p>
        </div>

        <div className="space-y-3 md:col-span-3">
          <h2 className="text-sm font-semibold text-foreground">
            {labels.navHeading}
          </h2>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>
              <Link href="/" className="transition-colors hover:text-primary">
                {labels.home}
              </Link>
            </li>
            <li>
              <Link
                href="/layanan"
                className="transition-colors hover:text-primary"
              >
                {labels.services}
              </Link>
            </li>
            <li>
              <Link
                href="/booking"
                className="transition-colors hover:text-primary"
              >
                {labels.booking}
              </Link>
            </li>
            <li>
              <Link
                href="/cek-booking"
                className="transition-colors hover:text-primary"
              >
                {labels.checkBooking}
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-3 md:col-span-4">
          <h2 className="text-sm font-semibold text-foreground">
            {labels.policyHeading}
          </h2>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>{labels.policyDp}</li>
            <li>{labels.policyReschedule}</li>
            <li>{labels.policyOta}</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border/80">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-2 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:px-6">
          <p>{labels.copyright.replace("{year}", String(year))}</p>
          <p>Direct Booking · Ubud, Bali</p>
        </div>
      </div>
    </footer>
  );
}
