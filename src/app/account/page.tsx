// /account — your account, only visible to you.
//   Profile       what friends see on /u/<username>
//   Sign-in       email, password, Google
//   Devices       where you're signed in
//   Your data     download everything as a spreadsheet
//   Delete        remove the account for good
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { DeleteAccount, GoogleConnection, SignOutOtherDevices } from "@/components/account/account-buttons";
import { AvatarPicker } from "@/components/account/avatar-picker";
import { PasswordForm } from "@/components/account/password-form";
import { ProfileForm } from "@/components/account/profile-form";
import { Avatar } from "@/components/auth/avatar";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { ModelCredit } from "@/components/home/model-credit";
import { AccountSkeleton } from "@/components/layout/skeletons";
import { describeDevice } from "@/lib/device";
import { auth } from "@/server/auth";
import { getMySessions } from "@/server/account/queries";
import { getCurrentUser } from "@/server/auth/session";
import { getMyAlbums } from "@/server/library/queries";
import { getAvatarUrl, getMyProfile } from "@/server/profiles/queries";

export const metadata = { title: "Account · Setlist" };

const panelClass = "neu-raised flex flex-col gap-4 rounded-lg p-6";
const headingClass = "font-display text-lg font-semibold tracking-tight";

export default function AccountPage() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 p-6 pt-10">
      {/* Who's signed in is only known per visit, so the content waits in Suspense. */}
      <Suspense fallback={<AccountSkeleton />}>
        <AccountContent />
      </Suspense>
    </main>
  );
}

async function AccountContent() {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");

  const requestHeaders = await headers();
  // Everything at once instead of one after the other.
  const [avatarUrl, profile, myAlbums, accounts, sessions, current] = await Promise.all([
    getAvatarUrl(user.id),
    getMyProfile(user.id),
    getMyAlbums(user.id),
    auth.api.listUserAccounts({ headers: requestHeaders }),
    getMySessions(user.id),
    auth.api.getSession({ headers: requestHeaders }),
  ]);
  const hasPassword = accounts.some((a) => a.providerId === "credential");
  const googleAccountId = accounts.find((a) => a.providerId === "google")?.id ?? null;

  return (
    <>
      <div className="flex flex-wrap items-center gap-4">
        <Avatar name={user.name} image={avatarUrl} className="size-16 text-2xl" />
        <div className="flex min-w-0 flex-1 flex-col">
          <h1 className="truncate font-display text-2xl font-semibold tracking-tight">{user.name}</h1>
          {profile.username ? (
            <Link href={`/u/${profile.username}`} className="text-sm text-ink-soft underline underline-offset-2">
              @{profile.username} · View your profile
            </Link>
          ) : (
            <p className="text-sm text-ink-soft">Pick a username below to get a profile page.</p>
          )}
        </div>
        <SignOutButton />
      </div>

      <section className={panelClass}>
        <h2 className={headingClass}>Profile</h2>
        <AvatarPicker name={user.name} avatarUrl={avatarUrl} />
        <ProfileForm
          name={user.name}
          profile={profile}
          albums={myAlbums.map((a) => ({ id: a.id, title: a.title, artistName: a.artistName }))}
        />
      </section>

      <section className={panelClass}>
        <h2 className={headingClass}>Sign-in</h2>
        <p className="text-sm">
          Email: <span className="font-medium">{user.email}</span>
        </p>
        <PasswordForm hasPassword={hasPassword} />
        <GoogleConnection googleAccountId={googleAccountId} canDisconnect={hasPassword} />
      </section>

      <section className={panelClass}>
        <h2 className={headingClass}>Devices</h2>
        <ul className="flex flex-col gap-2 text-sm">
          {sessions.map((session) => (
            <li key={session.id} className="flex flex-wrap justify-between gap-2">
              <span className="font-medium">
                {describeDevice(session.userAgent)}
                {session.id === current?.session.id && <span className="ml-2 text-ink-soft">(this device)</span>}
              </span>
              <span className="text-ink-soft">Signed in {session.createdAt.toLocaleDateString("en-US", { dateStyle: "medium" })}</span>
            </li>
          ))}
        </ul>
        {sessions.length > 1 && <SignOutOtherDevices />}
      </section>

      <section className={panelClass}>
        <h2 className={headingClass}>Your data</h2>
        <p className="text-sm text-ink-soft">Your album ratings, song ratings and My Albums as one spreadsheet (CSV) file.</p>
        {/* A plain link, not <Link>: it downloads a file instead of opening a page. */}
        <a href="/account/export" download className="neu-key self-start rounded-full px-5 py-2 text-sm font-semibold">
          Download my data
        </a>
      </section>

      <section className={panelClass}>
        <h2 className={`${headingClass} text-danger`}>Delete account</h2>
        <DeleteAccount hasPassword={hasPassword} />
      </section>

      <ModelCredit />
    </>
  );
}
