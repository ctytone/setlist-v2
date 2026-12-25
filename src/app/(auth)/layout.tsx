// Shared layout for the sign-in and sign-up pages: a raised panel in the middle.
// The "(auth)" folder name is a "route group": the brackets keep it out of
// the URL, so these pages live at /sign-in and /sign-up, not /auth/sign-in.
import { ModelCredit } from "@/components/home/model-credit";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 p-6">
      <div className="neu-raised w-full max-w-sm rounded-lg p-7">{children}</div>
      {/* Also on the Account page, but visitors without an account can't open that. */}
      <ModelCredit />
    </main>
  );
}
