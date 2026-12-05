# Autopilot — Today

Tasks being worked on now. A task is removed only when it's finished. Git keeps the history.

## Tasks

<!-- DECISIONS LOG (written by the agent during the run) -->

### Style the conversation page as a real chat (16b) — branch ai/feat-chat-bubbles
- Added a third file, `message-bubble.tsx`, next to page.tsx and chat-box.tsx. The saved
  messages (server) and the streaming reply (client) both render it, so the two bubbles
  cannot drift apart. The task named two files; one shared bubble was the only way to
  guarantee "nothing jumps" without duplicating the classes.
- The server-rendered message list is passed into ChatBox as `children` (the slot pattern
  in node_modules/next/dist/docs/01-app/01-getting-started/05-server-and-client-components.md).
  That lets the transcript and the streaming bubble share one scroll box with the composer
  pinned under it. Data fetching stays in the server page; no logic was touched.
- Colors: customer = zinc-800 on the left, agent = indigo-600 (the app's accent) on the
  right, employee = emerald-700 on the right.
- Time is built with padStart from the Date's own hours/minutes instead of
  toLocaleTimeString, so the server-rendered output does not depend on a locale.
  created_at is nullable in the schema, so the time can be empty; the time line keeps a
  min-height so the bubble does not change height when the saved message replaces the
  streamed one.
- Added an empty state ("No messages yet.") for a conversation with no messages.
- Auto-scroll is a useEffect that sets scrollTop = scrollHeight on the scroll box, re-run
  when the saved messages or the streamed reply change.
- Not verified in a browser: the page needs a logged-in employee and there is no browser
  tool or test login available in this environment.
