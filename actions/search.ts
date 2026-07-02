"use server";

import { connectToDatabase } from "@/lib/db";
import { getProjects } from "@/actions/projects";
import { getTeams } from "@/actions/teams";
import Task from "@/models/Task";

export async function globalSearch(query: string) {
  if (!query || typeof query !== "string") {
    return { projects: [], tasks: [], teams: [] };
  }
  
  const searchRegex = new RegExp(query, "i");
  
  // 1. Get accessible projects and teams using existing logic
  const allAccessibleProjects = await getProjects() || [];
  const allAccessibleTeams = await getTeams() || [];
  
  // Filter projects by name or description
  const matchedProjects = allAccessibleProjects.filter((p: any) => 
    searchRegex.test(p.name) || (p.description && searchRegex.test(p.description))
  );
  
  // Filter teams by name or description
  const matchedTeams = allAccessibleTeams.filter((t: any) => 
    searchRegex.test(t.name) || (t.description && searchRegex.test(t.description))
  );
  
  // 2. Search tasks inside accessible projects
  const accessibleProjectIds = allAccessibleProjects.map((p: any) => p._id.toString());
  
  await connectToDatabase();
  
  let matchedTasks: any[] = [];
  if (accessibleProjectIds.length > 0) {
    matchedTasks = await Task.find({
      projectId: { $in: accessibleProjectIds },
      isDeleted: false,
      $or: [
        { title: { $regex: searchRegex } },
        { description: { $regex: searchRegex } }
      ]
    }).lean();
  }
  
  return {
    projects: JSON.parse(JSON.stringify(matchedProjects)),
    teams: JSON.parse(JSON.stringify(matchedTeams)),
    tasks: JSON.parse(JSON.stringify(matchedTasks))
  };
}
