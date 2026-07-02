"use server";

import { connectToDatabase } from "@/lib/db";
import Task from "@/models/Task";
import User from "@/models/User";
import PlaceholderAccount from "@/models/PlaceholderAccount";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import mongoose from "mongoose";
import Project from "@/models/Project";
import { sendTaskAssignmentEmail } from "@/lib/mail";

async function getSession() {
  const reqHeaders = await headers();
  const session = await auth.api.getSession({
    headers: reqHeaders
  });
  if (!session) throw new Error("Unauthorized");
  return session;
}

export async function createTask(data: { projectId: string; title: string; description?: string; priority: string; dueDate?: Date; assigneeIds?: string[] }) {
  const session = await getSession();
  const creatorId = session.user.id;

  await connectToDatabase();
  
  let finalAssigneeIds: string[] = [];
  
  const project = await Project.findById(data.projectId);
  if (!project) throw new Error("Project not found");
  
  if (project.visibility === "Private") {
    finalAssigneeIds.push(creatorId);
  } else if (data.assigneeIds && data.assigneeIds.length > 0) {
    finalAssigneeIds = data.assigneeIds;
  }

  const newTask = await Task.create({
    projectId: data.projectId,
    title: data.title,
    description: data.description,
    priority: data.priority,
    dueDate: data.dueDate,
    assigneeIds: finalAssigneeIds,
    creatorId,
  });
  
  if (project.visibility !== "Private" && finalAssigneeIds.length > 0) {
    // Determine emails to notify
    const objectIds: any[] = finalAssigneeIds.map(id => {
      try { return new mongoose.Types.ObjectId(id); } catch { return id; }
    });
    
    const users = await User.collection.find({ _id: { $in: objectIds } }).toArray();
    const placeholders = await PlaceholderAccount.find({ _id: { $in: objectIds } }).lean();
    
    const emails = [
      ...users.map(u => u.email),
      ...placeholders.map((p: any) => p.email)
    ];
    
    for (const email of emails) {
      await sendTaskAssignmentEmail(email, data.title, project.name);
    }
  }
  
  revalidatePath(`/projects/${data.projectId}`);
  revalidatePath("/");
  return JSON.parse(JSON.stringify(newTask));
}

export async function getTasksByProject(projectId: string) {
  await getSession();
  await connectToDatabase();
  const tasks = await Task.find({ projectId, isDeleted: false }).lean();
  
  const allAssigneeIds = new Set<string>();
  tasks.forEach((t: any) => {
    if (t.assigneeIds && Array.isArray(t.assigneeIds)) {
      t.assigneeIds.forEach((id: string) => allAssigneeIds.add(id));
    }
  });

  const idsArray = Array.from(allAssigneeIds);
  let usersData: any[] = [];
  
  if (idsArray.length > 0) {
    const objectIds: any[] = idsArray.map(id => {
      try { return new mongoose.Types.ObjectId(id); } catch { return id; }
    });
    
    // BetterAuth users are stored natively
    const users = await User.collection.find({ _id: { $in: objectIds } }).toArray();
    const placeholders = await PlaceholderAccount.find({ _id: { $in: objectIds } }).lean();
    
    usersData = [
      ...users.map(u => ({ id: u._id.toString(), name: u.name, email: u.email, image: u.image })),
      ...placeholders.map((p: any) => ({ id: p._id.toString(), name: p.email.split('@')[0], email: p.email }))
    ];
  }

  const tasksWithAssignees = tasks.map((task: any) => {
    const assignees = task.assigneeIds ? task.assigneeIds.map((id: string) => usersData.find(u => u.id === id)).filter(Boolean) : [];
    return { ...task, assignees };
  });

  return JSON.parse(JSON.stringify(tasksWithAssignees));
}

export async function toggleTaskCompletion(taskId: string, isCompleted: boolean) {
  await getSession();
  await connectToDatabase();
  const updatedTask = await Task.findOneAndUpdate(
    { _id: taskId, isDeleted: false }, 
    { isCompleted }, 
    { new: true }
  );
  if (updatedTask) {
    revalidatePath(`/projects/${updatedTask.projectId}`);
    revalidatePath("/");
  }
  return JSON.parse(JSON.stringify(updatedTask));
}

export async function getTasksForUser() {
  const session = await getSession();
  const userId = session.user.id;
  await connectToDatabase();
  
  const tasks = await Task.find({
    $or: [
      { assigneeIds: userId },
      { creatorId: userId }
    ],
    isDeleted: false
  }).lean();
  return JSON.parse(JSON.stringify(tasks));
}

export async function updateTask(taskId: string, data: { title: string; description?: string; priority: string; dueDate?: Date; assigneeIds?: string[] }) {
  await getSession();
  
  await connectToDatabase();
  const task = await Task.findOne({ _id: taskId, isDeleted: false });
  if (!task) throw new Error("Task not found");
  
  let finalAssigneeIds: string[] = [];
  
  const project = await Project.findById(task.projectId);
  if (!project) throw new Error("Project not found");

  if (project.visibility === "Private") {
    finalAssigneeIds.push(task.creatorId);
  } else {
    finalAssigneeIds = data.assigneeIds || [];
    
    // Find which assignees are new to send emails
    const oldAssigneeIds = task.assigneeIds || [];
    const newAssigneeIds = finalAssigneeIds.filter(id => !oldAssigneeIds.includes(id));
    
    if (newAssigneeIds.length > 0) {
      const objectIds: any[] = newAssigneeIds.map((id: string) => {
        try { return new mongoose.Types.ObjectId(id); } catch { return id; }
      });
      const newUsers = await User.collection.find({ _id: { $in: objectIds } }).toArray();
      const newPlaceholders = await PlaceholderAccount.find({ _id: { $in: objectIds } }).lean();
      
      const emailsToNotify = [
        ...newUsers.map(u => u.email),
        ...newPlaceholders.map((p: any) => p.email)
      ];
      
      for (const email of emailsToNotify) {
        await sendTaskAssignmentEmail(email, data.title, project.name);
      }
    }
  }
  
  task.title = data.title;
  task.description = data.description;
  task.priority = data.priority;
  task.dueDate = data.dueDate;
  task.assigneeIds = finalAssigneeIds;
  
  await task.save();
  
  revalidatePath(`/projects/${task.projectId}`);
  revalidatePath("/");
  return JSON.parse(JSON.stringify(task));
}

export async function deleteTask(taskId: string) {
  await getSession();
  
  await connectToDatabase();
  const task = await Task.findOne({ _id: taskId, isDeleted: false });
  if (!task) throw new Error("Task not found");
  
  task.isDeleted = true;
  await task.save();
  
  revalidatePath(`/projects/${task.projectId}`);
  revalidatePath("/");
  return true;
}
