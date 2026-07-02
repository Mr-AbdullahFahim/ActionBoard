"use client";
import { toggleTaskCompletion } from "@/actions/tasks";
import { toast } from "sonner";
import { format } from "date-fns";
import { CalendarIcon, AlertCircle, CheckCircle2, Circle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { TaskSettings } from "./TaskSettings";

export function TaskList({ tasks, projectVisibility = "Private", members = [] }: { tasks: any[], projectVisibility?: string, members?: any[] }) {
  const handleToggle = async (taskId: string, currentStatus: boolean) => {
    try {
      await toggleTaskCompletion(taskId, !currentStatus);
    } catch (error) {
      toast.error("Failed to update task");
    }
  };

  const priorityColors = {
    Low: "bg-blue-500/10 text-blue-500 border-blue-500/20",
    Medium: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20",
    High: "bg-orange-500/10 text-orange-600 border-orange-500/20",
    Urgent: "bg-red-500/10 text-red-600 border-red-500/20",
  };

  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4 border-2 border-dashed border-border/60 rounded-2xl bg-muted/20">
        <div className="w-16 h-16 rounded-full bg-muted/50 flex items-center justify-center mb-4">
            <AlertCircle className="w-8 h-8 text-muted-foreground/50" />
        </div>
        <h3 className="text-lg font-medium">No tasks found</h3>
        <p className="text-sm text-muted-foreground mt-1 text-center max-w-sm">There are no tasks to display here. Get started by creating a new task.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {tasks.map(task => (
        <div 
          key={task._id} 
          className={`group relative flex items-start gap-4 p-4 rounded-xl border transition-all duration-300 ${
            task.isCompleted ? 'bg-muted/20 border-transparent opacity-60' : 'bg-card border-border/60 hover:shadow-md hover:border-primary/20 shadow-[0_4px_20px_rgb(0,0,0,0.03)]'
          }`}
        >
          <button 
            onClick={() => handleToggle(task._id, task.isCompleted)} 
            className="mt-0.5 text-muted-foreground hover:text-primary transition-colors focus:outline-none"
          >
            {task.isCompleted ? <CheckCircle2 className="w-6 h-6 text-primary" /> : <Circle className="w-6 h-6" />}
          </button>
          
          <div className="flex-1 min-w-0">
            <h4 className={`text-base font-medium leading-tight ${task.isCompleted ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
              {task.title}
            </h4>
            {task.description && (
              <p className="text-sm text-muted-foreground mt-1.5 line-clamp-2">{task.description}</p>
            )}
            
            <div className="flex flex-wrap items-center gap-3 mt-3.5">
              <Badge variant="outline" className={`font-normal px-2.5 py-0.5 rounded-md border ${priorityColors[task.priority as keyof typeof priorityColors] || 'bg-muted'}`}>
                {task.priority}
              </Badge>
              
              {task.dueDate && (
                <div className="flex items-center text-xs font-medium text-muted-foreground bg-background/50 px-2.5 py-1 rounded-md border border-border/50">
                  <CalendarIcon className="w-3.5 h-3.5 mr-1.5" />
                  {format(new Date(task.dueDate), "MMM d, yyyy")}
                </div>
              )}
              
              {task.assignees && task.assignees.length > 0 && (
                <div className="flex items-center -space-x-1.5">
                  {task.assignees.map((assignee: any) => (
                    <div 
                      key={assignee.id} 
                      className="w-6 h-6 rounded-full border-2 border-card bg-primary/20 text-primary flex items-center justify-center text-[10px] font-bold overflow-hidden hover:z-10 transition-transform hover:scale-110"
                      title={assignee.name || assignee.email}
                    >
                      {assignee.image ? (
                        <img src={assignee.image} alt={assignee.name} className="w-full h-full object-cover" />
                      ) : (
                        (assignee.name || assignee.email || "?").charAt(0).toUpperCase()
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          
          <TaskSettings task={task} projectVisibility={projectVisibility} members={members} />
        </div>
      ))}
    </div>
  );
}
