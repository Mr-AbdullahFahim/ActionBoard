"use server";

import { connectToDatabase } from "@/lib/db";
import Project from "@/models/Project";
import ProjectCollaborator from "@/models/ProjectCollaborator";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

async function getSession() {
  const reqHeaders = await headers();
  const session = await auth.api.getSession({
    headers: reqHeaders
  });
  if (!session) throw new Error("Unauthorized");
  return session;
}

export async function createProject(data: { name: string; description?: string; color?: string; visibility?: string; teamId?: string }) {
  const session = await getSession();
  const userId = session.user.id;

  await connectToDatabase();
  const newProject = await Project.create({
    name: data.name,
    description: data.description || "",
    color: data.color || "#000000",
    visibility: data.visibility || "Private",
    ownerId: userId,
    teamId: data.teamId,
  });
  
  revalidatePath("/projects");
  revalidatePath("/");
  return JSON.parse(JSON.stringify(newProject));
}

export async function getProjects() {
  const session = await getSession();
  const userId = session.user.id;

  await connectToDatabase();
  
  // 1. Owned projects
  const ownedProjects = await Project.find({ ownerId: userId, isDeleted: false }).lean();
  
  // 2. Team projects (where user is a team member and project visibility is Team)
  const TeamMember = (await import("@/models/TeamMember")).default;
  const memberships = await TeamMember.find({ userId }).select("teamId").lean();
  const teamIds = memberships.map((m: any) => m.teamId);
  
  const teamProjects = await Project.find({
    visibility: "Team",
    teamId: { $in: teamIds },
    isDeleted: false
  }).lean();
  
  // Also check if user is an accepted collaborator
  const ProjectCollaborator = (await import("@/models/ProjectCollaborator")).default;
  const PlaceholderAccount = (await import("@/models/PlaceholderAccount")).default;
  const placeholder = await PlaceholderAccount.findOne({ email: session.user.email });
  const placeholderId = placeholder ? placeholder._id.toString() : null;
  
  const userIdsToCheck = [userId, session.user.email];
  if (placeholderId) userIdsToCheck.push(placeholderId);

  // 3. Assigned projects (where user is assigned to at least one task)
  // Regardless of visibility, if a user is assigned a task, they should see the project
  const Task = (await import("@/models/Task")).default;
  const userTasks = await Task.find({ assigneeIds: { $in: userIdsToCheck }, isDeleted: false }).select("projectId").lean();
  const assignedProjectIds = userTasks.map((t: any) => t.projectId);
  
  // Also check if user is an accepted collaborator
  const collabProjectsList = await ProjectCollaborator.find({ userId: { $in: userIdsToCheck }, status: "Accepted" }).select("projectId").lean();
  const collabProjectIds = collabProjectsList.map((c: any) => c.projectId);

  const additionalProjectIds = [...assignedProjectIds, ...collabProjectIds];
  
  const additionalProjects = await Project.find({
    _id: { $in: additionalProjectIds },
    isDeleted: false
  }).lean();

  // Combine and deduplicate
  const allProjectsMap = new Map();
  ownedProjects.forEach(p => allProjectsMap.set(p._id.toString(), p));
  teamProjects.forEach(p => allProjectsMap.set(p._id.toString(), p));
  additionalProjects.forEach(p => allProjectsMap.set(p._id.toString(), p));
  
  const allProjects = Array.from(allProjectsMap.values());
  
  // Attach team names
  const allTeamIds = allProjects.filter(p => p.teamId).map(p => p.teamId);
  if (allTeamIds.length > 0) {
    const Team = (await import("@/models/Team")).default;
    const teams = await Team.find({ _id: { $in: allTeamIds } }).select("name").lean();
    allProjects.forEach(p => {
      if (p.teamId) {
        const team = teams.find((t: any) => t._id.toString() === p.teamId.toString());
        if (team) p.teamName = team.name;
      }
    });
  }
  
  return JSON.parse(JSON.stringify(allProjects));
}

