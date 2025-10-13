import { query } from "./_generated/server";
import { v } from "convex/values";

export const getFileStats = query({
  args: {},
  handler: async (ctx) => {
    const totalFiles = await ctx.db.query("files").collect();
    return {
      total: totalFiles.length,
    };
  },
});

export const getFileDistribution = query({
  args: {},
  handler: async (ctx) => {
    const files = await ctx.db.query("files").collect();
    const distribution = files.reduce((acc, file) => {
      const type = file.file_type;
      if (!acc[type]) {
        acc[type] = 0;
      }
      acc[type]++;
      return acc;
    }, {} as Record<string, number>);
    return Object.entries(distribution).map(([name, value]) => ({ name, value }));
  },
});

export const getRecentUploads = query({
  args: {
    limit: v.optional(v.number()),
  },
  handler: async (ctx, { limit = 5 }) => {
    const recentFiles = await ctx.db
      .query("files")
      .order("desc", "created_at")
      .take(limit);
    return Promise.all(
      recentFiles.map(async (file) => {
        const patient = await ctx.db.get(file.patient_id);
        const uploader = await ctx.db.get(file.uploaded_by);
        return {
          ...file,
          patient_name: patient ? `${patient.first_name} ${patient.last_name}` : "Unknown",
          uploader_name: uploader ? `${uploader.first_name} ${uploader.last_name}` : "Unknown",
        };
      })
    );
  },
});