import { FileText } from "lucide-react";
import type { Source } from "@/components/chatbot/types";

export default function SourceBadge({ source }: { source: Source }) {
  return (
    <span
      dir="ltr"
      className="inline-flex items-center gap-1 rounded-full border border-cyan-200 bg-cyan-50 px-2 py-0.5 text-[11px] font-medium text-cyan-700 dark:border-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-300"
    >
      <FileText className="h-3 w-3" />
      {source.file}
      {source.page ? `, p.${source.page}` : ""}
    </span>
  );
}
