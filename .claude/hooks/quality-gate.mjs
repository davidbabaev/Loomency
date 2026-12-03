// PreToolUse hook: blocks a `git commit` when the code fails the type check or lint
// Exit 0 = allow. Exit 2 = block, and Claude sees what we print to stderr.

import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";

const input = JSON.parse(readFileSync(0, "utf8"));

const command = input.tool_input?.command ?? "";

if(!/\bgit\s+commit\b/.test(command)){
    process.exit(0);
}

const checks = [
    ["Type check", "npx tsc --noEmit"],
    ["Lint", "npm run lint -- --max-warnings=0"],
];

for (const [name, check] of checks) {
    try{
        execSync(check, {cwd: process.env.CLAUDE_PROJECT_DIR, encoding: "utf8", studio: "pipe"});
    }
    catch(error){
        const output = `${error.stdout ?? ""}${error.stderr ?? ""}`;
        const lastLines = output.trim().split("\n").slice(-30).join("\n");
        console.error(`BLOCKED: ${name} failed (${check}). Fix these problems, then commit again:\n${lastLines}`);
        process.exit(2);
    }
}

process.exit(0);