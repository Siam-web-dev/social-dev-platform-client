"use client";

import { Avatar, Button, Skeleton } from "@heroui/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import {
  LuCalendarCheck,
  LuCalendarPlus,
  LuLayoutList,
  LuLogOut,
  LuMenu,
  LuX,
} from "react-icons/lu";
import { clearAuthTokenCache } from "@/lib/api";
import { setSigningOut, signOut, useSession } from "@/lib/auth-client";
import { BrandLogo } from "./BrandLogo";
import { ProfileDropdown } from "./ProfileDropdown";
import { ThemeToggle } from "./ThemeToggle";

const PUBLIC_NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/events", label: "Upcoming Events" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);

  const user = session?.user;

  async function handleMobileLogout() {
    setMobileOpen(false);
    try {
      setSigningOut(true);
      clearAuthTokenCache();
      await signOut();
      toast.success("Logged out successfully.");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Failed to sign out. Please try again.");
    } finally {
      setTimeout(() => setSigningOut(false), 1000);
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-card)]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <BrandLogo />
          <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
            {PUBLIC_NAV_LINKS.map((item) => {
              const isActive =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-[var(--brand-primary)]/10 text-[var(--brand-primary)] dark:bg-[var(--brand-primary)]/25 dark:text-[var(--text-main)]"
                      : "text-[var(--text-muted)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text-main)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Desktop right controls */}
        <div className="hidden items-center gap-3 md:flex">
          <ThemeToggle />
          {isPending ? (
            <div className="flex items-center gap-2">
              <Skeleton className="h-9 w-28 rounded-full" />
            </div>
          ) : user ? (
            <ProfileDropdown user={user} />
          ) : (
            <div className="flex items-center gap-2.5">
              <Link
                href="/login"
                className="inline-flex h-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-transparent px-4 text-sm font-medium text-[var(--text-main)] transition-colors hover:bg-[var(--surface-secondary)]"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="inline-flex h-9 items-center justify-center rounded-lg bg-[var(--brand-primary)] px-4 text-sm font-medium text-white transition-colors hover:bg-[var(--brand-primary-hover)]"
              >
                Register
              </Link>
            </div>
          )}
        </div>

        {/* Mobile controls */}
        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <Button
            isIconOnly
            size="sm"
            variant="ghost"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            onPress={() => setMobileOpen((prev) => !prev)}
            className="border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-main)]"
          >
            {mobileOpen ? (
              <LuX className="h-5 w-5" aria-hidden="true" />
            ) : (
              <LuMenu className="h-5 w-5" aria-hidden="true" />
            )}
          </Button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen ? (
        <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-4 md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1.5">
            {PUBLIC_NAV_LINKS.map((item) => {
              const isActive =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-[var(--brand-primary)]/10 text-[var(--brand-primary)] dark:bg-[var(--brand-primary)]/25 dark:text-[var(--text-main)]"
                      : "text-[var(--text-main)] hover:bg-[var(--surface-secondary)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}

            <div className="my-2 border-t border-[var(--border-subtle)]" />

            {isPending ? (
              <Skeleton className="h-10 w-full rounded-lg" />
            ) : user ? (
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center gap-3 rounded-lg bg-[var(--surface-secondary)] px-3 py-2.5">
                  <Avatar size="sm" className="h-8 w-8 bg-[var(--brand-primary)] text-white">
                    {user?.image ? (
                      <Avatar.Image alt={user?.name || "User"} src={user.image} />
                    ) : null}
                    <Avatar.Fallback className="bg-[var(--brand-primary)] text-xs font-semibold text-white">
                      {(user?.name || user?.email || "U").slice(0, 2).toUpperCase()}
                    </Avatar.Fallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[var(--text-main)]">
                      {user?.name || "Community Member"}
                    </p>
                    <p className="truncate text-xs text-[var(--text-muted)]">{user?.email}</p>
                  </div>
                </div>

                <Link
                  href="/create-event"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-[var(--text-main)] hover:bg-[var(--surface-secondary)]"
                >
                  <LuCalendarPlus className="h-4 w-4 text-[var(--brand-primary)]" />
                  Create Event
                </Link>
                <Link
                  href="/manage-events"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-[var(--text-main)] hover:bg-[var(--surface-secondary)]"
                >
                  <LuLayoutList className="h-4 w-4 text-[var(--brand-primary)]" />
                  Manage Events
                </Link>
                <Link
                  href="/joined-events"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-[var(--text-main)] hover:bg-[var(--surface-secondary)]"
                >
                  <LuCalendarCheck className="h-4 w-4 text-[var(--brand-primary)]" />
                  Joined Events
                </Link>

                <Button
                  variant="danger-soft"
                  onPress={handleMobileLogout}
                  className="mt-1 w-full justify-start gap-2.5"
                >
                  <LuLogOut className="h-4 w-4" />
                  Logout
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex h-10 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-sm font-medium text-[var(--text-main)] hover:bg-[var(--surface-secondary)]"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex h-10 items-center justify-center rounded-lg bg-[var(--brand-primary)] text-sm font-medium text-white hover:bg-[var(--brand-primary-hover)]"
                >
                  Register
                </Link>
              </div>
            )}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
