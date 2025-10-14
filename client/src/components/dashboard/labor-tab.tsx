import type { Worker, LaborTask, AiRule } from "@shared/schema";
import HourlyLaborView from "./hourly-labor-view";
import RulesSection from "./rules-section";

interface LaborTabProps {
  workers: Worker[];
  laborTasks: LaborTask[];
  aiRules: AiRule[];
}

export default function LaborTab({ workers, laborTasks, aiRules }: LaborTabProps) {
  // Calculate stats
  const activeWorkers = workers.filter(w => w.isActive).length;
  const tasksAssigned = laborTasks.length;
  const completedToday = laborTasks.filter(t => t.status === "completed").length;
  const inProgressTasks = laborTasks.filter(t => t.status === "in-progress").length;
  const efficiency = tasksAssigned > 0 ? ((completedToday / tasksAssigned) * 100).toFixed(1) : "0";
  const aiAssignedTasks = laborTasks.filter(t => t.assignedBy === "ai").length;

  return (
    <div data-testid="labor-tab">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-card rounded-lg border border-border p-5 shadow-sm" data-testid="stat-active-workers">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium text-muted-foreground">Active Workers</p>
            <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          </div>
          <p className="text-3xl font-bold text-foreground">{activeWorkers}</p>
          <p className="text-xs text-accent mt-1">All zones active</p>
        </div>

        <div className="bg-card rounded-lg border border-border p-5 shadow-sm" data-testid="stat-tasks-assigned">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium text-muted-foreground">Tasks Assigned</p>
            <svg className="w-5 h-5 text-chart-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
          </div>
          <p className="text-3xl font-bold text-foreground">{tasksAssigned}</p>
          <p className="text-xs text-muted-foreground mt-1">{completedToday} completed today</p>
        </div>

        <div className="bg-card rounded-lg border border-border p-5 shadow-sm" data-testid="stat-efficiency">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium text-muted-foreground">Efficiency Rate</p>
            <svg className="w-5 h-5 text-chart-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          </div>
          <p className="text-3xl font-bold text-foreground">{efficiency}%</p>
          <p className="text-xs text-accent mt-1">↑ Above target</p>
        </div>

        <div className="bg-card rounded-lg border border-border p-5 shadow-sm" data-testid="stat-ai-assignments">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium text-muted-foreground">AI Assignments</p>
            <svg className="w-5 h-5 text-chart-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
          </div>
          <p className="text-3xl font-bold text-foreground">{aiAssignedTasks}</p>
          <p className="text-xs text-muted-foreground mt-1">Automated today</p>
        </div>
      </div>

      {/* Active Rules Section */}
      <RulesSection rules={aiRules} type="labor" />

      {/* Hourly Labor Schedule */}
      <HourlyLaborView laborTasks={laborTasks} workers={workers} />
    </div>
  );
}
