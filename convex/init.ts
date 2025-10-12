import { mutation } from "./_generated/server";

// Initialize default roles and data
export const initializeDatabase = mutation({
  args: {},
  handler: async (ctx) => {
    // Check if roles already exist
    const existingRoles = await ctx.db.query("roles").collect();
    if (existingRoles.length > 0) {
      return { message: "Database already initialized" };
    }

    // Create default roles
    const adminRole = await ctx.db.insert("roles", {
      name: "admin",
      permissions: [
        "read:all",
        "write:all",
        "delete:all",
        "manage:users",
        "manage:roles",
        "manage:settings",
        "view:analytics",
      ],
      description: "Full system access",
      created_at: new Date().toISOString(),
    });

    const doctorRole = await ctx.db.insert("roles", {
      name: "doctor",
      permissions: [
        "read:patients",
        "write:patients",
        "read:appointments",
        "write:appointments",
        "read:medical_records",
        "write:medical_records",
        "read:clinical_notes",
        "write:clinical_notes",
        "use:ai_assistant",
        "read:analytics",
      ],
      description: "Doctor with full patient care access",
      created_at: new Date().toISOString(),
    });

    const nurseRole = await ctx.db.insert("roles", {
      name: "nurse",
      permissions: [
        "read:patients",
        "write:patients",
        "read:appointments",
        "write:appointments",
        "read:medical_records",
        "write:medical_records",
        "read:clinical_notes",
        "write:clinical_notes",
      ],
      description: "Nurse with patient care access",
      created_at: new Date().toISOString(),
    });

    const receptionistRole = await ctx.db.insert("roles", {
      name: "receptionist",
      permissions: [
        "read:patients",
        "write:patients",
        "read:appointments",
        "write:appointments",
        "read:users",
      ],
      description: "Receptionist with scheduling access",
      created_at: new Date().toISOString(),
    });

    return {
      message: "Database initialized successfully",
      roles: {
        admin: adminRole,
        doctor: doctorRole,
        nurse: nurseRole,
        receptionist: receptionistRole,
      },
    };
  },
});
