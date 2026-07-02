import { getTeam, getTeamMembers } from "@/actions/teams";
import { notFound } from "next/navigation";
import { Users, Settings, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { InviteMemberModal } from "@/components/teams/InviteMemberModal";
import { TeamMembersList } from '@/components/teams/TeamMembersList';
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export default async function TeamDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const { id } = resolvedParams;
  
  const reqHeaders = await headers();
  const session = await auth.api.getSession({
    headers: reqHeaders
  });
  const currentUserId = session?.user?.id;

  let team, members;
  try {
    team = await getTeam(id);
    members = await getTeamMembers(id);
  } catch (error) {
    notFound();
  }

  const currentUserMember = members.find((m: any) => m.userId === currentUserId);
  const isAdmin = currentUserMember?.role === "Admin" || team.ownerId === currentUserId;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 h-full flex flex-col">
      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
        <Link href="/teams" className="hover:text-foreground transition-colors flex items-center">
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to Teams
        </Link>
      </div>
      
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 bg-card p-6 rounded-2xl border border-border/60 shadow-sm">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{team.name}</h1>
          {team.description && <p className="text-muted-foreground mt-2">{team.description}</p>}
        </div>
        <div className="flex items-center gap-3">
          <InviteMemberModal teamId={team._id} disabled={!isAdmin} />
        </div>
      </div>

      <div className="bg-card rounded-2xl p-6 border border-border/60 shadow-sm flex-1">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <Users className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="text-xl font-semibold">Team Members</h2>
            <p className="text-sm text-muted-foreground">Manage people who have access to this team.</p>
          </div>
        </div>

        <TeamMembersList members={members} teamId={team._id} currentUserId={currentUserId!} isAdmin={isAdmin} />
      </div>
    </div>
  );
}
