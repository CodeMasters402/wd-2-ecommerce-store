import { RegisterForm } from "@/components/register-form";

export default function RegisterPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-center text-3xl font-bold">Create your account</h1>
      <p className="mt-2 text-center text-sm text-slate-500">Shop faster, track orders and save your wishlist.</p>
      <RegisterForm />
      <p className="mt-6 text-center text-sm text-slate-500">
        Already have an account?{" "}
        <a href="/login" className="font-medium text-brand-600 hover:underline">Sign in</a>
      </p>
    </div>
  );
}
