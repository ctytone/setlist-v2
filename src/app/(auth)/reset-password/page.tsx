import Link from "next/link";
import { Suspense } from "react";

import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export const metadata = { title: "Reset password · Setlist" };

export default function ResetPasswordPage() {
  return (
    <>
      <h1 className="mb-6 font-display text-xl font-semibold tracking-tight">Reset your password</h1>
      {/* Reads "?token=" from the address, so it waits for the request. */}
      <Suspense>
        <ResetPasswordForm />
      </Suspense>
      <p className="mt-6 text-sm text-ink-soft">
        <Link href="/sign-in" className="font-medium text-ink underline underline-offset-2">
          Back to sign in
        </Link>
      </p>
    </>
  );
}
