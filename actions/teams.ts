"use server";

import { connectToDatabase } from "@/lib/db";
import Team from "@/models/Team";
import TeamMember from "@/models/TeamMember";
import User from "@/models/User";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import mongoose from "mongoose";
import { sendTeamInviteEmail } from "@/lib/mail";

async function getSession() {
  const reqHeaders = await headers();
  const session = await auth.api.getSession({
    headers: reqHeaders
  });
  if (!session) throw new Error("Unauthorized");
  return session;
}

export async function createTeam(data: { name: string; description?: string }) {
  const session = await getSession();
  const userId = session.user.id;

  await connectToDatabase();
  const newTeam = await Team.create({
    name: data.name,
    description: data.description,
    ownerId: userId,
  });
  
  await TeamMember.create({
    teamId: newTeam._id,
    userId: userId,
    role: "Admin"
  });
  
  revalidatePath("/teams");
  return JSON.parse(JSON.stringify(newTeam));
}

export async function getTeams() {
  const session = await getSession();
  const userId = session.user.id;

  await connectToDatabase();
  
  const memberships = await TeamMember.find({ userId, status: "Accepted" }).select("teamId").lean();
  const teamIds = memberships.map((m: any) => m.teamId);
  
  const teams = await Team.find({
    $or: [
      { ownerId: userId, isDeleted: false },
      { _id: { $in: teamIds }, isDeleted: false }
    ]
  }).lean();
  
  // Deduplicate
  const uniqueTeams = Array.from(new Map(teams.map(t => [t._id.toString(), t])).values());
  
  return JSON.parse(JSON.stringify(uniqueTeams));
}

export async function getTeam(id: string) {
  const session = await getSession();
  await connectToDatabase();
  
  const team = await Team.findOne({ _id: id, isDeleted: false }).lean();
  if (!team) throw new Error("Team not found");
  
  // Verify user is part of team or owner
  const isMember = await TeamMember.exists({ teamId: id, userId: session.user.id });
  if (!isMember && team.ownerId !== session.user.id) {
    throw new Error("Unauthorized");
  }
  
  return JSON.parse(JSON.stringify(team));
}

export async function updateTeam(id: string, data: { name: string; description?: string }) {
  const session = await getSession();
  await connectToDatabase();
  
  const team = await Team.findOne({ _id: id, ownerId: session.user.id, isDeleted: false });
  if (!team) throw new Error("Team not found or you don't have permission");
  
  team.name = data.name;
  team.description = data.description;
  await team.save();
  
  revalidatePath(`/teams/${id}`);
  revalidatePath("/teams");
  return JSON.parse(JSON.stringify(team));
}

export async function deleteTeam(id: string) {
  const session = await getSession();
  await connectToDatabase();
  
  const team = await Team.findOne({ _id: id, ownerId: session.user.id, isDeleted: false });
  if (!team) throw new Error("Team not found or you don't have permission");
  
  team.isDeleted = true;
  await team.save();
  
  revalidatePath("/teams");
  return { success: true };
}

export async function getTeamMembers(teamId: string) {
  const session = await getSession();
  await connectToDatabase();
  
  const isMember = await TeamMember.exists({ teamId, userId: session.user.id });
  const team = await Team.findById(teamId).select("ownerId");
  if (!isMember && team?.ownerId !== session.user.id) throw new Error("Unauthorized");
  
  const members = await TeamMember.find({ teamId }).lean();
  
  const userIds = members.map(m => m.userId);
  
  // Better Auth stores User _id as ObjectId in the DB, but our schema has it as String.
  // We use the raw collection query to bypass Mongoose string casting.
  const userObjIds = userIds.filter(id => mongoose.Types.ObjectId.isValid(id)).map(id => new mongoose.Types.ObjectId(id));
  const users = await User.collection.find({ _id: { $in: userObjIds } }).toArray();
  
  // Convert valid ObjectIds for placeholder lookup
  const placeholderObjIds = userIds.filter(id => mongoose.Types.ObjectId.isValid(id));
  let placeholders: any[] = [];
  if (placeholderObjIds.length > 0) {
    // Dynamic import to avoid undefined errors if model isn't loaded yet
    const PlaceholderAccount = (await import("@/models/PlaceholderAccount")).default;
    placeholders = await PlaceholderAccount.find({ _id: { $in: placeholderObjIds } }).select("email").lean();
  }
  
  const combined = members.map(m => {
    const user = users.find(u => u._id.toString() === m.userId);
    const placeholder = placeholders.find(p => p._id.toString() === m.userId);
    
    return {
      _id: m._id.toString(),
      teamId: m.teamId.toString(),
      userId: m.userId,
      role: m.role,
      status: m.status,
      joinedAt: m.joinedAt,
      name: user ? user.name : "Pending Member",
      email: user ? user.email : (placeholder ? placeholder.email : "Unknown"),
      image: user ? user.image : null,
      isPlaceholder: !!placeholder
    };
  });
  
  return JSON.parse(JSON.stringify(combined));
}

