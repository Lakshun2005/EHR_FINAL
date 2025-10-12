import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "./auth";

// Get all appointments with patient and provider details
export const getAppointments = query({
  args: {
    date: v.optional(v.string()),
    provider_id: v.optional(v.id("profiles")),
    patient_id: v.optional(v.id("patients")),
    status: v.optional(v.string()),
    paginationOpts: v.optional(v.object({
      numItems: v.number(),
      cursor: v.optional(v.string()),
    })),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    // Get all appointments and filter in memory for now
    const allAppointments = await ctx.db.query("appointments").collect();
    
    // Apply filters
    let filteredAppointments = allAppointments;
    
    if (args.date) {
      filteredAppointments = filteredAppointments.filter(apt => apt.appointment_date === args.date);
    }
    if (args.provider_id) {
      filteredAppointments = filteredAppointments.filter(apt => apt.provider_id === args.provider_id);
    }
    if (args.patient_id) {
      filteredAppointments = filteredAppointments.filter(apt => apt.patient_id === args.patient_id);
    }
    if (args.status) {
      filteredAppointments = filteredAppointments.filter(apt => apt.status === args.status);
    }

    // Sort by creation time (descending)
    filteredAppointments.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    // Simple pagination
    const numItems = args.paginationOpts?.numItems || 20;
    const cursor = args.paginationOpts?.cursor;
    const startIndex = cursor ? parseInt(cursor) : 0;
    const endIndex = startIndex + numItems;
    
    const page = filteredAppointments.slice(startIndex, endIndex);
    const isDone = endIndex >= filteredAppointments.length;
    const continueCursor = isDone ? null : endIndex.toString();

    const appointments = {
      page,
      isDone,
      continueCursor,
    };

    // Enrich with patient and provider details
    const enrichedAppointments = await Promise.all(
      appointments.page.map(async (appointment) => {
        const patient = await ctx.db.get(appointment.patient_id);
        const provider = await ctx.db.get(appointment.provider_id);
        
        return {
          ...appointment,
          patient_name: patient ? `${patient.first_name} ${patient.last_name}` : "Unknown",
          provider_name: provider ? `${provider.first_name} ${provider.last_name}` : "Unknown",
        };
      })
    );

    return {
      ...appointments,
      page: enrichedAppointments,
    };
  },
});

// Get appointments for a specific date range
export const getAppointmentsByDateRange = query({
  args: {
    startDate: v.string(),
    endDate: v.string(),
    provider_id: v.optional(v.id("profiles")),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const allAppointments = await ctx.db.query("appointments").collect();
    
    const filteredAppointments = allAppointments.filter(appointment => {
      const appointmentDate = new Date(appointment.appointment_date);
      const startDate = new Date(args.startDate);
      const endDate = new Date(args.endDate);
      
      const isInRange = appointmentDate >= startDate && appointmentDate <= endDate;
      const matchesProvider = !args.provider_id || appointment.provider_id === args.provider_id;
      
      return isInRange && matchesProvider;
    });

    // Enrich with patient and provider details
    const enrichedAppointments = await Promise.all(
      filteredAppointments.map(async (appointment) => {
        const patient = await ctx.db.get(appointment.patient_id);
        const provider = await ctx.db.get(appointment.provider_id);
        
        return {
          ...appointment,
          patient_name: patient ? `${patient.first_name} ${patient.last_name}` : "Unknown",
          provider_name: provider ? `${provider.first_name} ${provider.last_name}` : "Unknown",
        };
      })
    );

    return enrichedAppointments.sort((a, b) => 
      new Date(a.appointment_date).getTime() - new Date(b.appointment_date).getTime()
    );
  },
});

// Get a single appointment
export const getAppointment = query({
  args: { id: v.id("appointments") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const appointment = await ctx.db.get(args.id);
    if (!appointment) return null;

    const patient = await ctx.db.get(appointment.patient_id);
    const provider = await ctx.db.get(appointment.provider_id);

    return {
      ...appointment,
      patient_name: patient ? `${patient.first_name} ${patient.last_name}` : "Unknown",
      provider_name: provider ? `${provider.first_name} ${provider.last_name}` : "Unknown",
    };
  },
});

