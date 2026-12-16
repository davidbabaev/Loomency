# Loomency map

One page to look things up. When you ask "which layer?" or "which file?", the answer is here.

## 1. The layers

Each layer calls only the one below it. Arrows never go back up.

| Layer | Folder | Its job | Rule |
|---|---|---|---|
| Page / UI | `app/dashboard/...` (`page.tsx`, `*.tsx`) | Shows things, takes input | Never touches the database |
| Route / Server Action | `app/api/.../route.ts`, `actions.ts` | Entry point: checks login, reads the request, calls a service | Thin. No business logic |
| Validation | `lib/validations/*.schema.ts` | Zod rules for incoming data | Checks input before it goes deeper |
| Service | `lib/services/*.service.ts` | The logic: decides what happens, calls repositories and other helpers | The "manager" in the middle |
| Repository | `lib/repositories/*.repository.ts` | Reads and writes the database | The ONLY layer that uses `db`. Always filters by `business_id` |
| Database | `lib/db/schema.ts` | Describes the tables (Drizzle) | The tables live in Neon |

The agent has its own helpers, called by `agent.service.ts`:

| Folder | Its job |
|---|---|
| `lib/agent/system-prompt.ts` | Turns the business row and its hours into the prompt text. Pure function, never touches `db` |
| `lib/agent/history.ts` | Turns `messages` rows into Claude's message format |
| `lib/agent/tools/` | The tools: `registry.ts` (the menu Claude sees), `run-tool.ts` (runs the one Claude asked for), one file per tool |
| `lib/llm/claude.client.ts` | The ONLY file that talks to Claude (`callClaude`) |

## 2. The journey of one test message

You type "Are you open on Saturday?" on the chat page and press Send.

1. **`chat-box.tsx`** (browser) calls the Server Action `sendTestMessage`.
2. **`actions.ts`** checks login, validates with Zod, calls `createTestCustomerMessage`.
3. **`messages.service.ts`** → **`messages.repository.ts`** saves the customer's message in `messages`.
4. Back in **`chat-box.tsx`**: it calls `fetch("/api/conversations/7/agent/stream")`.
5. **`agent/stream/route.ts`** checks login, opens the stream, calls `runAgentForUser`.
6. **`agent.service.ts` → `runAgentForUser`**: finds the employee's `business_id`, calls `runAgent`.
7. **`runAgent`** gathers everything (all through repositories):
   - the conversation (`conversations.repository`)
   - the business row (`businesses.repository`)
   - the opening hours (`business-hours.repository` → `getBusinessHoursRepo`)
   - the recent messages (`messages.repository`) → `history.ts` converts them
   - `buildSystemPrompt(business, hours)` → the prompt text
   - creates an `agent_runs` row (`agent-runs.repository`)
8. **`runAgentLoop`** (the agent loop, up to 5 rounds):
   - `callClaude` (`claude.client.ts`) sends prompt + messages + tool cards
   - if Claude asks for a tool → `runTool` (`run-tool.ts`) → the tool's file → saves a `tool_calls` row → back to Claude
   - if Claude answers with text → the words go out through `onText` → the route → the browser, live
9. **`runAgent`** updates `agent_runs` (rounds, tokens) and saves the reply in `messages` as `sender_type: 'agent'`.
10. **`chat-box.tsx`** shows the words as they arrive, then `router.refresh()` reloads the saved messages.

## 3. "Where is…?"

| I need… | Look in |
|---|---|
| A table's columns | `lib/db/schema.ts` |
| To read or save data | a `lib/repositories/` file named after the table |
| The logic of a feature | `lib/services/` |
| What the agent is told | `lib/agent/system-prompt.ts` |
| Which tools the agent has | `lib/agent/tools/registry.ts` |
| How a tool works | `lib/agent/tools/<tool-name>.ts` |
| Errors like `NotFoundError` | `lib/errors.ts` |
| What the agent did in one run | Drizzle Studio: `agent_runs`, then `tool_calls` |
| The chat page | `app/dashboard/conversations/[id]/` |
| Login | `lib/auth.ts` (server), `lib/auth-client.ts` (browser) |