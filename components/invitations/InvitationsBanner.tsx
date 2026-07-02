"use client";

import { useEffect, useState } from "react";
import { getPendingInvitations, acceptInvitation, declineInvitation } from "@/actions/invitations";
import { Button } from "@/components/ui/button";
import { Check, X, Bell } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export function InvitationsBanner() {
  const [invitations, setInvitations] = useState<any[]>([]);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    fetchInvitations();
  }, []);

  const fetchInvitations = async () => {
    try {
      const invites = await getPendingInvitations();
      setInvitations(invites);
    } catch (error) {
      console.error("Failed to fetch invitations", error);
    }
  };

  const handleAccept = async (id: string, type: 'team' | 'project') => {
    try {
      setLoadingId(id);
      await acceptInvitation(id, type);
      toast.success(`Successfully joined ${type}`);
      setInvitations(invites => invites.filter(i => i.id !== id));
      router.refresh();
    } catch (error: any) {
      toast.error(error.message || `Failed to accept ${type} invitation`);
    } finally {
      setLoadingId(null);
    }
  };

  const handleDecline = async (id: string, type: 'team' | 'project') => {
    try {
      setLoadingId(id);
      await declineInvitation(id, type);
      toast.success(`Declined ${type} invitation`);
      setInvitations(invites => invites.filter(i => i.id !== id));
    } catch (error: any) {
      toast.error(error.message || `Failed to decline ${type} invitation`);
    } finally {
      setLoadingId(null);
    }
  };

  if (invitations.length === 0) return null;

  return (
    <div className="w-full mb-6 space-y-3">
      {invitations.map(invite => (
        <div key={invite.id} className="flex items-center justify-between p-4 bg-primary/5 border border-primary/20 rounded-lg shadow-sm">
          <div className="flex items-center gap-3">
            <div className="bg-primary/10 p-2 rounded-full">
              <Bell className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="font-medium">
                You have been invited to join the {invite.type} <strong>{invite.targetName}</strong>
              </p>
              <p className="text-sm text-muted-foreground">
                Role: {invite.role} • Invited on {new Date(invite.joinedAt).toLocaleDateString()}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleDecline(invite.id, invite.type)}
              disabled={loadingId === invite.id}
            >
              <X className="w-4 h-4 mr-1" /> Decline
            </Button>
            <Button
              size="sm"
              onClick={() => handleAccept(invite.id, invite.type)}
              disabled={loadingId === invite.id}
              className="bg-primary hover:bg-primary/90"
            >
              <Check className="w-4 h-4 mr-1" /> Accept
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
