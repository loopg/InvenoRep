import type { OrderWave, Order } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

interface WaveTableProps {
  orderWaves: OrderWave[];
}

export default function WaveTable({ orderWaves }: WaveTableProps) {
  const [selectedWaveId, setSelectedWaveId] = useState<string | null>(null);

  const { data: orders = [] } = useQuery<Order[]>({
    queryKey: [`/api/orders?waveId=${selectedWaveId}`],
    enabled: !!selectedWaveId,
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed": return "bg-accent/10 text-accent";
      case "in-progress": return "bg-chart-3/10 text-chart-3";
      case "pending": return "bg-muted text-muted-foreground";
      case "shipped": return "bg-green-500/10 text-green-600";
      case "picking": return "bg-blue-500/10 text-blue-600";
      case "packed": return "bg-purple-500/10 text-purple-600";
      default: return "bg-muted text-muted-foreground";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high": return "bg-destructive/10 text-destructive";
      case "medium": return "bg-chart-2/10 text-chart-2";
      case "low": return "bg-muted/50 text-muted-foreground";
      default: return "bg-muted text-muted-foreground";
    }
  };

  return (
    <>
      <div className="bg-card rounded-lg border border-border shadow-sm" data-testid="wave-table">
        <div className="px-6 py-4 border-b border-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
              </svg>
              <h3 className="text-lg font-semibold text-foreground">Order Waves</h3>
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="default" size="sm" data-testid="button-create-wave">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Create Wave
              </Button>
              <Button variant="outline" size="sm" data-testid="button-filter">
                Filter
              </Button>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/30 border-b border-border">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Wave #</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Wave Name</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Zone</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Orders</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Priority</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Created By</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {orderWaves.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-8 text-center">
                    <div className="text-muted-foreground">
                      <svg className="w-12 h-12 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                      </svg>
                      <p className="text-lg font-medium">No order waves created</p>
                      <p className="text-sm">Order waves will appear here when created by the AI agent or manually.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                orderWaves.map((wave) => (
                  <tr key={wave.id} className="hover:bg-muted/20 transition-colors" data-testid={`wave-row-${wave.id}`}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                          <span className="text-xs font-bold text-primary-foreground">#</span>
                        </div>
                        <span className="text-sm font-mono font-semibold text-foreground">{wave.waveNumber}</span>
                        {wave.priority === "high" && (
                          <div className="flex items-center">
                            <svg className="w-4 h-4 text-destructive fill-destructive" viewBox="0 0 20 20">
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-foreground">{wave.waveName}</p>
                      {wave.estimatedDuration && (
                        <p className="text-xs text-muted-foreground">~{wave.estimatedDuration} min</p>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-foreground">{wave.zone}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button
                        onClick={() => setSelectedWaveId(wave.id)}
                        className="flex items-center space-x-2 text-primary hover:text-primary/80 transition-colors cursor-pointer"
                        data-testid={`button-orders-${wave.id}`}
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                        </svg>
                        <span className="text-sm font-semibold underline decoration-dotted">{wave.orderCount}</span>
                      </button>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2.5 py-1 text-xs font-medium rounded-full ${getPriorityColor(wave.priority)}`}>
                        {wave.priority}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2.5 py-1 text-xs font-medium rounded-full ${getStatusColor(wave.status)}`}>
                        {wave.status.replace('-', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-1.5">
                        {wave.assignedBy === "ai" ? (
                          <>
                            <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                            </svg>
                            <span className="text-xs text-muted-foreground">AI Agent</span>
                          </>
                        ) : (
                          <>
                            <div className="w-4 h-4 bg-secondary/20 rounded-full flex items-center justify-center">
                              <span className="text-[8px] font-semibold text-secondary">M</span>
                            </div>
                            <span className="text-xs text-muted-foreground">Manual</span>
                          </>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        <Button variant="ghost" size="sm" className="p-1.5 h-8 w-8" data-testid={`button-edit-${wave.id}`}>
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </Button>
                        <Button variant="ghost" size="sm" className="p-1.5 h-8 w-8" data-testid={`button-view-${wave.id}`}>
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Dialog open={!!selectedWaveId} onOpenChange={(open) => !open && setSelectedWaveId(null)}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto" data-testid="order-details-dialog">
          <DialogHeader>
            <DialogTitle>
              Order Details - {orderWaves.find(w => w.id === selectedWaveId)?.waveName || 'Wave'}
            </DialogTitle>
          </DialogHeader>
          
          <div className="mt-4">
            {orders.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <p>No orders found for this wave</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted/30 border-b border-border">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase">Order #</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase">Customer</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase">Items</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase">Priority</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase">Zone</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase">Destination</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {orders.map((order) => (
                      <tr key={order.id} className="hover:bg-muted/20" data-testid={`order-row-${order.id}`}>
                        <td className="px-4 py-3">
                          <span className="text-sm font-mono font-semibold text-foreground" data-testid={`text-order-number-${order.id}`}>
                            {order.orderNumber}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-sm text-foreground" data-testid={`text-customer-${order.id}`}>
                            {order.customerName}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-sm text-foreground" data-testid={`text-items-${order.id}`}>
                            {order.itemCount}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${getPriorityColor(order.priority)}`}>
                            {order.priority}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-sm text-foreground">{order.zone}</span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-sm text-foreground" data-testid={`text-destination-${order.id}`}>
                            {order.destination}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(order.status)}`}>
                            {order.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
