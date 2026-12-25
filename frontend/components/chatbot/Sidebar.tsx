import { MessageSquare, Plus, Trash2, X } from "lucide-react";
import type { Conversation } from "@/components/chatbot/types";

type Props = {
  conversations: Conversation[];
  activeId: string;
  open: boolean;
  onClose: () => void;
  onNew: () => void;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
};

export default function Sidebar(props: Props) {
  const { conversations, activeId, open, onClose } = props;

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={onClose} />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-slate-200 bg-white transition-transform lg:static lg:visible lg:translate-x-0 dark:border-slate-800 dark:bg-slate-900 ${
          open ? "translate-x-0" : "invisible -translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between p-4">
          <p className="font-bold">SupNum AI</p>
          <button onClick={onClose} aria-label="Fermer le menu" className="p-1 lg:hidden">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-3">
          <button
            onClick={props.onNew}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-900 py-2.5 text-sm font-medium text-white hover:bg-blue-800"
          >
            <Plus className="h-4 w-4" /> Nouvelle conversation
          </button>
        </div>

        <p className="px-5 pt-5 pb-2 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
          Historique
        </p>
        <ul className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
          {conversations.length === 0 && (
            <li className="px-2 text-xs text-slate-400">Aucune conversation.</li>
          )}
          {conversations.map((c) => (
            <li
              key={c.id}
              className={`flex items-center rounded-lg ${
                c.id === activeId
                  ? "bg-slate-100 dark:bg-slate-800"
                  : "hover:bg-slate-50 dark:hover:bg-slate-800/60"
              }`}
            >
              <button
                onClick={() => props.onSelect(c.id)}
                className="flex min-w-0 flex-1 items-center gap-2 px-2.5 py-2 text-xs"
              >
                <MessageSquare className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                <span dir="auto" className="truncate">{c.title}</span>
              </button>
              <button
                onClick={() => {
                  if (confirm("Supprimer cette conversation ?")) props.onDelete(c.id);
                }}
                aria-label={`Supprimer « ${c.title} »`}
                className="p-2 text-slate-400 hover:text-red-500"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
      </aside>
    </>
  );
}
