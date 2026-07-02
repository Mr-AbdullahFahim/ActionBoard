"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Settings, Trash2, Edit, Loader2, CalendarIcon } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuGroup } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateTask, deleteTask } from "@/actions/tasks";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { AssigneeSelect } from "@/components/tasks/AssigneeSelect";

export function TaskSettings({ task, projectVisibility = "Private", members = [] }: { task: any, projectVisibility?: string, members?: any[] }) {
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Edit Form State
  const [date, setDate] = useState<Date | undefined>(task.dueDate ? new Date(task.dueDate) : undefined);
  const [priority, setPriority] = useState(task.priority);
  const [selectedAssigneeIds, setSelectedAssigneeIds] = useState<string[]>(task.assignees?.map((a: any) => a.id) || []);
  
  const router = useRouter();

  const handleEdit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    
    try {
      await updateTask(task._id, {
        title: formData.get("title") as string,
        description: formData.get("description") as string,
        priority,
        dueDate: date,
        assigneeIds: selectedAssigneeIds,
      });
      toast.success("Task updated successfully");
      setEditOpen(false);
    } catch (error: any) {
      toast.error(error.message || "Failed to update task");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    setLoading(true);
    try {
      await deleteTask(task._id);
      toast.success("Task deleted successfully");
      router.refresh();
      setDeleteOpen(false);
    } catch (error: any) {
      toast.error(error.message || "Failed to delete task");
      setLoading(false);
    }
  };

  return (
    <div onClick={(e) => e.stopPropagation()}>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="outline" size="icon" className="h-8 w-8 border-border/60 bg-card hover:bg-muted" />}>
          <Settings className="w-4 h-4 text-muted-foreground" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48 bg-card border-border/60">
          <DropdownMenuGroup>
            <DropdownMenuItem onClick={() => setEditOpen(true)} className="cursor-pointer">
              <Edit className="w-4 h-4 mr-2 text-muted-foreground" /> Edit Task
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setDeleteOpen(true)} className="cursor-pointer text-destructive focus:bg-destructive/10 focus:text-destructive">
              <Trash2 className="w-4 h-4 mr-2" /> Delete Task
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Edit Modal */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-[500px] bg-card border-border/60 shadow-[0_8px_30px_rgb(0,0,0,0.08)] rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl">Edit Task</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleEdit} className="space-y-5 pt-4">
            <div className="space-y-2">
              <Label htmlFor="title">Task Title</Label>
              <Input id="title" name="title" defaultValue={task.title} required placeholder="What needs to be done?" className="bg-background/50 focus-visible:ring-primary/20 h-11" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Input id="description" name="description" defaultValue={task.description} placeholder="Add more details..." className="bg-background/50 focus-visible:ring-primary/20 h-11" />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="priority">Priority</Label>
                <Select value={priority} onValueChange={setPriority}>
                  <SelectTrigger className="bg-background/50 focus-visible:ring-primary/20 h-11">
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Low">Low</SelectItem>
                    <SelectItem value="Medium">Medium</SelectItem>
                    <SelectItem value="High">High</SelectItem>
                    <SelectItem value="Urgent">Urgent</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2 flex flex-col">
                <Label>Due Date</Label>
                <Popover>
                  <PopoverTrigger render={<Button type="button" variant="outline" className={cn("w-full justify-start text-left font-normal bg-background/50 border-border/50 focus-visible:ring-primary/20 h-11", !date && "text-muted-foreground")} />}>
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? format(date, "PPP") : <span>Pick a date</span>}
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={date}
                      onSelect={setDate}
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>
            
            {projectVisibility !== "Private" && (
              <div className="space-y-2 flex flex-col">
                <Label>Assign to</Label>
                <AssigneeSelect 
                  members={members} 
                  selectedIds={selectedAssigneeIds} 
                  onChange={setSelectedAssigneeIds} 
                />
              </div>
            )}

            <div className="flex justify-end pt-4 mt-2">
              <Button type="button" variant="ghost" onClick={() => setEditOpen(false)} className="mr-2 h-11 px-6">Cancel</Button>
              <Button type="submit" disabled={loading} className="h-11 px-6 shadow-md shadow-primary/20">
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save Changes
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="sm:max-w-[425px] bg-card border-border/60 shadow-[0_8px_30px_rgb(0,0,0,0.08)] rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-destructive flex items-center"><Trash2 className="w-5 h-5 mr-2" /> Delete Task</DialogTitle>
            <DialogDescription className="pt-2">
              Are you sure you want to delete this task? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end pt-4 mt-2">
            <Button type="button" variant="ghost" onClick={() => setDeleteOpen(false)} className="mr-2 h-11">Cancel</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={loading} className="h-11">
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Delete Task
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
