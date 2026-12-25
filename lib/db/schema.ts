import { sql } from "drizzle-orm";
import { integer, text, pgTable, timestamp, unique, pgEnum, check, boolean, time } from "drizzle-orm/pg-core";

export const senderTypeEnum = pgEnum('sender_type', ['customer', 'employee', 'agent']);
export const roleTypeEnum = pgEnum('role', ['admin', 'member']);
export const invitationStatusEnum = pgEnum('invitation_status', ['pending', 'accepted', 'revoked']);
export const dayOfWeekEnum = pgEnum('day_of_week', [
    'sunday',
    'monday',
    'tuesday',
    'wednesday',
    'thursday',
    'friday',
    'saturday',
]);
export const conversationStatusEnum = pgEnum('conversation_status', ['agent', 'human'])


export type DayOfWeek = (typeof dayOfWeekEnum.enumValues)[number];
export type ConversationStatus = (typeof conversationStatusEnum.enumValues)[number];
// typeof means "give me the TypeScript type of this value," not the value itself,. the type of that list is "an array that holds exactly 'agent' and 'human"

export const businesses = pgTable("businesses", {
    business_id: integer().primaryKey().generatedAlwaysAsIdentity(),
    business_name: text(),
    country: text(),
    address: text(),
    field: text(),
    phone_number: text(),
    created_at: timestamp().defaultNow(),
});

export const customers = pgTable("customers", {
    customer_id: integer().primaryKey().generatedAlwaysAsIdentity(),
    business_id: integer().references(() => businesses.business_id).notNull(),
    customer_name: text(),
    customer_lastname: text(),
    phone_number: text(),
    created_at: timestamp().defaultNow(),
})

export const employees = pgTable("employees", {
    user_id_betterauth: text(),
    employee_id: integer().primaryKey().generatedAlwaysAsIdentity(),
    business_id: integer().references(() => businesses.business_id).notNull(),
    created_at: timestamp().defaultNow(),
    role: roleTypeEnum().notNull().default('member')
},
    (table) => [
        unique().on(table.user_id_betterauth, table.business_id)
    ] 
)

export const conversations = pgTable("conversations", {
    customer_id: integer().references(() => customers.customer_id),
    business_id: integer().references(() => businesses.business_id).notNull(),
    conversation_id: integer().primaryKey().generatedAlwaysAsIdentity(),
    created_at: timestamp().defaultNow(),
    status: conversationStatusEnum().notNull().default('agent'),
})

export const messages = pgTable("messages", {
    conversation_id: integer().references(() => conversations.conversation_id).notNull(),
    business_id: integer().references(() => businesses.business_id).notNull(),
    message_text: text(),
    message_media_url: text(),
    message_media_type: text(),
    message_id: integer().primaryKey().generatedAlwaysAsIdentity(),
    sender_type: senderTypeEnum().notNull(),
    sender_customer_id: integer().references(() => customers.customer_id),
    sender_employee_id: integer().references(() => employees.employee_id),
    created_at: timestamp().defaultNow(),
}, (table) => [
    check(
        "sender_matches_type",
        sql`
            (${table.sender_type} = 'customer' AND ${table.sender_customer_id} IS NOT NULL AND ${table.sender_employee_id} IS NULL)
            OR (${table.sender_type} = 'employee' AND ${table.sender_employee_id} IS NOT NULL AND ${table.sender_customer_id} IS NULL)
            OR (${table.sender_type} = 'agent' AND ${table.sender_customer_id} IS NULL AND ${table.sender_employee_id} IS NULL)
        `
    )
]);

export const invitations = pgTable("invitations", {
    invitation_id: integer().primaryKey().generatedAlwaysAsIdentity(),
    email: text().notNull(),
    business_id: integer().references(() => businesses.business_id).notNull(),
    role: roleTypeEnum().notNull(),
    token_hash: text().notNull().unique(),
    status: invitationStatusEnum().notNull().default('pending'),
    expires_at: timestamp().notNull(),
    invited_by_employee_id: integer().references(() => employees.employee_id),
    created_at: timestamp().defaultNow(),
    accepted_at: timestamp(),
});

export const agentRuns = pgTable ("agent_runs", {
    run_id: integer().primaryKey().generatedAlwaysAsIdentity(),
    business_id: integer().references(() => businesses.business_id).notNull(),
    conversation_id: integer().references(() => conversations.conversation_id).notNull(),
    rounds: integer().notNull().default(0),
    input_tokens: integer().notNull().default(0),
    output_tokens: integer().notNull().default(0),
    stop_reason: text(),
    used_fallback: boolean().notNull().default(false),
    error_message: text(),
    started_at: timestamp().defaultNow(),
    finished_at: timestamp(),
});

export const toolCalls = pgTable("tool_calls", {
    tool_call_id: integer().primaryKey().generatedAlwaysAsIdentity(),
    run_id: integer().references(() => agentRuns.run_id).notNull(),
    tool_use_id: text().notNull(),
    result: text(),
    business_id: integer().references(() => businesses.business_id).notNull(),
    tool_name: text(),
    is_error: boolean().notNull().default(false),
    created_at: timestamp().defaultNow(),
});

export const businessHours = pgTable("business_hours",{
    business_hours_id: integer().primaryKey().generatedAlwaysAsIdentity(),
    business_id: integer().references(() => businesses.business_id).notNull(),
    day: dayOfWeekEnum().notNull(),
    closed_all_day: boolean().notNull().default(false),
    open_time: time(),
    close_time: time(),
},
    (table) => [
        unique().on(table.business_id, table.day),
        check(
            "hours_match_closed",
            sql`
                (${table.closed_all_day} = true AND ${table.open_time} IS NULL AND ${table.close_time} IS NULL) OR (${table.closed_all_day} = false AND ${table.open_time} IS NOT NULL AND ${table.close_time} IS NOT NULL)
            `
        )
    ]
)