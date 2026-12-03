import { Card } from "@heroui/react";
import { LuBookOpen, LuHeartHandshake, LuTrees } from "react-icons/lu";

const FOCUS_AREAS = [
  {
    icon: LuTrees,
    category: "Environmental Care",
    title: "Cleanups & Urban Plantations",
    summary:
      "Restoring parks, waterways, and neighborhood green corridors through coordinated volunteer workdays.",
  },
  {
    icon: LuHeartHandshake,
    category: "Neighborhood Relief",
    title: "Winter & Food Donation Drives",
    summary:
      "Mobilizing warm clothing, essential supplies, and community food parcels for families in need.",
  },
  {
    icon: LuBookOpen,
    category: "Shared Knowledge",
    title: "Community Education Workshops",
    summary:
      "Creating accessible tutoring, literacy, and skill-building sessions led by local mentors.",
  },
];

export function CommunityImpactSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 shadow-xs sm:p-10">
        <div className="max-w-2xl">
          <span className="text-xs font-semibold tracking-wider text-[var(--accent-cta)] uppercase">
            Community Purpose
          </span>
          <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[var(--text-main)] sm:text-3xl">
            How Our Community Makes a Difference
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
            Every initiative hosted on ImpactLink focuses on practical, grassroots action across
            core areas of social development.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
          {FOCUS_AREAS.map((item) => {
            const Icon = item.icon;
            return (
              <Card
                key={item.title}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-5 shadow-none"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--brand-primary)] text-white">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <span className="text-xs font-semibold tracking-wide text-[var(--brand-primary)] uppercase dark:text-emerald-300">
                    {item.category}
                  </span>
                </div>
                <h3 className="mt-4 text-base font-bold text-[var(--text-main)]">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-muted)]">
                  {item.summary}
                </p>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
