import { messageDay, messageTime } from "@/lib/quests/message-time";
import type { Message } from "@/hooks/useMessageFeed";

// The bubbles of one chat, with a day divider whenever the date changes and
// the sender's name only on the first of a run of messages.
export function MessageList({ messages, uid, otherName }: { messages: Message[]; uid?: string; otherName: string }) {
  return (
    <>
      {messages.map((message, index) => {
        const mine = message.senderId === uid;
        const previous = messages[index - 1];
        const day = messageDay(message.createdAt);
        const showDay = !previous || messageDay(previous.createdAt) !== day;
        const sameSender = Boolean(previous && !showDay && previous.senderId === message.senderId);
        return (
          <div key={message.id} className={sameSender ? "-mt-1.5" : undefined}>
            {showDay && (
              <div className="my-3 flex items-center gap-3" role="separator" aria-label={day}>
                <span aria-hidden className="h-px flex-1 border-t border-dashed border-edge/15" />
                <span className="text-2xs font-bold uppercase tracking-[0.14em] text-muted">{day}</span>
                <span aria-hidden className="h-px flex-1 border-t border-dashed border-edge/15" />
              </div>
            )}
            <div className={`flex ${mine ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[82%] rounded-card px-4 py-2.5 sm:max-w-[75%] ${mine ? "rounded-br-md bg-maroon text-white" : "rounded-bl-md border-[1.5px] border-edge bg-card text-dark shadow-xs"}`}>
                {!sameSender && <span className={`mb-0.5 block text-xs font-semibold ${mine ? "text-vellum" : "text-maroon-ink"}`}>{mine ? "You" : otherName}</span>}
                <p className="whitespace-pre-wrap break-words text-md leading-relaxed">{message.text}</p>
                <time className={`mt-1 block text-right font-mono text-2xs ${mine ? "text-white/75" : "text-muted"}`}>{messageTime(message.createdAt)}</time>
              </div>
            </div>
          </div>
        );
      })}
    </>
  );
}
