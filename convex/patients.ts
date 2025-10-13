import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "./auth";

// Get all patients with pagination and search
export const getPatients = query({
  args: {
    search: v.optional(v.string()),
    limit: v.optional(v.number()),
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
      // Search by name or MRN
      const searchLower = args.search.toLowerCase();
      const allPatients = await ctx.db.query("patients").collect();
      const filteredPatients = allPatients.filter(patient => 
        patient.first_name.toLowerCase().includes(searchLower) ||
        patient.last_name.toLowerCase().includes(searchLower) ||
        patient.medical_record_number.toLowerCase().includes(searchLower)
      );
      
      return {
        page: filteredPatients.slice(0, args.limit || 20),
        isDone: true,
        continueCursor: null,
      };
    }

    const paginationOpts = args.paginationOpts ? {
      numItems: args.paginationOpts.numItems,
      cursor: args.paginationOpts.cursor || null
    } : { numItems: 20, cursor: null };

    return await query
      .order("desc")
      .paginate(paginationOpts);
  },
});

// Get a single patient by ID
export const getPatient = query({
  args: { id: v.id("patients") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    return await ctx.db.get(args.id);
  },
});

// Get patient by MRN
export const getPatientByMRN = query({
  args: { mrn: v.string() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    return await ctx.db
      .query("patients")
      .withIndex("by_mrn", (q) => q.eq("medical_record_number", args.mrn))
      .first();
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
    allergies: v.optional(v.array(v.string())),
    chronic_conditions: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    // Check if MRN already exists
    const existingPatient = await ctx.db
      .query("patients")
      .withIndex("by_mrn", (q) => q.eq("medical_record_number", args.medical_record_number))
      .first();

    if (existingPatient) {
      throw new Error("Patient with this MRN already exists");
    }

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

    // Check if user has admin role
    const userProfile = await ctx.db
      .query("profiles")
      .withIndex("by_token_identifier", (q) => q.eq("tokenIdentifier", userId))
      .first();

    if (!userProfile) throw new Error("User profile not found");

    const userRole = await ctx.db.get(userProfile.role_id);
    if (!userRole || userRole.name !== "admin") {
      throw new Error("Insufficient permissions");
    }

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
      highRisk: patients.filter(p => p.risk_level === "high").length,
      mediumRisk: patients.filter(p => p.risk_level === "medium").length,
      lowRisk: patients.filter(p => p.risk_level === "low").length,
    };

    return stats;
  },
});
