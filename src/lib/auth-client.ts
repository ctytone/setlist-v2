// The browser side of sign-in. Components use this to sign up, sign in,
// sign out, and check who's logged in. It just calls /api/auth/... and
// holds no secrets, so it's safe to use in client components.
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient();
