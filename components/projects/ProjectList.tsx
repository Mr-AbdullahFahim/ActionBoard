"use client";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FolderKanban, MoreVertical, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { deleteProject } from "@/actions/projects";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { ProjectSettings } from "@/components/projects/ProjectSettings";
import { getTeams } from "@/actions/teams"; // Wait, ProjectList is a client component, I can't call this here unless it's a server action, which it is. But I can't await inside a client component directly in render.
// I will just pass teams from page.tsx to ProjectList

export function ProjectList({ initialProjects, currentUserId, teams }: { initialProjects: any[], currentUserId: string, teams?: any[] }) {
  const router = useRouter();

  if (initialProjects.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-72 border-2 border-dashed border-border/60 rounded-xl bg-muted/20">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-indigo-500/20 flex items-center justify-center mb-4">
          <FolderKanban className="w-8 h-8 text-primary" />
        </div>
        <h3 className="text-xl font-semibold">No projects yet</h3>
        <p className="text-muted-foreground mt-2 max-w-sm text-center">Create your first project to start organizing tasks, setting priorities, and tracking progress.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {initialProjects.map((project) => (
        <Card key={project._id} className="bg-card border-border/60 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_4px_25px_rgb(0,0,0,0.06)] hover:border-primary/20 transition-all duration-300 group overflow-hidden relative">
          <Link href={`/projects/${project._id}`} className="absolute inset-0 z-10">
            <span className="sr-only">View {project.name}</span>
          </Link>
          <div className="absolute top-0 left-0 w-full h-1" style={{ backgroundColor: project.color }} />
          <CardHeader className="pb-3 pt-6 flex flex-row items-start justify-between space-y-0">
            <div className="w-[85%]">
              <CardTitle className="text-lg leading-tight truncate group-hover:text-primary transition-colors">
                  {project.name}
              </CardTitle>
              <CardDescription className="mt-1.5 line-clamp-2 min-h-[2.5rem]">{project.description || "No description provided."}</CardDescription>
              {project.ownerId === currentUserId && (
                <ProjectSettings project={project} teams={teams} />
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between mt-4">
              <Badge variant="secondary" className="bg-background/50 hover:bg-background border-border/50 text-foreground transition-colors">
                {project.visibility === "Team" && project.teamName ? `Team: ${project.teamName}` : project.visibility}
              </Badge>
              {project.visibility !== "Private" && (
                <div className="flex items-center text-xs text-muted-foreground bg-primary/10 text-primary px-2.5 py-1 rounded-md font-medium">
                  <Users className="w-3.5 h-3.5 mr-1.5" />
                  Shared
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
