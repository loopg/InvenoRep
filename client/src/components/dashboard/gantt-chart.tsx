import type { LaborTask, Worker } from "@shared/schema";
import { format } from "date-fns";

interface GanttChartProps {
  laborTasks: LaborTask[];
  workers: Worker[];
}

const activityColors = {
  loading: "bg-chart-1 border-chart-1",
  putaway: "bg-chart-2 border-chart-2",
  picking: "bg-chart-3 border-chart-3",
  unloading: "bg-chart-4 border-chart-4",
};

const activityLabels = {
  loading: "Loading",
  putaway: "Putaway",
  picking: "Picking",
  unloading: "Unloading",
};

export default function GanttChart({ laborTasks, workers }: GanttChartProps) {
  // Time range: 8 AM to 5 PM (9 hours)
  const startHour = 8;
  const endHour = 17;
  const totalHours = endHour - startHour;
  
  // Generate hour markers
  const hourMarkers = Array.from({ length: totalHours + 1 }, (_, i) => startHour + i);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed": return "opacity-60";
      case "in-progress": return "opacity-100 ring-2 ring-primary/50";
      case "pending": return "opacity-75";
      default: return "opacity-75";
    }
  };

  const calculateTaskPosition = (scheduledTime: Date, estimatedDuration: number | null) => {
    const taskHour = new Date(scheduledTime).getHours();
    const taskMinute = new Date(scheduledTime).getMinutes();
    
    // Calculate position as percentage from start (8 AM)
    const hoursFromStart = (taskHour - startHour) + (taskMinute / 60);
    const left = (hoursFromStart / totalHours) * 100;
    
    // Calculate width based on duration
    const durationHours = estimatedDuration ? estimatedDuration / 60 : 0.5; // Default 30 min if no duration
    const width = Math.min((durationHours / totalHours) * 100, 100 - left); // Don't overflow
    
    return { left: `${left}%`, width: `${width}%` };
  };

  const getWorkerTasks = (workerId: string) => {
    return laborTasks
      .filter(task => task.assignedWorkerId === workerId)
      .sort((a, b) => new Date(a.scheduledTime).getTime() - new Date(b.scheduledTime).getTime());
  };

  return (
    <div className="bg-card rounded-lg border border-border shadow-sm" data-testid="gantt-chart">
      <div className="px-6 py-4 border-b border-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            <h3 className="text-lg font-semibold text-foreground">Labor Schedule - Gantt View</h3>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[1000px] p-6">
          {/* Timeline Header */}
          <div className="flex mb-4">
            <div className="w-48 flex-shrink-0"></div>
            <div className="flex-1 relative h-12 border-b border-border">
              {hourMarkers.map((hour, index) => (
                <div
                  key={hour}
                  className="absolute top-0 bottom-0 border-l border-border/50"
                  style={{ left: `${(index / totalHours) * 100}%` }}
                >
                  <span className="absolute -top-1 -left-6 text-xs font-medium text-muted-foreground">
                    {format(new Date().setHours(hour, 0), 'h a')}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Worker Rows */}
          {workers.map((worker) => {
            const tasks = getWorkerTasks(worker.id);
            
            return (
              <div key={worker.id} className="flex items-center mb-3" data-testid={`gantt-row-${worker.id}`}>
                {/* Worker Info */}
                <div className="w-48 flex-shrink-0 pr-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center">
                      <span className="text-sm font-semibold text-primary">
                        {worker.name.split(' ').map(n => n[0]).join('')}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">{worker.name}</p>
                      <p className="text-xs text-muted-foreground">{worker.zone}</p>
                    </div>
                  </div>
                </div>

                {/* Timeline */}
                <div className="flex-1 relative h-16 border border-border rounded-md bg-muted/10">
                  {/* Hour grid lines */}
                  {hourMarkers.map((hour, index) => (
                    <div
                      key={hour}
                      className="absolute top-0 bottom-0 border-l border-border/30"
                      style={{ left: `${(index / totalHours) * 100}%` }}
                    />
                  ))}

                  {/* Tasks */}
                  {tasks.map((task) => {
                    const position = calculateTaskPosition(task.scheduledTime, task.estimatedDuration);
                    const activityType = task.activityType as keyof typeof activityColors;
                    
                    return (
                      <div
                        key={task.id}
                        className={`absolute top-2 bottom-2 rounded-md border-2 ${activityColors[activityType]} ${getStatusColor(task.status)} flex items-center px-2 cursor-pointer hover:ring-2 hover:ring-primary/30 transition-all group`}
                        style={position}
                        data-testid={`gantt-task-${task.id}`}
                        title={`${task.name} - ${task.status} (${task.estimatedDuration || 0} min)`}
                      >
                        <div className="flex items-center space-x-2 min-w-0">
                          <div className="text-xs font-medium text-white truncate">
                            {task.name}
                          </div>
                          <div className="hidden group-hover:block absolute -top-20 left-0 z-10 bg-popover border border-border rounded-lg shadow-lg p-3 min-w-[200px]">
                            <p className="text-sm font-semibold text-foreground mb-1">{task.name}</p>
                            <p className="text-xs text-muted-foreground mb-1">{activityLabels[activityType]}</p>
                            <p className="text-xs text-muted-foreground mb-1">
                              {task.zone}{task.bay ? `, ${task.bay}` : ''}
                            </p>
                            <p className="text-xs text-muted-foreground mb-1">
                              {format(new Date(task.scheduledTime), 'h:mm a')} - {task.estimatedDuration} min
                            </p>
                            <span className="inline-block px-2 py-0.5 text-xs rounded-full bg-primary/20 text-primary">
                              {task.status.replace('-', ' ')}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {/* No tasks indicator */}
                  {tasks.length === 0 && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-xs text-muted-foreground italic">No tasks assigned</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="px-6 py-4 border-t border-border bg-muted/10">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-6">
            <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Activity Types:
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 rounded bg-chart-1"></div>
                <span className="text-xs text-muted-foreground">Loading</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 rounded bg-chart-2"></div>
                <span className="text-xs text-muted-foreground">Putaway</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 rounded bg-chart-3"></div>
                <span className="text-xs text-muted-foreground">Picking</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 rounded bg-chart-4"></div>
                <span className="text-xs text-muted-foreground">Unloading</span>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Status:
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 rounded bg-chart-1 ring-2 ring-primary/50"></div>
              <span className="text-xs text-muted-foreground">In Progress</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 rounded bg-chart-1 opacity-75"></div>
              <span className="text-xs text-muted-foreground">Pending</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 rounded bg-chart-1 opacity-60"></div>
              <span className="text-xs text-muted-foreground">Completed</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
