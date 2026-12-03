"use client";

import { Button, Input } from "@heroui/react";
import { useState } from "react";
import toast from "react-hot-toast";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = email.trim();

    if (!trimmed) {
      setError("Please enter your email address.");
      return;
    }

    if (!EMAIL_REGEX.test(trimmed)) {
      setError("Please enter a valid email address.");
      return;
    }

    setError("");
    setEmail("");
    toast.success("Thanks for subscribing to ImpactLink community digests!");
  }

  return (
    <section className="mx-auto max-w-7xl px-4 pt-4 pb-16 sm:px-6 lg:px-8">
      <div className="rounded-2xl bg-[#1B4332] px-6 py-8 text-white shadow-sm sm:px-10 sm:py-10 dark:border dark:border-[var(--border-subtle)] dark:bg-[#142D22]">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-md">
            <h2 className="text-xl font-bold sm:text-2xl">Newsletter</h2>
            <p className="mt-1 text-sm text-emerald-100/85">
              Stay informed about local cleanups, plantation days, and seasonal relief drives.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="w-full max-w-lg">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex-1">
                <label htmlFor="newsletter-email" className="sr-only">
                  Email address
                </label>
                <Input
                  id="newsletter-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError("");
                  }}
                  placeholder="Enter your email address"
                  className="h-11 w-full rounded-lg border border-white/20 bg-white px-3.5 text-sm text-[#132219] placeholder:text-[#52665A]"
                />
              </div>
              <Button
                type="submit"
                className="h-11 shrink-0 rounded-lg bg-[var(--accent-cta)] px-6 text-sm font-semibold text-white hover:bg-[var(--accent-cta-hover)]"
              >
                Subscribe
              </Button>
            </div>
            {error ? (
              <p className="mt-2 text-xs font-medium text-amber-200" role="alert">
                {error}
              </p>
            ) : null}
          </form>
        </div>
      </div>
    </section>
  );
}
