import { eq } from "drizzle-orm";
import { db } from "./db";
import {
  boards, settings, statistics,
  type Board, type InsertBoard,
  type Settings, type InsertSettings,
  type Statistics, type InsertStatistics,
} from "@shared/schema";

export interface IStorage {
  getBoards(): Promise<Board[]>;
  getBoard(id: string): Promise<Board | undefined>;
  upsertBoard(board: InsertBoard): Promise<Board>;
  deleteBoard(id: string): Promise<void>;

  getSettings(): Promise<Settings | undefined>;
  upsertSettings(data: InsertSettings): Promise<Settings>;

  getStatistics(): Promise<Statistics[]>;
  addStatistic(data: InsertStatistics): Promise<Statistics>;
}

export class DatabaseStorage implements IStorage {
  async getBoards(): Promise<Board[]> {
    return db.select().from(boards);
  }

  async getBoard(id: string): Promise<Board | undefined> {
    const [board] = await db.select().from(boards).where(eq(boards.id, id));
    return board;
  }

  async upsertBoard(board: InsertBoard): Promise<Board> {
    const [result] = await db
      .insert(boards)
      .values(board)
      .onConflictDoUpdate({ target: boards.id, set: board })
      .returning();
    return result;
  }

  async deleteBoard(id: string): Promise<void> {
    await db.delete(boards).where(eq(boards.id, id));
  }

  async getSettings(): Promise<Settings | undefined> {
    const [result] = await db.select().from(settings);
    return result;
  }

  async upsertSettings(data: InsertSettings): Promise<Settings> {
    const [result] = await db
      .insert(settings)
      .values({ id: "default", ...data })
      .onConflictDoUpdate({ target: settings.id, set: data })
      .returning();
    return result;
  }

  async getStatistics(): Promise<Statistics[]> {
    return db.select().from(statistics);
  }

  async addStatistic(data: InsertStatistics): Promise<Statistics> {
    const [result] = await db.insert(statistics).values(data).returning();
    return result;
  }
}

export const storage = new DatabaseStorage();
