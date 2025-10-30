import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "./auth";

// Get tasks assigned to the current user
export const getTasks = query({
  args: {
    status: v.optional(v.string()),
    priority: v.optional(v.string()),
    category: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_token_identifier", (q) => q.eq("tokenIdentifier", userId))
      .first();

    if (!profile) throw new Error("User profile not found");

    const query = ctx.db
      .query("tasks")
      .withIndex("by_assignee", (q) => q.eq("assigned_to", profile._id));

    if (args.status) {
      query.filter((q) => q.eq(q.field("status"), args.status));
    }
    if (args.priority) {
      query.filter((q) => q.eq(q.field("priority"), args.priority));
    }
    if (args.category) {
      query.filter((q) => q.eq(q.field("category"), args.category));
    }

    const tasks = await query.order("desc").collect();

    return Promise.all(
        tasks.map(async (task) => {
            const createdBy = await ctx.db.get(task.created_by);
            const patient = task.patient_id ? await ctx.db.get(task.patient_id) : null;
            return {
                ...task,
                created_by_name: createdBy ? `${createdBy.first_name} ${createdBy.last_name}` : "Unknown",
                patient_name: patient ? `${patient.first_name} ${patient.last_name}` : "N/A",
            };
        })
    );
  },
});

// Create a new task
export const createTask = mutation({
  args: {
    title: v.string(),
    description: v.optional(v.string()),
    assigned_to: v.id("profiles"),
    patient_id: v.optional(v.id("patients")),
    priority: v.string(),
    due_date: v.optional(v.string()),
    category: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_token_identifier", (q) => q.eq("tokenIdentifier", userId))
      .first();

    if (!profile) throw new Error("User profile not found");

    const now = new Date().toISOString();

    return await ctx.db.insert("tasks", {
      ...args,
      created_by: profile._id,
      status: "pending",
      created_at: now,
      updated_at: now,
    });
  },
});

// Update a task
export const updateTask = mutation({
  args: {
    id: v.id("tasks"),
    title: v.optional(v.string()),
    description: v.optional(v.string()),
    assigned_to: v.optional(v.id("profiles")),
    priority: v.optional(v.string()),
    status: v.optional(v.string()),
    due_date: v.optional(v.string()),
    category: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const { id, ...updates } = args;
    const now = new Date().toISOString();

    if (updates.status === "completed") {
        (updates as any).completed_at = now;
    }

    return await ctx.db.patch(id, {
      ...updates,
      updated_at: now,
    });
  },
});

// Delete a task
export const deleteTask = mutation({
  args: { id: v.id("tasks") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    return await ctx.db.delete(args.id);
  },
});
