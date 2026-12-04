# Autopilot — run instruction

You are running in autopilot mode. Your tasks are in docs/autopilot/today.md.

## 0. Prepare
a. Run `git status` and `git branch --show-current`.
b. If there are uncommitted changes outside docs/autopilot/, STOP and report.
c. Start from main: `git switch main`.

## For each task under "## Tasks", top to bottom
1. If a branch for this task already exists, switch to it and continue from where it stopped. Otherwise, create and switch to a new branch: `ai/<type>-<short-description>`.
2. Diagnose first (read only): find the files involved and the exemplar to follow (CLAUDE.md §5). If a choice is unclear and the task's Decisions don't cover it, pick what fits CLAUDE.md best, write it in the decisions log, and continue. Do not stop to ask.
3. Do the work.
4. Check "Done when":
   - Always: `npx tsc --noEmit` and `npm run lint` pass (the commit hook enforces this).
   - Visual tasks: run the dev server and check the page at about 390px and 1280px. If you cannot open a browser, say so in the report.
5. Passed → commit only this task's changes. In the same commit, move the task in docs/autopilot/backlog.md from "Active" to "Awaiting review" (with the branch name), and remove it from today.md.
6. Failed → follow the stuck-debugging skill: one more targeted fix. Still failing → STOP, leave the branch as it is, and report.
7. Run the code-reviewer agent on the branch and include its verdict in the report.
8. `git switch main` before the next task.

## Hard rules
- Never commit to main. Never push. One task per branch.
- Never edit CLAUDE.md, .claude/, or the plan documents in docs/.
- STOP only for a check you cannot fix, a destructive action, or an impossible task.

## Final report
For each task: branch, commit, what changed, how it was verified, the reviewer's verdict, and every decision you made on your own.