import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { Worker, LaborTask, DockSchedule, OrderWave, AiRule } from "@shared/schema";
import DashboardHeader from "@/components/dashboard/header";
import LaborTab from "@/components/dashboard/labor-tab";
import SchedulingTab from "@/components/dashboard/scheduling-tab";
import OrderWaveTab from "@/components/dashboard/order-wave-tab";
import AIPanel from "@/components/dashboard/ai-panel";

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<"labor" | "scheduling" | "waves">("labor");

  // Fetch initial data
  const { data: workers } = useQuery<Worker[]>({
    queryKey: ["/api/workers"],
  });

  const { data: laborTasks } = useQuery<LaborTask[]>({
    queryKey: ["/api/labor-tasks"],
  });

  const { data: dockSchedules } = useQuery<DockSchedule[]>({
    queryKey: ["/api/dock-schedules"],
  });

  const { data: orderWaves } = useQuery<OrderWave[]>({
    queryKey: ["/api/order-waves"],
  });

  const { data: aiRules } = useQuery<AiRule[]>({
    queryKey: ["/api/ai-rules"],
  });

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground antialiased" data-testid="dashboard-container">
      <DashboardHeader />
      
      <div className="flex-1 flex overflow-hidden">
        {/* Main Panel */}
        <main className="flex-1 overflow-y-auto scrollbar-thin">
          <div className="p-6">
            {/* Tab Navigation */}
            <div className="mb-6">
              <div className="border-b border-border">
                <nav className="flex space-x-1" role="tablist">
                  <button
                    className={`px-6 py-3 text-sm font-medium rounded-t-lg border-b-2 transition-all ${
                      activeTab === "labor"
                        ? "border-primary text-primary bg-primary/5"
                        : "border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/50"
                    }`}
                    onClick={() => setActiveTab("labor")}
                    data-testid="tab-labor"
                  >
                    <div className="flex items-center space-x-2">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                      <span>Labor Tasking</span>
                    </div>
                  </button>
                  <button
                    className={`px-6 py-3 text-sm font-medium rounded-t-lg border-b-2 transition-all ${
                      activeTab === "scheduling"
                        ? "border-primary text-primary bg-primary/5"
                        : "border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/50"
                    }`}
                    onClick={() => setActiveTab("scheduling")}
                    data-testid="tab-scheduling"
                  >
                    <div className="flex items-center space-x-2">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <span>Truck to Dock Scheduling</span>
                    </div>
                  </button>
                  <button
                    className={`px-6 py-3 text-sm font-medium rounded-t-lg border-b-2 transition-all ${
                      activeTab === "waves"
                        ? "border-primary text-primary bg-primary/5"
                        : "border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/50"
                    }`}
                    onClick={() => setActiveTab("waves")}
                    data-testid="tab-waves"
                  >
                    <div className="flex items-center space-x-2">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                      </svg>
                      <span>Order Wave Creation</span>
                    </div>
                  </button>
                </nav>
              </div>
            </div>

            {/* Tab Content */}
            <div className="fade-in">
              {activeTab === "labor" && (
                <LaborTab 
                  workers={workers || []} 
                  laborTasks={laborTasks || []} 
                  aiRules={aiRules?.filter(rule => rule.type === "labor") || []} 
                />
              )}
              {activeTab === "scheduling" && (
                <SchedulingTab 
                  dockSchedules={dockSchedules || []} 
                  aiRules={aiRules?.filter(rule => rule.type === "scheduling") || []} 
                />
              )}
              {activeTab === "waves" && (
                <OrderWaveTab 
                  orderWaves={orderWaves || []} 
                  aiRules={aiRules?.filter(rule => rule.type === "waves") || []} 
                />
              )}
            </div>
          </div>
        </main>

        {/* AI Panel */}
        <AIPanel />
      </div>
    </div>
  );
}
