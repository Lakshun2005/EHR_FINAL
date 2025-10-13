import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "./auth";

// Get all patients with search and pagination
export const getPatients = query({
  args: {
    search: v.optional(v.string()),
    status: v.optional(v.string()),
    risk_level: v.optional(v.string()),
    paginationOpts: v.optional(v.object({
      numItems: v.number(),
      cursor: v.optional(v.string()),
    })),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const query = ctx.db.query("patients");

    if (args.search) {
      const searchLower = args.search.toLowerCase();
      query.filter((q) =>
        q.or(
          q.eq(q.field("first_name"), searchLower),
          q.eq(q.field("last_name"), searchLower),
          q.eq(q.field("medical_record_number"), searchLower)
        )
      );
    }

    if (args.status) {
      query.filter((q) => q.eq(q.field("status"), args.status));
    }

    if (args.risk_level) {
      query.filter((q) => q.eq(q.field("risk_level"), args.risk_level));
    }

    const paginationOpts = args.paginationOpts ? {
      numItems: args.paginationOpts.numItems,
      cursor: args.paginationOpts.cursor || null
    } : { numItems: 20, cursor: null };

    const patients = await query
      .order("desc")
      .paginate(paginationOpts);

    return patients;
  },
});

// Get a single patient
export const getPatient = query({
  args: { id: v.id("patients") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    return await ctx.db.get(args.id);
  },
});

// Create a new patient
export const createPatient = mutation({
  args: {
    medical_record_number: v.string(),
    first_name: v.string(),
    last_name: v.string(),
    date_of_birth: v.string(),
    gender: v.string(),
    phone_number: v.optional(v.string()),
    email_address: v.optional(v.string()),
    address: v.optional(v.string()),
    emergency_contact_name: v.optional(v.string()),
    emergency_contact_phone: v.optional(v.string()),
    insurance_provider: v.optional(v.string()),
    insurance_number: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const now = new Date().toISOString();

    return await ctx.db.insert("patients", {
      ...args,
      status: "active",
      risk_level: "low",
      created_at: now,
      updated_at: now,
    });
  },
});

// Update a patient
export const updatePatient = mutation({
  args: {
    id: v.id("patients"),
    first_name: v.optional(v.string()),
    last_name: v.optional(v.string()),
    date_of_birth: v.optional(v.string()),
    gender: v.optional(v.string()),
    phone_number: v.optional(v.string()),
    email_address: v.optional(v.string()),
    address: v.optional(v.string()),
    emergency_contact_name: v.optional(v.string()),
    emergency_contact_phone: v.optional(v.string()),
    insurance_provider: v.optional(v.string()),
    insurance_number: v.optional(v.string()),
    status: v.optional(v.string()),
    risk_level: v.optional(v.string()),
    allergies: v.optional(v.array(v.string())),
    chronic_conditions: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const { id, ...updates } = args;
    const now = new Date().toISOString();

    return await ctx.db.patch(id, {
      ...updates,
      updated_at: now,
    });
  },
});

// Delete a patient
export const deletePatient = mutation({
  args: { id: v.id("patients") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    return await ctx.db.delete(args.id);
  },
});

// Get patient statistics
export const getPatientStats = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const patients = await ctx.db.query("patients").collect();

    const stats = {
      total: patients.length,
      active: patients.filter(p => p.status === "active").length,
      inactive: patients.filter(p => p.status === "inactive").length,
      risk_levels: {
        low: patients.filter(p => p.risk_level === "low").length,
        medium: patients.filter(p => p.risk_level === "medium").length,
        high: patients.filter(p => p.risk_level === "high").length,
      },
    };

    return stats;
  },
});