import Link from "next/link";

import { GoogleButton } from "@/components/auth/google-button";
import { OrDivider } from "@/components/auth/or-divider";
import { SignUpForm } from "@/components/auth/sign-up-form";

export const metadata = { title: "Create account · Setlist" };

export default function SignUpPage() {
  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold">Create your account</h1>
      {/* With Google there's no separate sign-up: the first sign-in creates the account. */}
      <GoogleButton />
      <OrDivider />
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
