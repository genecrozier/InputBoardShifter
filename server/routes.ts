import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertBoardSchema, insertSettingsSchema } from "@shared/schema";
import { ZodError } from "zod";
import { fromZodError } from "zod-validation-error";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // --- BOARDS ---
  app.get("/api/boards", async (_req, res) => {
    const boards = await storage.getBoards();
    res.json(boards);
  });

  app.get("/api/boards/:id", async (req, res) => {
    const board = await storage.getBoard(req.params.id);
    if (!board) return res.status(404).json({ message: "Board not found" });
    res.json(board);
  });

  app.post("/api/boards", async (req, res) => {
    try {
      const data = insertBoardSchema.parse(req.body);
      const board = await storage.upsertBoard(data);
      res.status(201).json(board);
    } catch (e) {
      if (e instanceof ZodError) {
        return res.status(400).json({ message: fromZodError(e).message });
      }
      throw e;
    }
  });

  app.put("/api/boards/:id", async (req, res) => {
    try {
      const data = insertBoardSchema.parse({ ...req.body, id: req.params.id });
      const board = await storage.upsertBoard(data);
      res.json(board);
    } catch (e) {
      if (e instanceof ZodError) {
        return res.status(400).json({ message: fromZodError(e).message });
      }
      throw e;
    }
  });

  app.delete("/api/boards/:id", async (req, res) => {
    await storage.deleteBoard(req.params.id);
    res.status(204).send();
  });

  // --- SETTINGS ---
  app.get("/api/settings", async (_req, res) => {
    let cfg = await storage.getSettings();
    if (!cfg) {
      cfg = await storage.upsertSettings({
        serverIp: "192.168.1.100",
        serverPort: 8080,
        protocol: "tcp",
        autoReconnect: true,
        canInterface: "can0",
        baudRate: "500k",
        termination: false,
        debugLogging: false,
        hexDisplay: true,
        refreshRate: 100,
      });
    }
    res.json(cfg);
  });

  app.put("/api/settings", async (req, res) => {
    try {
      const data = insertSettingsSchema.parse(req.body);
      const cfg = await storage.upsertSettings(data);
      res.json(cfg);
    } catch (e) {
      if (e instanceof ZodError) {
        return res.status(400).json({ message: fromZodError(e).message });
      }
      throw e;
    }
  });

  // --- STATISTICS ---
  app.get("/api/statistics", async (_req, res) => {
    const stats = await storage.getStatistics();
    res.json(stats);
  });

  app.post("/api/statistics", async (req, res) => {
    try {
      const data = insertSettingsSchema.parse(req.body);
      const stat = await storage.addStatistic(data as any);
      res.status(201).json(stat);
    } catch (e) {
      if (e instanceof ZodError) {
        return res.status(400).json({ message: fromZodError(e).message });
      }
      throw e;
    }
  });

  // --- SEED ENDPOINT (populate demo boards) ---
  app.post("/api/seed", async (_req, res) => {
    const demoBoards = Array.from({ length: 12 }).map((_, i) => ({
      id: `BRD-${(i + 1).toString().padStart(3, '0')}`,
      status: Math.random() > 0.1 ? "ONLINE" : "OFFLINE",
      voltage: parseFloat((3.3 + Math.random() * 0.2).toFixed(2)),
      current: parseFloat((120 + Math.random() * 50).toFixed(0)),
      temperature: parseFloat((45 + Math.random() * 10).toFixed(1)),
      phaseShift: Math.floor(Math.random() * 361),
      lastMessage: `0x${Math.floor(Math.random() * 65535).toString(16).toUpperCase().padStart(4, '0')}`,
      uptimeHours: Math.floor(Math.random() * 100),
      uptimeMinutes: Math.floor(Math.random() * 60),
    }));

    for (const b of demoBoards) {
      await storage.upsertBoard(b);
    }

    res.json({ message: "Seeded 12 boards" });
  });

  return httpServer;
}