export async function inviteMember(teamId: string, email: string) {
  const session = await getSession();
  await connectToDatabase();
  
  const membership = await TeamMember.findOne({ teamId, userId: session.user.id });
  const team = await Team.findById(teamId);
  if (team?.ownerId !== session.user.id && membership?.role !== "Admin") {
    throw new Error("Unauthorized to invite members");
  }
  
  let targetUserId = "";
  const existingUser = await User.findOne({ email }).lean();
  
  if (existingUser) {
    targetUserId = existingUser._id;
  } else {
    const PlaceholderAccount = (await import("@/models/PlaceholderAccount")).default;
    let placeholder = await PlaceholderAccount.findOne({ email });
    if (!placeholder) {
      placeholder = await PlaceholderAccount.create({ email });
    }
    targetUserId = placeholder._id.toString();
  }
  
  const existingMember = await TeamMember.findOne({ teamId, userId: targetUserId });
  if (existingMember) {
    throw new Error("User is already a member of this team");
  }
  
  const newMember = await TeamMember.create({
    teamId,
    userId: targetUserId,
    role: "Member",
    status: "Pending"
  });
  
  if (team) {
    await sendTeamInviteEmail(email, team.name, session.user.name);
  }
  
  revalidatePath(`/teams/${teamId}`);
  return JSON.parse(JSON.stringify(newMember));
}

export async function removeMember(teamId: string, userIdToRemove: string) {
  const session = await getSession();
  await connectToDatabase();
  
  const myMembership = await TeamMember.findOne({ teamId, userId: session.user.id });
  const team = await Team.findById(teamId);
  
  if (userIdToRemove !== session.user.id) {
    if (team?.ownerId !== session.user.id && myMembership?.role !== "Admin") {
      throw new Error("Unauthorized to remove this member");
    }
  }
  
  await TeamMember.deleteOne({ teamId, userId: userIdToRemove });
  revalidatePath(`/teams/${teamId}`);
  return { success: true };
}

export async function getPendingTeamInvites() {
  const session = await getSession();
  const userId = session.user.id;

  await connectToDatabase();
  
  const pendingMemberships = await TeamMember.find({ userId, status: "Pending" }).select("teamId").lean();
  const teamIds = pendingMemberships.map((m: any) => m.teamId);
  
  if (teamIds.length === 0) return [];
  
  const teams = await Team.find({ _id: { $in: teamIds }, isDeleted: false }).lean();
  return JSON.parse(JSON.stringify(teams));
}

export async function acceptTeamInvite(teamId: string) {
  const session = await getSession();
  const userId = session.user.id;

  await connectToDatabase();
  
  const membership = await TeamMember.findOne({ teamId, userId, status: "Pending" });
  if (!membership) throw new Error("Invite not found");
  
  membership.status = "Accepted";
  await membership.save();
  
  revalidatePath("/teams");
  revalidatePath(`/teams/${teamId}`);
  return { success: true };
}

export async function declineTeamInvite(teamId: string) {
  const session = await getSession();
  const userId = session.user.id;

  await connectToDatabase();
  
  const result = await TeamMember.deleteOne({ teamId, userId, status: "Pending" });
  if (result.deletedCount === 0) throw new Error("Invite not found");
  
  revalidatePath("/teams");
  return { success: true };
}
