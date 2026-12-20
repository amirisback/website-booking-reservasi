import { getCurrentDictionary } from "@/lib/i18n-server";
import { SiteHeader } from "./site-header";
import { SiteFooter } from "./site-footer";

interface SiteShellProps {
  children: React.ReactNode;
}

export async function SiteShell({ children }: SiteShellProps) {
  const { dict } = await getCurrentDictionary();

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader
        labels={{
          brandName: dict.common.appName,
          home: dict.nav.home,
          services: dict.nav.services,
          booking: dict.nav.booking,
          checkBooking: dict.nav.checkBooking,
          openMenu: "Buka menu navigasi",
          closeMenu: "Tutup menu navigasi",
        }}
      />
      <main className="flex-1">{children}</main>
      <SiteFooter
        labels={{
          brandName: dict.common.appName,
          address: dict.footer.address,
          hours: dict.footer.hours,
          navHeading: dict.footer.navHeading,
          policyHeading: dict.footer.policyHeading,
          policyDp: dict.footer.policyDp,
          policyReschedule: dict.footer.policyReschedule,
          policyOta: dict.footer.policyOta,
          copyright: dict.footer.copyright,
          home: dict.nav.home,
          services: dict.nav.services,
          booking: dict.nav.booking,
          checkBooking: dict.nav.checkBooking,
        }}
      />
    </div>
  );
}
