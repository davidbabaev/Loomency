@AGENTS.md

# Loomency — agent brief

## 1. Project overview
Multi-tenant B2B SaaS. Businesses (tenants) connect their WhatsApp number; a Claude-powered agent answers their customers using tools; businesses monitor conversations in a dashboard.
This is a portfolio project: its author must be able to explain every line. Follow the existing patterns exactly instead of inventing new ones.

## 2. Tech stack (versions matter)
- Next.js 16.2.6 (App Router). Read node_modules/next/dist/docs before using any Next.js API (see AGENTS.md).
- React 19.2, TypeScript 5 (strict), Tailwind CSS v4
- Drizzle ORM 0.45 + drizzle-kit 0.31, PostgreSQL on Neon
- Better Auth 1.6 (session cookie), Zod v4
- Anthropic SDK 0.129, model claude-haiku-4-5-20251001
- Dev environment: WSL Ubuntu, Node 24

## 3. Project structure
```
app/
  api/**/route.ts          route handlers: HTTP only (parse, auth, call a service, map errors)
  dashboard/**             pages = Server Components; interactive parts are "use client" components
lib/
  db/schema.ts             Drizzle tables (source of truth for the database)
  db/index.ts              the db client. Imported ONLY by repositories
  repositories/            all database access; every query filters by business_id
  services/                business logic, tenant resolution, permission checks
  validations/             Zod schemas for request bodies
  errors.ts                AppError family
  llm/claude.client.ts     the ONLY file that calls the Anthropic API
  agent/                   system prompt, history mapping, tools
  agent/tools/registry.ts  the tool list (card + run); one file per tool
scripts/                   manual test scripts (run with tsx)
scripts/practice/          course practice files. NOT app code. Never imitate or edit.
docs/                      decisions.md, roadmap.md, security.md
```

## 4. Commands
- Dev server: `npm run dev`
- Type check: `npx tsc --noEmit`
- Lint: `npm run lint`
- Install: `npm ci` (use `npm install <pkg>` only when adding a package, and only with permission)
- Run a script: `npx tsx --env-file=.env.local scripts/<file>.ts`
- There is no test suite yet. Type check + lint are the gate.

## 5. Conventions
- Files: kebab-case. Types: PascalCase. Repository functions end in `Repo` (e.g. `getMessagesByConversationIdRepo`).
- Imports use the `@/` alias.
- Before writing similar code, learn the pattern from these exemplar files:
  - route handler: `app/api/conversations/[id]/messages/route.ts`
  - service: `lib/services/messages.service.ts`
  - repository: `lib/repositories/messages.repository.ts`
  - agent tool: `lib/agent/tools/get-opening-hours.ts` (Zod rule → `z.toJSONSchema` card → run function → registry entry)
  - server page + client component + server action: `app/dashboard/conversations/[id]/`
- Small, single-responsibility files.

## 6. Architecture & patterns — IMPORTANT: never quietly rewrite these
- N-Layer: route / page / server action → service → repository → db. Routes and pages never touch the db. Services never import the db client.
- Multi-tenancy: `business_id` is NEVER taken from the client, the request body, the URL, or the model. It is resolved on the server: session → user → employee → business_id, then passed to repositories, which filter every query by it.
- Existence-leak rule: "does not exist" and "not yours" return the same 404.
- Errors: services throw AppError subclasses (NotFoundError 404, ForbiddenError 403, ConflictError 409, ExternalServiceError 502). Routes catch `instanceof AppError` and return `{ error }` with `error.statusCode`; anything else is logged and returns a generic 500. Never leak internal details.
- Validation: every external input (request body, server action arguments, model tool input) is checked with Zod `safeParse` before use.
- Server Actions return `{ ok: true } | { ok: false, error }` instead of throwing.
- Agent: Claude is called only through `callClaude`. Tools receive `ToolContext { businessId, customerId }` from the server. A failing tool returns a `tool_result` with `is_error: true`; it never crashes the loop.

## 7. Guardrails — do NOT do these (IMPORTANT!!!)
- NEVER commit to `main`. Before any change, create and switch to a branch named `ai/<type>-<short-description>` (e.g. `ai/feat-chat-bubbles`).
- NEVER run `git push`, `git push --force`, `git reset --hard`, or delete branches. David reviews and pushes.
- NEVER run `npx drizzle-kit push` or anything that changes the database schema or data. The database is a live Neon database. Change `schema.ts` if a task needs it, and tell David to push the schema himself.
- NEVER read, print, or edit `.env*` files. Never hardcode secrets.
- NEVER install or remove packages without asking.
- NEVER edit `scripts/practice/` or `docs/decisions.md`.
- NEVER use `any`, `@ts-ignore`, or the non-null `!` to silence a type error. Fix the type.
- If the same fix fails twice, STOP. Explain the root cause, what you tried, and what is missing, instead of trying more.

## 8. Domain notes
- Business = tenant (`businesses`). Employee = a dashboard user who belongs to one business. Customer = the WhatsApp end user.
- `messages.sender_type` is `customer | employee | agent`. The DB check constraint `sender_matches_type` requires the matching sender id.
- The agent replies only when the last message is from the customer (otherwise 409).
- Every agent run is traced in `agent_runs`; every tool call in `tool_calls`.
- Agent replies are WhatsApp text: plain text, `*single asterisks*` for bold, no Markdown headings.

## 9. Definition of done — every task
1. `npx tsc --noEmit` passes.
2. `npm run lint` passes with zero problems.
3. For UI changes: run the dev server and check the page at about 390px and 1280px wide. If you cannot check it in a browser, say so. Never claim it works without seeing it.
4. Commit only this task's changes, with a clear message.
5. Report: what changed, which files, how you verified it, and any decision you made on your own.

## 10. Token discipline
- Read only the files the task needs. Keep files small so a change fits in context.
- Use subagents for broad searches; keep their conclusions, not their raw output.