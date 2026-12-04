# Autopilot — Today

Tasks being worked on now. A task is removed only when it's finished. Git keeps the history.

## Tasks

### Style the conversation page as a real chat (16b)
- What: Make /dashboard/conversations/[id] look like a messaging app. Files: app/dashboard/conversations/[id]/page.tsx and chat-box.tsx. Layout and styling only.
- Decisions:
  - Customer messages: left-aligned bubbles. Agent and employee messages: right-aligned bubbles, with different colors for agent and employee. Keep a small sender label.
  - The live streaming reply uses the same bubble style as a saved agent message, so nothing jumps when the saved message replaces it.
  - Show each message's time (created_at) small and muted, as HH:MM.
  - Auto-scroll to the newest message when the page loads and while the reply streams.
  - The input and Send button stay at the bottom of the chat area.
  - Tailwind only, matching the existing dark style. No new packages.
  - Do NOT change any logic: handleSend, streamAgentReply, handleEvent, the server action and the stream route must stay exactly as they are.
- Done when:
  - The page reads like a chat: customer left, agent and employee right, readable at about 390px and 1280px wide.
  - Sending a message still works end to end: it appears, the reply streams into an agent bubble, then the saved message replaces it with no jump or duplicate.
  - npx tsc --noEmit and npm run lint pass.
- Type: visual

<!-- DECISIONS LOG (written by the agent during the run) -->