export async function getProjectById(projectId: string) {
  const session = await getSession();
  const userId = session.user.id;
  
  await connectToDatabase();
  const project = await Project.findOne({ _id: projectId, isDeleted: false }).lean();
  if (!project) return null;
  
  // Check if assigned to any task
  const Task = (await import("@/models/Task")).default;
  const PlaceholderAccount = (await import("@/models/PlaceholderAccount")).default;
  const placeholder = await PlaceholderAccount.findOne({ email: session.user.email });
  const placeholderId = placeholder ? placeholder._id.toString() : null;
  
  const userIdsToCheck = [userId, session.user.email];
  if (placeholderId) userIdsToCheck.push(placeholderId);

  const hasTask = await Task.exists({ projectId, assigneeIds: { $in: userIdsToCheck }, isDeleted: false });
  
  // Helper to fetch team name
  const attachTeamName = async (proj: any) => {
    if (proj.teamId) {
      const Team = (await import("@/models/Team")).default;
      const team = await Team.findById(proj.teamId).select("name").lean();
      if (team) proj.teamName = team.name;
    }
    return proj;
  };
  
  if (project.ownerId === userId) {
    return JSON.parse(JSON.stringify(await attachTeamName(project)));
  }

  if (hasTask) {
    return JSON.parse(JSON.stringify(await attachTeamName(project)));
  }
  
  // Check if accepted collaborator
  const ProjectCollaborator = (await import("@/models/ProjectCollaborator")).default;
  const isCollab = await ProjectCollaborator.exists({ projectId, userId: { $in: userIdsToCheck }, status: "Accepted" });
  if (isCollab) {
    return JSON.parse(JSON.stringify(await attachTeamName(project)));
  }
  
  if (project.visibility === "Team" && project.teamId) {
    const TeamMember = (await import("@/models/TeamMember")).default;
    const isMember = await TeamMember.exists({ teamId: project.teamId, userId: { $in: userIdsToCheck }, status: "Accepted" });
    if (isMember) {
      const Team = (await import("@/models/Team")).default;
      const team = await Team.findById(project.teamId).select("name").lean();
      if (team) project.teamName = team.name;
      return JSON.parse(JSON.stringify(project));
    }
  }
  
  throw new Error("Unauthorized to view this project");
}

export async function deleteProject(projectId: string) {
  const session = await getSession();
  const userId = session.user.id;
  
  await connectToDatabase();
  const project = await Project.findOne({ _id: projectId, isDeleted: false });
  if (!project) throw new Error("Project not found");
  
  if (project.ownerId !== userId) {
    throw new Error("Unauthorized to delete this project");
  }

  // Soft delete the project
  project.isDeleted = true;
  await project.save();
  
  // Soft delete all associated tasks
  const Task = (await import("@/models/Task")).default;
  await Task.updateMany(
    { projectId: projectId, isDeleted: false },
    { $set: { isDeleted: true } }
  );
  
  // Also delete legacy collaborators if they exist
  await ProjectCollaborator.deleteMany({ projectId: projectId });
  
  revalidatePath("/projects");
  revalidatePath("/");
  return true;
}

export async function updateProject(id: string, data: { name: string; description?: string; color?: string; visibility?: string; teamId?: string }) {
  const session = await getSession();
  const userId = session.user.id;
  
  await connectToDatabase();
  const project = await Project.findOne({ _id: id, ownerId: userId, isDeleted: false });
  if (!project) throw new Error("Project not found or you don't have permission");
  
  project.name = data.name;
  if (data.description !== undefined) project.description = data.description;
  if (data.color !== undefined) project.color = data.color;
  if (data.visibility !== undefined) project.visibility = data.visibility;
  if (data.teamId !== undefined) project.teamId = data.teamId;
  
  await project.save();
  
  revalidatePath(`/projects/${id}`);
  revalidatePath("/projects");
  revalidatePath("/");
  return JSON.parse(JSON.stringify(project));
}

