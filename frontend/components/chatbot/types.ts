export type Source = { file: string; page?: number };

export type Message = {
  id: string;
  role: "user" | "assistant";
  content: string; // Markdown pour les réponses
  sources?: Source[];
};

export type Conversation = {
  id: string;
  title: string;
  messages: Message[];
  updatedAt: number;
};
