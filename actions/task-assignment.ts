"use server";

import { connectToDatabase } from "@/lib/db";
import Project from "@/models/Project";
import TeamMember from "@/models/TeamMember";
import ProjectCollaborator from "@/models/ProjectCollaborator";
import User from "@/models/User";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import mongoose from "mongoose";

async function getSession() {
  const reqHeaders = await headers();
  const session = await auth.api.getSession({
    headers: reqHeaders
  });
  if (!session) throw new Error("Unauthorized");
  return session;
}

export async function getProjectMembersForAssignment(projectId: string) {
  const session = await getSession();
  await connectToDatabase();
  
  const project = await Project.findOne({ _id: projectId, isDeleted: false }).lean();
  if (!project) throw new Error("Project not found");
  
  const validMemberIds = new Set<string>();
  validMemberIds.add(project.ownerId);
  
  if (project.visibility === "Team" && project.teamId) {
    const teamMembers = await TeamMember.find({ teamId: project.teamId, status: "Accepted" }).lean();
    teamMembers.forEach(m => validMemberIds.add(m.userId));
  } else if (project.visibility === "Collaborative") {
    const collaborators = await ProjectCollaborator.find({ projectId, status: "Accepted" }).lean();
    collaborators.forEach(c => validMemberIds.add(c.userId));
  }
  
  const userIdsArray = Array.from(validMemberIds);
  if (userIdsArray.length === 0) return [];
  
  const User = (await import("@/models/User")).default;
  const PlaceholderAccount = (await import("@/models/PlaceholderAccount")).default;
  
  const objectIds: any[] = userIdsArray.map(id => {
    try { return new mongoose.Types.ObjectId(id); } catch { return id; }
  });
  
  const users = await User.collection.find({ _id: { $in: objectIds } }).toArray();
  const placeholders = await PlaceholderAccount.find({ _id: { $in: objectIds } }).lean();
  
  const placeholdersByEmail = await PlaceholderAccount.find({ email: { $in: userIdsArray } }).lean();
  
  const combinedPlaceholders = [...placeholders, ...placeholdersByEmail];
  
  const result = userIdsArray.map(id => {
    const u = users.find(user => user._id.toString() === id);
    if (u) {
      return { id: u._id.toString(), name: u.name, email: u.email, image: u.image };
    }
    
    const p = combinedPlaceholders.find(ph => ph._id.toString() === id || ph.email === id);
    if (p) {
      return { id: p._id.toString(), name: p.email.split('@')[0], email: p.email };
    }
    
    return null;
  }).filter(Boolean);
  
  return JSON.parse(JSON.stringify(result));
}
