import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "./auth";

// Get medical history for a patient
export const getMedicalHistory = query({
  args: {
    patient_id: v.id("patients"),
    record_type: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const query = ctx.db
      .query("medical_history")
      .withIndex("by_patient", (q) => q.eq("patient_id", args.patient_id));

    const records = await query.collect();

    // Filter by record type if specified
    const filteredRecords = args.record_type
      ? records.filter(record => record.record_type === args.record_type)
      : records;

    // Enrich with provider information
    const enrichedRecords = await Promise.all(
      filteredRecords.map(async (record) => {
        const provider = await ctx.db.get(record.provider_id);
        return {
          ...record,
          provider_name: provider ? `${provider.first_name} ${provider.last_name}` : "Unknown",
        };
      })
    );

    return enrichedRecords.sort((a, b) => 
      new Date(b.date_recorded).getTime() - new Date(a.date_recorded).getTime()
    );
  },
});

// Add medical history record
export const addMedicalHistory = mutation({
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

    // Get current user profile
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

// Get clinical notes for a patient
export const getClinicalNotes = query({
  args: {
    patient_id: v.id("patients"),
    note_type: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const query = ctx.db
      .query("clinical_notes")
      .withIndex("by_patient", (q) => q.eq("patient_id", args.patient_id));

    const notes = await query.collect();

    // Filter by note type if specified
    const filteredNotes = args.note_type
      ? notes.filter(note => note.note_type === args.note_type)
      : notes;

    // Enrich with provider information
    const enrichedNotes = await Promise.all(
      filteredNotes.map(async (note) => {
        const provider = await ctx.db.get(note.provider_id);
        return {
          ...note,
          provider_name: provider ? `${provider.first_name} ${provider.last_name}` : "Unknown",
        };
      })
    );

    return enrichedNotes.sort((a, b) => 
      new Date(b.date_created).getTime() - new Date(a.date_created).getTime()
    );
  },
});

// Create clinical note
export const createClinicalNote = mutation({
  args: {
    patient_id: v.id("patients"),
    note_type: v.string(),
    title: v.string(),
    content: v.string(),
    template_id: v.optional(v.id("note_templates")),
    is_ai_generated: v.optional(v.boolean()),
    ai_confidence: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    // Get current user profile
    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_token_identifier", (q) => q.eq("tokenIdentifier", userId))
      .first();

    if (!profile) throw new Error("User profile not found");

    const now = new Date().toISOString();

    return await ctx.db.insert("clinical_notes", {
      ...args,
      provider_id: profile._id,
      is_ai_generated: args.is_ai_generated || false,
      status: "draft",
      date_created: now,
      date_modified: now,
      created_at: now,
      updated_at: now,
    });
  },
});

// Update clinical note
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

// Get note templates
export const getNoteTemplates = query({
  args: {
    category: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const query = ctx.db.query("note_templates");

    const templates = await query.collect();

    // Filter by category if specified
    const filteredTemplates = args.category
      ? templates.filter(template => template.category === args.category)
      : templates;

    return filteredTemplates.filter(template => template.is_active);
  },
});

// Create note template
export const createNoteTemplate = mutation({
  args: {
    name: v.string(),
    description: v.optional(v.string()),
    template_content: v.string(),
    category: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    // Get current user profile
    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_token_identifier", (q) => q.eq("tokenIdentifier", userId))
      .first();

    if (!profile) throw new Error("User profile not found");

    const now = new Date().toISOString();

    return await ctx.db.insert("note_templates", {
      ...args,
      is_active: true,
      created_by: profile._id,
      created_at: now,
      updated_at: now,
    });
  },
});
