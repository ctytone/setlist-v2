// /friends — find someone by username, then your friends (you follow each other),
// people you follow, and people who follow you.
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { Avatar } from "@/components/auth/avatar";
import { buttonClass, inputClass, labelClass } from "@/components/auth/form-styles";
import { FollowButton } from "@/components/follows/follow-button";
import { MarkFollowersSeen } from "@/components/follows/mark-followers-seen";
import { FriendsSkeleton } from "@/components/layout/skeletons";
import { normalizeUsername } from "@/lib/username";
import { getCurrentUser } from "@/server/auth/session";
import { getConnections, hasNewFollowers } from "@/server/follows/queries";
import { getMyProfile, getPerson } from "@/server/profiles/queries";

export const metadata = { title: "Friends · Setlist" };

type Person = Awaited<ReturnType<typeof getConnections>>[number];

export default function FriendsPage({ searchParams }: PageProps<"/friends">) {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-8 p-6 pt-10">
      {/* Who's signed in is only known per visit, so the content waits in Suspense. */}
      <Suspense fallback={<FriendsSkeleton />}>
        <FriendsContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function FriendsContent({ searchParams }: Pick<PageProps<"/friends">, "searchParams">) {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");

  const { username } = await searchParams;
  // People often type the @ too, and it isn't part of the username.
  const typed = (typeof username === "string" ? username : "").trim().replace(/^@/, "").slice(0, 50);
  const wanted = normalizeUsername(typed);
  const [people, me, found, newFollowers] = await Promise.all([
    getConnections(user.id),
    getMyProfile(user.id),
    wanted ? getPerson(wanted) : null,
    hasNewFollowers(user.id),
  ]);
  const connection = people.find((p) => p.userId === found?.userId);

  return (
    <>
      {newFollowers && <MarkFollowersSeen />}
      <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl">Friends</h1>
      <section className="flex flex-col gap-3">
        {/* A plain form: submitting it goes to /friends?username=..., so it works without JavaScript. */}
        <form action="/friends" role="search" className="flex items-end gap-3">
          <label className={`${labelClass} min-w-0 flex-1`}>
            Find someone by username
            <input name="username" defaultValue={typed} required maxLength={50} autoComplete="off" autoCapitalize="none" spellCheck={false} className={inputClass} />
          </label>
          <button type="submit" className={`${buttonClass} px-6`}>
            Find
          </button>
        </form>
        <p className="text-sm text-ink-soft">
          {me.username ? (
            <>
              Friends can find you as <span className="font-bold text-ink">@{me.username}</span>.
            </>
          ) : (
            <>
              Friends can’t find you yet.{" "}
              <Link href="/account" className="font-bold text-ink underline">
                Pick a username
              </Link>
            </>
          )}
        </p>
        {typed && (
          <div role="status">
            {!found ? (
              <p>Nobody has the username “{typed}”. Check the spelling.</p>
            ) : found.userId === user.id ? (
              <p>That’s you!</p>
            ) : (
              <PersonRow person={{ ...found, following: connection?.following ?? false, followsYou: connection?.followsYou ?? false }} />
            )}
          </div>
        )}
      </section>

      <PeopleList
        title="Friends"
        people={people.filter((p) => p.following && p.followsYou)}
        empty="No friends yet. When you and someone else follow each other, they show up here."
      />
      <PeopleList title="Following" people={people.filter((p) => p.following && !p.followsYou)} />
      <PeopleList title="Follows you" people={people.filter((p) => !p.following)} />
    </>
  );
}

/** One titled list. With nobody in it, shows `empty`, or nothing at all. */
function PeopleList({ title, people, empty }: { title: string; people: Person[]; empty?: string }) {
  if (people.length === 0 && !empty) return null;
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-2xl font-bold">{title}</h2>
      {people.length === 0 ? (
        <p className="text-ink-soft">{empty}</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {people.map((person) => (
            <li key={person.userId}>
              <PersonRow person={person} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** Picture, name and Follow button. */
function PersonRow({ person }: { person: Person }) {
  const who = (
    <>
      <Avatar name={person.name} image={person.avatarUrl} className="size-12 shrink-0 text-xl" />
      <span className="flex min-w-0 flex-col">
        <span className="truncate font-bold">{person.name}</span>
        {person.username && <span className="truncate text-ink-soft">@{person.username}</span>}
      </span>
    </>
  );
  return (
    <div className="flex items-center gap-3 rounded-md bg-ink/[0.07] p-3">
      {/* Someone who hasn't picked a username yet has no profile to open or follow. */}
      {person.username ? (
        <>
          <Link href={`/u/${person.username}`} className="flex min-w-0 flex-1 items-center gap-3">
            {who}
          </Link>
          <FollowButton username={person.username} following={person.following} followsYou={person.followsYou} />
        </>
      ) : (
        who
      )}
    </div>
  );
}
