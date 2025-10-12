import { query } from "./_generated/server";
import { QueryCtx } from "convex/server";

// Simple auth helper - in a real app, you'd integrate with Clerk properly
export const getCurrentUser = query({
  args: {},
  handler: async () => {
    // For now, return a mock user
    // In production, this would integrate with Clerk
    return {
      id: "mock-user-id",
      email: "user@example.com",
      name: "Mock User",
    };
  },
});

// Helper function to check if user is authenticated
export async function getAuthUserId(_ctx: QueryCtx): Promise<string | null> {
  // For now, return a mock user ID
  // In production, this would get the actual user ID from Clerk
  return "mock-user-id";
}