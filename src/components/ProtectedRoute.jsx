"use client";

import { Spinner } from "@heroui/react";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect } from "react";
import { isSigningOut, useSession } from "@/lib/auth-client";

function ProtectedRouteFallback() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-4 py-16">
      <Spinner size="lg" />
      <p className="text-sm font-medium text-[var(--text-muted)]">
        Verifying your session...
      </p>
    </div>
  );
}

function ProtectedRouteGuard({ children }) {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isPending && !session?.user && !isSigningOut()) {
      const target = pathname ? `/login?callbackUrl=${encodeURIComponent(pathname)}` : "/login";
      router.replace(target);
    }
  }, [isPending, session, router, pathname]);

  if (isPending || !session?.user) {
    return <ProtectedRouteFallback />;
  }

  return children;
}

export function ProtectedRoute({ children }) {
  return (
    <Suspense fallback={<ProtectedRouteFallback />}>
      <ProtectedRouteGuard>{children}</ProtectedRouteGuard>
    </Suspense>
  );
}
