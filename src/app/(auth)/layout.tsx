// Shared layout for the sign-in and sign-up pages: a centered card.
// The "(auth)" folder name is a "route group": the brackets keep it out of
// the URL, so these pages live at /sign-in and /sign-up, not /auth/sign-in.
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex flex-1 items-center justify-center p-6">
      <div className="w-full max-w-sm">{children}</div>
    </main>
  );
}
