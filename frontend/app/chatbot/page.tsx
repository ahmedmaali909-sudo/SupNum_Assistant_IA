"use client";

import { useState } from "react";
import { Menu, Moon, Sun } from "lucide-react";
import ChatInput from "@/components/chatbot/ChatInput";
import MessageList from "@/components/chatbot/MessageList";
import Sidebar from "@/components/chatbot/Sidebar";
import { addMessage, deleteConversation, newId, useConversations } from "@/components/chatbot/chatStore";
import { askAssistant } from "@/components/chatbot/mockChat";
import { useTheme } from "@/components/chatbot/theme";

export default function ChatbotPage() {
  const conversations = useConversations();
  const { isDark, toggle } = useTheme();
  const [activeId, setActiveId] = useState(""); // "" = nouvelle conversation
  const [pending, setPending] = useState<string[]>([]); // conversations en attente
  const [menuOpen, setMenuOpen] = useState(false);

  const active = conversations.find((c) => c.id === activeId);
  const typing = pending.includes(activeId);

  async function send(text: string) {
    const id = activeId || newId();
    setActiveId(id);
    addMessage(id, { id: newId(), role: "user", content: text });
    setPending((p) => [...p, id]);

    try {
      const reply = await askAssistant(text);
      addMessage(id, { id: newId(), role: "assistant", ...reply });
    } catch {
      addMessage(id, { id: newId(), role: "assistant", content: "Erreur, réessaie." });
    } finally {
      setPending((p) => p.filter((x) => x !== id));
    }
  }

  function open(id: string) {
    setActiveId(id);
    setMenuOpen(false);
  }

  return (
    <div className="flex h-dvh bg-slate-50 text-slate-800 dark:bg-slate-900 dark:text-slate-100">
      <Sidebar
        conversations={conversations}
        activeId={activeId}
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        onNew={() => open("")}
        onSelect={open}
        onDelete={(id) => {
          deleteConversation(id);
          if (id === activeId) setActiveId("");
        }}
      />

      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center gap-3 border-b border-slate-200 bg-white px-4 dark:border-slate-800 dark:bg-slate-900">
          <button onClick={() => setMenuOpen(true)} aria-label="Ouvrir le menu" className="lg:hidden">
            <Menu className="h-5 w-5" />
          </button>
          <h1 className="flex-1 truncate text-sm font-semibold">Assistant Pédagogique & Admin</h1>
          <button onClick={toggle} aria-label="Changer de thème" className="rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800">
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </header>

        <MessageList messages={active?.messages ?? []} typing={typing} onSuggest={send} />
        {/* key : le champ se vide quand on change de conversation */}
        <ChatInput key={activeId} disabled={typing} onSend={send} />
      </main>
    </div>
  );
}
