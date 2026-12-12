import { Suspense } from "react";
import { googleIsConfigured } from "@/lib/store";
import { LoginForm } from "@/components/login-form";

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-center text-3xl font-bold">Welcome back</h1>
      <p className="mt-2 text-center text-sm text-slate-500">Sign in to your NorthMart account.</p>
      <Suspense>
        <LoginForm googleEnabled={googleIsConfigured()} />
      </Suspense>
      <p className="mt-6 text-center text-sm text-slate-500">
        New to NorthMart?{" "}
        <a href="/register" className="font-medium text-brand-600 hover:underline">Create an account</a>
      </p>
    </div>
  );
}
