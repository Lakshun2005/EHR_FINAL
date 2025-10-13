import { ConvexError, v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAuth } from "@clerk/nextjs/server";
import { ConvexHttpClient } from "convex/browser";
import { api } from "./_generated/api";

export const getAuthUserId = async (ctx: any): Promise<string> => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
        throw new ConvexError("Not authenticated");
    }
    return identity.subject;
};

export const getCurrentUser = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_token_identifier", (q) => q.eq("tokenIdentifier", userId))
      .first();

    if (!profile) return null;

    const role = await ctx.db.get(profile.role_id);
    const settings = await ctx.db
      .query("user_settings")
      .withIndex("by_user", (q) => q.eq("user_id", profile._id))
      .first();

    return {
      ...profile,
      role: role,
      settings: settings,
    };
  },
});