// Create a new appointment
export const createAppointment = mutation({
  args: {
    patient_id: v.id("patients"),
    provider_id: v.id("profiles"),
    appointment_date: v.string(),
    appointment_time: v.string(),
    duration_minutes: v.number(),
    appointment_type: v.string(),
    reason: v.optional(v.string()),
    notes: v.optional(v.string()),
    room_number: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    // Check for conflicts
    const existingAppointments = await ctx.db
      .query("appointments")
      .withIndex("by_provider", (q) => q.eq("provider_id", args.provider_id))
      .collect();

    const appointmentDateTime = new Date(`${args.appointment_date}T${args.appointment_time}`);
    const appointmentEndTime = new Date(appointmentDateTime.getTime() + args.duration_minutes * 60000);

    const hasConflict = existingAppointments.some(existing => {
      if (existing.status === "cancelled") return false;
      
      const existingStart = new Date(`${existing.appointment_date}T${existing.appointment_time}`);
      const existingEnd = new Date(existingStart.getTime() + existing.duration_minutes * 60000);
      
      return (appointmentDateTime < existingEnd && appointmentEndTime > existingStart);
    });

    if (hasConflict) {
      throw new Error("Appointment time conflicts with existing appointment");
    }

    const now = new Date().toISOString();

    return await ctx.db.insert("appointments", {
      ...args,
      status: "scheduled",
      created_at: now,
      updated_at: now,
    });
  },
});

// Update an appointment
export const updateAppointment = mutation({
  args: {
    id: v.id("appointments"),
    appointment_date: v.optional(v.string()),
    appointment_time: v.optional(v.string()),
    duration_minutes: v.optional(v.number()),
    appointment_type: v.optional(v.string()),
    status: v.optional(v.string()),
    reason: v.optional(v.string()),
    notes: v.optional(v.string()),
    room_number: v.optional(v.string()),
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

// Cancel an appointment
export const cancelAppointment = mutation({
  args: { 
    id: v.id("appointments"),
    reason: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const now = new Date().toISOString();

    return await ctx.db.patch(args.id, {
      status: "cancelled",
      notes: args.reason ? `${args.reason}\n\nPrevious notes: ${(await ctx.db.get(args.id))?.notes || ""}` : undefined,
      updated_at: now,
    });
  },
});

// Reschedule an appointment
export const rescheduleAppointment = mutation({
  args: {
    id: v.id("appointments"),
    new_date: v.string(),
    new_time: v.string(),
    reason: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const appointment = await ctx.db.get(args.id);
    if (!appointment) throw new Error("Appointment not found");

    // Check for conflicts with new time
    const existingAppointments = await ctx.db
      .query("appointments")
      .withIndex("by_provider", (q) => q.eq("provider_id", appointment.provider_id))
      .collect();

    const newDateTime = new Date(`${args.new_date}T${args.new_time}`);
    const newEndTime = new Date(newDateTime.getTime() + appointment.duration_minutes * 60000);

    const hasConflict = existingAppointments.some(existing => {
      if (existing._id === args.id || existing.status === "cancelled") return false;
      
      const existingStart = new Date(`${existing.appointment_date}T${existing.appointment_time}`);
      const existingEnd = new Date(existingStart.getTime() + existing.duration_minutes * 60000);
      
      return (newDateTime < existingEnd && newEndTime > existingStart);
    });

    if (hasConflict) {
      throw new Error("New appointment time conflicts with existing appointment");
    }

    const now = new Date().toISOString();

    return await ctx.db.patch(args.id, {
      appointment_date: args.new_date,
      appointment_time: args.new_time,
      status: "scheduled",
      notes: args.reason ? `Rescheduled: ${args.reason}\n\nPrevious notes: ${appointment.notes || ""}` : appointment.notes,
      updated_at: now,
    });
  },
});

// Get appointment statistics
export const getAppointmentStats = query({
  args: {
    startDate: v.optional(v.string()),
    endDate: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    let appointments = await ctx.db.query("appointments").collect();

    if (args.startDate && args.endDate) {
      const startDate = new Date(args.startDate);
      const endDate = new Date(args.endDate);
      
      appointments = appointments.filter(appointment => {
        const appointmentDate = new Date(appointment.appointment_date);
        return appointmentDate >= startDate && appointmentDate <= endDate;
      });
    }

    const stats = {
      total: appointments.length,
      scheduled: appointments.filter(a => a.status === "scheduled").length,
      confirmed: appointments.filter(a => a.status === "confirmed").length,
      completed: appointments.filter(a => a.status === "completed").length,
      cancelled: appointments.filter(a => a.status === "cancelled").length,
      noShow: appointments.filter(a => a.status === "no-show").length,
    };

    return stats;
  },
});
