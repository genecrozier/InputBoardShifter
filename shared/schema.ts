import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, real, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const boards = pgTable("boards", {
  id: varchar("id", { length: 16 }).primaryKey(),
  status: text("status").notNull().default("OFFLINE"),
  voltage: real("voltage").notNull().default(0),
  current: real("current").notNull().default(0),
  temperature: real("temperature").notNull().default(0),
  phaseShift: integer("phase_shift").notNull().default(0),
  lastMessage: text("last_message").notNull().default("0x0000"),
  uptimeHours: integer("uptime_hours").notNull().default(0),
  uptimeMinutes: integer("uptime_minutes").notNull().default(0),
});

export const insertBoardSchema = createInsertSchema(boards);
export type InsertBoard = z.infer<typeof insertBoardSchema>;
export type Board = typeof boards.$inferSelect;

export const settings = pgTable("settings", {
  id: varchar("id", { length: 32 }).primaryKey().default("default"),
  serverIp: text("server_ip").notNull().default("192.168.1.100"),
  serverPort: integer("server_port").notNull().default(8080),
  protocol: text("protocol").notNull().default("tcp"),
  autoReconnect: boolean("auto_reconnect").notNull().default(true),
  canInterface: text("can_interface").notNull().default("can0"),
  baudRate: text("baud_rate").notNull().default("500k"),
  termination: boolean("termination").notNull().default(false),
  debugLogging: boolean("debug_logging").notNull().default(false),
  hexDisplay: boolean("hex_display").notNull().default(true),
  refreshRate: integer("refresh_rate").notNull().default(100),
});

export const insertSettingsSchema = createInsertSchema(settings).omit({ id: true });
export type InsertSettings = z.infer<typeof insertSettingsSchema>;
export type Settings = typeof settings.$inferSelect;

export const statistics = pgTable("statistics", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
  rxKbps: real("rx_kbps").notNull().default(0),
  txKbps: real("tx_kbps").notNull().default(0),
  errorType: text("error_type"),
  errorCount: integer("error_count").default(0),
  avgLatency: real("avg_latency").default(0),
  packetLoss: real("packet_loss").default(0),
  busUtilization: real("bus_utilization").default(0),
});

export const insertStatisticsSchema = createInsertSchema(statistics).omit({ id: true as const });
export type InsertStatistics = z.infer<typeof insertStatisticsSchema>;
export type Statistics = typeof statistics.$inferSelect;
