// PreToolUse hook: blocks a `git commit` that would put secrets into git.
// Claude Code sends the planned tool call as JSON on stdin.
// Exit 0 = allow. Exit 2 = block, and Claude sees what we print to stderr.

import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";

// reading claude code's message
const input = JSON.parse(readFileSync(0, "utf8"));

// taking out just the command, it takes onlt the command text out of claude code
// ans saves it in a variable called command.
const command = input.tool_input?.command ?? "";

// only check commits. Every command passes immediately.
// why we need it:the hook runs before every command claude code uses
// we only want to inspect commits, the moment code gets saved into git. 
if(!/\bgit\s+commit\b/.test(command)){
    process.exit(0);
}
// if the commit isn't a git commit, say "go ahead" (exit 0) and stop; otherwise, keep going and inspect it.

const diff = execSync("git diff HEAD --unified=0", {encoding: "utf8"});

// get the text of everything the commit would save, and prepare the list of what secrets look like.
const patterns = [
    ["an Anthropic API key", /sk-ant-[A-Za-z0-9_-]{20,}/],
    ["a database URL with a password", /postgres(ql)?:\/\/[^\s:@/]+:[^\s@/]+@/],
    ["a private key", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
    ["a hardcoded secret", /\b\w*(secret|token|password|api_?key)\w*\s*[:=]\s*["']?[A-Za-z0-9+/=_-]{20,}/i],
];

const problems = [];
let currentFile = "";


// go through every linel remember which file your'e in; flag env files; check every added line against every wanted poster; write each finding in the notebook. 
for(const line of diff.split("\n")){
    if(line.startsWith("+++ ")){
        currentFile = line.replace(/^\+\+\+ (b\/)?/, "");
        if(/(^|\/)\.env(\.|$)/.test(currentFile) && !currentFile.endsWith(".env.example")){
            problems.push(`${currentFile} is an env file and must never be committed`);
        }
        continue;
    }
    if(!line.startsWith("+")) continue;

    for(const [name, pattern] of patterns){
        // What it does: goes through the wanted posters from part 3, one by one. [name, pattern] is array destructuring: each item is a pair like ["an Anthropic API key", /sk-ant-.../], so we unpack the first part into name and the second into pattern. It's the same idea as const { done, value } =, but for an array, so it uses [ ].
        // Why we need it: each added line must be checked against every kind of secret.
        if(pattern.test(line)){
            problems.push(`${currentFile} contains ${name}`);
        }
    }    
}

if(problems.length > 0){
    console.error(
        "BLOCKED: this commit would put secrets into git.\n" +
        [...new Set(problems)].map((p) => `- ${p}`).join("\n") +
        "\nMove the value to .env.local and read it with process.env instead."
    );
    process.exit(2);
}
process.exit(0);