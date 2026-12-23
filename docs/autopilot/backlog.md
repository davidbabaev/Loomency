<!-- 
    - "column" = a ## heading.
    - "card" = a ### heading under it.
    - a line starting with ## is a section title (I called it a "column").
    - a line starting with ###, plus the text under it, is one task (I called it a "card").
    - "moves" means cutting a task's lines from under one ## title and pasting them under another.
 -->


# Loomency — Backlog (Phase 3)

Claude Code moves a task from Active to Awaiting review when it commits it.
David moves it to Done after reviewing and merging.

## Active

### Tool: escalate_to_human (16d)
Lets the agent hand a conversation to a real employee. Needs design decisions from David first.

### Tool: schedule_callback (16d)
Lets the agent book a time for the business to call the customer back. Needs design decisions from David first.

### Tool: search_knowledge_base stub (16d)
A placeholder tool that answers "not available yet"; filled in during Phase 5 (RAG).

## By hand (David) — not for autopilot
- 16e Guardrails: cost cap, maxErrors, retries, try/finally in the chat box
- 17 The 14 test scenarios

### 17: test scenario: date changed since the last reply
Saturday reply "today is Saturday" in history, customer asks "open today?" on Monday. Check agent uses the prompt date.

### 16d: revisit the "no promises" rule (line 44)
Agent asks "tell me more" though it can't act on details; update once escalate_to_human exists.

## Awaiting review

## Done
- 16 Chat page with live streaming
- 16a Claude Code setup
- 16c Prompt-engineering pass

### Fix agent's bold texts - branch ai/fix-agent-bold-text
The agent's *bold* text shows as raw asterisks, we need to fix this and show the text as bold css.

### Style the conversation page as a real chat (16b) - branch ai/feat-chat-bubbles
Customer on the left, agent and employee on the right, chat bubbles, auto-scroll to the newest message.

### Polish the chatbox UI - branch ai/fix-chat-box-polish
The message list's scrollbar is bright white on the dark page; it should match the theme in both modes. and make it thiner and more transparent to look like in real social media, such as WhatsApp. and Send disabled (looking disabled) while the message box is empty or only spaces.

