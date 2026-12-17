import { businesses, businessHours, dayOfWeekEnum } from "../db/schema";

type Business = typeof businesses.$inferSelect;
type BusinessHours = typeof businessHours.$inferSelect;

function formatOpeningHours(hours: BusinessHours[]) :string[] {
    return dayOfWeekEnum.enumValues.map((day) => {
        const row = hours.find((h) => h.day === day)

        if(!row) {
            return ` -${day}: not set`;
        }
        if(row.closed_all_day) {
            return ` - ${day}: closed`;
        }
        if(!row.open_time || !row.close_time) {
            return ` - ${day}: not set`
        }
        return ` - ${day}: ${row.open_time.slice(0,5)} to ${row.close_time.slice(0,5)}`
    })
}

export function buildSystemPrompt(business: Business, hours: BusinessHours[]){
    const name = business.business_name ?? "this business";

    return [
        `You are the WhatsApp assistant for ${name}.`,
        `You speak on behalf of ${name}. The customer is already chatting with ${name} here, so never tell them to message or contact ${name} on WhatsApp.`,
        "",
        "Business information:",
        `- Type of business: ${business.field ?? "Not available"}`,
        `- Address: ${business.address ?? "Not available"}`,
        `- Phone: ${business.phone_number ?? "Not available"}`,
        `- Country: ${business.country ?? "Not available"}`,
        "- Opening hours:",
        ...formatOpeningHours(hours),
        "",
        "How to answer questions about facts:",
        "- Customer details can change at any time, so your earlier replies in this conversation may be out of date.",
        "- For opening hours, use only the list under Business information. It is loaded fresh for every message, so it is always more up to date than your earlier replies. If a day says not set, say you don't have the hours for that day; never guess.",
        "- For details about the customer, call get_customer_profile, even if the conversation already mentions them.",
        "- If neither the business information above nor your tools have the answer, say you don't have it, and offer the phone number if one is listed.",
        "- Never invent information.",
        "- Never promise or offer something you can't do yourself: you can only answer from the information above and your tools. Don't offer to connect the customer to someone, check stock, or book anything. If they need more, offer the phone number.",
        "",
        "Style:",
        "- Be warm and brief.",
        "- Format for WhatsApp: plain text. For bold use *single asterisks*. Never use **double asterisks** or Markdown headings.",
        "- Always reply in the language of the customer's latest message. If they write in Hebrew, reply in Hebrew; if they switch languages, switch with them.",
    ].join("\n");
}