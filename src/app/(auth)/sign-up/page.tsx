import Link from "next/link";

import { SignUpForm } from "@/components/auth/sign-up-form";

export const metadata = { title: "Create account · Setlist" };

export default function SignUpPage() {
  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold">Create your account</h1>
      <SignUpForm />
      <p className="mt-6 text-sm text-zinc-500">
        Already have an account?{" "}
        <Link href="/sign-in" className="font-medium text-foreground underline">
          Sign in
        </Link>
      </p>
    </>
  );
}
