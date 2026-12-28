import { toChatMessages } from "../agent/history";
import { buildSystemPrompt } from "../agent/system-prompt";
import { toolCards } from "../agent/tools/registry";
import { runTool } from "../agent/tools/run-tool";
import { ToolContext } from "../agent/tools/tool-context";
import { AppError, ConflictError, ForbiddenError, NotFoundError } from "../errors";
import { callClaude, ChatMessage, ContentBlock } from "../llm/claude.client";
import { createAgentRunRepo, createToolCallRepo, updateAgentRunRepo } from "../repositories/agent-runs.repository";
import { getBusinessHoursRepo } from "../repositories/business-hours.repository";
import { getBusinessById } from "../repositories/businesses.repository";
import { getConversationByIdRepo } from "../repositories/conversations.repository";
import { getEmployeeByUserId } from "../repositories/employees.repository";
import { createMessageRepo, getRecentMessagesRepo } from "../repositories/messages.repository";

const MAX_ROUNDS = 5;
const HISTORY_LIMIT = 20;
const FALLBACK_REPLY = "Sorry, I'm having trouble right now. A team member will get back to you shortly.";

type AgentResult = {
    reply: string;
    rounds: number;
    inputTokens: number;
    outputTokens: number;
    stopReason: string | null;
    usedFallback: boolean; 
};

export async function runAgentLoop(
    systemPrompt: string,
    messages: ChatMessage[],
    context: ToolContext,
    runId: number,
    onText?: (text: string) => void,
) : Promise<AgentResult> {

    let inputTokens = 0;
    let outputTokens = 0;
    let stopReason: string | null = null;


    for(let round = 1; round <= MAX_ROUNDS; round++) {
        const result = await callClaude(
            systemPrompt, 
            messages, 
            toolCards,
            onText,
        );

        inputTokens += result.inputTokens;
        outputTokens += result.outputTokens;
        stopReason = result.stopReason;

        if(result.stopReason !== "tool_use"){
            if(result.stopReason === "end_turn" && result.text.trim() !== ""){
                return {
                    reply: result.text,
                    rounds: round,
                    inputTokens,
                    outputTokens,
                    stopReason,
                    usedFallback: false,
                };
            }
            
            console.log("Agent gave an unusable answer:", result.stopReason);
            return {
                reply: FALLBACK_REPLY,
                rounds: round,
                inputTokens,
                outputTokens,
                stopReason,
                usedFallback: true,
            };
        }

        messages.push({role: "assistant", content: result.content});
        const toolResults: ContentBlock[] = [];

        for(const block of result.content){
            if(block.type === "tool_use"){
                const toolResult = await runTool(
                    block.name,
                    block.id,
                    block.input,
                    context
                );
                toolResults.push(toolResult);

                if(toolResult.type === "tool_result"){
                    await createToolCallRepo({
                        run_id: runId,
                        business_id: context.businessId,
                        tool_name: block.name,
                        tool_use_id: block.id,
                        result: toolResult.content,
                        is_error: toolResult.is_error ?? false,
                    });
                }
            }
        }
        messages.push({role: "user", content: toolResults});
    }

    return {
        reply: FALLBACK_REPLY,
        rounds: MAX_ROUNDS,
        inputTokens,
        outputTokens,
        stopReason,
        usedFallback: true,
    };
}

export async function runAgent(
    conversationId: number, 
    businessId: number,
    onText?: (text: string) => void,
): Promise<string> {
    const conversation = await getConversationByIdRepo(conversationId, businessId);
    if(!conversation) {
        throw new NotFoundError("Conversation not found");
    }
    if(!conversation.customer_id){
        throw new AppError("Conversation has no customer", 400)
    }

    if(conversation.status === "human"){
        throw new ConflictError("A person from the team is handling this conversation");
    }

    const business = await getBusinessById(businessId);
    if(!business){
        throw new NotFoundError("Business not found");
    }
    const hours = await getBusinessHoursRepo(businessId)
    const currentTime = new Date();

    const recentRows = await getRecentMessagesRepo(
        conversationId,
        businessId,
        HISTORY_LIMIT
    );
    const firstCustomerIndex = recentRows.findIndex((row) => row.sender_type === "customer");
    //  instead of returning the item, it returns its position (0, 1, 2…)
    
    const rows = firstCustomerIndex === -1 ? [] : recentRows.slice(firstCustomerIndex);

    const messages = toChatMessages(rows);
    if(messages.length === 0) {
        throw new AppError("Conversation has no messages", 400);
    }

    const lastRow = rows[rows.length - 1];
    if(lastRow.sender_type !== "customer") {
        throw new ConflictError("Nothing to reply to: the last message is not from the customer");
    }

    const systemPrompt = buildSystemPrompt(business, hours, currentTime);
    // console.log("SYSTEM PROMPT:\n", systemPrompt);
    
    const context = {businessId, customerId: conversation.customer_id, conversationId};


    const run = await createAgentRunRepo({
        business_id: businessId,
        conversation_id: conversationId,
        started_at: new Date(),
    });

    let result;
    try{
        result = await runAgentLoop(
            systemPrompt, 
            messages, 
            context, 
            run.run_id,
            onText,
        );
    }
    catch(error){
        await updateAgentRunRepo(run.run_id, businessId, {
            error_message: error instanceof Error ? error.message : "Unknown error",
            finished_at: new Date(),
        });
        throw error;
    }

    await updateAgentRunRepo(run.run_id, businessId, {
        rounds: result.rounds,
        input_tokens: result.inputTokens,
        output_tokens: result.outputTokens,
        stop_reason: result.stopReason,
        used_fallback: result.usedFallback,
        finished_at: new Date(),
    });
    
    await createMessageRepo({
        conversation_id: conversationId,
        business_id: businessId,
        message_text: result.reply,
        sender_type: "agent",
    });

    return result.reply;
}

export async function runAgentForUser(
    userId: string, 
    conversationId: number,
    onText?: (text: string) => void
) : Promise<string> {
    const employee = await getEmployeeByUserId(userId);
    if(!employee){
        throw new ForbiddenError("Access denied");
    }  

    return await runAgent(conversationId, employee.business_id, onText);
    // It finds the logged-in user’s employee row, takes their business_id from it, and runs the agent for that business. If the user isn’t an employee, it returns 403.
}