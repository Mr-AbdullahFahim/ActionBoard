"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Settings, Trash2, Edit, Loader2 } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger, DropdownMenuGroup } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateTeam, deleteTeam } from "@/actions/teams";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export function TeamSettings({ team }: { team: any }) {
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleEdit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    
    try {
      await updateTeam(team._id, {
        name: formData.get("name") as string,
        description: formData.get("description") as string,
      });
      toast.success("Team updated successfully");
      setEditOpen(false);
    } catch (error: any) {
      toast.error(error.message || "Failed to update team");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    setLoading(true);
    try {
      await deleteTeam(team._id);
      toast.success("Team deleted successfully");
      router.push("/teams");
    } catch (error: any) {
      toast.error(error.message || "Failed to delete team");
      setLoading(false);
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="outline" size="icon" className="h-10 w-10 border-border/60 bg-card hover:bg-muted" />}>
          <Settings className="w-4 h-4 text-muted-foreground" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48 bg-card border-border/60">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Team Settings</DropdownMenuLabel>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => setEditOpen(true)} className="cursor-pointer">
            <Edit className="w-4 h-4 mr-2 text-muted-foreground" /> Edit Details
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => setDeleteOpen(true)} className="cursor-pointer text-destructive focus:bg-destructive/10 focus:text-destructive">
            <Trash2 className="w-4 h-4 mr-2" /> Delete Team
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Edit Modal */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-[425px] bg-card border-border/60 shadow-[0_8px_30px_rgb(0,0,0,0.08)] rounded-2xl">
          <DialogHeader>
            <DialogTitle>Edit Team</DialogTitle>
            <DialogDescription>Make changes to your team's details.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEdit} className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label htmlFor="name">Team Name</Label>
              <Input id="name" name="name" defaultValue={team.name} required className="bg-background/50 h-11" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Input id="description" name="description" defaultValue={team.description} className="bg-background/50 h-11" />
            </div>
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
            <DialogTitle className="text-destructive flex items-center"><Trash2 className="w-5 h-5 mr-2" /> Delete Team</DialogTitle>
            <DialogDescription className="pt-2">
              Are you sure you want to delete the team <strong>{team.name}</strong>? This action cannot be undone, and members will lose access to team projects.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end pt-4 mt-2">
            <Button type="button" variant="ghost" onClick={() => setDeleteOpen(false)} className="mr-2 h-11">Cancel</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={loading} className="h-11">
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Delete Team
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
