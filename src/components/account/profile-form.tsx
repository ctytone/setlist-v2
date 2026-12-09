"use client"; // runs in the browser: a form that shows "Saving…" and errors

import { useActionState } from "react";

import { buttonClass, errorClass, inputClass, labelClass } from "@/components/auth/form-styles";
import { USERNAME_RULES } from "@/lib/username";
import { saveProfile } from "@/server/profiles/actions";

type AlbumOption = { id: number; title: string; artistName: string };

// Edits what friends see on your profile (the picture has its own control).
// Favourites are picked from your My Albums, so every choice is an album we
// already have saved.
export function ProfileForm({
  name,
  profile,
  albums,
}: {
  name: string;
  profile: { username: string; bio: string; favorites: (number | null)[] };
  albums: AlbumOption[];
}) {
  const [result, formAction, pending] = useActionState(saveProfile, null);
  const options = albums.map((a) => (
    <option key={a.id} value={a.id}>
      {a.title} · {a.artistName}
    </option>
  ));

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={labelClass}>
          Name
          <input name="name" defaultValue={name} required maxLength={50} autoComplete="name" className={inputClass} />
        </label>
        <label className={labelClass}>
          Username
          <input
            name="username"
            defaultValue={profile.username}
            required
            pattern="[A-Za-z0-9_]{3,20}"
            title={USERNAME_RULES}
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            className={inputClass}
          />
          <span className="text-xs font-normal text-ink-soft">{USERNAME_RULES}. Your profile lives at /u/username.</span>
        </label>
      </div>

      <label className={labelClass}>
        Bio
        <textarea name="bio" defaultValue={profile.bio} maxLength={160} rows={2} className={`${inputClass} resize-none`} />
      </label>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-medium">Favourite albums</legend>
        {albums.length === 0 ? (
          <p className="text-sm text-ink-soft">Add albums to My Albums first, then pick up to four here.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {profile.favorites.map((albumId, index) => (
              <select
                key={index}
                name={`favorite${index + 1}`}
                defaultValue={albumId ?? ""}
                aria-label={`Favourite album ${index + 1}`}
                className={inputClass}
              >
                <option value="">{index + 1}. Empty</option>
                {options}
              </select>
            ))}
          </div>
        )}
      </fieldset>

      {result && (
        <p role="status" className={result.ok ? "text-sm text-ink-soft" : errorClass}>
          {result.message}
        </p>
      )}
      <button type="submit" disabled={pending} className={`${buttonClass} self-start px-6`}>
        {pending ? "Saving…" : "Save profile"}
      </button>
    </form>
  );
}
