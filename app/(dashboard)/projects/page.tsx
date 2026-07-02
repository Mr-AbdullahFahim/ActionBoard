import { getProjects } from "@/actions/projects";
import { getTeams } from "@/actions/teams";
import { CreateProjectModal } from "@/components/projects/CreateProjectModal";
import { ProjectList } from "@/components/projects/ProjectList";
import { InvitationsBanner } from "@/components/invitations/InvitationsBanner";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export default async function ProjectsPage() {
  const projects = await getProjects();
  const teams = await getTeams();
  
  const reqHeaders = await headers();
  const session = await auth.api.getSession({
    headers: reqHeaders
  });
  const currentUserId = session?.user?.id;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 h-full flex flex-col">
      <InvitationsBanner />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Projects</h1>
          <p className="text-muted-foreground mt-2">Manage your active projects and collaborations.</p>
        </div>
        <CreateProjectModal teams={teams} />
      </div>

      <div className="flex-1 mt-6">
        <ProjectList initialProjects={projects} currentUserId={currentUserId!} teams={teams} />
      </div>
    </div>
  );
}
