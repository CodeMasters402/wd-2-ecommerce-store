import { Suspense } from "react";
import { ResetForm } from "@/components/reset-form";

export default function ResetPasswordPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-center text-3xl font-bold">Set a new password</h1>
      <Suspense>
        <ResetForm />
      </Suspense>
    </div>
  );
}
