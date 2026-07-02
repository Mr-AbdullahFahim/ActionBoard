import { globalSearch } from "@/actions/search";
import { ProjectList } from "@/components/projects/ProjectList";
import { TaskList } from "@/components/tasks/TaskList";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, SearchX, FolderKanban, CheckSquare } from "lucide-react";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { TeamSettings } from "@/components/teams/TeamSettings";
import { redirect } from "next/navigation";

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const reqHeaders = await headers();
  const session = await auth.api.getSession({
    headers: reqHeaders
  });
  
  if (!session) {
    redirect("/sign-in");
  }

  const currentUserId = session.user.id;

  const resolvedParams = await searchParams;
  const q = (resolvedParams?.q as string) || "";
  
  const results = await globalSearch(q);

  const hasResults = results.projects.length > 0 || results.tasks.length > 0 || results.teams.length > 0;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 h-full flex flex-col">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Search Results</h1>
          <p className="text-muted-foreground mt-2">
            {q ? `Showing results for "${q}"` : "Enter a search term to find projects, tasks, or teams."}
          </p>
        </div>
      </div>

      {!q ? (
        <div className="flex flex-col items-center justify-center h-72 border-2 border-dashed border-border/60 rounded-xl bg-muted/20">
          <SearchX className="w-12 h-12 text-muted-foreground mb-4" />
          <h3 className="text-xl font-semibold text-muted-foreground">No search query</h3>
        </div>
      ) : !hasResults ? (
        <div className="flex flex-col items-center justify-center h-72 border-2 border-dashed border-border/60 rounded-xl bg-muted/20">
          <SearchX className="w-12 h-12 text-muted-foreground mb-4" />
          <h3 className="text-xl font-semibold">No results found</h3>
          <p className="text-muted-foreground mt-2 max-w-sm text-center">
            We couldn't find any matches for "{q}".
          </p>
        </div>
      ) : (
        <div className="flex-1 mt-6 space-y-12">
          {results.projects.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 border-b border-border/60 pb-2">
                <FolderKanban className="w-5 h-5 text-primary" />
                <h2 className="text-2xl font-semibold">Projects</h2>
              </div>
              <ProjectList initialProjects={results.projects} currentUserId={currentUserId} />
            </div>
          )}

          {results.tasks.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 border-b border-border/60 pb-2">
                <CheckSquare className="w-5 h-5 text-primary" />
                <h2 className="text-2xl font-semibold">Tasks</h2>
              </div>
              <TaskList tasks={results.tasks} />
            </div>
          )}

          {results.teams.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 border-b border-border/60 pb-2">
                <Users className="w-5 h-5 text-primary" />
                <h2 className="text-2xl font-semibold">Teams</h2>
              </div>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {results.teams.map((team: any) => (
                  <div key={team._id} className="relative group h-full">
                    <Card className="bg-card border-border/60 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_4px_25px_rgb(0,0,0,0.06)] hover:border-primary/20 transition-all duration-300 h-full relative overflow-hidden">
                      <Link href={`/teams/${team._id}`} className="absolute inset-0 z-0">
                         <span className="sr-only">View {team.name}</span>
                      </Link>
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
            </div>
          )}
        </div>
      )}
    </div>
  );
}
