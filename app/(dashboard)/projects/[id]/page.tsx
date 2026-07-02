import { getProjectById } from "@/actions/projects";
import { getTasksByProject } from "@/actions/tasks";
import { getProjectMembersForAssignment } from "@/actions/task-assignment";
import { notFound } from "next/navigation";
import { ProjectTabs } from "@/components/projects/ProjectTabs";
import { CreateTaskModal } from "@/components/tasks/CreateTaskModal";
import { Badge } from "@/components/ui/badge";
import { InvitationsBanner } from "@/components/invitations/InvitationsBanner";

export default async function ProjectDetailsPage({ params }: { params: { id: string } }) {
  const resolvedParams = await params;
  const project = await getProjectById(resolvedParams.id);
  if (!project) notFound();

  const tasks = await getTasksByProject(resolvedParams.id);
  const members = await getProjectMembersForAssignment(resolvedParams.id);

  return (
    <div className="space-y-6 animate-in fade-in duration-500 h-full flex flex-col">
      <InvitationsBanner />
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 bg-card p-6 rounded-2xl border border-border/60 shadow-sm">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-5 h-5 rounded-md shadow-sm" style={{ backgroundColor: project.color }} />
            <h1 className="text-3xl font-bold tracking-tight">{project.name}</h1>
            <Badge variant="outline" className="bg-background/50 shadow-sm">
              {project.visibility === "Team" && project.teamName ? `Team: ${project.teamName}` : project.visibility}
            </Badge>
          </div>
          <p className="text-muted-foreground mt-3 max-w-2xl text-lg">{project.description || "No description provided."}</p>
        </div>
        <CreateTaskModal projectId={project._id} projectVisibility={project.visibility} members={members} />
      </div>

      <div className="flex-1">
        <ProjectTabs project={project} tasks={tasks} members={members} />
      </div>
    </div>
  );
}
