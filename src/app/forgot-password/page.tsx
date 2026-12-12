import { ForgotForm } from "@/components/forgot-form";

export default function ForgotPasswordPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-center text-3xl font-bold">Forgot password</h1>
      <p className="mt-2 text-center text-sm text-slate-500">Enter your email and we will send you a reset link.</p>
      <ForgotForm />
    </div>
  );
}
