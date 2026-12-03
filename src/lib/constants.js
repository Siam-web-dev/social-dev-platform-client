export const EVENT_TYPES = ["Cleanup", "Plantation", "Donation", "Education", "Other"];

export const EVENT_TYPE_META = {
  Cleanup: {
    label: "Cleanup",
    badgeClass:
      "bg-emerald-100 text-emerald-900 border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-200 dark:border-emerald-800",
  },
  Plantation: {
    label: "Plantation",
    badgeClass:
      "bg-green-100 text-green-900 border-green-200 dark:bg-green-950/70 dark:text-green-200 dark:border-green-800",
  },
  Donation: {
    label: "Donation",
    badgeClass:
      "bg-amber-100 text-amber-900 border-amber-200 dark:bg-amber-950/70 dark:text-amber-200 dark:border-amber-800",
  },
  Education: {
    label: "Education",
    badgeClass:
      "bg-teal-100 text-teal-900 border-teal-200 dark:bg-teal-950/70 dark:text-teal-200 dark:border-teal-800",
  },
  Other: {
    label: "Other",
    badgeClass:
      "bg-stone-100 text-stone-800 border-stone-200 dark:bg-stone-900/80 dark:text-stone-200 dark:border-stone-700",
  },
};

export const GALLERY_ITEMS = [
  {
    src: "/images/gallery-cleanup.jpg",
    alt: "Community volunteers organizing a neighborhood park cleanup drive",
    caption: "Neighborhood Park Cleanup",
  },
  {
    src: "/images/gallery-plantation.jpg",
    alt: "Volunteers planting young tree saplings along a sunlit community avenue",
    caption: "Urban Tree Plantation",
  },
  {
    src: "/images/gallery-donation.jpg",
    alt: "Community members packing winter coats and food parcels for distribution",
    caption: "Winter Relief & Donation Drive",
  },
  {
    src: "/images/gallery-education.jpg",
    alt: "Mentors leading an educational workshop with youth at a community center",
    caption: "Youth Learning Workshop",
  },
  {
    src: "/images/hero-community.jpg",
    alt: "ImpactLink volunteers collaborating outdoors on local social initiatives",
    caption: "Community Action Day",
  },
  {
    src: "/images/gallery-plantation.jpg",
    alt: "Neighbors watering newly planted saplings together",
    caption: "Green Canopy Initiative",
  },
  {
    src: "/images/gallery-donation.jpg",
    alt: "Sorting essential community donations for neighborhood families",
    caption: "Essential Supplies Drive",
  },
  {
    src: "/images/gallery-cleanup.jpg",
    alt: "Sorting recyclables and restoring green spaces together",
    caption: "Zero-Waste Park Effort",
  },
];

export function formatEventDate(value, options = {}) {
  if (!value) return "Date TBA";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Invalid date";

  const { includeTime = false } = options;

  if (includeTime) {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }).format(date);
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function isPastEvent(value) {
  if (!value) return false;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return false;
  return date.getTime() <= Date.now();
}

export function isValidHttpUrl(value) {
  if (typeof value !== "string" || !value.trim()) return false;
  try {
    const url = new URL(value.trim());
    return (url.protocol === "http:" || url.protocol === "https:") && Boolean(url.hostname);
  } catch {
    return false;
  }
}

export function toLocalDateTimeInputValue(isoString) {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";
  const offsetMs = date.getTimezoneOffset() * 60 * 1000;
  const local = new Date(date.getTime() - offsetMs);
  return local.toISOString().slice(0, 16);
}
