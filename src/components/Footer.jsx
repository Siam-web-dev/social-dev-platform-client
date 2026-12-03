import Link from "next/link";
import { BrandLogo } from "./BrandLogo";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-white/10 bg-[#1B4332] text-white dark:bg-[#0B1711]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="space-y-3 md:col-span-5">
            <BrandLogo inverted />
            <p className="max-w-sm text-sm leading-relaxed text-emerald-100/80">
              Connecting volunteers, organizers, and neighbors to build cleaner, greener, and more
              compassionate local communities.
            </p>
            <p className="pt-2 text-xs text-emerald-100/65">
              &copy; 2026 ImpactLink. All rights reserved.
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-sm font-semibold tracking-wide text-white uppercase">Platform</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-emerald-100/80">
              <li>
                <Link href="/" className="transition-colors hover:text-white">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/events" className="transition-colors hover:text-white">
                  Upcoming Events
                </Link>
              </li>
              <li>
                <Link href="/create-event" className="transition-colors hover:text-white">
                  Create Event
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-sm font-semibold tracking-wide text-white uppercase">
              Member Tools
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-emerald-100/80">
              <li>
                <Link href="/manage-events" className="transition-colors hover:text-white">
                  Manage Created Events
                </Link>
              </li>
              <li>
                <Link href="/joined-events" className="transition-colors hover:text-white">
                  Joined Events
                </Link>
              </li>
              <li>
                <Link href="/login" className="transition-colors hover:text-white">
                  Member Login
                </Link>
              </li>
              <li>
                <Link href="/register" className="transition-colors hover:text-white">
                  Create Account
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
