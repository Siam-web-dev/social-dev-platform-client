"use client";

import { Button, Card, Skeleton } from "@heroui/react";
import Link from "next/link";
import { LuCalendarX2, LuRefreshCw, LuTriangleAlert } from "react-icons/lu";

export function EventGridSkeleton({ count = 6 }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, index) => (
        <Card
          key={index}
          className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-0"
        >
          <Skeleton className="aspect-[16/10] w-full rounded-none" />
          <div className="space-y-3 p-5">
            <Skeleton className="h-5 w-20 rounded-md" />
            <Skeleton className="h-6 w-4/5 rounded-md" />
            <Skeleton className="h-4 w-3/5 rounded-md" />
            <Skeleton className="h-4 w-2/5 rounded-md" />
            <Skeleton className="h-10 w-full rounded-lg" />
          </div>
        </Card>
      ))}
    </div>
  );
}

export function TableRowsSkeleton({ rows = 4 }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, index) => (
        <div
          key={index}
          className="flex flex-col gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-center gap-3.5">
            <Skeleton className="h-16 w-24 shrink-0 rounded-lg" />
            <div className="space-y-2">
              <Skeleton className="h-5 w-48 rounded-md" />
              <Skeleton className="h-4 w-32 rounded-md" />
            </div>
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-9 w-20 rounded-lg" />
            <Skeleton className="h-9 w-20 rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function EventDetailSkeleton() {
  return (
    <div className="mx-auto max-w-3xl">
      <Card className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-0">
        <Skeleton className="aspect-[16/9] w-full rounded-none" />
        <div className="space-y-4 p-6 sm:p-8">
          <Skeleton className="h-8 w-3/4 rounded-md" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-full rounded-md" />
            <Skeleton className="h-4 w-full rounded-md" />
            <Skeleton className="h-4 w-2/3 rounded-md" />
          </div>
          <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2">
            <Skeleton className="h-10 w-full rounded-lg" />
            <Skeleton className="h-10 w-full rounded-lg" />
          </div>
          <Skeleton className="h-12 w-full rounded-lg" />
        </div>
      </Card>
    </div>
  );
}

export function EmptyState({
  title = "No events found",
  description = "There are no events matching your criteria right now.",
  actionLabel,
  actionHref,
  onAction,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-card)] px-6 py-14 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--brand-primary)]/10 text-[var(--brand-primary)]">
        <LuCalendarX2 className="h-7 w-7" aria-hidden="true" />
      </div>
      <h3 className="text-lg font-bold text-[var(--text-main)]">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-[var(--text-muted)]">{description}</p>
      {actionLabel && actionHref ? (
        <Link
          href={actionHref}
          className="mt-6 inline-flex h-10 items-center justify-center rounded-lg bg-[var(--accent-cta)] px-5 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-cta-hover)]"
        >
          {actionLabel}
        </Link>
      ) : null}
      {actionLabel && onAction && !actionHref ? (
        <Button
          onPress={onAction}
          className="mt-6 bg-[var(--accent-cta)] font-semibold text-white hover:bg-[var(--accent-cta-hover)]"
        >
          {actionLabel}
        </Button>
      ) : null}
    </div>
  );
}

export function ErrorState({
  title = "Unable to load data",
  message = "Something went wrong while fetching events. Please try again.",
  onRetry,
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-2xl border border-red-200 bg-[var(--bg-card)] px-6 py-12 text-center dark:border-red-900/50"
    >
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-950/60 dark:text-red-400">
        <LuTriangleAlert className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 className="text-lg font-bold text-[var(--text-main)]">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-[var(--text-muted)]">{message}</p>
      {onRetry ? (
        <Button
          onPress={onRetry}
          variant="secondary"
          className="mt-5 gap-2 border border-[var(--border-subtle)] font-medium"
        >
          <LuRefreshCw className="h-4 w-4" aria-hidden="true" />
          Try Again
        </Button>
      ) : null}
    </div>
  );
}
