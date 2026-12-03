import { Card } from "@heroui/react";
import Link from "next/link";
import { LuCalendar, LuMapPin } from "react-icons/lu";
import { EVENT_TYPE_META, formatEventDate } from "@/lib/constants";
import { EventThumbnail } from "./EventThumbnail";

export function EventCard({ event }) {
  const categoryMeta = EVENT_TYPE_META[event?.eventType] || EVENT_TYPE_META.Other;

  return (
    <Card className="group flex h-full flex-col overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-0 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <Link href={`/events/${event._id}`} className="block aspect-[16/10] w-full overflow-hidden bg-[var(--surface-secondary)]">
        <EventThumbnail
          src={event.thumbnail}
          alt={event.title}
          className="transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold ${categoryMeta.badgeClass}`}
          >
            {categoryMeta.label}
          </span>
        </div>

        <Link href={`/events/${event._id}`} className="group-hover:text-[var(--brand-primary)]">
          <h3 className="line-clamp-1 text-lg font-bold text-[var(--text-main)] transition-colors">
            {event.title}
          </h3>
        </Link>

        <div className="mt-2.5 space-y-1.5 text-sm text-[var(--text-muted)]">
          <p className="flex items-center gap-2">
            <LuMapPin className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
            <span className="truncate">{event.location}</span>
          </p>
          <p className="flex items-center gap-2">
            <LuCalendar className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
            <span>{formatEventDate(event.eventDate)}</span>
          </p>
        </div>

        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-[var(--text-muted)]">
          {event.description}
        </p>

        <div className="mt-auto pt-4">
          <Link
            href={`/events/${event._id}`}
            className="inline-flex h-10 w-full items-center justify-center rounded-lg bg-[var(--accent-cta)] px-4 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-cta-hover)]"
          >
            View Details
          </Link>
        </div>
      </div>
    </Card>
  );
}
