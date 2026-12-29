// The red dot on the Friends link: someone followed you since you last opened Friends.
// Checks the login on the server, so it must be wrapped in <Suspense>.
import { getCurrentUser } from "@/server/auth/session";
import { hasNewFollowers } from "@/server/follows/queries";

/** `className` places it; the link around it must be `relative`. */
export async function NewFollowerDot({ className }: { className: string }) {
  const user = await getCurrentUser();
  if (!user || !(await hasNewFollowers(user.id))) return null;
  return (
    <span className={`absolute size-2.5 rounded-full bg-red-500 ${className}`}>
      <span className="sr-only">New follower</span>
    </span>
  );
}
