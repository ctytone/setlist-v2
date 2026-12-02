import Link from "next/link";
import { Suspense } from "react";

import { GoogleButton } from "@/components/auth/google-button";
import { OAuthError } from "@/components/auth/oauth-error";
import { OrDivider } from "@/components/auth/or-divider";
import { SignInForm } from "@/components/auth/sign-in-form";

export const metadata = { title: "Sign in · Setlist" };

export default function SignInPage() {
  return (
    <>
      <h1 className="mb-6 font-display text-xl font-semibold tracking-tight">Sign in</h1>
      {/* Reads "?error=" from the address, so it waits for the request. */}
      <Suspense>
        <OAuthError />
      </Suspense>
      <GoogleButton />
      <OrDivider />
      <SignInForm />
      <p className="mt-6 text-sm text-ink-soft">
        New here?{" "}
        <Link href="/sign-up" className="font-medium text-ink underline underline-offset-2">
          Create an account
        </Link>
      </p>
    </>
  );
}
