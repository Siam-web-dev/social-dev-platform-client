import Link from "next/link";
import { LuSprout } from "react-icons/lu";

export function BrandLogo({ inverted = false, className = "" }) {
  return (
    <Link
      href="/"
      className={`inline-flex items-center gap-2.5 font-bold tracking-tight transition-opacity hover:opacity-90 ${className}`}
    >
      <span
        className={`flex h-9 w-9 items-center justify-center rounded-lg shadow-xs ${
          inverted
            ? "bg-white/15 text-white ring-1 ring-white/25"
            : "bg-[var(--brand-primary)] text-white"
        }`}
      >
        <LuSprout className="h-5 w-5" aria-hidden="true" />
      </span>
      <span
        className={`text-lg sm:text-xl font-bold ${
          inverted ? "text-white" : "text-[var(--text-main)]"
        }`}
      >
        ImpactLink
      </span>
    </Link>
  );
}
