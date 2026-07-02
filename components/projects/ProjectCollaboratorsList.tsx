"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getProjectCollaborators, addProjectCollaborator, removeProjectCollaborator } from "@/actions/projects";
import { toast } from "sonner";
import { Loader2, UserPlus, X, Shield, Mail } from "lucide-react";

export function ProjectCollaboratorsList({ projectId }: { projectId: string }) {
  const [collaborators, setCollaborators] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviting, setInviting] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);

  useEffect(() => {
    fetchCollaborators();
  }, [projectId]);

  const fetchCollaborators = async () => {
    try {
      setLoading(true);
      const data = await getProjectCollaborators(projectId);
      setCollaborators(data);
    } catch (error) {
      toast.error("Failed to fetch collaborators");
    } finally {
      setLoading(false);
    }
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim() || !inviteEmail.includes('@')) return;

    setInviting(true);
    try {
      await addProjectCollaborator(projectId, inviteEmail);
      toast.success("Invitation sent successfully");
      setInviteEmail("");
      fetchCollaborators();
    } catch (error: any) {
      toast.error(error.message || "Failed to send invitation");
    } finally {
      setInviting(false);
    }
  };

  const handleRemove = async (collabId: string) => {
    setRemovingId(collabId);
    try {
      await removeProjectCollaborator(projectId, collabId);
      toast.success("Collaborator removed");
      setCollaborators(prev => prev.filter(c => c.id !== collabId));
    } catch (error: any) {
      toast.error(error.message || "Failed to remove collaborator");
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div className="space-y-6 pt-4">
      <form onSubmit={handleInvite} className="flex gap-2">
        <Input 
          placeholder="colleague@example.com" 
          type="email" 
          value={inviteEmail}
          onChange={(e) => setInviteEmail(e.target.value)}
          className="flex-1 bg-background/50 h-11"
          required
        />
        <Button type="submit" disabled={inviting} className="h-11 shadow-md shadow-primary/20">
          {inviting ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4 mr-2" />}
          Invite
        </Button>
      </form>

      <div className="space-y-3">
        <h4 className="font-medium text-sm text-muted-foreground">Current Collaborators & Invites</h4>
        
        {loading ? (
          <div className="flex justify-center p-4"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
        ) : collaborators.length === 0 ? (
          <div className="text-center p-6 border rounded-xl border-dashed bg-muted/20">
            <p className="text-sm text-muted-foreground">No collaborators added yet.</p>
          </div>
        ) : (
          <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2">
            {collaborators.map(c => (
              <div key={c.id} className="flex items-center justify-between p-3 rounded-xl border bg-card shadow-sm">
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5 text-primary" />
                  </div>
                  <div className="overflow-hidden">
                    <p className="font-medium truncate">{c.user?.name || c.user?.email}</p>
                    <p className="text-xs text-muted-foreground truncate">{c.user?.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <div className="flex items-center text-xs">
                    {c.status === "Pending" ? (
                      <span className="bg-amber-500/10 text-amber-600 dark:text-amber-400 px-2 py-1 rounded-md">Pending</span>
                    ) : (
                      <span className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-2 py-1 rounded-md">Accepted</span>
                    )}
                  </div>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => handleRemove(c.id)}
                    disabled={removingId === c.id}
                    className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                  >
                    {removingId === c.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <X className="w-4 h-4" />}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
