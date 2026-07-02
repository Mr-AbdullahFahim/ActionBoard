"use client";

import { removeMember } from "@/actions/teams";
import { Button } from "@/components/ui/button";
import { User, Trash2, Shield, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";

export function TeamMembersList({ members, teamId, currentUserId, isAdmin }: { members: any[], teamId: string, currentUserId: string, isAdmin: boolean }) {
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const handleRemove = async (userId: string) => {
    if (!confirm("Are you sure you want to remove this member?")) return;
    
    setLoadingId(userId);
    try {
      await removeMember(teamId, userId);
      toast.success("Member removed successfully");
    } catch (error: any) {
      toast.error(error.message || "Failed to remove member");
    } finally {
      setLoadingId(null);
    }
  };

  if (members.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <User className="w-12 h-12 text-muted-foreground/30 mb-3" />
        <h3 className="text-lg font-medium">No Members Yet</h3>
        <p className="text-sm text-muted-foreground max-w-sm mt-1">This team doesn't have any members yet. Invite someone to get started.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {members.map(member => (
        <div key={member.userId} className="flex items-center justify-between p-4 bg-background/50 border border-border/60 rounded-xl hover:border-border transition-colors">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              {member.image ? (
                <img src={member.image} alt={member.name} className="w-full h-full rounded-full object-cover" />
              ) : (
                <span className="font-semibold text-primary">{member.name.charAt(0).toUpperCase()}</span>
              )}
            </div>
            <div className="overflow-hidden">
              <p className="font-medium truncate">{member.name}</p>
              <p className="text-xs text-muted-foreground truncate">{member.email}</p>
              <div className="flex items-center mt-1">
                {member.role === "Admin" ? (
                  <span className="inline-flex items-center text-[10px] font-medium text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded-sm border border-amber-200">
                    <Shield className="w-3 h-3 mr-1" /> Admin
                  </span>
                ) : (
                  <span className="inline-flex items-center text-[10px] font-medium text-muted-foreground bg-muted px-1.5 py-0.5 rounded-sm">
                    Member
                  </span>
                )}
                {member.status === "Pending" && (
                  <span className="ml-2 inline-flex items-center text-[10px] font-medium text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded-sm border border-amber-200">
                    Pending Invite
                  </span>
                )}
              </div>
            </div>
          </div>
          
          {(isAdmin || member.userId === currentUserId) && member.role !== "Admin" && (
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => handleRemove(member.userId)}
              disabled={loadingId === member.userId}
              className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
            >
              {loadingId === member.userId ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
            </Button>
          )}
        </div>
      ))}
    </div>
  );
}
