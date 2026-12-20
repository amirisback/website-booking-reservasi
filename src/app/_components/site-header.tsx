"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandMarkIcon, CloseIcon, MenuIcon } from "./icons";

export interface SiteHeaderLabels {
  brandName: string;
  home: string;
  services: string;
  booking: string;
  checkBooking: string;
  openMenu: string;
  closeMenu: string;
}

interface SiteHeaderProps {
  labels: SiteHeaderLabels;
}

export function SiteHeader({ labels }: SiteHeaderProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    { href: "/", label: labels.home },
    { href: "/layanan", label: labels.services },
    { href: "/cek-booking", label: labels.checkBooking },
  ];

  const isActive = (href: string): boolean => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <header className="no-print sticky top-0 z-40 border-b border-border/80 bg-background/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 text-foreground transition-opacity hover:opacity-80"
        >
          <BrandMarkIcon className="h-7 w-7 text-primary" />
          <span className="font-serif text-lg font-medium tracking-tight">
            {labels.brandName}
          </span>
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-1 md:flex"
        >
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                isActive(item.href)
                  ? "bg-secondary text-primary"
                  : "text-muted-foreground hover:bg-secondary/70 hover:text-foreground"
              }`}
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/booking"
            className="ml-2 inline-flex h-10 items-center justify-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            {labels.booking}
          </Link>
        </nav>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? labels.closeMenu : labels.openMenu}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-foreground md:hidden"
        >
          {menuOpen ? (
            <CloseIcon className="h-5 w-5" />
          ) : (
            <MenuIcon className="h-5 w-5" />
          )}
        </button>
      </div>

      {menuOpen ? (
        <nav
          aria-label="Navigasi mobile"
          className="border-t border-border bg-card px-4 py-4 md:hidden"
        >
          <div className="mx-auto flex max-w-6xl flex-col gap-1.5">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className={`rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive(item.href)
                    ? "bg-secondary text-primary"
                    : "text-foreground hover:bg-secondary/70"
                }`}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/booking"
              onClick={() => setMenuOpen(false)}
              className="mt-2 inline-flex h-11 items-center justify-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground"
            >
              {labels.booking}
            </Link>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
