"use client"

import { startTransition, useState } from "react"
import { sendTestMessage } from "./actions";
import { useRouter } from "next/navigation";

export default function ChatBox({conversationId} : {conversationId: number}){
    const [input, setInput] = useState("");
    const [reply, setReply] = useState("");
    const [error, setError] = useState("");
    const [isRunning, setIsRunning] = useState(false);

    const router = useRouter();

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
        <div className="mt-8">
            {/* && means if exsit show.. */}
            {reply && (
                <div className="mb-4 rounded-md border border-indigo-800 p-3">
                    <p className="text-xs uppercase text-zinc-500">Agent</p>
                    <p className="whitespace-pre-wrap">{reply}</p>
                </div>
            )}

            {error && (
                <p className="mb-4 rounded-md border border-red-800 p-3 text-red-400">{error}</p>
            )}

            <form onSubmit={handleSend} className="flex gap-2" >
                <input 
                    className="flex-1 rounded-md border border-zinc-700 bg-transparent px-3 py-2"
                    placeholder="Type message as the customer.."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    disabled={isRunning}
                />
                <button
                    className="rounded-md bg-indigo-500 px-4 py-2 font-semibold text-white disabled:opacity-50"
                    disabled={isRunning}
                    type="submit"
                >
                    {isRunning ? "Running..." : "Send"}
                </button>
            </form>

        </div>
    )

} 