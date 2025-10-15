import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, boolean, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table (existing)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

// Workers table
export const workers = pgTable("workers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  employeeId: text("employee_id").notNull().unique(),
  zone: text("zone").notNull(),
  skills: text("skills").array().notNull().default([]),
  isActive: boolean("is_active").notNull().default(true),
  lastActivity: timestamp("last_activity").defaultNow(),
});

// Labor tasks table
export const laborTasks = pgTable("labor_tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  activityType: text("activity_type").notNull().default("loading"), // loading, putaway, picking, unloading
  priority: text("priority").notNull().default("medium"), // low, medium, high
  status: text("status").notNull().default("pending"), // pending, in-progress, completed
  assignedWorkerId: varchar("assigned_worker_id").references(() => workers.id),
  assignedBy: text("assigned_by").notNull().default("ai"), // ai, manual
  zone: text("zone").notNull(),
  bay: text("bay"),
  scheduledTime: timestamp("scheduled_time").notNull().defaultNow(),
  estimatedDuration: integer("estimated_duration"), // in minutes
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Trucks table
export const trucks = pgTable("trucks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  truckId: text("truck_id").notNull().unique(),
  carrierId: text("carrier_id").notNull(),
  carrierName: text("carrier_name").notNull(),
  type: text("type").notNull().default("inbound"), // inbound, outbound
  status: text("status").notNull().default("scheduled"), // scheduled, in-transit, docked, completed
});

// Dock schedules table
export const dockSchedules = pgTable("dock_schedules", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  dockId: text("dock_id").notNull(),
  truckId: varchar("truck_id").references(() => trucks.id),
  scheduledTime: timestamp("scheduled_time").notNull(),
  estimatedDuration: integer("estimated_duration").notNull(), // in minutes
  status: text("status").notNull().default("scheduled"), // scheduled, in-progress, completed
  assignedBy: text("assigned_by").notNull().default("ai"), // ai, manual
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// AI Rules table
export const aiRules = pgTable("ai_rules", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description").notNull(),
  type: text("type").notNull(), // labor, scheduling, waves
  condition: text("condition").notNull(), // JSON string of conditions
  action: text("action").notNull(), // JSON string of actions
  isActive: boolean("is_active").notNull().default(true),
  priority: integer("priority").notNull().default(1),
  createdAt: timestamp("created_at").defaultNow(),
  executionCount: integer("execution_count").notNull().default(0),
  lastExecuted: timestamp("last_executed"),
});

// Order waves table
export const orderWaves = pgTable("order_waves", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  waveName: text("wave_name").notNull(),
  waveNumber: text("wave_number").notNull().unique(),
  priority: text("priority").notNull().default("medium"), // low, medium, high
  status: text("status").notNull().default("pending"), // pending, in-progress, completed
  zone: text("zone").notNull(),
  orderCount: integer("order_count").notNull().default(0),
  assignedBy: text("assigned_by").notNull().default("ai"), // ai, manual
  estimatedDuration: integer("estimated_duration"), // in minutes
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Orders table
export const orders = pgTable("orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orderNumber: text("order_number").notNull().unique(),
  waveId: varchar("wave_id").references(() => orderWaves.id),
  customerName: text("customer_name").notNull(),
  itemCount: integer("item_count").notNull().default(1),
  priority: text("priority").notNull().default("medium"), // low, medium, high
  zone: text("zone").notNull(),
  destination: text("destination").notNull(),
  status: text("status").notNull().default("pending"), // pending, picking, packed, shipped
  createdAt: timestamp("created_at").defaultNow(),
});

// Chat messages table
export const chatMessages = pgTable("chat_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sender: text("sender").notNull(), // user, ai
  message: text("message").notNull(),
  timestamp: timestamp("timestamp").defaultNow(),
  userId: varchar("user_id").references(() => users.id),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertWorkerSchema = createInsertSchema(workers).omit({
  id: true,
  lastActivity: true,
});

export const insertLaborTaskSchema = createInsertSchema(laborTasks).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertTruckSchema = createInsertSchema(trucks).omit({
  id: true,
});

export const insertDockScheduleSchema = createInsertSchema(dockSchedules).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAiRuleSchema = createInsertSchema(aiRules).omit({
  id: true,
  createdAt: true,
  executionCount: true,
  lastExecuted: true,
});

export const insertOrderWaveSchema = createInsertSchema(orderWaves).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertOrderSchema = createInsertSchema(orders).omit({
  id: true,
  createdAt: true,
});

export const insertChatMessageSchema = createInsertSchema(chatMessages).omit({
  id: true,
  timestamp: true,
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertWorker = z.infer<typeof insertWorkerSchema>;
export type Worker = typeof workers.$inferSelect;

export type InsertLaborTask = z.infer<typeof insertLaborTaskSchema>;
export type LaborTask = typeof laborTasks.$inferSelect;

export type InsertTruck = z.infer<typeof insertTruckSchema>;
export type Truck = typeof trucks.$inferSelect;

export type InsertDockSchedule = z.infer<typeof insertDockScheduleSchema>;
export type DockSchedule = typeof dockSchedules.$inferSelect;

export type InsertOrderWave = z.infer<typeof insertOrderWaveSchema>;
export type OrderWave = typeof orderWaves.$inferSelect;

export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Order = typeof orders.$inferSelect;

export type InsertAiRule = z.infer<typeof insertAiRuleSchema>;
export type AiRule = typeof aiRules.$inferSelect;

export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;
export type ChatMessage = typeof chatMessages.$inferSelect;