export async function getProjectCollaborators(projectId: string) {
  const session = await getSession();
  await connectToDatabase();
  
  const collabs = await ProjectCollaborator.find({ projectId }).lean();
  
  // Resolve user details
  const User = (await import("@/models/User")).default;
  const PlaceholderAccount = (await import("@/models/PlaceholderAccount")).default;
  const mongoose = (await import("mongoose")).default;
  
  const userIds = collabs.map((c: any) => c.userId);
  
  const validObjectIds = userIds.filter((id: string) => mongoose.Types.ObjectId.isValid(id));
  const users = await User.find({ _id: { $in: validObjectIds } }).lean();
  const placeholders = await PlaceholderAccount.find({ 
    $or: [
      { email: { $in: userIds } },
      { _id: { $in: validObjectIds } }
    ]
  }).lean();
  
  const result = collabs.map((c: any) => {
    let userDetails = users.find((u: any) => u._id.toString() === c.userId);
    if (!userDetails) {
      const p = placeholders.find((p: any) => p.email === c.userId || p._id.toString() === c.userId);
      if (p) {
        userDetails = { _id: p._id, name: p.email.split('@')[0], email: p.email };
      }
    }
    return {
      id: c._id.toString(),
      projectId: c.projectId.toString(),
      userId: c.userId,
      role: c.role,
      status: c.status || "Pending",
      joinedAt: c.joinedAt,
      user: userDetails ? {
        id: userDetails._id.toString(),
        name: userDetails.name,
        email: userDetails.email,
        image: userDetails.image
      } : { id: c.userId, name: 'Unknown', email: c.userId }
    };
  });
  
  return JSON.parse(JSON.stringify(result));
}

export async function addProjectCollaborator(projectId: string, email: string) {
  const session = await getSession();
  const ownerId = session.user.id;
  
  await connectToDatabase();
  const project = await Project.findOne({ _id: projectId, ownerId, isDeleted: false });
  if (!project) throw new Error("Unauthorized");
  
  const User = (await import("@/models/User")).default;
  const targetUser = await User.findOne({ email });
  const targetId = targetUser ? targetUser._id.toString() : email; // Use email if no user
  
  if (targetId === ownerId) throw new Error("Owner cannot be added as a collaborator");
  
  const existing = await ProjectCollaborator.findOne({ projectId, userId: targetId });
  if (existing) throw new Error("User is already a collaborator or invited");
  
  if (!targetUser) {
    const PlaceholderAccount = (await import("@/models/PlaceholderAccount")).default;
    let placeholder = await PlaceholderAccount.findOne({ email });
    if (!placeholder) {
      await PlaceholderAccount.create({ email });
    }
  }
  
  const collab = await ProjectCollaborator.create({
    projectId,
    userId: targetId,
    role: "Editor",
    status: "Pending"
  });
  
  await ProjectCollaborator.collection.updateOne(
    { _id: collab._id },
    { $set: { status: "Pending" } }
  );
  
  const { sendProjectInvitationEmail } = await import("@/lib/mail");
  await sendProjectInvitationEmail(email, project.name);
  
  revalidatePath(`/projects/${projectId}`);
  return JSON.parse(JSON.stringify(collab));
}

export async function removeProjectCollaborator(projectId: string, collaboratorId: string) {
  const session = await getSession();
  const ownerId = session.user.id;
  
  await connectToDatabase();
  
  const project = await Project.findOne({ _id: projectId, isDeleted: false });
  if (!project) throw new Error("Project not found");
  
  const collab = await ProjectCollaborator.findOne({ _id: collaboratorId, projectId });
  if (!collab) throw new Error("Collaborator not found");
  
  if (project.ownerId !== ownerId && collab.userId !== ownerId && collab.userId !== session.user.email) {
    throw new Error("Unauthorized");
  }
  
  await ProjectCollaborator.deleteOne({ _id: collaboratorId });
  
  // Remove user from all assigned tasks in this project
  const Task = (await import("@/models/Task")).default;
  await Task.updateMany(
    { projectId, isDeleted: false },
    { $pull: { assigneeIds: collab.userId } }
  );
  
  revalidatePath(`/projects/${projectId}`);
  return true;
}
