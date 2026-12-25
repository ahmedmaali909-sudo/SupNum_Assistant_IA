// Historique des conversations, gardé dans le navigateur (localStorage).
import { useSyncExternalStore } from "react";
import type { Conversation, Message } from "./types";

const KEY = "supnum-conversations";
const EMPTY: Conversation[] = [];
let cache: Conversation[] | null = null;
const listeners = new Set<() => void>();

function read(): Conversation[] {
  if (cache) return cache;
  try {
    const data = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    cache = Array.isArray(data) ? data : [];
  } catch {
    cache = [];
  }
  return cache!;
}

function write(next: Conversation[]) {
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // stockage indisponible : l'historique reste en mémoire
  }
  listeners.forEach((notify) => notify());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useConversations() {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export const newId = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

// Ajoute un message ; crée la conversation si elle n'existe pas encore.
export function addMessage(conversationId: string, message: Message) {
  const all = read();
  const current = all.find((c) => c.id === conversationId) ?? {
    id: conversationId,
    title: message.content.slice(0, 40),
    messages: [],
    updatedAt: 0,
  };
  const updated = {
    ...current,
    messages: [...current.messages, message],
    updatedAt: Date.now(),
  };
  write([updated, ...all.filter((c) => c.id !== conversationId)]);
}

export function deleteConversation(conversationId: string) {
  write(read().filter((c) => c.id !== conversationId));
}
