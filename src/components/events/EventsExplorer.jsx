"use client";

import { Button, Pagination } from "@heroui/react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { LuFilter } from "react-icons/lu";
import { getUpcomingEvents } from "@/lib/api";
import { EVENT_TYPES } from "@/lib/constants";
import { EventCard } from "../EventCard";
import { EmptyState, ErrorState, EventGridSkeleton } from "../StateDisplays";

const PAGE_SIZE = 9;
const CATEGORY_OPTIONS = ["All", ...EVENT_TYPES];

export function EventsExplorer() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [page, setPage] = useState(1);
  const [events, setEvents] = useState([]);
  const [pagination, setPagination] = useState({
    totalEvents: 0,
    currentPage: 1,
    totalPages: 0,
    limit: PAGE_SIZE,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchEventsData = useCallback(async (category, currentPage) => {
    if (category === "All") {
      return getUpcomingEvents({ page: currentPage, limit: PAGE_SIZE });
    }
    // Fetch upcoming events (up to API max limit 100) so category filtering works across pages
    return getUpcomingEvents({ page: 1, limit: 100 });
  }, []);

  const reloadEvents = useCallback(
    async (category, currentPage) => {
      setIsLoading(true);
      setError(null);
      try {
        const result = await fetchEventsData(category, currentPage);
        setEvents(result.events);
        setPagination(result.pagination);
      } catch (err) {
        setError(err?.message || "Failed to load upcoming events.");
      } finally {
        setIsLoading(false);
      }
    },
    [fetchEventsData]
  );

  useEffect(() => {
    let active = true;
    fetchEventsData(selectedCategory, page)
      .then((result) => {
        if (!active) return;
        setEvents(result.events);
        setPagination(result.pagination);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || "Failed to load upcoming events.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedCategory, page, fetchEventsData]);

  const displayedEvents = useMemo(() => {
    if (selectedCategory === "All") {
      return events;
    }
    const filtered = events.filter((item) => item.eventType === selectedCategory);
    const start = (page - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [events, selectedCategory, page]);

  const totalFilteredCount = useMemo(() => {
    if (selectedCategory === "All") {
      return pagination.totalEvents;
    }
    return events.filter((item) => item.eventType === selectedCategory).length;
  }, [events, selectedCategory, pagination.totalEvents]);

  const totalPages = useMemo(() => {
    if (selectedCategory === "All") {
      return pagination.totalPages || 0;
    }
    return totalFilteredCount === 0 ? 0 : Math.ceil(totalFilteredCount / PAGE_SIZE);
  }, [selectedCategory, pagination.totalPages, totalFilteredCount]);

  function handleSelectCategory(category) {
    setIsLoading(true);
    setError(null);
    setSelectedCategory(category);
    setPage(1);
  }

  function handlePageChange(nextPage) {
    if (selectedCategory === "All") {
      setIsLoading(true);
      setError(null);
    }
    setPage(nextPage);
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex items-center gap-2 text-sm font-medium text-[var(--text-muted)]">
          <LuFilter className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
          <span>Filter by Category:</span>
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Event category filter">
          {CATEGORY_OPTIONS.map((category) => {
            const isSelected = selectedCategory === category;
            return (
              <Button
                key={category}
                size="sm"
                variant={isSelected ? "primary" : "secondary"}
                onPress={() => handleSelectCategory(category)}
                className={
                  isSelected
                    ? "bg-[var(--brand-primary)] font-semibold text-white hover:bg-[var(--brand-primary-hover)]"
                    : "border border-[var(--border-subtle)] bg-[var(--bg-page)] text-[var(--text-main)] hover:bg-[var(--surface-secondary)]"
                }
              >
                {category}
              </Button>
            );
          })}
        </div>
      </div>

      {isLoading ? (
        <EventGridSkeleton count={6} />
      ) : error ? (
        <ErrorState
          title="Could not load upcoming events"
          message={error}
          onRetry={() => reloadEvents(selectedCategory, page)}
        />
      ) : displayedEvents.length === 0 ? (
        <EmptyState
          title={
            selectedCategory === "All"
              ? "No upcoming events found"
              : `No upcoming ${selectedCategory} events`
          }
          description={
            selectedCategory === "All"
              ? "Check back soon or host the next community initiative yourself."
              : "Try another category or create a new event in this category."
          }
          actionLabel={selectedCategory === "All" ? "Create an Event" : "Show All Categories"}
          actionHref={selectedCategory === "All" ? "/create-event" : undefined}
          onAction={
            selectedCategory === "All" ? undefined : () => handleSelectCategory("All")
          }
        />
      ) : (
        <>
          <div className="flex items-center justify-between text-sm text-[var(--text-muted)]">
            <p>
              Showing <span className="font-semibold text-[var(--text-main)]">{displayedEvents.length}</span>{" "}
              of <span className="font-semibold text-[var(--text-main)]">{totalFilteredCount}</span>{" "}
              upcoming {totalFilteredCount === 1 ? "event" : "events"}
            </p>
            {totalPages > 1 ? (
              <p>
                Page <span className="font-semibold text-[var(--text-main)]">{page}</span> of{" "}
                <span className="font-semibold text-[var(--text-main)]">{totalPages}</span>
              </p>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {displayedEvents.map((event) => (
              <EventCard key={event._id} event={event} />
            ))}
          </div>

          {totalPages > 1 ? (
            <div className="flex justify-center pt-4">
              <Pagination>
                <Pagination.Content>
                  <Pagination.Item>
                    <Pagination.Previous
                      isDisabled={page <= 1}
                      onPress={() => handlePageChange(Math.max(1, page - 1))}
                    >
                      <Pagination.PreviousIcon />
                      <span>Previous</span>
                    </Pagination.Previous>
                  </Pagination.Item>

                  {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                    (pageNumber) => (
                      <Pagination.Item key={pageNumber}>
                        <Pagination.Link
                          isActive={pageNumber === page}
                          onPress={() => handlePageChange(pageNumber)}
                        >
                          {pageNumber}
                        </Pagination.Link>
                      </Pagination.Item>
                    )
                  )}

                  <Pagination.Item>
                    <Pagination.Next
                      isDisabled={page >= totalPages}
                      onPress={() => handlePageChange(Math.min(totalPages, page + 1))}
                    >
                      <span>Next</span>
                      <Pagination.NextIcon />
                    </Pagination.Next>
                  </Pagination.Item>
                </Pagination.Content>
              </Pagination>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
