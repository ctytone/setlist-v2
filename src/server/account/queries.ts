// Reading account details for /account.
import "server-only";

import { and, desc, eq, gt } from "drizzle-orm";

import { db } from "@/server/db";
import { sessions } from "@/server/db/schema";

/**
 * Where this person is signed in, newest first. Read straight from our table:
 * Better Auth's listSessions() refuses unless you signed in within the last
 * day, which would break the account page for everyone else.
 */
export async function getMySessions(userId: string) {
  return db
    .select({ id: sessions.id, userAgent: sessions.userAgent, createdAt: sessions.createdAt })
    .from(sessions)
    .where(and(eq(sessions.userId, userId), gt(sessions.expiresAt, new Date())))
    .orderBy(desc(sessions.createdAt));
}
