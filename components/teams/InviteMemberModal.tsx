"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { UserPlus, Loader2 } from "lucide-react";
import { inviteMember } from "@/actions/teams";
import { toast } from "sonner";

export function InviteMemberModal({ teamId, disabled }: { teamId: string, disabled?: boolean }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await inviteMember(teamId, email);
      toast.success("Member invited successfully!");
      setOpen(false);
      setEmail("");
    } catch (error: any) {
      toast.error(error.message || "Failed to invite member");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button disabled={disabled} className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:scale-105 active:scale-95 px-4" />}>
        <UserPlus className="w-4 h-4 mr-2" />
        Invite
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] bg-card border-border/60 shadow-[0_8px_30px_rgb(0,0,0,0.08)] rounded-2xl">
        <DialogHeader>
          <DialogTitle className="text-xl">Invite Team Member</DialogTitle>
          <DialogDescription>
            Enter their email address to invite them to this team.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-5 pt-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email Address</Label>
            <Input 
              id="email" 
              type="email" 
              required 
              placeholder="colleague@example.com" 
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="bg-background/50 focus-visible:ring-primary/20 h-11" 
            />
          </div>
          
          <div className="flex justify-end pt-4 mt-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)} className="mr-2 h-11 px-6">Cancel</Button>
            <Button type="submit" disabled={loading} className="h-11 px-6 shadow-md shadow-primary/20">
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Send Invite
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
