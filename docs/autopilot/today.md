# Autopilot — Today

Tasks being worked on now. A task is removed only when it's finished. Git keeps the history.

## Tasks

<!-- DECISIONS LOG (written by the agent during the run) -->
<!--
    Fix agent's bold texts (ai/fix-agent-bold-text):
    - Bold is rendered for every sender, not only the agent, because WhatsApp formats *bold* for everyone.
    - Same rule as WhatsApp: no space right inside the asterisks, no bold across a line break; otherwise the asterisks stay as typed (e.g. "2 * 3").
    - Built as React elements in a new whatsapp-text.tsx (no dangerouslySetInnerHTML), next to message-bubble.tsx.
    - Only bold is handled; _italic_ and ~strike~ are out of scope.
-->
