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

### Chat layout, grouping and test-mode line (16b, second pass)
- Page scroll: the root `<body>` went from `min-h-full flex flex-col` to `flex h-dvh
  flex-col`, and the top bar got `shrink-0`. The chat page already used
  `flex-1 min-h-0` all the way down, but with `min-h-full` the body could grow past the
  viewport, so the whole page scrolled. A definite body height (`h-dvh`, the dynamic
  viewport unit, so mobile browser chrome does not hide the composer) makes `flex-1`
  resolve and the only scrollable box left is the message list.
  No `overflow-hidden` on the body: the other pages (home, login, signup, dashboard)
  are plain documents taller than the viewport and must keep scrolling normally.
- Grouping is computed in the server page, not in the bubble: `messages[index - 1]`
  gives the previous sender, so `isFirstOfGroup` is just a comparison. The bubble takes a
  `showLabel` prop instead of deciding for itself — it renders one message and cannot see
  its neighbours.
- Gaps moved from `space-y-3` on the `<ul>` onto each `<li>`: `mt-3` before a new group,
  `mt-0.5` inside a group, nothing on the first message. `space-y-*` cannot vary per item.
- The streaming bubble passes `showLabel` (always true): the agent only replies when the
  last message is from the customer, so a streamed reply always starts a new group.
- The test-mode line sits in the composer bar above the form, under the error slot, so an
  error never pushes it away from the input.
- Still not verified in a browser: the conversation page needs a logged-in employee and
  this environment has no browser tool. Verified instead that the page renders
  server-side (it redirects to /login, so the module compiles and runs), that the new
  body class is in the served HTML, and that tsc + lint pass.
- Follow-up from the code review: `app/login/page.tsx` and `app/signup/page.tsx` wrapped
  their form in `flex min-h-full flex-col justify-center`. With the old auto-height body
  that percentage min-height resolved to nothing; with `h-dvh` it became a real 100dvh
  box *inside* a body that also holds the top bar, which would have added about a
  header's worth of dead scroll and pushed the form off centre. Both now use `flex-1`,
  so they centre in the space left under the top bar instead.
