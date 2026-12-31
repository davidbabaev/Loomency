import { ToolCard } from "@/lib/llm/claude.client";
import z from "zod";
import { ToolContext } from "./tool-context";
import { AppError, NotFoundError } from "@/lib/errors";
import { updateConversationStatusRepo } from "@/lib/repositories/conversations.repository";

export const escalateToHumanCard: ToolCard = {
    name: 'escalate_to_human',
    description:
        "Hands this conversation over to a human employee of the business. After this, you stop replying and a person answers the customer here. " +
        "Use it when the customer asks to talk to a person, is clearly upset or complaining, or asks for something only staff can decide, such as a discount, a refund or a reservation. " +
        "If you just don't know an answer, don't use it right away: first offer to pass the question to the team, and use it only if the customer says yes.",
    input_schema: {
        type: 'object',
        properties: {
            reason: {
                type: 'string',
                description: 'Why you are handing over, in one short sentence. Example: Customer is upset about waiting 2 hours and asks for a person.'
            },
            summary: {
                type: 'string',
                description: 'A short summary of the conversation so far, so the employee can continue without reading everything.'
            },
        },
        required: ['reason', 'summary'],
    }
}

const EscalateInputSchema = z.object({
    reason: z.string().trim().min(1).max(500),
    summary: z.string().trim().min(1).max(2000)
});

export async function escalateToHuman(input: unknown ,context: ToolContext,) : Promise<string> {
    
    const parsed = EscalateInputSchema.safeParse(input); 

    if(!parsed.success){
        throw new AppError('Invalid input: send a short reason and summary', 400);
    }

    const update = await updateConversationStatusRepo(
        context.conversationId,
        context.businessId,
        "human"
    );

    if(!update){
        throw new NotFoundError('Conversation not found')
    }

    return JSON.stringify({
        escalated: true,
        reason: parsed.data.reason,
        summary: parsed.data.summary
    });
}