"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Settings, Trash2, Edit, Loader2, Users } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuGroup } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateProject, deleteProject } from "@/actions/projects";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ProjectCollaboratorsList } from "@/components/projects/ProjectCollaboratorsList";

export function ProjectSettings({ project, teams }: { project: any, teams?: any[] }) {
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [collaboratorsOpen, setCollaboratorsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Edit Form State
  const [visibility, setVisibility] = useState(project.visibility);
  const [teamId, setTeamId] = useState(project.teamId || "none");
  const [color, setColor] = useState(project.color);
  
  const router = useRouter();

  const handleEdit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    
    try {
      await updateProject(project._id, {
        name: formData.get("name") as string,
        description: formData.get("description") as string,
        color,
        visibility,
        teamId: teamId === "none" ? undefined : teamId,
      });
      toast.success("Project updated successfully");
      setEditOpen(false);
    } catch (error: any) {
      toast.error(error.message || "Failed to update project");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    setLoading(true);
    try {
      await deleteProject(project._id);
      toast.success("Project deleted successfully");
      router.refresh();
      setDeleteOpen(false);
    } catch (error: any) {
      toast.error(error.message || "Failed to delete project");
      setLoading(false);
    }
  };

  const colors = ["#000000", "#ef4444", "#f97316", "#f59e0b", "#84cc16", "#22c55e", "#06b6d4", "#3b82f6", "#6366f1", "#a855f7", "#ec4899"];

  return (
    <div onClick={(e) => e.stopPropagation()}>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="outline" size="icon" className="h-10 w-10 border-border/60 bg-card hover:bg-muted absolute right-4 top-4 z-20" />}>
          <Settings className="w-4 h-4 text-muted-foreground" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48 bg-card border-border/60">
          <DropdownMenuGroup>
            <DropdownMenuItem onClick={() => setEditOpen(true)} className="cursor-pointer">
              <Edit className="w-4 h-4 mr-2 text-muted-foreground" /> Edit Project
            </DropdownMenuItem>
            {project.visibility === "Collaborative" && (
              <DropdownMenuItem onClick={() => setCollaboratorsOpen(true)} className="cursor-pointer">
                <Users className="w-4 h-4 mr-2 text-muted-foreground" /> Manage Collaborators
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onClick={() => setDeleteOpen(true)} className="cursor-pointer text-destructive focus:bg-destructive/10 focus:text-destructive">
              <Trash2 className="w-4 h-4 mr-2" /> Delete Project
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Edit Modal */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-[425px] bg-card border-border/60 shadow-[0_8px_30px_rgb(0,0,0,0.08)] rounded-2xl">
          <DialogHeader>
            <DialogTitle>Edit Project</DialogTitle>
            <DialogDescription>Make changes to your project's details.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEdit} className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label htmlFor="name">Project Name</Label>
              <Input id="name" name="name" defaultValue={project.name} required className="bg-background/50 h-11" />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Input id="description" name="description" defaultValue={project.description} className="bg-background/50 h-11" />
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
              <Button type="button" variant="ghost" onClick={() => setEditOpen(false)} className="mr-2 h-11">Cancel</Button>
              <Button type="submit" disabled={loading} className="h-11 shadow-md shadow-primary/20">
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Save Changes
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="sm:max-w-[425px] bg-card border-border/60 shadow-[0_8px_30px_rgb(0,0,0,0.08)] rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-destructive flex items-center"><Trash2 className="w-5 h-5 mr-2" /> Delete Project</DialogTitle>
            <DialogDescription className="pt-2">
              Are you sure you want to delete the project <strong>{project.name}</strong>? This action cannot be undone, and all associated tasks will be removed.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end pt-4 mt-2">
            <Button type="button" variant="ghost" onClick={() => setDeleteOpen(false)} className="mr-2 h-11">Cancel</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={loading} className="h-11">
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Delete Project
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      
      {/* Collaborators Modal */}
      <Dialog open={collaboratorsOpen} onOpenChange={setCollaboratorsOpen}>
        <DialogContent className="sm:max-w-[450px] bg-card border-border/60 shadow-[0_8px_30px_rgb(0,0,0,0.08)] rounded-2xl">
          <DialogHeader>
            <DialogTitle>Manage Collaborators</DialogTitle>
            <DialogDescription>Invite people to collaborate on {project.name}.</DialogDescription>
          </DialogHeader>
          <ProjectCollaboratorsList projectId={project._id} />
        </DialogContent>
      </Dialog>
    </div>
  );
}
