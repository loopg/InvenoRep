import type { DockSchedule, AiRule } from "@shared/schema";
import ScheduleTable from "./schedule-table";
import RulesSection from "./rules-section";

interface SchedulingTabProps {
  dockSchedules: DockSchedule[];
  aiRules: AiRule[];
}

export default function SchedulingTab({ dockSchedules, aiRules }: SchedulingTabProps) {
  // Calculate stats
  const scheduledToday = dockSchedules.length;
  const completed = dockSchedules.filter(s => s.status === "completed").length;
  const inProgress = dockSchedules.filter(s => s.status === "in-progress").length;
  const aiOptimized = dockSchedules.filter(s => s.assignedBy === "ai").length;

  // Calculate unique docks being used (any status except completed)
  const totalDocks = 12;
  const activeDockIds = new Set(
    dockSchedules
      .filter(s => s.status !== "completed")
      .map(s => s.dockId)
  );
  const usedDocks = activeDockIds.size;
  const availableDocks = totalDocks - usedDocks;

  return (
    <div data-testid="scheduling-tab">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-card rounded-lg border border-border p-5 shadow-sm" data-testid="stat-scheduled-today">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium text-muted-foreground">Scheduled Today</p>
            <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p className="text-3xl font-bold text-foreground">{scheduledToday}</p>
          <p className="text-xs text-accent mt-1">{completed} completed</p>
        </div>

        <div className="bg-card rounded-lg border border-border p-5 shadow-sm" data-testid="stat-available-docks">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium text-muted-foreground">Available Docks</p>
            <svg className="w-5 h-5 text-chart-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
          <p className="text-3xl font-bold text-foreground">{availableDocks}/{totalDocks}</p>
          <p className="text-xs text-muted-foreground mt-1">{usedDocks} in use</p>
        </div>

        <div className="bg-card rounded-lg border border-border p-5 shadow-sm" data-testid="stat-wait-time">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium text-muted-foreground">Avg Wait Time</p>
            <svg className="w-5 h-5 text-chart-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p className="text-3xl font-bold text-foreground">18m</p>
          <p className="text-xs text-accent mt-1">↓ 24% improvement</p>
        </div>

        <div className="bg-card rounded-lg border border-border p-5 shadow-sm" data-testid="stat-ai-optimizations">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium text-muted-foreground">AI Optimizations</p>
            <svg className="w-5 h-5 text-chart-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <p className="text-3xl font-bold text-foreground">{aiOptimized}</p>
          <p className="text-xs text-muted-foreground mt-1">Last 24 hours</p>
        </div>
      </div>

      {/* Active Scheduling Rules */}
      <RulesSection rules={aiRules} type="scheduling" />

      {/* Dock Schedule Table */}
      <ScheduleTable dockSchedules={dockSchedules} />
    </div>
  );
}
