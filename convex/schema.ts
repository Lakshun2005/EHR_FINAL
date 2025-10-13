import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // User profiles - canonical user table linked to Clerk
  profiles: defineTable({
    tokenIdentifier: v.string(),
    first_name: v.string(),
    last_name: v.string(),
    email: v.string(),
    avatar_url: v.optional(v.string()),
    role_id: v.id("roles"),
    status: v.string(), // active, inactive, suspended
    phone_number: v.optional(v.string()),
    department: v.optional(v.string()),
    specialization: v.optional(v.string()),
    license_number: v.optional(v.string()),
    created_at: v.string(),
    updated_at: v.string(),
  }).index("by_token_identifier", ["tokenIdentifier"]),

  // Roles for role-based access control
  roles: defineTable({
    name: v.string(), // admin, doctor, nurse, receptionist
    permissions: v.array(v.string()),
    description: v.optional(v.string()),
    created_at: v.string(),
  }),

  // Patients
  patients: defineTable({
    medical_record_number: v.string(),
    first_name: v.string(),
    last_name: v.string(),
    date_of_birth: v.string(),
    gender: v.string(),
    phone_number: v.optional(v.string()),
    email_address: v.optional(v.string()),
    address: v.optional(v.string()),
    emergency_contact_name: v.optional(v.string()),
    emergency_contact_phone: v.optional(v.string()),
    insurance_provider: v.optional(v.string()),
    insurance_number: v.optional(v.string()),
    last_visit_date: v.optional(v.string()),
    status: v.string(), // active, inactive, deceased
    risk_level: v.string(), // low, medium, high
    allergies: v.optional(v.array(v.string())),
    chronic_conditions: v.optional(v.array(v.string())),
    created_at: v.string(),
    updated_at: v.string(),
  }).index("by_mrn", ["medical_record_number"]),

  // Appointments
  appointments: defineTable({
    patient_id: v.id("patients"),
    provider_id: v.id("profiles"),
    appointment_date: v.string(),
    appointment_time: v.string(),
    duration_minutes: v.number(),
    appointment_type: v.string(), // consultation, follow-up, procedure
    status: v.string(), // scheduled, confirmed, in-progress, completed, cancelled, no-show
    reason: v.optional(v.string()),
    notes: v.optional(v.string()),
    room_number: v.optional(v.string()),
    created_at: v.string(),
    updated_at: v.string(),
  }).index("by_patient", ["patient_id"])
    .index("by_provider", ["provider_id"])
    .index("by_date", ["appointment_date"]),

  // Medical History
  medical_history: defineTable({
    patient_id: v.id("patients"),
    record_type: v.string(), // diagnosis, procedure, medication, lab_result, imaging
    title: v.string(),
    description: v.string(),
    date_recorded: v.string(),
    provider_id: v.id("profiles"),
    status: v.string(), // active, resolved, chronic
    severity: v.optional(v.string()), // mild, moderate, severe
    category: v.optional(v.string()),
    created_at: v.string(),
    updated_at: v.string(),
  }).index("by_patient", ["patient_id"])
    .index("by_type", ["record_type"]),

  // Clinical Notes
  clinical_notes: defineTable({
    patient_id: v.id("patients"),
    provider_id: v.id("profiles"),
    note_type: v.string(), // progress_note, consultation, discharge_summary
    title: v.string(),
    content: v.string(),
    template_id: v.optional(v.id("note_templates")),
    is_ai_generated: v.boolean(),
    ai_confidence: v.optional(v.number()),
    date_created: v.string(),
    date_modified: v.string(),
    status: v.string(), // draft, finalized, signed
    created_at: v.string(),
    updated_at: v.string(),
  }).index("by_patient", ["patient_id"])
    .index("by_provider", ["provider_id"])
    .index("by_type", ["note_type"]),

  // Note Templates
  note_templates: defineTable({
    name: v.string(),
    description: v.optional(v.string()),
    template_content: v.string(),
    category: v.string(),
    is_active: v.boolean(),
    created_by: v.id("profiles"),
    created_at: v.string(),
    updated_at: v.string(),
  }),

  // AI Assessments
  ai_assessments: defineTable({
    patient_id: v.id("patients"),
    provider_id: v.id("profiles"),
    assessment_type: v.string(), // clinical_assessment, drug_interaction, risk_prediction
    input_data: v.string(), // JSON string of input parameters
    ai_model: v.string(),
    confidence_score: v.number(),
    results: v.string(), // JSON string of structured results
    recommendations: v.optional(v.string()),
    status: v.string(), // pending, completed, failed
    created_at: v.string(),
    completed_at: v.optional(v.string()),
  }).index("by_patient", ["patient_id"])
    .index("by_type", ["assessment_type"]),

  // AI Tasks
  ai_tasks: defineTable({
    patient_id: v.optional(v.id("patients")),
    provider_id: v.id("profiles"),
    task_type: v.string(), // generate_note, clinical_assessment, drug_check
    input_data: v.string(),
    status: v.string(), // pending, in_progress, completed, failed
    result: v.optional(v.string()),
    error_message: v.optional(v.string()),
    created_at: v.string(),
    started_at: v.optional(v.string()),
    completed_at: v.optional(v.string()),
  }).index("by_provider", ["provider_id"])
    .index("by_status", ["status"]),

  // Messages
  messages: defineTable({
    conversation_id: v.id("conversations"),
    sender_id: v.id("profiles"),
    content: v.string(),
    message_type: v.string(), // text, file, image
    file_url: v.optional(v.string()),
    is_read: v.boolean(),
    created_at: v.string(),
  }).index("by_conversation", ["conversation_id"])
    .index("by_sender", ["sender_id"]),

  // Conversations
  conversations: defineTable({
    title: v.string(),
    conversation_type: v.string(), // direct, group, patient_related
    patient_id: v.optional(v.id("patients")),
    created_by: v.id("profiles"),
    last_message_at: v.optional(v.string()),
    created_at: v.string(),
    updated_at: v.string(),
  }).index("by_creator", ["created_by"])
    .index("by_patient", ["patient_id"]),

  // Conversation Participants
  conversation_participants: defineTable({
    conversation_id: v.id("conversations"),
    user_id: v.id("profiles"),
    role: v.string(), // participant, admin
    joined_at: v.string(),
    last_read_at: v.optional(v.string()),
  }).index("by_conversation", ["conversation_id"])
    .index("by_user", ["user_id"]),

  // Tasks
  tasks: defineTable({
    title: v.string(),
    description: v.optional(v.string()),
    assigned_to: v.id("profiles"),
    created_by: v.id("profiles"),
    patient_id: v.optional(v.id("patients")),
    priority: v.string(), // low, medium, high, urgent
    status: v.string(), // pending, in_progress, completed, cancelled
    due_date: v.optional(v.string()),
    category: v.string(),
    created_at: v.string(),
    updated_at: v.string(),
    completed_at: v.optional(v.string()),
  }).index("by_assignee", ["assigned_to"])
    .index("by_creator", ["created_by"])
    .index("by_status", ["status"]),

  // Notifications
  notifications: defineTable({
    user_id: v.id("profiles"),
    title: v.string(),
    message: v.string(),
    type: v.string(), // info, warning, error, success
    is_read: v.boolean(),
    action_url: v.optional(v.string()),
    related_entity_type: v.optional(v.string()),
    related_entity_id: v.optional(v.string()),
    created_at: v.string(),
  }).index("by_user", ["user_id"])
    .index("by_read_status", ["is_read"]),

  // User Settings
  user_settings: defineTable({
    user_id: v.id("profiles"),
    theme: v.string(), // light, dark, system
    language: v.string(),
    timezone: v.string(),
    email_notifications: v.boolean(),
    push_notifications: v.boolean(),
    dashboard_layout: v.optional(v.string()),
    created_at: v.string(),
    updated_at: v.string(),
  }).index("by_user", ["user_id"]),

  // Invitations
  invitations: defineTable({
    email: v.string(),
    role_id: v.id("roles"),
    invited_by: v.id("profiles"),
    status: v.string(), // pending, accepted, expired, cancelled
    token: v.string(),
    expires_at: v.string(),
    created_at: v.string(),
    accepted_at: v.optional(v.string()),
  }).index("by_email", ["email"])
    .index("by_token", ["token"])
    .index("by_status", ["status"]),

  // Workflows
  workflows: defineTable({
    name: v.string(),
    description: v.optional(v.string()),
    trigger_type: v.string(), // manual, scheduled, event_based
    trigger_config: v.string(), // JSON configuration
    steps: v.string(), // JSON array of workflow steps
    is_active: v.boolean(),
    created_by: v.id("profiles"),
    created_at: v.string(),
    updated_at: v.string(),
  }).index("by_creator", ["created_by"])
    .index("by_status", ["is_active"]),

  // Workflow Runs
  workflow_runs: defineTable({
    workflow_id: v.id("workflows"),
    triggered_by: v.id("profiles"),
    status: v.string(), // running, completed, failed, cancelled
    input_data: v.optional(v.string()),
    output_data: v.optional(v.string()),
    error_message: v.optional(v.string()),
    started_at: v.string(),
    completed_at: v.optional(v.string()),
  }).index("by_workflow", ["workflow_id"])
    .index("by_status", ["status"]),

  // Files
  files: defineTable({
    patient_id: v.id("patients"),
    uploaded_by: v.id("profiles"),
    file_name: v.string(),
    file_size: v.number(),
    file_type: v.string(),
    storage_id: v.string(),
    document_type: v.string(), // lab_result, imaging, report, etc.
    description: v.optional(v.string()),
    upload_date: v.int64(),
    created_at: v.int64(),
  }).index("by_patient", ["patient_id"])
    .index("by_uploader", ["uploaded_by"])
    .index("by_document_type", ["document_type"]),
});
