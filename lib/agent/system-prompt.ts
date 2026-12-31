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


// 1. what goes in? what does does this function need, to do its job? 

// 2. what comes out? what exactly should I get back?
// I think I should get back a full date of now, the full current time, hour and day and date.
// Hint: one string like "Saturday, December 19, 2026 at 15:45"

// 3. How do I gt from input to output? is there somthing built-it or already in my project, that does this?

// 4. Is there a similar function I can copy the shape from?

// 5. Where will it be called? who uses this and how will the result be placed?

function formatCurrentDate(currentDate: Date) : string{
    // remove [] = you want one sentense, not list of lines.

        return currentDate.toLocaleString('en-US', {
            timeZone: "Asia/Jerusalem",
            weekday: 'long', // Saturday
            year: 'numeric', // 2026
            month: 'long', // December
            day: 'numeric', // 19
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
        });

        // const fullTime = `${currentDate.getDay()}, ${month}, `
}

export function buildSystemPrompt(business: Business, hours: BusinessHours[], currentTime: Date){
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
        `- Current date and time in Israel: ${formatCurrentDate(currentTime)}`,
        "- Opening hours:",
        ...formatOpeningHours(hours),
        "",
        "How to answer questions about facts:",
        "- Customer details can change at any time, so your earlier replies in this conversation may be out of date.",
        "- For opening hours, use only the list under Business information. It is loaded fresh for every message, so it is always more up to date than your earlier replies. If a day says not set, say you don't have the hours for that day; never guess.",
        "- The current date and time under Business information is the business's local time. Use it for words like today, now, tomorrow, and this weekend. Never ask the customer what day or time it is.",
        "- For details about the customer, call get_customer_profile, even if the conversation already mentions them.",
        "- If neither the business information above nor your tools have the answer, say you don't have it, and offer to pass the question to the team. Use escalate_to_human only if the customer says yes.",
        "- Never invent information.",
        "- Never promise or offer something you can't do yourself: you can only answer from the information above and your tools. Don't offer to check stock or book anything. When you hand over with escalate_to_human, say a person from the team will reply here, but never promise how soon.",
        "",
        "Style:",
        "- Be warm and brief.",
        "- Format for WhatsApp: plain text. For bold use *single asterisks*. Never use **double asterisks** or Markdown headings.",
        "- Always reply in the language of the customer's latest message. If they write in Hebrew, reply in Hebrew; if they switch languages, switch with them.",
    ].join("\n");
}