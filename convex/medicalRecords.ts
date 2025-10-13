import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "./auth";

// Get medical history for a patient
export const getMedicalHistory = query({
  args: {
    patient_id: v.id("patients"),
    record_type: v.optional(v.string()),
    paginationOpts: v.optional(v.object({
      numItems: v.number(),
      cursor: v.optional(v.string()),
    })),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const query = ctx.db
      .query("medical_history")
      .withIndex("by_patient", (q) => q.eq("patient_id", args.patient_id));

    if (args.record_type) {
      query.filter((q) => q.eq(q.field("record_type"), args.record_type));
    }

    const paginationOpts = args.paginationOpts ? {
      numItems: args.paginationOpts.numItems,
      cursor: args.paginationOpts.cursor || null
    } : { numItems: 20, cursor: null };

    const history = await query
      .order("desc")
      .paginate(paginationOpts);

    // Enrich with provider details
    const enrichedHistory = await Promise.all(
      history.page.map(async (record) => {
        const provider = await ctx.db.get(record.provider_id);
        return {
          ...record,
          provider_name: provider ? `${provider.first_name} ${provider.last_name}` : "Unknown",
        };
      })
    );

    return {
      ...history,
      page: enrichedHistory,
    };
  },
});

// Get clinical notes for a patient
export const getClinicalNotes = query({
  args: {
    patient_id: v.id("patients"),
    note_type: v.optional(v.string()),
    paginationOpts: v.optional(v.object({
      numItems: v.number(),
      cursor: v.optional(v.string()),
    })),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const query = ctx.db
      .query("clinical_notes")
      .withIndex("by_patient", (q) => q.eq("patient_id", args.patient_id));

    if (args.note_type) {
      query.filter((q) => q.eq(q.field("note_type"), args.note_type));
    }

    const paginationOpts = args.paginationOpts ? {
      numItems: args.paginationOpts.numItems,
      cursor: args.paginationOpts.cursor || null
    } : { numItems: 20, cursor: null };

    const notes = await query
      .order("desc")
      .paginate(paginationOpts);

    // Enrich with provider details
    const enrichedNotes = await Promise.all(
      notes.page.map(async (note) => {
        const provider = await ctx.db.get(note.provider_id);
        return {
          ...note,
          provider_name: provider ? `${provider.first_name} ${provider.last_name}` : "Unknown",
        };
      })
    );

    return {
      ...notes,
      page: enrichedNotes,
    };
  },
});

// Create a medical history record
export const createMedicalRecord = mutation({
  args: {
    patient_id: v.id("patients"),
    record_type: v.string(),
    title: v.string(),
    description: v.string(),
    date_recorded: v.string(),
    status: v.string(),
    severity: v.optional(v.string()),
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

    const now = new Date().toISOString();

    return await ctx.db.insert("medical_history", {
      ...args,
      provider_id: profile._id,
      created_at: now,
      updated_at: now,
    });
  },
});

// Create a clinical note
export const createClinicalNote = mutation({
  args: {
    patient_id: v.id("patients"),
    note_type: v.string(),
    title: v.string(),
    content: v.string(),
    template_id: v.optional(v.id("note_templates")),
    is_ai_generated: v.boolean(),
    ai_confidence: v.optional(v.number()),
    status: v.string(),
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

    return await ctx.db.insert("clinical_notes", {
      ...args,
      provider_id: profile._id,
      date_created: now,
      date_modified: now,
      created_at: now,
      updated_at: now,
    });
  },
});

// Get a single medical record
export const getMedicalRecord = query({
  args: { id: v.id("medical_history") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    const record = await ctx.db.get(args.id);
    if (!record) return null;
    const provider = await ctx.db.get(record.provider_id);
    return {
      ...record,
      provider_name: provider ? `${provider.first_name} ${provider.last_name}` : "Unknown",
    };
  },
});

// Get a single clinical note
export const getClinicalNote = query({
  args: { id: v.id("clinical_notes") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    const note = await ctx.db.get(args.id);
    if (!note) return null;
    const provider = await ctx.db.get(note.provider_id);
    return {
      ...note,
      provider_name: provider ? `${provider.first_name} ${provider.last_name}` : "Unknown",
    };
  },
});

// Update a medical record
export const updateMedicalRecord = mutation({
  args: {
    id: v.id("medical_history"),
    title: v.optional(v.string()),
    description: v.optional(v.string()),
    status: v.optional(v.string()),
    severity: v.optional(v.string()),
    category: v.optional(v.string()),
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

// Update a clinical note
export const updateClinicalNote = mutation({
  args: {
    id: v.id("clinical_notes"),
    title: v.optional(v.string()),
    content: v.optional(v.string()),
    status: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const { id, ...updates } = args;
    const now = new Date().toISOString();

    return await ctx.db.patch(id, {
      ...updates,
      date_modified: now,
      updated_at: now,
    });
  },
});

// Delete a medical record
export const deleteMedicalRecord = mutation({
  args: { id: v.id("medical_history") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    return await ctx.db.delete(args.id);
  },
});

// Delete a clinical note
export const deleteClinicalNote = mutation({
  args: { id: v.id("clinical_notes") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    return await ctx.db.delete(args.id);
  },
});