import type { OrderWave, AiRule } from "@shared/schema";
import WaveTable from "./wave-table";
import RulesSection from "./rules-section";

interface OrderWaveTabProps {
  orderWaves: OrderWave[];
  aiRules: AiRule[];
}

export default function OrderWaveTab({ orderWaves, aiRules }: OrderWaveTabProps) {
  // Calculate stats
  const totalWaves = orderWaves.length;
  const activeWaves = orderWaves.filter(w => w.status === "in-progress").length;
  const completedToday = orderWaves.filter(w => w.status === "completed").length;
  const aiCreatedWaves = orderWaves.filter(w => w.assignedBy === "ai").length;
  const totalOrders = orderWaves.reduce((sum, wave) => sum + wave.orderCount, 0);
  const avgOrdersPerWave = totalWaves > 0 ? Math.round(totalOrders / totalWaves) : 0;

  return (
    <div data-testid="order-wave-tab">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-card rounded-lg border border-border p-5 shadow-sm" data-testid="stat-total-waves">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium text-muted-foreground">Total Waves</p>
            <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
            </svg>
          </div>
          <p className="text-3xl font-bold text-foreground">{totalWaves}</p>
          <p className="text-xs text-accent mt-1">{completedToday} completed today</p>
        </div>

        <div className="bg-card rounded-lg border border-border p-5 shadow-sm" data-testid="stat-active-waves">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium text-muted-foreground">Active Waves</p>
            <svg className="w-5 h-5 text-chart-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <p className="text-3xl font-bold text-foreground">{activeWaves}</p>
          <p className="text-xs text-muted-foreground mt-1">In progress now</p>
        </div>

        <div className="bg-card rounded-lg border border-border p-5 shadow-sm" data-testid="stat-total-orders">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium text-muted-foreground">Total Orders</p>
            <svg className="w-5 h-5 text-chart-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
            </svg>
          </div>
          <p className="text-3xl font-bold text-foreground">{totalOrders}</p>
          <p className="text-xs text-muted-foreground mt-1">~{avgOrdersPerWave} avg per wave</p>
        </div>

        <div className="bg-card rounded-lg border border-border p-5 shadow-sm" data-testid="stat-ai-waves">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium text-muted-foreground">AI Created</p>
            <svg className="w-5 h-5 text-chart-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
          </div>
          <p className="text-3xl font-bold text-foreground">{aiCreatedWaves}</p>
          <p className="text-xs text-muted-foreground mt-1">Automated waves</p>
        </div>
      </div>

      {/* Active Wave Rules */}
      <RulesSection rules={aiRules} type="waves" />

      {/* Order Waves Table */}
      <WaveTable orderWaves={orderWaves} />
    </div>
  );
}
