"use client";
import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Loader2 } from "lucide-react";
import { createProject } from "@/actions/projects";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export function CreateProjectModal({ teams }: { teams?: any[] }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const [visibility, setVisibility] = useState("Private");
  const [teamId, setTeamId] = useState("none");
  const [color, setColor] = useState("#000000");

  const router = useRouter();

  const colors = ["#000000", "#ef4444", "#f97316", "#f59e0b", "#84cc16", "#22c55e", "#06b6d4", "#3b82f6", "#6366f1", "#a855f7", "#ec4899"];

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    
    try {
      await createProject({
        name: formData.get("name") as string,
        description: formData.get("description") as string,
        visibility,
        color,
        teamId: teamId === "none" ? undefined : teamId,
      });
      toast.success("Project created successfully");
      setOpen(false);
      // Reset form states
      setVisibility("Private");
      setTeamId("none");
      setColor("#000000");
      router.refresh();
    } catch (error: any) {
      toast.error(error.message || "Failed to create project");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:scale-105 active:scale-95" />}>
        <Plus className="w-4 h-4 mr-2" />
        New Project
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] bg-card border-border/60 shadow-[0_8px_30px_rgb(0,0,0,0.08)] rounded-2xl">
        <DialogHeader>
          <DialogTitle>Create Project</DialogTitle>
          <DialogDescription>
            Add a new project to start organizing tasks.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label htmlFor="name">Project Name</Label>
            <Input id="name" name="name" required placeholder="e.g. Website Redesign" className="bg-background/50 h-11" />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Input id="description" name="description" placeholder="Optional brief description" className="bg-background/50 h-11" />
          </div>

          <div className="space-y-2">
            <Label>Project Color</Label>
            <div className="flex flex-wrap gap-2 pt-1">
              {colors.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`w-6 h-6 rounded-full border transition-all hover:scale-110 ${color === c ? 'ring-2 ring-primary ring-offset-2 ring-offset-background border-transparent' : 'border-border/60'}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Visibility</Label>
            <Select value={visibility} onValueChange={(val) => setVisibility(val || "Private")}>
              <SelectTrigger className="bg-background/50 h-11">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Private">Private</SelectItem>
                <SelectItem value="Collaborative">Collaborative</SelectItem>
                {teams && teams.length > 0 && (
                  <SelectItem value="Team">Team</SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>

          {visibility === "Team" && teams && teams.length > 0 && (
            <div className="space-y-2">
              <Label>Select Team</Label>
              <Select value={teamId} onValueChange={(val) => setTeamId(val || "none")}>
                <SelectTrigger className="bg-background/50 h-11">
                  <SelectValue placeholder="Select a team...">
                    {teamId !== "none" && teams ? teams.find((t: any) => String(t._id || t.id) === teamId)?.name : null}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none" disabled>Select a team...</SelectItem>
                  {teams.map((team: any) => {
                    const tId = String(team._id || team.id);
                    return <SelectItem key={tId} value={tId}>{team.name}</SelectItem>;
                  })}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="flex justify-end pt-4 mt-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)} className="mr-2 h-11">Cancel</Button>
            <Button type="submit" disabled={loading} className="h-11 shadow-md shadow-primary/20">
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create Project
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
