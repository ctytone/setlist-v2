// Moving albums off the Listenlist once someone starts them. Used by the
// Server Actions that save ratings and listens.
import "server-only";

import { and, eq, sql, type SQLWrapper } from "drizzle-orm";

import { db } from "@/server/db";
import { listenlistAlbums, userAlbums } from "@/server/db/schema";

/**
 * Moves these albums from the person's Listenlist to their My Albums.
 * Albums that aren't on the Listenlist are left alone. Not run yet: put it in
 * a db.batch() with the rating or listen, so both are saved or neither is.
 */
export function moveToMyAlbums(userId: string, albumIds: SQLWrapper) {
  return db.execute(sql`
    with started as (
      delete from ${listenlistAlbums}
      where ${and(eq(listenlistAlbums.userId, userId), sql`${listenlistAlbums.albumId} in ${albumIds}`)}
      returning user_id, album_id
    )
    insert into ${userAlbums} (user_id, album_id)
    select user_id, album_id from started
    on conflict do nothing
  `);
}
