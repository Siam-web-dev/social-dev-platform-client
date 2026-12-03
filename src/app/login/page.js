import { Spinner } from "@heroui/react";
import { Suspense } from "react";
import { LoginClient } from "@/components/auth/LoginClient";

export const metadata = {
  title: "Login | ImpactLink",
  description: "Sign in to your ImpactLink account to create and join community events.",
};

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <Spinner size="lg" />
        </div>
      }
    >
      <LoginClient />
    </Suspense>
  );
}
