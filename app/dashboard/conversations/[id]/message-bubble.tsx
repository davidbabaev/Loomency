// Shared bubble markup, used by the saved messages (page.tsx, server) and by the
// live streaming reply (chat-box.tsx, client). One file so both look identical.

type MessageBubbleProps = {
    senderType: 'customer' | 'employee' | 'agent';
    text: string;
    time: string;
};

const bubbleStyles = {
    customer: 'rounded-bl-sm bg-zinc-800 text-zinc-100',
    agent: 'rounded-br-sm bg-indigo-600 text-white',
    employee: 'rounded-br-sm bg-emerald-700 text-white',
};

export default function MessageBubble({senderType, text, time} : MessageBubbleProps){
    const isCustomer = senderType === 'customer';

    return (
        <div className={`flex ${isCustomer ? 'justify-start' : 'justify-end'}`}>
            <div
                className={`max-w-[85%] rounded-2xl px-3 py-2 shadow-sm sm:max-w-[75%] ${bubbleStyles[senderType]}`}
            >
                <p className="text-[10px] font-medium uppercase tracking-wide opacity-70">
                    {senderType}
                </p>
                <p className="mt-0.5 text-sm break-words whitespace-pre-wrap">
                    {text}
                </p>
                {/* min-h keeps the bubble's height even when there is no time yet */}
                <p className="mt-1 min-h-4 text-right text-[10px] opacity-60">
                    {time}
                </p>
            </div>
        </div>
    )
}
