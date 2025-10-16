import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertWorkerSchema, 
  insertLaborTaskSchema, 
  insertTruckSchema,
  insertDockScheduleSchema,
  insertOrderWaveSchema,
  insertOrderSchema,
  insertAiRuleSchema,
  insertChatMessageSchema
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Workers
  app.get("/api/workers", async (req, res) => {
    try {
      const workers = await storage.getWorkers();
      res.json(workers);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch workers" });
    }
  });

  app.post("/api/workers", async (req, res) => {
    try {
      const validatedData = insertWorkerSchema.parse(req.body);
      const worker = await storage.createWorker(validatedData);
      res.json(worker);
    } catch (error) {
      res.status(400).json({ error: "Invalid worker data" });
    }
  });

  // Labor Tasks
  app.get("/api/labor-tasks", async (req, res) => {
    try {
      const tasks = await storage.getLaborTasks();
      res.json(tasks);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch labor tasks" });
    }
  });

  app.post("/api/labor-tasks", async (req, res) => {
    try {
      const validatedData = insertLaborTaskSchema.parse(req.body);
      const task = await storage.createLaborTask(validatedData);
      res.json(task);
    } catch (error) {
      res.status(400).json({ error: "Invalid labor task data" });
    }
  });

  app.put("/api/labor-tasks/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const task = await storage.updateLaborTask(id, req.body);
      if (!task) {
        return res.status(404).json({ error: "Labor task not found" });
      }
      res.json(task);
    } catch (error) {
      res.status(500).json({ error: "Failed to update labor task" });
    }
  });

  app.delete("/api/labor-tasks/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteLaborTask(id);
      if (!deleted) {
        return res.status(404).json({ error: "Labor task not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete labor task" });
    }
  });

  // Trucks
  app.get("/api/trucks", async (req, res) => {
    try {
      const trucks = await storage.getTrucks();
      res.json(trucks);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch trucks" });
    }
  });

  app.post("/api/trucks", async (req, res) => {
    try {
      const validatedData = insertTruckSchema.parse(req.body);
      const truck = await storage.createTruck(validatedData);
      res.json(truck);
    } catch (error) {
      res.status(400).json({ error: "Invalid truck data" });
    }
  });

  // Dock Schedules
  app.get("/api/dock-schedules", async (req, res) => {
    try {
      const schedules = await storage.getDockSchedules();
      res.json(schedules);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch dock schedules" });
    }
  });

  app.post("/api/dock-schedules", async (req, res) => {
    try {
      const validatedData = insertDockScheduleSchema.parse(req.body);
      const schedule = await storage.createDockSchedule(validatedData);
      res.json(schedule);
    } catch (error) {
      res.status(400).json({ error: "Invalid dock schedule data" });
    }
  });

  app.put("/api/dock-schedules/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const schedule = await storage.updateDockSchedule(id, req.body);
      if (!schedule) {
        return res.status(404).json({ error: "Dock schedule not found" });
      }
      res.json(schedule);
    } catch (error) {
      res.status(500).json({ error: "Failed to update dock schedule" });
    }
  });

  app.delete("/api/dock-schedules/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteDockSchedule(id);
      if (!deleted) {
        return res.status(404).json({ error: "Dock schedule not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete dock schedule" });
    }
  });

  // Order Waves
  app.get("/api/order-waves", async (req, res) => {
    try {
      const waves = await storage.getOrderWaves();
      res.json(waves);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch order waves" });
    }
  });

  app.post("/api/order-waves", async (req, res) => {
    try {
      const validatedData = insertOrderWaveSchema.parse(req.body);
      const wave = await storage.createOrderWave(validatedData);
      res.json(wave);
    } catch (error) {
      res.status(400).json({ error: "Invalid order wave data" });
    }
  });

  app.put("/api/order-waves/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const wave = await storage.updateOrderWave(id, req.body);
      if (!wave) {
        return res.status(404).json({ error: "Order wave not found" });
      }
      res.json(wave);
    } catch (error) {
      res.status(500).json({ error: "Failed to update order wave" });
    }
  });

  app.delete("/api/order-waves/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteOrderWave(id);
      if (!deleted) {
        return res.status(404).json({ error: "Order wave not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete order wave" });
    }
  });

  // Orders
  app.get("/api/orders", async (req, res) => {
    try {
      const { waveId } = req.query;
      if (waveId && typeof waveId === "string") {
        const orders = await storage.getOrdersByWaveId(waveId);
        return res.json(orders);
      }
      const orders = await storage.getOrders();
      res.json(orders);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch orders" });
    }
  });

  app.post("/api/orders", async (req, res) => {
    try {
      const validatedData = insertOrderSchema.parse(req.body);
      const order = await storage.createOrder(validatedData);
      res.json(order);
    } catch (error) {
      res.status(400).json({ error: "Invalid order data" });
    }
  });

  app.put("/api/orders/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const order = await storage.updateOrder(id, req.body);
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }
      res.json(order);
    } catch (error) {
      res.status(500).json({ error: "Failed to update order" });
    }
  });

  app.delete("/api/orders/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteOrder(id);
      if (!deleted) {
        return res.status(404).json({ error: "Order not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete order" });
    }
  });

  // AI Rules
  app.get("/api/ai-rules", async (req, res) => {
    try {
      const rules = await storage.getAiRules();
      res.json(rules);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch AI rules" });
    }
  });

  app.post("/api/ai-rules", async (req, res) => {
    try {
      const validatedData = insertAiRuleSchema.parse(req.body);
      const rule = await storage.createAiRule(validatedData);
      res.json(rule);
    } catch (error) {
      res.status(400).json({ error: "Invalid AI rule data" });
    }
  });

  app.put("/api/ai-rules/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const rule = await storage.updateAiRule(id, req.body);
      if (!rule) {
        return res.status(404).json({ error: "AI rule not found" });
      }
      res.json(rule);
    } catch (error) {
      res.status(500).json({ error: "Failed to update AI rule" });
    }
  });

  app.delete("/api/ai-rules/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteAiRule(id);
      if (!deleted) {
        return res.status(404).json({ error: "AI rule not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete AI rule" });
    }
  });

  // Chat Messages
  app.get("/api/chat-messages", async (req, res) => {
    try {
      const messages = await storage.getChatMessages();
      res.json(messages);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch chat messages" });
    }
  });

  app.post("/api/chat-messages", async (req, res) => {
    try {
      const validatedData = insertChatMessageSchema.parse(req.body);
      const message = await storage.createChatMessage(validatedData);
      res.json(message);
    } catch (error) {
      res.status(400).json({ error: "Invalid chat message data" });
    }
  });

  // AI Prompt endpoint for processing natural language requests
  app.post("/api/ai-prompt", async (req, res) => {
    try {
      const { message } = req.body;
      
      // Simple AI response logic based on keywords
      let response = "";
      
      // Check for dock unavailability commands
      if (message.toLowerCase().includes("unavailable") || message.toLowerCase().includes("closed")) {
        // Extract dock ID using regex (matches patterns like "Dock-A1", "Dock A1", "Dock - A1", "dock-a1", etc.)
        const dockMatch = message.match(/dock[\s\-]*([a-zA-Z]\d+)/i);
        
        if (dockMatch) {
          const dockId = `Dock-${dockMatch[1].toUpperCase()}`;
          const schedules = await storage.getDockSchedules();
          
          // Find and delete all schedules for this dock
          const schedulesToDelete = schedules.filter(s => s.dockId === dockId);
          
          if (schedulesToDelete.length > 0) {
            for (const schedule of schedulesToDelete) {
              await storage.deleteDockSchedule(schedule.id);
            }
            
            response = `I've marked ${dockId} as unavailable and removed ${schedulesToDelete.length} scheduled appointment(s) from that dock. The available docks count has been updated.`;
          } else {
            response = `${dockId} has no scheduled appointments to remove. It's already available or was not in use.`;
          }
        } else {
          response = "I couldn't identify which dock you're referring to. Please specify a dock ID like 'Dock-A1' or 'Dock-B2'.";
        }
      } 
      // Check for Walmart prioritization commands
      else if (message.toLowerCase().includes("walmart") && (message.toLowerCase().includes("prioritize") || message.toLowerCase().includes("priority"))) {
        // Find all Walmart orders
        const allOrders = await storage.getOrders();
        const walmartOrders = allOrders.filter(order => 
          order.customerName.toLowerCase().includes("walmart") && !order.waveId
        );
        
        if (walmartOrders.length > 0) {
          // Generate a unique wave number
          const existingWaves = await storage.getOrderWaves();
          const waveNumbers = existingWaves.map(w => w.waveNumber);
          let waveCounter = 1;
          let waveNumber = `WAVE-${String(waveCounter).padStart(3, '0')}P`;
          while (waveNumbers.includes(waveNumber)) {
            waveCounter++;
            waveNumber = `WAVE-${String(waveCounter).padStart(3, '0')}P`;
          }
          
          // Create new priority wave for Walmart
          const newWave = await storage.createOrderWave({
            waveName: "Walmart Priority Wave",
            waveNumber: waveNumber,
            priority: "high",
            status: "pending",
            zone: "All Zones",
            orderCount: walmartOrders.length,
            assignedBy: "ai",
            estimatedDuration: walmartOrders.length * 10
          });
          
          // Assign all Walmart orders to the new wave
          for (const order of walmartOrders) {
            await storage.updateOrder(order.id, { waveId: newWave.id, priority: "high" });
          }
          
          response = `I've created a high-priority wave (${waveNumber}) with ${walmartOrders.length} Walmart orders. The wave is ready for processing and all counts have been updated.`;
        } else {
          response = "No unassigned Walmart orders found in the system. All Walmart orders may already be assigned to waves.";
        }
      } 
      // Check for idle worker commands
      else if (message.toLowerCase().includes("idle") || message.toLowerCase().includes("worker")) {
        const workers = await storage.getWorkers();
        const tasks = await storage.getLaborTasks();
        
        // Find workers without active tasks
        const activeTasks = tasks.filter(t => t.status === "in-progress");
        const busyWorkerIds = new Set(activeTasks.map(t => t.assignedWorkerId));
        const idleWorkers = workers.filter(w => w.isActive && !busyWorkerIds.has(w.id));
        
        if (idleWorkers.length > 0) {
          response = `I found ${idleWorkers.length} idle workers: ${idleWorkers.map(w => `${w.name} (${w.employeeId})`).join(', ')}. Would you like me to assign them to available tasks?`;
        } else {
          response = "All active workers are currently assigned to tasks.";
        }
      } 
      // Check for rule creation commands
      else if (message.toLowerCase().includes("rule") || message.toLowerCase().includes("create")) {
        response = "I can help you create a new rule. Please specify:\n1. What condition should trigger the rule?\n2. What action should be taken?\n3. Should this apply to labor tasks or scheduling?";
      } 
      // Check for dock/schedule commands
      else if (message.toLowerCase().includes("schedule") || message.toLowerCase().includes("dock")) {
        const schedules = await storage.getDockSchedules();
        const activeSchedules = schedules.filter(s => s.status === "scheduled");
        response = `There are currently ${activeSchedules.length} scheduled dock appointments today. Would you like me to optimize the schedule or show conflicts?`;
      } 
      // Default response
      else {
        response = "I can help you with:\n• Managing worker assignments\n• Creating and managing AI rules\n• Optimizing dock schedules\n• Marking docks as unavailable\n• Prioritizing customer orders\n• Showing idle workers\n• Analyzing task distribution\n\nWhat would you like me to do?";
      }
      
      // Save the chat messages
      await storage.createChatMessage({
        sender: "user",
        message: message,
        userId: null
      });
      
      await storage.createChatMessage({
        sender: "ai",
        message: response,
        userId: null
      });
      
      res.json({ response });
    } catch (error) {
      res.status(500).json({ error: "Failed to process AI prompt" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
