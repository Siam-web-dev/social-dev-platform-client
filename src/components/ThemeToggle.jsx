"use client";

import { Button } from "@heroui/react";
import { LuMoon, LuSun } from "react-icons/lu";
import { useTheme } from "./ThemeProvider";

export function ThemeToggle({ className = "" }) {
  const { theme, mounted, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <Button
      isIconOnly
      variant="ghost"
      size="sm"
      onPress={toggleTheme}
      aria-label={mounted && isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={mounted && isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={`border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-main)] hover:bg-[var(--surface-secondary)] ${className}`}
    >
      {mounted && isDark ? (
        <LuSun className="h-4 w-4 text-[var(--accent-cta)]" aria-hidden="true" />
      ) : (
        <LuMoon className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
      )}
    </Button>
  );
}
