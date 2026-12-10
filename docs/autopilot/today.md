# Autopilot — Today

Tasks being worked on now. A task is removed only when it's finished. Git keeps the history.

## Tasks

### Polish the chat box UI
- What: Two small UI fixes on the chat page (app/dashboard/conversations/[id]/chat-box.tsx, and a global style if the scrollbar needs one):
  1. The message list's scrollbar matches the theme in dark and light mode, and is thin and subtle, like WhatsApp Web.
  2. The Send button is disabled while the message box is empty or contains only spaces.
- Decisions:
  - Scrollbar: thin (about 6px); the thumb is semi-transparent gray, a bit stronger on hover; no visible track (transparent background). It must work in Chrome and Firefox.
  - Scrollbar colors follow the theme: light gray thumb in dark mode, dark gray thumb in light mode.
  - Only the chat's message list gets this scrollbar; other pages keep the browser default.
  - Send is disabled when input.trim() is empty, and also while the agent is running (as it is today).
  - Disabled look: the same as the existing disabled state (opacity-50), plus a "not-allowed" cursor.
  - Pressing Enter in an empty box must not send either.
  - Do NOT remove or change the server-side check in actions.ts: the server must still reject empty messages.
  - Do NOT change handleSend, streamAgentReply, handleEvent or the stream route.
- Done when:
  - In dark mode and light mode, the chat scrollbar is thin, subtle and readable; other pages are unchanged.
  - With an empty box, or only spaces: the button looks disabled, can't be clicked, and Enter does nothing.
  - Typing one real character enables the button; sending still works end to end.
  - npx tsc --noEmit and npm run lint pass.
- Type: visual

<!-- DECISIONS LOG (written by the agent during the run) -->
