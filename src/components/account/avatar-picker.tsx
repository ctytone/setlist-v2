"use client"; // runs in the browser: reads the file you pick and shrinks it

import { useRef, useState, useTransition } from "react";

import { Avatar } from "@/components/auth/avatar";
import { errorClass } from "@/components/auth/form-styles";
import { removeAvatar, uploadAvatar } from "@/server/profiles/avatar-actions";

const SIZE = 256; // px; shown at most 96px, so this stays sharp on high-res screens

// "Upload picture" from your files. The picture is cropped to a square from
// its middle and shrunk to 256×256 right here in the browser, so only a
// small JPEG (about 20 KB) is sent and stored.
export function AvatarPicker({ name, avatarUrl }: { name: string; avatarUrl: string | null }) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleFile(file: File | undefined) {
    if (!file) return;
    setError(null);
    startTransition(async () => {
      const jpeg = await shrinkToSquareJpeg(file);
      if (input.current) input.current.value = ""; // picking the same file again still works
      if (!jpeg) {
        setError("Couldn't read that picture. Try a JPG or PNG.");
        return;
      }
      const form = new FormData();
      form.set("picture", jpeg, "avatar.jpg");
      const result = await uploadAvatar(form);
      if (!result.ok) setError(result.error);
    });
  }

  function handleRemove() {
    setError(null);
    startTransition(async () => {
      const result = await removeAvatar();
      if (!result.ok) setError(result.error);
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-4">
      <Avatar name={name} image={avatarUrl} className="size-20 text-3xl" />
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap gap-2">
          {/* The real file input is hidden; this label is the visible button for it. */}
          <label className={`neu-key cursor-pointer rounded-full px-5 py-2 text-sm font-semibold ${pending ? "pointer-events-none opacity-60" : ""}`}>
            {pending ? "Saving…" : avatarUrl ? "Change picture" : "Upload picture"}
            <input
              ref={input}
              type="file"
              accept="image/*"
              disabled={pending}
              onChange={(event) => handleFile(event.target.files?.[0])}
              className="sr-only"
            />
          </label>
          {avatarUrl && (
            <button type="button" onClick={handleRemove} disabled={pending} className="rounded-full px-4 py-2 text-sm font-medium text-ink-soft hover:text-ink">
              Remove
            </button>
          )}
        </div>
        <p className="text-xs text-ink-soft">{avatarUrl ? "Shown on your profile and in the top bar." : "Without one, your profile shows the first letter of your name."}</p>
        {error && <p className={errorClass}>{error}</p>}
      </div>
    </div>
  );
}

// Crops the middle square of a picture, shrinks it to SIZE×SIZE and returns a
// JPEG, or null if the browser can't read the file (e.g. some iPhone HEIC files).
async function shrinkToSquareJpeg(file: File): Promise<Blob | null> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file); // also turns sideways phone photos upright
  } catch {
    return null;
  }
  const side = Math.min(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const context = canvas.getContext("2d");
  if (!context) return null;
  context.fillStyle = "#ffffff"; // JPEGs can't be see-through, so fill transparent parts with white
  context.fillRect(0, 0, SIZE, SIZE);
  context.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, SIZE, SIZE);
  bitmap.close();
  return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
}
