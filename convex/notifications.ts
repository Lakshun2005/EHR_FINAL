import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "./auth";

// Get notifications for the current user
export const getNotifications = query({
  args: {
    is_read: v.optional(v.boolean()),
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
      .query("notifications")
      .withIndex("by_user", (q) => q.eq("user_id", profile._id));

    if (args.is_read !== undefined) {
      query.filter((q) => q.eq(q.field("is_read"), args.is_read));
    }

    return await query.order("desc").collect();
  },
});

// Mark notifications as read
export const markNotificationsAsRead = mutation({
  args: {
    notification_ids: v.array(v.id("notifications")),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    for (const notificationId of args.notification_ids) {
      await ctx.db.patch(notificationId, { is_read: true });
    }
  },
});

// Create a notification (internal use)
export const createNotification = mutation({
    args: {
        user_id: v.id("profiles"),
        title: v.string(),
        message: v.string(),
        type: v.string(),
        action_url: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Not authenticated");

        const now = new Date().toISOString();

        return await ctx.db.insert("notifications", {
            ...args,
            is_read: false,
            created_at: now,
        });
    }
})
