import type { LaborTask, Worker } from "@shared/schema";
import { format } from "date-fns";

interface HourlyLaborViewProps {
  laborTasks: LaborTask[];
  workers: Worker[];
}

const activityTypes = [
  { key: "loading", label: "Loading", color: "bg-chart-1/10 border-chart-1" },
  { key: "putaway", label: "Putaway", color: "bg-chart-2/10 border-chart-2" },
  { key: "picking", label: "Picking", color: "bg-chart-3/10 border-chart-3" },
  { key: "unloading", label: "Unloading", color: "bg-chart-4/10 border-chart-4" },
];

export default function HourlyLaborView({ laborTasks, workers }: HourlyLaborViewProps) {
  const getWorkerById = (id: string | null) => {
    if (!id) return null;
    return workers.find(w => w.id === id);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed": return "bg-accent/10 text-accent border-accent";
      case "in-progress": return "bg-primary/10 text-primary border-primary";
      case "pending": return "bg-muted text-muted-foreground border-border";
      default: return "bg-muted text-muted-foreground border-border";
    }
  };

  // Generate time slots from 8 AM to 5 PM
  const timeSlots = Array.from({ length: 10 }, (_, i) => i + 8);

  const getTasksForHourAndActivity = (hour: number, activityType: string) => {
    return laborTasks.filter(task => {
      const taskHour = new Date(task.scheduledTime).getHours();
      return taskHour === hour && task.activityType === activityType;
    });
  };

  const getTotalWorkersForActivity = (activityType: string) => {
    const tasks = laborTasks.filter(t => t.activityType === activityType && t.status !== 'completed');
    const uniqueWorkers = new Set(tasks.map(t => t.assignedWorkerId).filter(id => id !== null));
    return uniqueWorkers.size;
  };

  return (
    <div className="bg-card rounded-lg border border-border shadow-sm" data-testid="hourly-labor-view">
      <div className="px-6 py-4 border-b border-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h3 className="text-lg font-semibold text-foreground">Hourly Labor Schedule by Activity</h3>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[1000px]">
          {/* Activity Headers */}
          <div className="grid grid-cols-5 border-b border-border bg-muted/30">
            <div className="px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Time
            </div>
            {activityTypes.map(activity => (
              <div key={activity.key} className="px-4 py-3 text-center border-l border-border">
                <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  {activity.label}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  {getTotalWorkersForActivity(activity.key)} workers active
                </div>
              </div>
            ))}
          </div>

          {/* Time Slots */}
          {timeSlots.map(hour => (
            <div key={hour} className="grid grid-cols-5 border-b border-border min-h-[100px]">
              {/* Time Column */}
              <div className="px-4 py-3 bg-muted/10 flex items-start">
                <div className="text-sm font-semibold text-foreground">
                  {format(new Date().setHours(hour, 0), 'h:mm a')}
                </div>
              </div>

              {/* Activity Columns */}
              {activityTypes.map(activity => {
                const tasks = getTasksForHourAndActivity(hour, activity.key);
                return (
                  <div 
                    key={activity.key} 
                    className="px-3 py-3 border-l border-border"
                    data-testid={`activity-slot-${hour}-${activity.key}`}
                  >
                    <div className="space-y-2">
                      {tasks.length === 0 ? (
                        <div className="text-xs text-muted-foreground italic text-center py-2">
                          No tasks
                        </div>
                      ) : (
                        tasks.map(task => {
                          const worker = getWorkerById(task.assignedWorkerId);
                          const initials = worker ? worker.name.split(' ').map(n => n[0]).join('') : '?';
                          
                          return (
                            <div 
                              key={task.id} 
                              className={`p-2 rounded-lg border ${activity.color} ${getStatusColor(task.status)}`}
                              data-testid={`task-card-${task.id}`}
                            >
                              <div className="flex items-center justify-between mb-1">
                                <div className="flex items-center space-x-1.5">
                                  <div className="w-5 h-5 bg-primary/20 rounded-full flex items-center justify-center">
                                    <span className="text-[8px] font-semibold text-primary">{initials}</span>
                                  </div>
                                  <span className="text-xs font-medium text-foreground truncate">
                                    {worker?.name || 'Unassigned'}
                                  </span>
                                </div>
                              </div>
                              <p className="text-xs text-foreground font-medium mb-1 truncate" title={task.name}>
                                {task.name}
                              </p>
                              <div className="flex items-center justify-between text-[10px]">
                                <span className="text-muted-foreground">
                                  {task.zone}{task.bay ? `, ${task.bay}` : ''}
                                </span>
                                {task.estimatedDuration && (
                                  <span className="text-muted-foreground">
                                    {task.estimatedDuration}min
                                  </span>
                                )}
                              </div>
                              <div className="mt-1">
                                <span className={`px-1.5 py-0.5 text-[10px] font-medium rounded ${getStatusColor(task.status)}`}>
                                  {task.status.replace('-', ' ')}
                                </span>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="px-6 py-4 border-t border-border bg-muted/10">
        <div className="flex items-center space-x-6">
          <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Status Legend:
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded bg-primary/10 border border-primary"></div>
              <span className="text-xs text-muted-foreground">In Progress</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded bg-muted border border-border"></div>
              <span className="text-xs text-muted-foreground">Pending</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded bg-accent/10 border border-accent"></div>
              <span className="text-xs text-muted-foreground">Completed</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
