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
  type OrderWave,
  type InsertOrderWave,
  type Order,
  type InsertOrder,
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

  // Order Waves
  getOrderWaves(): Promise<OrderWave[]>;
  getOrderWave(id: string): Promise<OrderWave | undefined>;
  createOrderWave(wave: InsertOrderWave): Promise<OrderWave>;
  updateOrderWave(id: string, wave: Partial<OrderWave>): Promise<OrderWave | undefined>;
  deleteOrderWave(id: string): Promise<boolean>;

  // Orders
  getOrders(): Promise<Order[]>;
  getOrder(id: string): Promise<Order | undefined>;
  getOrdersByWaveId(waveId: string): Promise<Order[]>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrder(id: string, order: Partial<Order>): Promise<Order | undefined>;
  deleteOrder(id: string): Promise<boolean>;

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
  private orderWaves: Map<string, OrderWave>;
  private orders: Map<string, Order>;
  private aiRules: Map<string, AiRule>;
  private chatMessages: Map<string, ChatMessage>;

  constructor() {
    this.users = new Map();
    this.workers = new Map();
    this.laborTasks = new Map();
    this.trucks = new Map();
    this.dockSchedules = new Map();
    this.orderWaves = new Map();
    this.orders = new Map();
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

    // Create default order wave rules
    const waveRules: InsertAiRule[] = [
      {
        name: "Batch Similar Orders",
        description: "Group orders from the same zone into waves for efficiency",
        type: "waves",
        condition: JSON.stringify({ zone: "same", min_orders: 5 }),
        action: JSON.stringify({ batch: true }),
        isActive: true,
        priority: 1
      },
      {
        name: "Priority Wave Creation",
        description: "Create high-priority waves immediately when urgent orders arrive",
        type: "waves",
        condition: JSON.stringify({ priority: "high", urgent: true }),
        action: JSON.stringify({ create_immediately: true }),
        isActive: true,
        priority: 1
      },
      {
        name: "Optimize Wave Size",
        description: "Keep waves between 10-30 orders for optimal picking efficiency",
        type: "waves",
        condition: JSON.stringify({ order_count: "10-30" }),
        action: JSON.stringify({ optimize_size: true }),
        isActive: true,
        priority: 2
      }
    ];

    waveRules.forEach(rule => this.createAiRule(rule));

    // Create default trucks (inbound and outbound)
    const defaultTrucks: InsertTruck[] = [
      {
        truckId: "TRK-IN-001",
        carrierId: "CARR-789",
        carrierName: "Swift Transport",
        type: "inbound",
        status: "docked"
      },
      {
        truckId: "TRK-IN-002",
        carrierId: "CARR-456",
        carrierName: "National Freight",
        type: "inbound",
        status: "in-transit"
      },
      {
        truckId: "TRK-IN-003",
        carrierId: "CARR-123",
        carrierName: "Express Logistics",
        type: "inbound",
        status: "scheduled"
      },
      {
        truckId: "TRK-IN-004",
        carrierId: "CARR-890",
        carrierName: "Prime Delivery",
        type: "inbound",
        status: "docked"
      },
      {
        truckId: "TRK-OUT-001",
        carrierId: "CARR-567",
        carrierName: "Rapid Ship Co",
        type: "outbound",
        status: "scheduled"
      },
      {
        truckId: "TRK-OUT-002",
        carrierId: "CARR-234",
        carrierName: "Global Transport",
        type: "outbound",
        status: "docked"
      },
      {
        truckId: "TRK-OUT-003",
        carrierId: "CARR-345",
        carrierName: "Fast Track Shipping",
        type: "outbound",
        status: "in-transit"
      },
      {
        truckId: "TRK-IN-005",
        carrierId: "CARR-678",
        carrierName: "Metro Cargo",
        type: "inbound",
        status: "scheduled"
      },
      {
        truckId: "TRK-OUT-004",
        carrierId: "CARR-901",
        carrierName: "Superior Freight",
        type: "outbound",
        status: "scheduled"
      },
      {
        truckId: "TRK-IN-006",
        carrierId: "CARR-112",
        carrierName: "Reliable Haulers",
        type: "inbound",
        status: "in-transit"
      }
    ];

    // Create trucks first
    const createdTrucks: Truck[] = [];
    defaultTrucks.forEach(truck => {
      const id = randomUUID();
      const createdTruck: Truck = { ...truck, id };
      this.trucks.set(id, createdTruck);
      createdTrucks.push(createdTruck);
    });

    // Create dock schedules for the trucks
    const now = new Date();
    const defaultDockSchedules: InsertDockSchedule[] = [
      {
        dockId: "Dock-A1",
        truckId: createdTrucks[0].id, // TRK-IN-001 - Swift Transport
        scheduledTime: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 8, 0),
        estimatedDuration: 90,
        status: "in-progress",
        assignedBy: "ai"
      },
      {
        dockId: "Dock-A2",
        truckId: createdTrucks[1].id, // TRK-IN-002 - National Freight
        scheduledTime: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 9, 30),
        estimatedDuration: 75,
        status: "scheduled",
        assignedBy: "ai"
      },
      {
        dockId: "Dock-B1",
        truckId: createdTrucks[2].id, // TRK-IN-003 - Express Logistics
        scheduledTime: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 10, 0),
        estimatedDuration: 60,
        status: "scheduled",
        assignedBy: "ai"
      },
      {
        dockId: "Dock-A3",
        truckId: createdTrucks[3].id, // TRK-IN-004 - Prime Delivery
        scheduledTime: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 8, 30),
        estimatedDuration: 120,
        status: "in-progress",
        assignedBy: "manual"
      },
      {
        dockId: "Dock-C1",
        truckId: createdTrucks[4].id, // TRK-OUT-001 - Rapid Ship Co
        scheduledTime: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 11, 0),
        estimatedDuration: 45,
        status: "scheduled",
        assignedBy: "ai"
      },
      {
        dockId: "Dock-C2",
        truckId: createdTrucks[5].id, // TRK-OUT-002 - Global Transport
        scheduledTime: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 9, 0),
        estimatedDuration: 90,
        status: "in-progress",
        assignedBy: "ai"
      },
      {
        dockId: "Dock-B2",
        truckId: createdTrucks[6].id, // TRK-OUT-003 - Fast Track Shipping
        scheduledTime: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 13, 0),
        estimatedDuration: 60,
        status: "scheduled",
        assignedBy: "manual"
      },
      {
        dockId: "Dock-A4",
        truckId: createdTrucks[7].id, // TRK-IN-005 - Metro Cargo
        scheduledTime: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 10, 30),
        estimatedDuration: 105,
        status: "scheduled",
        assignedBy: "ai"
      },
      {
        dockId: "Dock-C3",
        truckId: createdTrucks[8].id, // TRK-OUT-004 - Superior Freight
        scheduledTime: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 14, 0),
        estimatedDuration: 75,
        status: "scheduled",
        assignedBy: "ai"
      },
      {
        dockId: "Dock-B3",
        truckId: createdTrucks[9].id, // TRK-IN-006 - Reliable Haulers
        scheduledTime: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 11, 30),
        estimatedDuration: 90,
        status: "scheduled",
        assignedBy: "ai"
      }
    ];

    defaultDockSchedules.forEach(schedule => {
      const id = randomUUID();
      const createdSchedule: DockSchedule = {
        ...schedule,
        id,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      this.dockSchedules.set(id, createdSchedule);
    });

    // Create default labor tasks with activity types and scheduled times
    const workers = Array.from(this.workers.values());
    
    const defaultTasks: InsertLaborTask[] = [
      // 8 AM - Multiple activities
      {
        name: "Load Pallet A-123",
        description: "Load pallets from Zone A to outbound dock",
        activityType: "loading",
        priority: "high",
        status: "in-progress",
        assignedWorkerId: workers[0]?.id || null,
        assignedBy: "ai",
        zone: "Zone A",
        bay: "Bay 1",
        scheduledTime: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 8, 0),
        estimatedDuration: 45
      },
      {
        name: "Load Container C-789",
        description: "Load containers for shipping",
        activityType: "loading",
        priority: "medium",
        status: "in-progress",
        assignedWorkerId: workers[1]?.id || null,
        assignedBy: "ai",
        zone: "Zone B",
        bay: "Bay 2",
        scheduledTime: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 8, 0),
        estimatedDuration: 60
      },
      {
        name: "Unload Truck T-789",
        description: "Unload incoming truck shipment",
        activityType: "unloading",
        priority: "high",
        status: "in-progress",
        assignedWorkerId: workers[3]?.id || null,
        assignedBy: "ai",
        zone: "Zone C",
        bay: "Bay 3",
        scheduledTime: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 8, 0),
        estimatedDuration: 75
      },
      {
        name: "Unload Delivery D-445",
        description: "Unload morning delivery",
        activityType: "unloading",
        priority: "medium",
        status: "pending",
        assignedWorkerId: workers[4]?.id || null,
        assignedBy: "ai",
        zone: "Zone A",
        bay: "Bay 5",
        scheduledTime: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 8, 0),
        estimatedDuration: 50
      },
      // 9 AM - Multiple activities
      {
        name: "Putaway Inventory B-456",
        description: "Move incoming inventory to storage locations",
        activityType: "putaway",
        priority: "medium",
        status: "in-progress",
        assignedWorkerId: workers[1]?.id || null,
        assignedBy: "ai",
        zone: "Zone B",
        bay: "Bay 3",
        scheduledTime: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 9, 0),
        estimatedDuration: 60
      },
      {
        name: "Putaway Stock S-112",
        description: "Store new stock arrivals",
        activityType: "putaway",
        priority: "high",
        status: "in-progress",
        assignedWorkerId: workers[2]?.id || null,
        assignedBy: "ai",
        zone: "Zone A",
        bay: "Bay 1",
        scheduledTime: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 9, 0),
        estimatedDuration: 45
      },
      {
        name: "Pick Orders Wave-005",
        description: "Pick items for morning wave",
        activityType: "picking",
        priority: "high",
        status: "in-progress",
        assignedWorkerId: workers[3]?.id || null,
        assignedBy: "ai",
        zone: "Zone C",
        bay: null,
        scheduledTime: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 9, 0),
        estimatedDuration: 70
      },
      {
        name: "Loading Pallets P-334",
        description: "Load pallets for morning shipment",
        activityType: "loading",
        priority: "medium",
        status: "pending",
        assignedWorkerId: workers[0]?.id || null,
        assignedBy: "manual",
        zone: "Zone A",
        bay: "Bay 4",
        scheduledTime: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 9, 0),
        estimatedDuration: 40
      },
      // 10 AM - Multiple activities
      {
        name: "Pick Orders Wave-001",
        description: "Pick items for order wave 001",
        activityType: "picking",
        priority: "high",
        status: "in-progress",
        assignedWorkerId: workers[2]?.id || null,
        assignedBy: "ai",
        zone: "Zone A",
        bay: null,
        scheduledTime: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 10, 0),
        estimatedDuration: 90
      },
      {
        name: "Pick Orders Wave-006",
        description: "Pick items for express orders",
        activityType: "picking",
        priority: "high",
        status: "in-progress",
        assignedWorkerId: workers[4]?.id || null,
        assignedBy: "ai",
        zone: "Zone B",
        bay: null,
        scheduledTime: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 10, 0),
        estimatedDuration: 55
      },
      {
        name: "Unload Truck T-991",
        description: "Unload mid-morning delivery",
        activityType: "unloading",
        priority: "medium",
        status: "pending",
        assignedWorkerId: workers[1]?.id || null,
        assignedBy: "ai",
        zone: "Zone C",
        bay: "Bay 2",
        scheduledTime: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 10, 0),
        estimatedDuration: 65
      },
      {
        name: "Unload Container C-221",
        description: "Unload freight container",
        activityType: "unloading",
        priority: "high",
        status: "pending",
        assignedWorkerId: workers[3]?.id || null,
        assignedBy: "ai",
        zone: "Zone A",
        bay: "Bay 6",
        scheduledTime: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 10, 0),
        estimatedDuration: 80
      },
      // 11 AM - Multiple activities
      {
        name: "Load Shipment S-321",
        description: "Load pallets for outbound shipment",
        activityType: "loading",
        priority: "medium",
        status: "pending",
        assignedWorkerId: workers[4]?.id || null,
        assignedBy: "manual",
        zone: "Zone B",
        bay: "Bay 4",
        scheduledTime: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 11, 0),
        estimatedDuration: 50
      },
      {
        name: "Load Freight F-556",
        description: "Load freight for transport",
        activityType: "loading",
        priority: "high",
        status: "pending",
        assignedWorkerId: workers[0]?.id || null,
        assignedBy: "ai",
        zone: "Zone A",
        bay: "Bay 1",
        scheduledTime: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 11, 0),
        estimatedDuration: 70
      },
      {
        name: "Putaway Items I-778",
        description: "Store processed items",
        activityType: "putaway",
        priority: "low",
        status: "pending",
        assignedWorkerId: workers[2]?.id || null,
        assignedBy: "ai",
        zone: "Zone C",
        bay: "Bay 3",
        scheduledTime: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 11, 0),
        estimatedDuration: 35
      },
      {
        name: "Pick Orders Wave-007",
        description: "Pick items for noon batch",
        activityType: "picking",
        priority: "medium",
        status: "pending",
        assignedWorkerId: workers[1]?.id || null,
        assignedBy: "ai",
        zone: "Zone B",
        bay: null,
        scheduledTime: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 11, 0),
        estimatedDuration: 60
      },
      // 1 PM - Multiple activities
      {
        name: "Pick Orders Wave-002",
        description: "Pick items for order wave 002",
        activityType: "picking",
        priority: "medium",
        status: "pending",
        assignedWorkerId: workers[0]?.id || null,
        assignedBy: "ai",
        zone: "Zone A",
        bay: null,
        scheduledTime: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 13, 0),
        estimatedDuration: 80
      },
      {
        name: "Pick Express E-112",
        description: "Pick express shipping orders",
        activityType: "picking",
        priority: "high",
        status: "pending",
        assignedWorkerId: workers[3]?.id || null,
        assignedBy: "ai",
        zone: "Zone C",
        bay: null,
        scheduledTime: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 13, 0),
        estimatedDuration: 45
      },
      {
        name: "Load Afternoon L-889",
        description: "Load afternoon shipments",
        activityType: "loading",
        priority: "medium",
        status: "pending",
        assignedWorkerId: workers[2]?.id || null,
        assignedBy: "ai",
        zone: "Zone B",
        bay: "Bay 5",
        scheduledTime: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 13, 0),
        estimatedDuration: 55
      },
      {
        name: "Unload Truck T-334",
        description: "Unload afternoon delivery",
        activityType: "unloading",
        priority: "medium",
        status: "pending",
        assignedWorkerId: workers[4]?.id || null,
        assignedBy: "ai",
        zone: "Zone A",
        bay: "Bay 2",
        scheduledTime: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 13, 0),
        estimatedDuration: 60
      },
      // 2 PM - Multiple activities
      {
        name: "Putaway Stock P-999",
        description: "Store received items in designated locations",
        activityType: "putaway",
        priority: "low",
        status: "pending",
        assignedWorkerId: workers[1]?.id || null,
        assignedBy: "ai",
        zone: "Zone B",
        bay: "Bay 5",
        scheduledTime: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 14, 0),
        estimatedDuration: 40
      },
      {
        name: "Putaway Returns R-445",
        description: "Process and store returns",
        activityType: "putaway",
        priority: "medium",
        status: "pending",
        assignedWorkerId: workers[0]?.id || null,
        assignedBy: "ai",
        zone: "Zone A",
        bay: "Bay 1",
        scheduledTime: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 14, 0),
        estimatedDuration: 50
      },
      {
        name: "Loading PM Shipment",
        description: "Load PM outbound shipment",
        activityType: "loading",
        priority: "high",
        status: "pending",
        assignedWorkerId: workers[3]?.id || null,
        assignedBy: "ai",
        zone: "Zone C",
        bay: "Bay 3",
        scheduledTime: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 14, 0),
        estimatedDuration: 65
      },
      // 3 PM - Multiple activities
      {
        name: "Unload Delivery D-555",
        description: "Unload delivery truck",
        activityType: "unloading",
        priority: "medium",
        status: "pending",
        assignedWorkerId: workers[2]?.id || null,
        assignedBy: "ai",
        zone: "Zone C",
        bay: "Bay 6",
        scheduledTime: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 15, 0),
        estimatedDuration: 65
      },
      {
        name: "Unload Late Arrival",
        description: "Unload late afternoon truck",
        activityType: "unloading",
        priority: "low",
        status: "pending",
        assignedWorkerId: workers[1]?.id || null,
        assignedBy: "ai",
        zone: "Zone B",
        bay: "Bay 4",
        scheduledTime: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 15, 0),
        estimatedDuration: 45
      },
      {
        name: "Pick Final Wave",
        description: "Pick final wave for the day",
        activityType: "picking",
        priority: "medium",
        status: "pending",
        assignedWorkerId: workers[4]?.id || null,
        assignedBy: "ai",
        zone: "Zone A",
        bay: null,
        scheduledTime: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 15, 0),
        estimatedDuration: 70
      },
      {
        name: "Load End of Day",
        description: "Load end of day shipments",
        activityType: "loading",
        priority: "medium",
        status: "pending",
        assignedWorkerId: workers[0]?.id || null,
        assignedBy: "ai",
        zone: "Zone A",
        bay: "Bay 1",
        scheduledTime: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 15, 0),
        estimatedDuration: 50
      }
    ];

    defaultTasks.forEach(task => this.createLaborTask(task));

    // Create order waves with orders
    const wave1Id = randomUUID();
    const wave1: OrderWave = {
      id: wave1Id,
      waveName: "Morning Priority Pick",
      waveNumber: "WAVE-001",
      priority: "low",
      status: "in-progress",
      zone: "Zone A",
      orderCount: 8,
      assignedBy: "ai",
      estimatedDuration: 120,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.orderWaves.set(wave1Id, wave1);

    // Orders for Wave 1
    const wave1Orders: InsertOrder[] = [
      { orderNumber: "ORD-1001", waveId: wave1Id, customerName: "Tech Solutions Inc", itemCount: 12, priority: "high", zone: "Zone A", destination: "Building A", status: "picking" },
      { orderNumber: "ORD-1002", waveId: wave1Id, customerName: "Global Supplies Co", itemCount: 8, priority: "high", zone: "Zone A", destination: "Building B", status: "picking" },
      { orderNumber: "ORD-1003", waveId: wave1Id, customerName: "Metro Retailers", itemCount: 15, priority: "high", zone: "Zone A", destination: "Warehouse 5", status: "picking" },
      { orderNumber: "ORD-1004", waveId: wave1Id, customerName: "City Wholesale", itemCount: 6, priority: "medium", zone: "Zone A", destination: "Building C", status: "picking" },
      { orderNumber: "ORD-1005", waveId: wave1Id, customerName: "Prime Distributors", itemCount: 20, priority: "high", zone: "Zone A", destination: "Dock 12", status: "pending" },
      { orderNumber: "ORD-1006", waveId: wave1Id, customerName: "Express Logistics", itemCount: 9, priority: "medium", zone: "Zone A", destination: "Zone C", status: "pending" },
      { orderNumber: "ORD-1007", waveId: wave1Id, customerName: "Quality Goods Ltd", itemCount: 14, priority: "high", zone: "Zone A", destination: "Building D", status: "pending" },
      { orderNumber: "ORD-1008", waveId: wave1Id, customerName: "Fast Track Supply", itemCount: 11, priority: "medium", zone: "Zone A", destination: "Warehouse 3", status: "pending" }
    ];
    wave1Orders.forEach(order => this.createOrder(order));

    const wave2Id = randomUUID();
    const wave2: OrderWave = {
      id: wave2Id,
      waveName: "Zone B Standard Batch",
      waveNumber: "WAVE-002",
      priority: "low",
      status: "in-progress",
      zone: "Zone B",
      orderCount: 12,
      assignedBy: "ai",
      estimatedDuration: 90,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.orderWaves.set(wave2Id, wave2);

    // Orders for Wave 2
    const wave2Orders: InsertOrder[] = [
      { orderNumber: "ORD-2001", waveId: wave2Id, customerName: "Northeast Traders", itemCount: 7, priority: "medium", zone: "Zone B", destination: "Building E", status: "picking" },
      { orderNumber: "ORD-2002", waveId: wave2Id, customerName: "Regional Supply Hub", itemCount: 10, priority: "medium", zone: "Zone B", destination: "Warehouse 7", status: "picking" },
      { orderNumber: "ORD-2003", waveId: wave2Id, customerName: "Direct Market Inc", itemCount: 5, priority: "low", zone: "Zone B", destination: "Building F", status: "picking" },
      { orderNumber: "ORD-2004", waveId: wave2Id, customerName: "Smart Retail Group", itemCount: 13, priority: "medium", zone: "Zone B", destination: "Zone A", status: "pending" },
      { orderNumber: "ORD-2005", waveId: wave2Id, customerName: "Unified Distributors", itemCount: 8, priority: "medium", zone: "Zone B", destination: "Dock 8", status: "pending" },
      { orderNumber: "ORD-2006", waveId: wave2Id, customerName: "Coastal Merchants", itemCount: 16, priority: "low", zone: "Zone B", destination: "Building G", status: "pending" },
      { orderNumber: "ORD-2007", waveId: wave2Id, customerName: "Premium Goods Co", itemCount: 9, priority: "medium", zone: "Zone B", destination: "Warehouse 2", status: "pending" },
      { orderNumber: "ORD-2008", waveId: wave2Id, customerName: "Value Chain Partners", itemCount: 12, priority: "medium", zone: "Zone B", destination: "Building H", status: "pending" },
      { orderNumber: "ORD-2009", waveId: wave2Id, customerName: "Quick Ship Services", itemCount: 6, priority: "low", zone: "Zone B", destination: "Dock 15", status: "pending" },
      { orderNumber: "ORD-2010", waveId: wave2Id, customerName: "Standard Supply Co", itemCount: 11, priority: "medium", zone: "Zone B", destination: "Zone C", status: "pending" },
      { orderNumber: "ORD-2011", waveId: wave2Id, customerName: "Midwest Logistics", itemCount: 14, priority: "low", zone: "Zone B", destination: "Warehouse 9", status: "pending" },
      { orderNumber: "ORD-2012", waveId: wave2Id, customerName: "Central Wholesale", itemCount: 7, priority: "medium", zone: "Zone B", destination: "Building I", status: "pending" }
    ];
    wave2Orders.forEach(order => this.createOrder(order));

    const wave3Id = randomUUID();
    const wave3: OrderWave = {
      id: wave3Id,
      waveName: "Afternoon Express",
      waveNumber: "WAVE-003",
      priority: "low",
      status: "pending",
      zone: "Zone C",
      orderCount: 5,
      assignedBy: "manual",
      estimatedDuration: 60,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.orderWaves.set(wave3Id, wave3);

    // Orders for Wave 3
    const wave3Orders: InsertOrder[] = [
      { orderNumber: "ORD-3001", waveId: wave3Id, customerName: "Rapid Response Inc", itemCount: 18, priority: "high", zone: "Zone C", destination: "Building J", status: "pending" },
      { orderNumber: "ORD-3002", waveId: wave3Id, customerName: "Priority Freight", itemCount: 22, priority: "high", zone: "Zone C", destination: "Dock 20", status: "pending" },
      { orderNumber: "ORD-3003", waveId: wave3Id, customerName: "Express Delivery Co", itemCount: 10, priority: "high", zone: "Zone C", destination: "Warehouse 11", status: "pending" },
      { orderNumber: "ORD-3004", waveId: wave3Id, customerName: "Same Day Logistics", itemCount: 15, priority: "high", zone: "Zone C", destination: "Building K", status: "pending" },
      { orderNumber: "ORD-3005", waveId: wave3Id, customerName: "Urgent Cargo Services", itemCount: 12, priority: "high", zone: "Zone C", destination: "Zone A", status: "pending" }
    ];
    wave3Orders.forEach(order => this.createOrder(order));

    const wave4Id = randomUUID();
    const wave4: OrderWave = {
      id: wave4Id,
      waveName: "Zone A Bulk Processing",
      waveNumber: "WAVE-004",
      priority: "low",
      status: "pending",
      zone: "Zone A",
      orderCount: 15,
      assignedBy: "ai",
      estimatedDuration: 180,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.orderWaves.set(wave4Id, wave4);

    // Orders for Wave 4
    const wave4Orders: InsertOrder[] = [
      { orderNumber: "ORD-4001", waveId: wave4Id, customerName: "Bulk Supplies Inc", itemCount: 25, priority: "low", zone: "Zone A", destination: "Warehouse 1", status: "pending" },
      { orderNumber: "ORD-4002", waveId: wave4Id, customerName: "Economy Traders", itemCount: 8, priority: "low", zone: "Zone A", destination: "Building L", status: "pending" },
      { orderNumber: "ORD-4003", waveId: wave4Id, customerName: "Standard Wholesale", itemCount: 12, priority: "low", zone: "Zone A", destination: "Dock 5", status: "pending" },
      { orderNumber: "ORD-4004", waveId: wave4Id, customerName: "General Distributors", itemCount: 9, priority: "low", zone: "Zone A", destination: "Building M", status: "pending" },
      { orderNumber: "ORD-4005", waveId: wave4Id, customerName: "Basic Goods Co", itemCount: 14, priority: "low", zone: "Zone A", destination: "Warehouse 4", status: "pending" },
      { orderNumber: "ORD-4006", waveId: wave4Id, customerName: "Simple Supply Chain", itemCount: 6, priority: "low", zone: "Zone A", destination: "Zone B", status: "pending" },
      { orderNumber: "ORD-4007", waveId: wave4Id, customerName: "Regular Logistics", itemCount: 11, priority: "low", zone: "Zone A", destination: "Building N", status: "pending" },
      { orderNumber: "ORD-4008", waveId: wave4Id, customerName: "Common Carriers", itemCount: 13, priority: "low", zone: "Zone A", destination: "Dock 18", status: "pending" },
      { orderNumber: "ORD-4009", waveId: wave4Id, customerName: "Everyday Freight", itemCount: 7, priority: "low", zone: "Zone A", destination: "Warehouse 6", status: "pending" },
      { orderNumber: "ORD-4010", waveId: wave4Id, customerName: "Routine Shippers", itemCount: 10, priority: "low", zone: "Zone A", destination: "Building O", status: "pending" },
      { orderNumber: "ORD-4011", waveId: wave4Id, customerName: "Normal Trade Co", itemCount: 15, priority: "low", zone: "Zone A", destination: "Zone C", status: "pending" },
      { orderNumber: "ORD-4012", waveId: wave4Id, customerName: "Typical Supply Inc", itemCount: 8, priority: "low", zone: "Zone A", destination: "Building P", status: "pending" },
      { orderNumber: "ORD-4013", waveId: wave4Id, customerName: "Average Wholesale", itemCount: 12, priority: "low", zone: "Zone A", destination: "Dock 22", status: "pending" },
      { orderNumber: "ORD-4014", waveId: wave4Id, customerName: "Standard Merchants", itemCount: 9, priority: "low", zone: "Zone A", destination: "Warehouse 8", status: "pending" },
      { orderNumber: "ORD-4015", waveId: wave4Id, customerName: "Basic Logistics Hub", itemCount: 11, priority: "low", zone: "Zone A", destination: "Building Q", status: "pending" }
    ];
    wave4Orders.forEach(order => this.createOrder(order));

    const wave5Id = randomUUID();
    const wave5: OrderWave = {
      id: wave5Id,
      waveName: "Zone C Completed Batch",
      waveNumber: "WAVE-005",
      priority: "low",
      status: "completed",
      zone: "Zone C",
      orderCount: 6,
      assignedBy: "ai",
      estimatedDuration: 75,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.orderWaves.set(wave5Id, wave5);

    // Orders for Wave 5 (completed)
    const wave5Orders: InsertOrder[] = [
      { orderNumber: "ORD-5001", waveId: wave5Id, customerName: "Complete Solutions", itemCount: 10, priority: "medium", zone: "Zone C", destination: "Building R", status: "shipped" },
      { orderNumber: "ORD-5002", waveId: wave5Id, customerName: "Finished Goods Co", itemCount: 14, priority: "medium", zone: "Zone C", destination: "Warehouse 10", status: "shipped" },
      { orderNumber: "ORD-5003", waveId: wave5Id, customerName: "Done Distributors", itemCount: 8, priority: "medium", zone: "Zone C", destination: "Dock 25", status: "shipped" },
      { orderNumber: "ORD-5004", waveId: wave5Id, customerName: "Ready Retailers", itemCount: 12, priority: "medium", zone: "Zone C", destination: "Building S", status: "shipped" },
      { orderNumber: "ORD-5005", waveId: wave5Id, customerName: "Shipped Supply Inc", itemCount: 9, priority: "medium", zone: "Zone C", destination: "Zone B", status: "shipped" },
      { orderNumber: "ORD-5006", waveId: wave5Id, customerName: "Delivered Logistics", itemCount: 11, priority: "medium", zone: "Zone C", destination: "Warehouse 12", status: "shipped" }
    ];
    wave5Orders.forEach(order => this.createOrder(order));

    // Walmart orders (no wave assigned initially - will be assigned by AI)
    const walmartOrders: InsertOrder[] = [
      { orderNumber: "ORD-W001", waveId: null, customerName: "Walmart", itemCount: 25, priority: "high", zone: "Zone A", destination: "Walmart DC-1", status: "pending" },
      { orderNumber: "ORD-W002", waveId: null, customerName: "Walmart", itemCount: 18, priority: "high", zone: "Zone B", destination: "Walmart DC-2", status: "pending" },
      { orderNumber: "ORD-W003", waveId: null, customerName: "Walmart", itemCount: 30, priority: "high", zone: "Zone A", destination: "Walmart DC-1", status: "pending" },
      { orderNumber: "ORD-W004", waveId: null, customerName: "Walmart", itemCount: 22, priority: "high", zone: "Zone C", destination: "Walmart DC-3", status: "pending" },
      { orderNumber: "ORD-W005", waveId: null, customerName: "Walmart", itemCount: 15, priority: "high", zone: "Zone B", destination: "Walmart DC-2", status: "pending" }
    ];
    walmartOrders.forEach(order => this.createOrder(order));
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

  // Order Waves
  async getOrderWaves(): Promise<OrderWave[]> {
    return Array.from(this.orderWaves.values());
  }

  async getOrderWave(id: string): Promise<OrderWave | undefined> {
    return this.orderWaves.get(id);
  }

  async createOrderWave(insertWave: InsertOrderWave): Promise<OrderWave> {
    const id = randomUUID();
    const wave: OrderWave = { 
      ...insertWave, 
      id,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.orderWaves.set(id, wave);
    return wave;
  }

  async updateOrderWave(id: string, wave: Partial<OrderWave>): Promise<OrderWave | undefined> {
    const existing = this.orderWaves.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...wave, updatedAt: new Date() };
    this.orderWaves.set(id, updated);
    return updated;
  }

  async deleteOrderWave(id: string): Promise<boolean> {
    return this.orderWaves.delete(id);
  }

  // Orders
  async getOrders(): Promise<Order[]> {
    return Array.from(this.orders.values());
  }

  async getOrder(id: string): Promise<Order | undefined> {
    return this.orders.get(id);
  }

  async getOrdersByWaveId(waveId: string): Promise<Order[]> {
    return Array.from(this.orders.values()).filter(order => order.waveId === waveId);
  }

  async createOrder(insertOrder: InsertOrder): Promise<Order> {
    const id = randomUUID();
    const order: Order = { 
      ...insertOrder, 
      id,
      createdAt: new Date()
    };
    this.orders.set(id, order);
    return order;
  }

  async updateOrder(id: string, order: Partial<Order>): Promise<Order | undefined> {
    const existing = this.orders.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...order };
    this.orders.set(id, updated);
    return updated;
  }

  async deleteOrder(id: string): Promise<boolean> {
    return this.orders.delete(id);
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
