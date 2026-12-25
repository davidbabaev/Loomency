// repository - the storekeeper 

import {db} from "@/lib/db"
import {conversations, ConversationStatus} from "@/lib/db/schema"
import { eq, and } from "drizzle-orm"

export async function getAllConversations(business_id: number) {
    return await db
        .select()
        .from(conversations)
        .where(eq(conversations.business_id, business_id))
}

export async function getConversationByIdRepo(
    conversationId: number,
    business_id: number
){
    const result = await db
        .select()
        .from(conversations)
        .where(and(
            eq(conversations.business_id, business_id),
            eq(conversations.conversation_id, conversationId)
        ))
        .limit(1)
    return result[0];
}

export async function insertConversation(
    data: typeof conversations.$inferInsert
) {
    const result = await db
        .insert(conversations)
        .values(data)
        .returning();
    return result[0];
}

export async function updateConversationStatusRepo(
    conversationId: number,
    business_id: number, 
    status: ConversationStatus
){
    const result = await db
        .update(conversations)
        .set({status})
        .where(and(
            eq(conversations.business_id, business_id),
            eq(conversations.conversation_id, conversationId)
        ))
        .returning();
    
    // returning gives back an array. so we need to use result[0] 
    return result[0]
}