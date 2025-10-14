import { 
  type User, 
  type InsertUser, 
  type Worker, 
  type InsertWorker,
  type LaborTask,
  type InsertLaborTask,
  type Truck,
  type InsertTruck,
  type DockSchedule,
  type InsertDockSchedule,
  type AiRule,
  type InsertAiRule,
  type ChatMessage,
  type InsertChatMessage
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Workers
  getWorkers(): Promise<Worker[]>;
  getWorker(id: string): Promise<Worker | undefined>;
  createWorker(worker: InsertWorker): Promise<Worker>;
  updateWorker(id: string, worker: Partial<Worker>): Promise<Worker | undefined>;

  // Labor Tasks
  getLaborTasks(): Promise<LaborTask[]>;
  getLaborTask(id: string): Promise<LaborTask | undefined>;
  createLaborTask(task: InsertLaborTask): Promise<LaborTask>;
  updateLaborTask(id: string, task: Partial<LaborTask>): Promise<LaborTask | undefined>;
  deleteLaborTask(id: string): Promise<boolean>;

  // Trucks
  getTrucks(): Promise<Truck[]>;
  getTruck(id: string): Promise<Truck | undefined>;
  createTruck(truck: InsertTruck): Promise<Truck>;

  // Dock Schedules
  getDockSchedules(): Promise<DockSchedule[]>;
  getDockSchedule(id: string): Promise<DockSchedule | undefined>;
  createDockSchedule(schedule: InsertDockSchedule): Promise<DockSchedule>;
  updateDockSchedule(id: string, schedule: Partial<DockSchedule>): Promise<DockSchedule | undefined>;
  deleteDockSchedule(id: string): Promise<boolean>;

  // AI Rules
  getAiRules(): Promise<AiRule[]>;
  getAiRule(id: string): Promise<AiRule | undefined>;
  createAiRule(rule: InsertAiRule): Promise<AiRule>;
  updateAiRule(id: string, rule: Partial<AiRule>): Promise<AiRule | undefined>;
  deleteAiRule(id: string): Promise<boolean>;

  // Chat Messages
  getChatMessages(): Promise<ChatMessage[]>;
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private workers: Map<string, Worker>;
  private laborTasks: Map<string, LaborTask>;
  private trucks: Map<string, Truck>;
  private dockSchedules: Map<string, DockSchedule>;
  private aiRules: Map<string, AiRule>;
  private chatMessages: Map<string, ChatMessage>;

  constructor() {
    this.users = new Map();
    this.workers = new Map();
    this.laborTasks = new Map();
    this.trucks = new Map();
    this.dockSchedules = new Map();
    this.aiRules = new Map();
    this.chatMessages = new Map();

    // Initialize with some default data
    this.initializeDefaultData();
  }

  private initializeDefaultData() {
    // Create default workers
    const defaultWorkers: InsertWorker[] = [
      { name: "Mike Wilson", employeeId: "W-2847", zone: "Zone A", skills: ["forklift", "loading"], isActive: true },
      { name: "Sarah Johnson", employeeId: "W-1923", zone: "Zone B", skills: ["quality_control", "packing"], isActive: true },
      { name: "Robert Chen", employeeId: "W-3156", zone: "Zone A", skills: ["forklift", "heavy_machinery"], isActive: true },
      { name: "Emma Garcia", employeeId: "W-4721", zone: "Zone C", skills: ["inventory", "scanning"], isActive: true },
      { name: "David Lee", employeeId: "W-5638", zone: "Zone B", skills: ["sorting", "packing"], isActive: true },
    ];

    defaultWorkers.forEach(worker => this.createWorker(worker));

    // Create default AI rules
    const defaultRules: InsertAiRule[] = [
      {
        name: "Priority Assignment for Experienced Workers",
        description: "Assign high-priority tasks to workers with 3+ years experience first",
        type: "labor",
        condition: JSON.stringify({ priority: "high", experience: ">3" }),
        action: JSON.stringify({ assign: "experienced_first" }),
        isActive: true,
        priority: 1
      },
      {
        name: "Balance Workload Distribution",
        description: "Ensure no worker exceeds 8 tasks per shift unless urgent",
        type: "labor",
        condition: JSON.stringify({ tasks_per_worker: ">8", priority: "!urgent" }),
        action: JSON.stringify({ redistribute: true }),
        isActive: true,
        priority: 2
      },
      {
        name: "Skills-Based Task Matching",
        description: "Match forklift tasks only to certified operators",
        type: "labor",
        condition: JSON.stringify({ task_type: "forklift" }),
        action: JSON.stringify({ require_skill: "forklift" }),
        isActive: true,
        priority: 1
      },
      {
        name: "Prioritize Perishable Goods",
        description: "Refrigerated trucks get dock assignment within 15 minutes of arrival",
        type: "scheduling",
        condition: JSON.stringify({ truck_type: "refrigerated" }),
        action: JSON.stringify({ max_wait: 15 }),
        isActive: true,
        priority: 1
      },
      {
        name: "Optimize for Dock Proximity",
        description: "Assign closest available dock based on cargo destination zone",
        type: "scheduling",
        condition: JSON.stringify({ dock_available: true }),
        action: JSON.stringify({ optimize: "proximity" }),
        isActive: true,
        priority: 2
      },
      {
        name: "Peak Hour Load Balancing",
        description: "During 8AM-12PM, distribute arrivals evenly across all docks",
        type: "scheduling",
        condition: JSON.stringify({ time: "8AM-12PM" }),
        action: JSON.stringify({ distribute: "evenly" }),
        isActive: true,
        priority: 2
      }
    ];

    defaultRules.forEach(rule => this.createAiRule(rule));
  }

  // Users
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // Workers
  async getWorkers(): Promise<Worker[]> {
    return Array.from(this.workers.values());
  }

  async getWorker(id: string): Promise<Worker | undefined> {
    return this.workers.get(id);
  }

  async createWorker(insertWorker: InsertWorker): Promise<Worker> {
    const id = randomUUID();
    const worker: Worker = { 
      ...insertWorker, 
      id,
      lastActivity: new Date()
    };
    this.workers.set(id, worker);
    return worker;
  }

  async updateWorker(id: string, worker: Partial<Worker>): Promise<Worker | undefined> {
    const existing = this.workers.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...worker };
    this.workers.set(id, updated);
    return updated;
  }

  // Labor Tasks
  async getLaborTasks(): Promise<LaborTask[]> {
    return Array.from(this.laborTasks.values());
  }

  async getLaborTask(id: string): Promise<LaborTask | undefined> {
    return this.laborTasks.get(id);
  }

  async createLaborTask(insertTask: InsertLaborTask): Promise<LaborTask> {
    const id = randomUUID();
    const task: LaborTask = { 
      ...insertTask, 
      id,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.laborTasks.set(id, task);
    return task;
  }

  async updateLaborTask(id: string, task: Partial<LaborTask>): Promise<LaborTask | undefined> {
    const existing = this.laborTasks.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...task, updatedAt: new Date() };
    this.laborTasks.set(id, updated);
    return updated;
  }

  async deleteLaborTask(id: string): Promise<boolean> {
    return this.laborTasks.delete(id);
  }

  // Trucks
  async getTrucks(): Promise<Truck[]> {
    return Array.from(this.trucks.values());
  }

  async getTruck(id: string): Promise<Truck | undefined> {
    return this.trucks.get(id);
  }

  async createTruck(insertTruck: InsertTruck): Promise<Truck> {
    const id = randomUUID();
    const truck: Truck = { ...insertTruck, id };
    this.trucks.set(id, truck);
    return truck;
  }

  // Dock Schedules
  async getDockSchedules(): Promise<DockSchedule[]> {
    return Array.from(this.dockSchedules.values());
  }

  async getDockSchedule(id: string): Promise<DockSchedule | undefined> {
    return this.dockSchedules.get(id);
  }

  async createDockSchedule(insertSchedule: InsertDockSchedule): Promise<DockSchedule> {
    const id = randomUUID();
    const schedule: DockSchedule = { 
      ...insertSchedule, 
      id,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.dockSchedules.set(id, schedule);
    return schedule;
  }

  async updateDockSchedule(id: string, schedule: Partial<DockSchedule>): Promise<DockSchedule | undefined> {
    const existing = this.dockSchedules.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...schedule, updatedAt: new Date() };
    this.dockSchedules.set(id, updated);
    return updated;
  }

  async deleteDockSchedule(id: string): Promise<boolean> {
    return this.dockSchedules.delete(id);
  }

  // AI Rules
  async getAiRules(): Promise<AiRule[]> {
    return Array.from(this.aiRules.values());
  }

  async getAiRule(id: string): Promise<AiRule | undefined> {
    return this.aiRules.get(id);
  }

  async createAiRule(insertRule: InsertAiRule): Promise<AiRule> {
    const id = randomUUID();
    const rule: AiRule = { 
      ...insertRule, 
      id,
      createdAt: new Date(),
      executionCount: 0,
      lastExecuted: null
    };
    this.aiRules.set(id, rule);
    return rule;
  }

  async updateAiRule(id: string, rule: Partial<AiRule>): Promise<AiRule | undefined> {
    const existing = this.aiRules.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...rule };
    this.aiRules.set(id, updated);
    return updated;
  }

  async deleteAiRule(id: string): Promise<boolean> {
    return this.aiRules.delete(id);
  }

  // Chat Messages
  async getChatMessages(): Promise<ChatMessage[]> {
    return Array.from(this.chatMessages.values()).sort((a, b) => 
      (a.timestamp?.getTime() || 0) - (b.timestamp?.getTime() || 0)
    );
  }

  async createChatMessage(insertMessage: InsertChatMessage): Promise<ChatMessage> {
    const id = randomUUID();
    const message: ChatMessage = { 
      ...insertMessage, 
      id,
      timestamp: new Date()
    };
    this.chatMessages.set(id, message);
    return message;
  }
}

export const storage = new MemStorage();
