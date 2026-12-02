// Every request to /api/auth/... (sign up, sign in, sign out, get session)
// lands here and is handed to Better Auth.
// "[...all]" in the folder name means "match any path below /api/auth".
import { toNextJsHandler } from "better-auth/next-js";

import { auth } from "@/server/auth";

export const { GET, POST } = toNextJsHandler(auth);
