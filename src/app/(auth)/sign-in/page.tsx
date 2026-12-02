import Link from "next/link";

import { SignInForm } from "@/components/auth/sign-in-form";

export const metadata = { title: "Sign in · Setlist" };

export default function SignInPage() {
  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold">Sign in</h1>
      <SignInForm />
      <p className="mt-6 text-sm text-zinc-500">
        New here?{" "}
        <Link href="/sign-up" className="font-medium text-foreground underline">
          Create an account
        </Link>
      </p>
    </>
  );
}
