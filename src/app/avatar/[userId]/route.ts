// /avatar/<user id>?v=<time> — serves someone's uploaded profile picture.
// The address changes with every upload (the ?v= part), so browsers and
// Vercel's CDN may keep each picture for a year without showing an old one.
import { getAvatarImage } from "@/server/profiles/queries";

export async function GET(_request: Request, { params }: RouteContext<"/avatar/[userId]">) {
  const image = await getAvatarImage((await params).userId);
  if (!image) return new Response("No picture", { status: 404 });

  return new Response(new Uint8Array(image), {
    headers: {
      "Content-Type": "image/jpeg", // uploads are checked to be JPEGs
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
