import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "./auth";

// Get current user profile
export const getCurrentUser = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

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

// Get all users (for admin)
export const getUsers = query({
  args: {
    search: v.optional(v.string()),
    role: v.optional(v.string()),
    status: v.optional(v.string()),
    paginationOpts: v.optional(v.object({
      numItems: v.number(),
      cursor: v.optional(v.string()),
    })),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    // Check if user is admin
    const currentUser = await ctx.db
      .query("profiles")
      .withIndex("by_token_identifier", (q) => q.eq("tokenIdentifier", userId))
      .first();

    if (!currentUser) throw new Error("User profile not found");

    const currentUserRole = await ctx.db.get(currentUser.role_id);
    if (!currentUserRole || currentUserRole.name !== "admin") {
      throw new Error("Insufficient permissions");
    }

    const query = ctx.db.query("profiles");

    const paginationOpts = args.paginationOpts ? {
      numItems: args.paginationOpts.numItems,
      cursor: args.paginationOpts.cursor || null
    } : { numItems: 20, cursor: null };

    const users = await query
      .order("desc")
      .paginate(paginationOpts);

    // Enrich with role information and apply filters
    const enrichedUsers = await Promise.all(
      users.page.map(async (user) => {
        const role = await ctx.db.get(user.role_id);
        return {
          ...user,
          role_name: role?.name || "Unknown",
        };
      })
    );

    // Apply filters
    let filteredUsers = enrichedUsers;

    if (args.search) {
      const searchLower = args.search.toLowerCase();
      filteredUsers = filteredUsers.filter(user =>
        user.first_name.toLowerCase().includes(searchLower) ||
        user.last_name.toLowerCase().includes(searchLower) ||
        user.email.toLowerCase().includes(searchLower)
      );
    }

    if (args.role) {
      filteredUsers = filteredUsers.filter(user => user.role_name === args.role);
    }

    if (args.status) {
      filteredUsers = filteredUsers.filter(user => user.status === args.status);
    }

    return {
      ...users,
      page: filteredUsers,
    };
  },
});

// Create or update user profile (called when user signs in)
export const upsertUserProfile = mutation({
  args: {
    tokenIdentifier: v.string(),
    first_name: v.string(),
    last_name: v.string(),
    email: v.string(),
    avatar_url: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const existingProfile = await ctx.db
      .query("profiles")
      .withIndex("by_token_identifier", (q) => q.eq("tokenIdentifier", args.tokenIdentifier))
      .first();

    const now = new Date().toISOString();

    if (existingProfile) {
      // Update existing profile
      return await ctx.db.patch(existingProfile._id, {
        first_name: args.first_name,
        last_name: args.last_name,
        email: args.email,
        avatar_url: args.avatar_url,
        updated_at: now,
      });
    } else {
      // Create new profile with default role
      const defaultRole = await ctx.db
        .query("roles")
        .filter((q) => q.eq(q.field("name"), "doctor"))
        .first();

      if (!defaultRole) {
        throw new Error("Default role not found");
      }

      const profileId = await ctx.db.insert("profiles", {
        ...args,
        role_id: defaultRole._id,
        status: "active",
        created_at: now,
        updated_at: now,
      });

      // Create default user settings
      await ctx.db.insert("user_settings", {
        user_id: profileId,
        theme: "system",
        language: "en",
        timezone: "UTC",
        email_notifications: true,
        push_notifications: true,
        created_at: now,
        updated_at: now,
      });

      return profileId;
    }
  },
});

// Update user profile
export const updateUserProfile = mutation({
  args: {
    first_name: v.optional(v.string()),
    last_name: v.optional(v.string()),
    phone_number: v.optional(v.string()),
    department: v.optional(v.string()),
    specialization: v.optional(v.string()),
    license_number: v.optional(v.string()),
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

    return await ctx.db.patch(profile._id, {
      ...args,
      updated_at: now,
    });
  },
});

// Update user role (admin only)
export const updateUserRole = mutation({
  args: {
    user_id: v.id("profiles"),
    role_id: v.id("roles"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    // Check if current user is admin
    const currentUser = await ctx.db
      .query("profiles")
      .withIndex("by_token_identifier", (q) => q.eq("tokenIdentifier", userId))
      .first();

    if (!currentUser) throw new Error("User profile not found");

    const currentUserRole = await ctx.db.get(currentUser.role_id);
    if (!currentUserRole || currentUserRole.name !== "admin") {
      throw new Error("Insufficient permissions");
    }

    const now = new Date().toISOString();

    return await ctx.db.patch(args.user_id, {
      role_id: args.role_id,
      updated_at: now,
    });
  },
});

// Get all roles
export const getRoles = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    return await ctx.db.query("roles").collect();
  },
});

// Create a new role (admin only)
export const createRole = mutation({
  args: {
    name: v.string(),
    permissions: v.array(v.string()),
    description: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    // Check if current user is admin
    const currentUser = await ctx.db
      .query("profiles")
      .withIndex("by_token_identifier", (q) => q.eq("tokenIdentifier", userId))
      .first();

    if (!currentUser) throw new Error("User profile not found");

    const currentUserRole = await ctx.db.get(currentUser.role_id);
    if (!currentUserRole || currentUserRole.name !== "admin") {
      throw new Error("Insufficient permissions");
    }

    const now = new Date().toISOString();

    return await ctx.db.insert("roles", {
      ...args,
      created_at: now,
    });
  },
});

// Update user settings
export const updateUserSettings = mutation({
  args: {
    theme: v.optional(v.string()),
    language: v.optional(v.string()),
    timezone: v.optional(v.string()),
    email_notifications: v.optional(v.boolean()),
    push_notifications: v.optional(v.boolean()),
    dashboard_layout: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_token_identifier", (q) => q.eq("tokenIdentifier", userId))
      .first();

    if (!profile) throw new Error("User profile not found");

    const settings = await ctx.db
      .query("user_settings")
      .withIndex("by_user", (q) => q.eq("user_id", profile._id))
      .first();

    const now = new Date().toISOString();

    if (settings) {
      return await ctx.db.patch(settings._id, {
        theme: args.theme || settings.theme,
        language: args.language || settings.language,
        timezone: args.timezone || settings.timezone,
        email_notifications: args.email_notifications ?? settings.email_notifications,
        push_notifications: args.push_notifications ?? settings.push_notifications,
        dashboard_layout: args.dashboard_layout || settings.dashboard_layout,
        updated_at: now,
      });
    } else {
      return await ctx.db.insert("user_settings", {
        user_id: profile._id,
        theme: args.theme || "system",
        language: args.language || "en",
        timezone: args.timezone || "UTC",
        email_notifications: args.email_notifications ?? true,
        push_notifications: args.push_notifications ?? true,
        dashboard_layout: args.dashboard_layout,
        created_at: now,
        updated_at: now,
      });
    }
  },
});

// Get user statistics
export const getUserStats = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const users = await ctx.db.query("profiles").collect();
    const roles = await ctx.db.query("roles").collect();

    const stats = {
      total_users: users.length,
      active_users: users.filter(u => u.status === "active").length,
      inactive_users: users.filter(u => u.status === "inactive").length,
      suspended_users: users.filter(u => u.status === "suspended").length,
      roles: roles.map(role => ({
        name: role.name,
        count: users.filter(u => u.role_id === role._id).length,
      })),
    };

    return stats;
  },
});
