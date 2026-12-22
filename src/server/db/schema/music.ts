// Our own copy of the music catalog. An album is saved here (with its artist
// and tracks) the first time anyone opens it, and from then on it's always
// read from here, never from Deezer again.
//
//   artists  one row per artist
//   albums   one row per album, linked to its artist
//   tracks   one row per song, linked to its album
//
// Every table has our own `id` (used in URLs and by ratings) plus Deezer's id
// in `deezer_id`, which is unique so the same album can't be saved twice.
import { relations } from "drizzle-orm";
import { bigint, boolean, date, index, integer, pgTable, text, timestamp } from "drizzle-orm/pg-core";

// Deezer ids can be larger than a normal integer column holds, so they're
// "bigint". mode: "number" means we handle them as normal JS numbers.
const deezerId = () => bigint("deezer_id", { mode: "number" }).notNull().unique();

export const artists = pgTable("artists", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(), // 1, 2, 3, ...
  deezerId: deezerId(),
  name: text("name").notNull(),
  pictureUrl: text("picture_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const albums = pgTable(
  "albums",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    deezerId: deezerId(),
    artistId: integer("artist_id")
      .notNull()
      .references(() => artists.id),
    title: text("title").notNull(),
    coverUrl: text("cover_url").notNull(), // 500px, Deezer-hosted
    coverThumbUrl: text("cover_thumb_url").notNull(), // 250px, for lists
    releaseDate: date("release_date"), // null if Deezer doesn't know
    recordType: text("record_type").notNull(), // album / ep / single / compile
    label: text("label"),
    upc: text("upc"), // barcode, handy for matching albums across services
    spotifyUrl: text("spotify_url"), // filled in the first time someone clicks the Spotify logo
    genres: text("genres").array().notNull().default([]),
    explicit: boolean("explicit").notNull().default(false),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("albums_artist_id_idx").on(table.artistId)],
);

export const tracks = pgTable(
  "tracks",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    deezerId: deezerId(),
    albumId: integer("album_id")
      .notNull()
      .references(() => albums.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    // Usually the album's artist, but differs on compilations and features.
    artistName: text("artist_name").notNull(),
    diskNumber: integer("disk_number").notNull().default(1),
    trackPosition: integer("track_position").notNull(),
    durationSeconds: integer("duration_seconds").notNull(),
    isrc: text("isrc"), // recording id, handy for matching songs across services
    explicit: boolean("explicit").notNull().default(false),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("tracks_album_id_idx").on(table.albumId)],
);

// "Relations" let Drizzle fetch linked rows in one go, e.g. an album together
// with its artist and tracks. They don't change the database itself.
export const artistsRelations = relations(artists, ({ many }) => ({
  albums: many(albums),
}));

export const albumsRelations = relations(albums, ({ one, many }) => ({
  artist: one(artists, { fields: [albums.artistId], references: [artists.id] }),
  tracks: many(tracks),
}));

export const tracksRelations = relations(tracks, ({ one }) => ({
  album: one(albums, { fields: [tracks.albumId], references: [albums.id] }),
}));
