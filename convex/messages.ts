import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "./auth";

// Get conversations for the current user
export const getConversations = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_token_identifier", (q) => q.eq("tokenIdentifier", userId))
      .first();

    if (!profile) throw new Error("User profile not found");

    const participants = await ctx.db
      .query("conversation_participants")
      .withIndex("by_user", (q) => q.eq("user_id", profile._id))
      .collect();

    const conversations = await Promise.all(
      participants.map(async (p) => {
        const conversation = await ctx.db.get(p.conversation_id);
        if (!conversation) return null;

        const otherParticipants = await ctx.db
          .query("conversation_participants")
          .withIndex("by_conversation", (q) => q.eq("conversation_id", conversation._id))
          .filter((q) => q.neq(q.field("user_id"), profile._id))
          .collect();

        const participantDetails = await Promise.all(
          otherParticipants.map(async (op) => {
            const user = await ctx.db.get(op.user_id);
            return user ? `${user.first_name} ${user.last_name}` : "Unknown";
          })
        );

        return {
          ...conversation,
          participant_names: participantDetails.join(", "),
        };
      })
    );

    return conversations.filter(Boolean);
  },
});

// Create a new conversation
export const createConversation = mutation({
  args: {
    title: v.string(),
    participant_ids: v.array(v.id("profiles")),
    conversation_type: v.string(),
    patient_id: v.optional(v.id("patients")),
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

    const conversationId = await ctx.db.insert("conversations", {
      title: args.title,
      conversation_type: args.conversation_type,
      patient_id: args.patient_id,
      created_by: profile._id,
      created_at: now,
      updated_at: now,
    });

    const allParticipants = [...args.participant_ids, profile._id];
    for (const participantId of allParticipants) {
      await ctx.db.insert("conversation_participants", {
        conversation_id: conversationId,
        user_id: participantId,
        role: "participant",
        joined_at: now,
      });
    }

    return conversationId;
  },
});

// Get messages for a conversation
export const getMessages = query({
  args: {
    conversation_id: v.id("conversations"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const messages = await ctx.db
      .query("messages")
      .withIndex("by_conversation", (q) => q.eq("conversation_id", args.conversation_id))
      .order("asc")
      .collect();

    return Promise.all(
      messages.map(async (message) => {
        const sender = await ctx.db.get(message.sender_id);
        return {
          ...message,
          sender_name: sender ? `${sender.first_name} ${sender.last_name}` : "Unknown",
        };
      })
    );
  },
});

// Send a new message
export const sendMessage = mutation({
  args: {
    conversation_id: v.id("conversations"),
    content: v.string(),
    message_type: v.string(),
    file_url: v.optional(v.string()),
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

    const messageId = await ctx.db.insert("messages", {
      ...args,
      sender_id: profile._id,
      is_read: false,
      created_at: now,
    });

    await ctx.db.patch(args.conversation_id, {
      last_message_at: now,
      updated_at: now,
    });

    return messageId;
  },
});
