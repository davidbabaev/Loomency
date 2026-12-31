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
        // _ in _input means: I receive it but i don't use it.
    }, 
    { //item 2: escalate the conversation status to human
        card: escalateToHumanCard,
        run: (input, context) => escalateToHuman(input, context)
    }
];

export const toolCards = tools.map((tool) => tool.card);