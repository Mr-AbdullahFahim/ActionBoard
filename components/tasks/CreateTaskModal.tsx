"use client";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Loader2, CalendarIcon } from "lucide-react";
import { createTask } from "@/actions/tasks";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { AssigneeSelect } from "@/components/tasks/AssigneeSelect";

export function CreateTaskModal({ projectId, projectVisibility = "Private", members = [] }: { projectId: string; projectVisibility?: string, members?: any[] }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [date, setDate] = useState<Date>();
  const [selectedAssigneeIds, setSelectedAssigneeIds] = useState<string[]>([]);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    
    try {
      await createTask({
        projectId,
        title: formData.get("title") as string,
        description: formData.get("description") as string,
        priority: formData.get("priority") as string,
        dueDate: date,
        assigneeIds: selectedAssigneeIds,
      });
      toast.success("Task created successfully");
      setOpen(false);
      setDate(undefined);
      setSelectedAssigneeIds([]);
      router.refresh();
    } catch (error: any) {
      toast.error(error.message || "Failed to create task");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:scale-105 active:scale-95 px-6" />}>
        <Plus className="w-5 h-5 mr-2" />
        Create Task
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] bg-card border-border/60 shadow-[0_8px_30px_rgb(0,0,0,0.08)] rounded-2xl">
        <DialogHeader>
          <DialogTitle className="text-xl">New Task</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-5 pt-4">
          <div className="space-y-2">
            <Label htmlFor="title">Task Title</Label>
            <Input id="title" name="title" required placeholder="What needs to be done?" className="bg-background/50 focus-visible:ring-primary/20 h-11" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Input id="description" name="description" placeholder="Add more details..." className="bg-background/50 focus-visible:ring-primary/20 h-11" />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="priority">Priority</Label>
              <Select name="priority" defaultValue="Medium">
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
                <PopoverTrigger render={<Button variant="outline" className={cn("w-full justify-start text-left font-normal bg-background/50 border-border/50 focus-visible:ring-primary/20 h-11", !date && "text-muted-foreground")} />}>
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
            <Button type="button" variant="ghost" onClick={() => setOpen(false)} className="mr-2 h-11 px-6">Cancel</Button>
            <Button type="submit" disabled={loading} className="h-11 px-6 shadow-md shadow-primary/20">
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create Task
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
