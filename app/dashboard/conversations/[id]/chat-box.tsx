"use client"

import { startTransition, useEffect, useRef, useState } from "react"
import { sendTestMessage } from "./actions";
import { useRouter } from "next/navigation";
import MessageBubble from "./message-bubble";

export default function ChatBox(
    {conversationId, children} : {conversationId: number; children: React.ReactNode}
){
    const [input, setInput] = useState("");
    const [reply, setReply] = useState("");
    const [error, setError] = useState("");
    const [isRunning, setIsRunning] = useState(false);

    const router = useRouter();

    // nothing to send: an empty box or only spaces (the server still checks this too)
    const isEmpty = input.trim() === "";

    // the scrolling box around the messages, so we can keep it pinned to the bottom
    const scrollRef = useRef<HTMLDivElement>(null);

    // on load, when the saved messages change, and on every streamed chunk
    useEffect(() => {
        const container = scrollRef.current;
        if(container){
            container.scrollTop = container.scrollHeight;
        }
    }, [children, reply]);

    async function handleSend(e: React.SubmitEvent<HTMLFormElement>){
        e.preventDefault();

        setError("");
        setReply("");
        setIsRunning(true);

        const result = await sendTestMessage(conversationId, input);
        if(!result.ok){
            setError(result.error);
            setIsRunning(false);
            return;
        }

        setInput("");
        router.refresh();

        await streamAgentReply();

        startTransition(() => {
            router.refresh();
            setReply("");
        })

        setIsRunning(false);
    }


    // fetch:
    // url - where to send the request (a strign)
    // options - an optional object, which method, headers, body
    // it return a Promise, so we await it, and we get back a Response object.

    // fetch - POST with a JSON body:
    // const response = await fetch("/api/conversations/7/messages", {
    //     method: "POST",
    //     headers: { "Content-Type": "application/json" },
    //     body: JSON.stringify({ message_text: "Hi" }),
    // });

    async function streamAgentReply(){
        const response = await fetch(
            `/api/conversations/${conversationId}/agent/stream`, 
            {method: "POST"},
        );

        if(!response.ok || !response.body){
            setError("Could not start the agent");
            return;
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();

        let buffer = "";

        while(true){
            const {done, value} = await reader.read();
            if(done) break;

            buffer += decoder.decode(value, {stream: true})
            
            const events = buffer.split("\n\n");
            buffer = events.pop() ?? "";

            for (const rawEvent of events) {
                // console.log("event:", rawEvent);
                handleEvent(rawEvent);
            }
        }
    }

    function handleEvent(rawEvent: string) {
        let eventName = "";
        let data = "";

        for(const line of rawEvent.split("\n")) {
            if(line.startsWith("event: ")) {
                eventName = line.slice("event: ".length);
            }
            if(line.startsWith("data: ")) {
                data = line.slice("data: ".length);
            }
        }

        const payload = JSON.parse(data);

        if(eventName === "text") {
            setReply((previous) => previous + payload.text)
        }
        if(eventName === "error") {
            setError(payload.message);
        }

    }

    return (
        <div className="mt-4 flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-zinc-800">
            <div
                ref={scrollRef}
                className="chat-scrollbar min-h-0 flex-1 space-y-3 overflow-y-auto px-3 py-4 sm:px-4"
            >
                {children}

                {/* && means if exsit show.. */}
                {reply && (
                    <MessageBubble senderType="agent" text={reply} time="" showLabel />
                )}
            </div>

            <div className="shrink-0 border-t border-zinc-800 px-3 py-3 sm:px-4">
                {error && (
                    <p className="mb-3 rounded-md border border-red-800 p-3 text-sm text-red-400">{error}</p>
                )}

                {/* the composer writes as the customer, so say so once, next to it */}
                <p className="mb-2 text-xs text-zinc-500">
                    Test mode — you&apos;re writing as the customer.
                </p>

                <form onSubmit={handleSend} className="flex gap-2" >
                    <input 
                        className="min-w-0 flex-1 rounded-full border border-zinc-700 bg-transparent px-4 py-2 text-sm placeholder:text-zinc-500 focus:border-indigo-500 focus:outline-none"
                        placeholder="Type message as the customer.."
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        disabled={isRunning}
                    />
                    <button
                        className="shrink-0 rounded-full bg-indigo-500 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-indigo-500"
                        // a disabled submit button also blocks Enter (implicit form submission)
                        disabled={isRunning || isEmpty}
                        type="submit"
                    >
                        {isRunning ? "Running..." : "Send"}
                    </button>
                </form>
            </div>

        </div>
    )

}
