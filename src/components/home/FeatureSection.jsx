import { Card } from "@heroui/react";
import { LuAward, LuCalendarPlus, LuCompass, LuUsers } from "react-icons/lu";

const FEATURES = [
  {
    icon: LuCompass,
    title: "Discover Community Events",
    description:
      "Browse upcoming neighborhood cleanups, tree plantations, and relief drives near you.",
  },
  {
    icon: LuUsers,
    title: "Join Social Initiatives",
    description:
      "Reserve your spot with one click and connect with organizers making tangible change.",
  },
  {
    icon: LuCalendarPlus,
    title: "Create Your Own Events",
    description:
      "Publish initiatives in minutes, share clear meeting details, and mobilize volunteers.",
  },
  {
    icon: LuAward,
    title: "Track Your Participation",
    description:
      "Keep all your joined and organized community events neatly organized in one dashboard.",
  },
];

export function FeatureSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map((feature) => {
          const Icon = feature.icon;
          return (
            <Card
              key={feature.title}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 text-center shadow-xs transition-shadow hover:shadow-sm"
            >
              <div className="mx-auto mb-3.5 flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--brand-primary)]/10 text-[var(--brand-primary)] dark:bg-[var(--brand-primary)]/25 dark:text-emerald-300">
                <Icon className="h-6 w-6" aria-hidden="true" />
              </div>
              <h2 className="text-base font-bold text-[var(--text-main)]">{feature.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                {feature.description}
              </p>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
