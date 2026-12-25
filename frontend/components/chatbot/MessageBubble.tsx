import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Message } from "@/components/chatbot/types";
import SourceBadge from "./SourceBadge";
import "./markdown.css";

export default function MessageBubble({ message }: { message: Message }) {
  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <div
          dir="auto"
          className="max-w-[85%] rounded-2xl rounded-tr-sm bg-blue-900 px-4 py-2.5 text-sm break-words whitespace-pre-wrap text-white"
        >
          {message.content}
        </div>
      </div>
    );
  }

  // Sens de lecture : de droite à gauche si la réponse commence en arabe.
  const dir = /^[^A-Za-zÀ-ÿ]*[\u0600-\u06FF]/.test(message.content) ? "rtl" : "ltr";

  return (
    <div className="max-w-full rounded-2xl rounded-tl-sm border border-slate-200 bg-white p-4 text-sm leading-relaxed sm:max-w-[85%] dark:border-slate-700 dark:bg-slate-800">
      <div dir={dir} className="markdown">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content}</ReactMarkdown>
      </div>
      {message.sources && message.sources.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-100 pt-2 dark:border-slate-700">
          {message.sources.map((s) => (
            <SourceBadge key={`${s.file}-${s.page}`} source={s} />
          ))}
        </div>
      )}
    </div>
  );
}
