"use client";
import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Loader2 } from "lucide-react";
import { createTeam } from "@/actions/teams";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export function CreateTeamModal() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    
    try {
      await createTeam({
        name: formData.get("name") as string,
        description: formData.get("description") as string,
      });
      toast.success("Team created successfully");
      setOpen(false);
      router.refresh();
    } catch (error: any) {
      toast.error(error.message || "Failed to create team");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:scale-105 active:scale-95 px-6" />}>
        <Plus className="w-5 h-5 mr-2" />
        Create Team
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] bg-card border-border/60 shadow-[0_8px_30px_rgb(0,0,0,0.08)] rounded-2xl">
        <DialogHeader>
          <DialogTitle className="text-xl">Create a Team</DialogTitle>
          <DialogDescription>
            Group members together to share projects and tasks.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-5 pt-4">
          <div className="space-y-2">
            <Label htmlFor="name">Team Name</Label>
            <Input id="name" name="name" required placeholder="e.g. Design Team" className="bg-background/50 focus-visible:ring-primary/20 h-11" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Input id="description" name="description" placeholder="What does this team do?" className="bg-background/50 focus-visible:ring-primary/20 h-11" />
          </div>
          
          <div className="flex justify-end pt-4 mt-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)} className="mr-2 h-11 px-6">Cancel</Button>
            <Button type="submit" disabled={loading} className="h-11 px-6 shadow-md shadow-primary/20">
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
