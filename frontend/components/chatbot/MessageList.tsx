import { useEffect, useRef } from "react";
import type { Message } from "@/components/chatbot/types";
import MessageBubble from "./MessageBubble";

const suggestions = [
  "Comment valider mon stage de L2 ?",
  "Explique-moi la récursivité en Python.",
  "متى الامتحانات القادمة؟",
  "Génère un mini quiz de SQL.",
];

type Props = {
  messages: Message[];
  typing: boolean;
  onSuggest: (text: string) => void;
};

export default function MessageList({ messages, typing, onSuggest }: Props) {
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [messages, typing]);

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6">
      <div className="mx-auto max-w-3xl space-y-4">
        {messages.length === 0 && (
          <div className="pt-10 text-center">
            <h2 className="text-xl font-bold">Comment puis-je t&apos;aider ?</h2>
            <p className="mt-1 text-sm text-slate-500">Pose ta question en français ou en arabe.</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {suggestions.map((s) => (
                <button
                  key={s}
                  dir="auto"
                  onClick={() => onSuggest(s)}
                  className="rounded-xl border border-slate-200 bg-white p-3 text-sm hover:border-cyan-500 dark:border-slate-700 dark:bg-slate-800"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m) => (
          <MessageBubble key={m.id} message={m} />
        ))}

        {typing && (
          <p role="status" className="animate-pulse text-xs text-slate-400">
            L&apos;assistant réfléchit…
          </p>
        )}
        <div ref={end} />
      </div>
    </div>
  );
}
