import { auth } from "@/lib/auth";
import { AppError } from "@/lib/errors";
import { getMessagesByConversationId } from "@/lib/services/messages.service";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import ChatBox from "./chat-box";
import MessageBubble from "./message-bubble";

// created_at is nullable in the schema, so an empty string is the fallback.
function formatTime(date: Date | null){
    if(!date){
        return "";
    }
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    return `${hours}:${minutes}`;
}

export default async function ConversationPage(
    {params} : {params: Promise<{id:string}>}
) {
    const {id} = await params;
    const conversationId = Number(id);

    if(Number.isNaN(conversationId)){
        notFound();
    }

    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if(!session){
        redirect('/login');
    }

    let messages;
    try{
        messages = await getMessagesByConversationId(session.user.id, conversationId);
    } 
    catch(err){
        if(err instanceof AppError){
            notFound();
        }
        throw err;
    }

    return(
        <main className="flex min-h-0 flex-1 flex-col">
            <div className="mx-auto flex min-h-0 w-full max-w-3xl flex-1 flex-col px-4 py-4 sm:px-6 sm:py-6">
                <h1 className="shrink-0 text-xl font-semibold sm:text-2xl">
                    Conversation {conversationId}
                </h1>

                <ChatBox conversationId={conversationId}>
                    {messages.length === 0 ? (
                        <p className="text-sm text-zinc-500">No messages yet.</p>
                    ) : (
                        <ul>
                            {messages.map((message, index) => {
                                const previous = messages[index - 1];

                                // a group = messages in a row from the same sender
                                const isFirstOfGroup =
                                    !previous || previous.sender_type !== message.sender_type;

                                // wide gap between groups, tight gap inside one
                                let gapClass = "mt-0.5";
                                if (index === 0) {
                                    gapClass = "";
                                } else if (isFirstOfGroup) {
                                    gapClass = "mt-3";
                                }

                                return (
                                    <li key={message.message_id} className={gapClass}>
                                        <MessageBubble
                                            senderType={message.sender_type}
                                            text={message.message_text ?? '[An image or file was sent]'}
                                            time={formatTime(message.created_at)}
                                            showLabel={isFirstOfGroup}
                                        />
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </ChatBox>
            </div>
        </main>
    )
}
