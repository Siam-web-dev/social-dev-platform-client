"use client";

import {
  Button,
  Card,
  Description,
  FieldError,
  Input,
  Label,
  Spinner,
  TextField,
} from "@heroui/react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FaGithub, FaGoogle } from "react-icons/fa6";
import { LuEye, LuEyeOff, LuSprout } from "react-icons/lu";
import { clearAuthTokenCache } from "@/lib/api";
import { signIn, signUp, useSession } from "@/lib/auth-client";
import { isValidHttpUrl } from "@/lib/constants";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

export function RegisterClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/";
  const { data: session, isPending } = useSession();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [socialLoading, setSocialLoading] = useState(null);
  const [providers, setProviders] = useState({ google: false, github: false });

  useEffect(() => {
    if (!isPending && session?.user) {
      router.replace(callbackUrl);
    }
  }, [isPending, session, router, callbackUrl]);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/providers")
      .then((res) => (res.ok ? res.json() : { google: false, github: false }))
      .then((data) => {
        if (active) setProviders(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  function validate() {
    const nextErrors = {};

    if (!name.trim()) {
      nextErrors.name = "Full name is required.";
    } else if (name.trim().length < 2) {
      nextErrors.name = "Name must be at least 2 characters.";
    }

    if (!email.trim()) {
      nextErrors.email = "Email address is required.";
    } else if (!EMAIL_REGEX.test(email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (photoUrl.trim() && !isValidHttpUrl(photoUrl.trim())) {
      nextErrors.photoUrl = "Photo URL must be a valid HTTP or HTTPS URL.";
    }

    if (!password) {
      nextErrors.password = "Password is required.";
    } else if (password.length < MIN_PASSWORD_LENGTH) {
      nextErrors.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = "Please confirm your password.";
    } else if (confirmPassword !== password) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }

    return nextErrors;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setAuthError("");

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      clearAuthTokenCache();
      const payload = {
        name: name.trim(),
        email: email.trim(),
        password,
      };
      if (photoUrl.trim()) {
        payload.image = photoUrl.trim();
      }

      const { error } = await signUp.email(payload);

      if (error) {
        const message = error.message || "Could not create your account.";
        setAuthError(message);
        toast.error(message);
        return;
      }

      toast.success("Account created! Welcome to ImpactLink.");
      router.push(callbackUrl);
      router.refresh();
    } catch {
      const message = "Unable to register right now. Please try again.";
      setAuthError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleSocialSignup(provider) {
    setAuthError("");
    setSocialLoading(provider);
    try {
      clearAuthTokenCache();
      const { error } = await signIn.social({
        provider,
        callbackURL: callbackUrl,
      });
      if (error) {
        const message = error.message || `Could not sign up with ${provider}.`;
        setAuthError(message);
        toast.error(message);
        setSocialLoading(null);
      }
    } catch {
      toast.error(`Unable to start ${provider} sign up.`);
      setSocialLoading(null);
    }
  }

  if (isPending || session?.user) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  const hasSocial = providers.google || providers.github;

  return (
    <div className="mx-auto flex min-h-[calc(100vh-14rem)] max-w-md items-center px-4 py-12 sm:px-6">
      <Card className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 shadow-sm sm:p-8">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--brand-primary)] text-white">
            <LuSprout className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-main)]">
            Join ImpactLink
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Create an account to host or participate in community initiatives.
          </p>
        </div>

        {authError ? (
          <div
            role="alert"
            className="mb-5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/50 dark:text-red-300"
          >
            {authError}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <TextField
            isRequired
            fullWidth
            name="name"
            value={name}
            isInvalid={Boolean(errors.name)}
            onChange={(val) => {
              setName(val);
              if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
            }}
          >
            <Label>Name</Label>
            <Input placeholder="Ayesha Rahman" autoComplete="name" />
            {errors.name ? <FieldError>{errors.name}</FieldError> : null}
          </TextField>

          <TextField
            isRequired
            fullWidth
            name="email"
            type="email"
            value={email}
            isInvalid={Boolean(errors.email)}
            onChange={(val) => {
              setEmail(val);
              if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
            }}
          >
            <Label>Email</Label>
            <Input placeholder="you@example.com" autoComplete="email" />
            {errors.email ? <FieldError>{errors.email}</FieldError> : null}
          </TextField>

          <TextField
            fullWidth
            name="photoUrl"
            type="url"
            value={photoUrl}
            isInvalid={Boolean(errors.photoUrl)}
            onChange={(val) => {
              setPhotoUrl(val);
              if (errors.photoUrl) setErrors((prev) => ({ ...prev, photoUrl: undefined }));
            }}
          >
            <Label>Photo URL (Optional)</Label>
            <Input placeholder="https://example.com/avatar.jpg" />
            {errors.photoUrl ? <FieldError>{errors.photoUrl}</FieldError> : null}
          </TextField>

          <TextField
            isRequired
            fullWidth
            name="password"
            value={password}
            isInvalid={Boolean(errors.password)}
            onChange={(val) => {
              setPassword(val);
              if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
            }}
          >
            <Label>Password</Label>
            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                placeholder="At least 8 characters"
                autoComplete="new-password"
                className="w-full pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute top-1/2 right-3 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-main)]"
              >
                {showPassword ? (
                  <LuEyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <LuEye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
            {errors.password ? (
              <FieldError>{errors.password}</FieldError>
            ) : (
              <Description>Minimum 8 characters required.</Description>
            )}
          </TextField>

          <TextField
            isRequired
            fullWidth
            name="confirmPassword"
            value={confirmPassword}
            isInvalid={Boolean(errors.confirmPassword)}
            onChange={(val) => {
              setConfirmPassword(val);
              if (errors.confirmPassword) {
                setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
              }
            }}
          >
            <Label>Confirm Password</Label>
            <div className="relative">
              <Input
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Re-enter your password"
                autoComplete="new-password"
                className="w-full pr-10"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                className="absolute top-1/2 right-3 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-main)]"
              >
                {showConfirmPassword ? (
                  <LuEyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <LuEye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
            {errors.confirmPassword ? <FieldError>{errors.confirmPassword}</FieldError> : null}
          </TextField>

          <Button
            type="submit"
            fullWidth
            size="lg"
            isDisabled={isSubmitting || Boolean(socialLoading)}
            className="mt-2 h-11 rounded-lg bg-[var(--brand-primary)] font-semibold text-white hover:bg-[var(--brand-primary-hover)]"
          >
            {isSubmitting ? <Spinner color="current" size="sm" /> : null}
            {isSubmitting ? "Creating Account..." : "Register"}
          </Button>
        </form>

        {hasSocial ? (
          <div className="mt-5 space-y-3">
            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-[var(--border-subtle)]" />
              <span className="mx-3 shrink-0 text-xs font-medium text-[var(--text-muted)] uppercase">
                Or continue with
              </span>
              <div className="flex-grow border-t border-[var(--border-subtle)]" />
            </div>

            {providers.google ? (
              <Button
                fullWidth
                isDisabled={isSubmitting || Boolean(socialLoading)}
                onPress={() => handleSocialSignup("google")}
                className="h-10 gap-2 rounded-lg bg-[var(--accent-cta)] font-semibold text-white hover:bg-[var(--accent-cta-hover)]"
              >
                {socialLoading === "google" ? (
                  <Spinner color="current" size="sm" />
                ) : (
                  <FaGoogle className="h-4 w-4" aria-hidden="true" />
                )}
                Continue with Google
              </Button>
            ) : null}

            {providers.github ? (
              <Button
                fullWidth
                variant="secondary"
                isDisabled={isSubmitting || Boolean(socialLoading)}
                onPress={() => handleSocialSignup("github")}
                className="h-10 gap-2 rounded-lg border border-[var(--border-subtle)] font-semibold text-[var(--text-main)]"
              >
                {socialLoading === "github" ? (
                  <Spinner color="current" size="sm" />
                ) : (
                  <FaGithub className="h-4 w-4" aria-hidden="true" />
                )}
                Continue with GitHub
              </Button>
            ) : null}
          </div>
        ) : null}

        <p className="mt-6 text-center text-sm text-[var(--text-muted)]">
          Already have an account?{" "}
          <Link
            href={
              callbackUrl && callbackUrl !== "/"
                ? `/login?callbackUrl=${encodeURIComponent(callbackUrl)}`
                : "/login"
            }
            className="font-semibold text-[var(--brand-primary)] hover:underline dark:text-emerald-300"
          >
            Login
          </Link>
        </p>
      </Card>
    </div>
  );
}
