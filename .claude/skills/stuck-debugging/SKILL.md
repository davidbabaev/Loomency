---
name: stuck-debugging
description: Use when a bug survives one fix attempt, when the cause of an error is unclear, or when the agent gives a wrong answer. Stops fix-loops and forces evidence-first debugging.
---

# Stuck debugging

## Rules
1. Evidence before theory. Read the exact error message, file and line before changing anything.
2. Never claim a fix works without observing it work: a passing type check is not proof that a page or a stream behaves correctly. If you cannot observe it, say so.
3. After TWO failed fix attempts on the same bug, STOP. Write down: the root cause as you understand it, what you tried and why each attempt failed, and what information is missing. Then either make ONE targeted fix, or ask David for the missing information.
4. Change one thing at a time, so you know which change mattered.

## Where to look first in Loomency
- Server code (routes, services, server actions) logs to the `npm run dev` terminal, not the browser console.
- Client components ("use client") log to the browser console.
- A Zod validation failure: log `parsed.error.issues`. It names the exact field. A generic error message can point at the wrong field.
- A wrong agent answer: check the `tool_calls` and `agent_runs` tables before blaming the model or the prompt.
  - No tool_call row → the agent answered from the conversation history instead of calling a tool.
  - Tool result already wrong → the data or the tool is wrong, not the model.
  - Tool result right, reply wrong → then look at the system prompt and tool descriptions.
- A strange import error: check auto-imports. `useRouter` must come from `next/navigation`, never `next/router`.
- A Next.js API error: this is Next.js 16. Check `node_modules/next/dist/docs/` before assuming how an API works.

## Anti-patterns
- Changing several things at once and hoping one works.
- Loosening types (`any`, `!`) or disabling a check to make an error disappear.
- Rewriting a whole file to fix a one-line bug.