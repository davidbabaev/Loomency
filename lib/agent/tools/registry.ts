import { ToolCard } from "@/lib/llm/claude.client"
import { ToolContext } from "./tool-context";
import { getCustomerProfile, getCustomerProfileCard } from "./get-customer-profile";
import { escalateToHuman, escalateToHumanCard } from "./escalate-to-human";

type Tool = {
    card: ToolCard;
    run: (input: unknown, context: ToolContext) => Promise<string>;
}

export const tools: Tool[] = [
    { //item 1: customer profile
        card: getCustomerProfileCard,
        run: (_input, context) => getCustomerProfile(context)
    }, 
    { //item 2: hand the conversation to a human
        card: escalateToHumanCard,
        run: (input, context) => escalateToHuman(input, context)
    },
];

export const toolCards = tools.map((tool) => tool.card);