import { ToolCard } from "@/lib/llm/claude.client";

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
