import Image from "next/image";
import Link from "next/link";
import { LuArrowRight, LuCalendarPlus } from "react-icons/lu";

export function HeroSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[#132219] shadow-md">
        <div className="absolute inset-0">
          <Image
            src="/images/hero-community.jpg"
            alt="Community volunteers collaborating outdoors at a local social development event"
            fill
            priority
            sizes="(max-width: 1280px) 100vw, 1280px"
            className="object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#0F2419]/92 via-[#132219]/75 to-[#132219]/30"
          />
        </div>

        <div className="relative z-10 max-w-2xl px-6 py-16 sm:px-10 sm:py-24 lg:px-14 lg:py-28">
          <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-emerald-100 uppercase backdrop-blur-xs">
            Social Development Events Platform
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl sm:leading-[1.12]">
            Connect, Collaborate, Create Lasting Impact
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-emerald-50/90 sm:text-lg">
            Discover neighborhood cleanups, tree plantations, donation drives, and educational
            workshops. Join hands with local organizers or host your own community initiative.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <Link
              href="/events"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[var(--accent-cta)] px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[var(--accent-cta-hover)]"
            >
              Explore Events
              <LuArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/create-event"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-white/30 bg-white/10 px-6 text-sm font-semibold text-white backdrop-blur-xs transition-colors hover:bg-white/20"
            >
              <LuCalendarPlus className="h-4 w-4" aria-hidden="true" />
              Create an Event
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
