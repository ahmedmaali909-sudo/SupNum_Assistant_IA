import { useState } from "react";
import { Send } from "lucide-react";

type Props = { disabled: boolean; onSend: (text: string) => void };

export default function ChatInput({ disabled, onSend }: Props) {
  const [text, setText] = useState("");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const value = text.trim();
        if (!value || disabled) return;
        onSend(value);
        setText("");
      }}
      className="border-t border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="mx-auto flex max-w-3xl items-center gap-2 rounded-2xl bg-slate-100 p-1.5 pl-3 focus-within:ring-2 focus-within:ring-cyan-500/40 dark:bg-slate-800">
        <input
          dir="auto"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Pose une question…"
          aria-label="Ta question"
          className="min-w-0 flex-1 bg-transparent py-1.5 text-base outline-none sm:text-sm"
        />
        <button
          type="submit"
          disabled={disabled || !text.trim()}
          aria-label="Envoyer"
          className="rounded-xl bg-blue-900 p-2.5 text-white disabled:opacity-40"
        >
          <Send className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
}
