"use server";

import { connectToDatabase } from "@/lib/db";
import TeamMember from "@/models/TeamMember";
import ProjectCollaborator from "@/models/ProjectCollaborator";
import Project from "@/models/Project";
import Team from "@/models/Team";
import User from "@/models/User";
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

export async function getPendingInvitations() {
  const session = await getSession();
  const userId = session.user.id;
  const userEmail = session.user.email;
  
  await connectToDatabase();
  
  // Find if there's a placeholder account for this user's email
  const PlaceholderAccount = (await import("@/models/PlaceholderAccount")).default;
  const placeholder = await PlaceholderAccount.findOne({ email: userEmail });
  const placeholderId = placeholder ? placeholder._id.toString() : null;
  
  const userIdsToCheck = [userId, userEmail];
  if (placeholderId) userIdsToCheck.push(placeholderId);
  
  // Get team invitations
  const teamInvites = await TeamMember.find({
    userId: { $in: userIdsToCheck },
    status: "Pending"
  }).populate({
    path: 'teamId',
    model: Team,
    select: 'name description'
  }).lean();

  const formattedTeamInvites = teamInvites.map((invite: any) => ({
    id: invite._id.toString(),
    type: 'team',
    targetId: invite.teamId._id.toString(),
    targetName: invite.teamId.name,
    role: invite.role,
    joinedAt: invite.joinedAt,
  }));

  // Get project invitations
  const projectInvites = await ProjectCollaborator.find({
    userId: { $in: userIdsToCheck },
    status: "Pending"
  }).populate({
    path: 'projectId',
    model: Project,
    select: 'name description visibility'
  }).lean();

  const formattedProjectInvites = projectInvites.map((invite: any) => ({
    id: invite._id.toString(),
    type: 'project',
    targetId: invite.projectId._id.toString(),
    targetName: invite.projectId.name,
    role: invite.role,
    joinedAt: invite.joinedAt,
  }));

  return JSON.parse(JSON.stringify([...formattedTeamInvites, ...formattedProjectInvites].sort((a, b) => new Date(b.joinedAt).getTime() - new Date(a.joinedAt).getTime())));
}

export async function acceptInvitation(invitationId: string, type: 'team' | 'project') {
  const session = await getSession();
  const userId = session.user.id;
  const userEmail = session.user.email;
  
  await connectToDatabase();
  
  const PlaceholderAccount = (await import("@/models/PlaceholderAccount")).default;
  const placeholder = await PlaceholderAccount.findOne({ email: userEmail });
  const placeholderId = placeholder ? placeholder._id.toString() : null;
  
  const userIdsToCheck = [userId, userEmail];
  if (placeholderId) userIdsToCheck.push(placeholderId);
  
  if (type === 'team') {
    const invite = await TeamMember.findOne({
      _id: invitationId,
      userId: { $in: userIdsToCheck },
      status: "Pending"
    });
    
    if (!invite) throw new Error("Invitation not found");
    
    invite.status = "Accepted";
    invite.userId = userId; 
    await invite.save();
    
    revalidatePath("/teams");
    revalidatePath("/");
    return true;
  } else {
    const invite = await ProjectCollaborator.findOne({
      _id: invitationId,
      userId: { $in: userIdsToCheck },
      status: "Pending"
    });
    
    if (!invite) throw new Error("Invitation not found");
    
    invite.status = "Accepted";
    invite.userId = userId; // Update to actual user ID if it was an email or placeholder
    await invite.save();
    
    revalidatePath("/projects");
    revalidatePath("/");
    return true;
  }
}

export async function declineInvitation(invitationId: string, type: 'team' | 'project') {
  const session = await getSession();
  const userId = session.user.id;
  const userEmail = session.user.email;
  
  await connectToDatabase();
  
  const PlaceholderAccount = (await import("@/models/PlaceholderAccount")).default;
  const placeholder = await PlaceholderAccount.findOne({ email: userEmail });
  const placeholderId = placeholder ? placeholder._id.toString() : null;
  
  const userIdsToCheck = [userId, userEmail];
  if (placeholderId) userIdsToCheck.push(placeholderId);
  
  if (type === 'team') {
    await TeamMember.deleteOne({
      _id: invitationId,
      userId: { $in: userIdsToCheck },
      status: "Pending"
    });
    
    revalidatePath("/teams");
    revalidatePath("/");
    return true;
  } else {
    await ProjectCollaborator.deleteOne({
      _id: invitationId,
      userId: { $in: userIdsToCheck },
      status: "Pending"
    });
    
    revalidatePath("/projects");
    revalidatePath("/");
    return true;
  }
}
