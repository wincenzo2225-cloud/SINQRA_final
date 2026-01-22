import { db } from "./db";
import { 
  projects, songs, generations,
  type Project, type InsertProject,
  type Song, type InsertSong,
  type Generation, type InsertGeneration
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Projects
  getProjects(userId: string): Promise<Project[]>;
  getProject(id: number): Promise<Project | undefined>;
  createProject(project: InsertProject): Promise<Project>;
  deleteProject(id: number): Promise<void>;

  // Songs
  getSongs(projectId: number): Promise<Song[]>;
  createSong(song: InsertSong): Promise<Song>;
  
  // Generations
  createGeneration(gen: InsertGeneration): Promise<Generation>;
  getGeneration(id: number): Promise<Generation | undefined>;
  updateGeneration(id: number, result: any, status: string, error?: string): Promise<Generation>;
}

export class DatabaseStorage implements IStorage {
  // Projects
  async getProjects(userId: string): Promise<Project[]> {
    return await db.select()
      .from(projects)
      .where(eq(projects.userId, userId))
      .orderBy(desc(projects.createdAt));
  }

  async getProject(id: number): Promise<Project | undefined> {
    const [project] = await db.select().from(projects).where(eq(projects.id, id));
    return project;
  }

  async createProject(insertProject: InsertProject): Promise<Project> {
    const [project] = await db.insert(projects).values(insertProject).returning();
    return project;
  }

  async deleteProject(id: number): Promise<void> {
    await db.delete(projects).where(eq(projects.id, id));
  }

  // Songs
  async getSongs(projectId: number): Promise<Song[]> {
    return await db.select()
      .from(songs)
      .where(eq(songs.projectId, projectId))
      .orderBy(desc(songs.createdAt));
  }

  async createSong(insertSong: InsertSong): Promise<Song> {
    const [song] = await db.insert(songs).values(insertSong).returning();
    return song;
  }

  // Generations
  async createGeneration(insertGen: InsertGeneration): Promise<Generation> {
    const [gen] = await db.insert(generations).values(insertGen).returning();
    return gen;
  }

  async getGeneration(id: number): Promise<Generation | undefined> {
    const [gen] = await db.select().from(generations).where(eq(generations.id, id));
    return gen;
  }

  async updateGeneration(id: number, result: any, status: string, error?: string): Promise<Generation> {
    const [gen] = await db.update(generations)
      .set({ result, status, error })
      .where(eq(generations.id, id))
      .returning();
    return gen;
  }
}

export const storage = new DatabaseStorage();
