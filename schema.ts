import { pgTable, text, serial, integer, boolean, timestamp, jsonb, varchar } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Import Auth and Chat models from integrations
export * from "./models/auth";
export * from "./models/chat";

import { users } from "./models/auth";

// === PROJECTS ===
export const projects = pgTable("projects", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(), // Links to auth.users.id
  title: text("title").notNull(),
  genre: text("genre"), // Pop, Rock, etc.
  mood: text("mood"),   // Happy, Sad, etc.
  bpm: integer("bpm"),
  isPublic: boolean("is_public").default(false),
  coverImage: text("cover_image"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const projectsRelations = relations(projects, ({ one, many }) => ({
  user: one(users, {
    fields: [projects.userId],
    references: [users.id],
  }),
  songs: many(songs),
}));

// === SONGS ===
export const songs = pgTable("songs", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").notNull(),
  title: text("title").notNull(),
  audioUrl: text("audio_url"),
  duration: integer("duration"), // in seconds
  lyrics: text("lyrics"),
  status: text("status").default("draft"), // draft, generating, completed, failed
  isInstrumental: boolean("is_instrumental").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const songsRelations = relations(songs, ({ one }) => ({
  project: one(projects, {
    fields: [songs.projectId],
    references: [projects.id],
  }),
}));

// === GENERATION JOBS ===
export const generations = pgTable("generations", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  projectId: integer("project_id"), // Optional, might be standalone generation
  type: text("type").notNull(), // 'music', 'lyrics'
  prompt: text("prompt").notNull(),
  params: jsonb("params"), // Store extra params like bpm, genre
  status: text("status").notNull().default("pending"), // pending, processing, completed, failed
  result: jsonb("result"), // Store the output URL or text
  error: text("error"),
  createdAt: timestamp("created_at").defaultNow(),
});

// === SCHEMAS ===
export const insertProjectSchema = createInsertSchema(projects).omit({ 
  id: true, 
  userId: true, 
  createdAt: true, 
  updatedAt: true 
});

export const insertSongSchema = createInsertSchema(songs).omit({ 
  id: true, 
  createdAt: true,
  status: true,
  audioUrl: true,
  duration: true
});

export const insertGenerationSchema = createInsertSchema(generations).omit({ 
  id: true, 
  userId: true, 
  createdAt: true, 
  status: true, 
  result: true, 
  error: true 
});

// === TYPES ===
export type Project = typeof projects.$inferSelect;
export type InsertProject = z.infer<typeof insertProjectSchema>;
export type Song = typeof songs.$inferSelect;
export type InsertSong = z.infer<typeof insertSongSchema>;
export type Generation = typeof generations.$inferSelect;
export type InsertGeneration = z.infer<typeof insertGenerationSchema>;
