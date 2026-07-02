"use client";

import { useState } from "react";
import { CreateTeamModal } from "@/components/teams/CreateTeamModal";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Users, Search } from "lucide-react";
import Link from "next/link";
import { TeamSettings } from "@/components/teams/TeamSettings";

import { acceptTeamInvite, declineTeamInvite } from "@/actions/teams";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Check, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

import { InvitationsBanner } from "@/components/invitations/InvitationsBanner";

export default function TeamsListClient({ initialTeams, currentUserId }: { initialTeams: any[], currentUserId: string }) {
  const router = useRouter();


  const [search, setSearch] = useState("");

  const filteredTeams = initialTeams.filter(team => 
    team.name.toLowerCase().includes(search.toLowerCase()) || 
    (team.description && team.description.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 h-full flex flex-col">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-card p-6 rounded-2xl border border-border/60 shadow-sm">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Teams</h1>
          <p className="text-muted-foreground mt-2">Manage your teams and team members.</p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search teams..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 bg-background/50"
            />
          </div>
          <CreateTeamModal />
        </div>
      </div>

      <div className="flex-1 mt-4 space-y-8">
        <InvitationsBanner />
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Your Teams</h2>
        {initialTeams.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-72 border-2 border-dashed border-border/60 rounded-xl bg-muted/20">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-indigo-500/20 flex items-center justify-center mb-4">
              <Users className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-xl font-semibold">No teams yet</h3>
            <p className="text-muted-foreground mt-2 max-w-sm text-center">Create your first team to collaborate with others on projects.</p>
          </div>
        ) : filteredTeams.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-72 border-2 border-dashed border-border/60 rounded-xl bg-muted/20">
            <h3 className="text-xl font-semibold">No teams found</h3>
            <p className="text-muted-foreground mt-2 max-w-sm text-center">We couldn't find any teams matching "{search}".</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredTeams.map((team: any) => (
              <div key={team._id} className="relative group h-full">
                <Card className="bg-card border-border/60 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_4px_25px_rgb(0,0,0,0.06)] hover:border-primary/20 transition-all duration-300 h-full relative overflow-hidden">
                  <Link href={`/teams/${team._id}`} className="absolute inset-0 z-0"></Link>
                  <div className="relative z-10 pointer-events-none">
                    <CardHeader className="pr-14">
                      <CardTitle className="group-hover:text-primary transition-colors">{team.name}</CardTitle>
                      <CardDescription className="line-clamp-2 min-h-[2.5rem] mt-1.5">{team.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center text-sm font-medium text-muted-foreground bg-primary/5 px-3 py-1.5 rounded-lg border border-primary/10 w-fit">
                        <Users className="w-4 h-4 mr-2 text-primary" />
                        Team
                      </div>
                    </CardContent>
                  </div>
                </Card>
                {team.ownerId === currentUserId && (
                  <div className="absolute top-4 right-4 z-20">
                    <TeamSettings team={team} />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
        </div>
      </div>
    </div>
  );
}
