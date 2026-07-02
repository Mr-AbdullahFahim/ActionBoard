"use client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TaskList } from "@/components/tasks/TaskList";
import { ProjectCalendar } from "@/components/tasks/ProjectCalendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export function ProjectTabs({ project, tasks, members = [] }: { project: any, tasks: any[], members?: any[] }) {
  const completedTasks = tasks.filter(t => t.isCompleted).length;
  const progress = tasks.length > 0 ? (completedTasks / tasks.length) * 100 : 0;

  return (
    <Tabs defaultValue="overview" className="w-full h-full flex flex-col">
      <TabsList className="bg-muted/40 border border-border/60 p-1 w-fit rounded-xl">
        <TabsTrigger value="overview" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary transition-all rounded-lg px-6">Overview</TabsTrigger>
        <TabsTrigger value="calendar" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary transition-all rounded-lg px-6">Calendar</TabsTrigger>
      </TabsList>
      
      <TabsContent value="overview" className="flex-1 mt-6 space-y-6 outline-none">
        <div className="grid gap-6 md:grid-cols-3 lg:grid-cols-4">
          <Card className="bg-card border-border/60 shadow-sm md:col-span-1 lg:col-span-1 h-fit">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg flex items-center justify-between">
                Progress
                <span className="text-2xl font-bold text-primary">{Math.round(progress)}%</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Progress value={progress} className="h-3 rounded-full bg-background" />
              <div className="grid grid-cols-2 gap-4 mt-6 pt-6 border-t border-border/50">
                <div className="bg-background/50 p-3 rounded-lg border border-border/50 text-center">
                  <p className="text-sm text-muted-foreground mb-1">Total Tasks</p>
                  <p className="text-2xl font-bold text-foreground">{tasks.length}</p>
                </div>
                <div className="bg-primary/10 p-3 rounded-lg border border-primary/20 text-center">
                  <p className="text-sm text-primary mb-1">Completed</p>
                  <p className="text-2xl font-bold text-primary">{completedTasks}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <div className="md:col-span-2 lg:col-span-3">
             <TaskList tasks={tasks} projectVisibility={project.visibility} members={members} />
          </div>
        </div>
      </TabsContent>

      <TabsContent value="calendar" className="flex-1 mt-6 outline-none">
         <ProjectCalendar tasks={tasks} />
      </TabsContent>
    </Tabs>
  );
}
