import { Spinner } from "@heroui/react";
import { Suspense } from "react";
import { RegisterClient } from "@/components/auth/RegisterClient";

export const metadata = {
  title: "Register | ImpactLink",
  description: "Create an ImpactLink account to organize and join social development events.",
};

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <Spinner size="lg" />
        </div>
      }
    >
      <RegisterClient />
    </Suspense>
  );
}
