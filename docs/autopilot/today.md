# Autopilot — Today

Tasks being worked on now. A task is removed only when it's finished. Git keeps the history.

## Tasks

<!-- DECISIONS LOG (written by the agent during the run) -->
- Polish the chat box UI: the scrollbar is a scoped `.chat-scrollbar` class in app/globals.css, not a Tailwind utility, because pseudo-elements (::-webkit-scrollbar) need plain CSS. Dark mode uses `prefers-color-scheme`, matching the existing globals.css. Firefox gets `scrollbar-width`/`scrollbar-color` inside `@supports not selector(::-webkit-scrollbar)`, because Chrome 121+ ignores ::-webkit-scrollbar when the standard properties are set. That would lose the exact 6px width and the thumb hover.
- Polish the chat box UI: Enter is blocked by the disabled submit button itself (HTML implicit submission does nothing when the default button is disabled), so handleSend is untouched.
- Polish the chat box UI: added `disabled:hover:bg-indigo-500` so the disabled button doesn't light up on hover.
