import { requireServerUser } from "@/lib/auth/server";
import ChatbotClient from "@/components/chatbot/ChatbotClient";

export default async function ChatbotPage() {
  await requireServerUser();
  return <ChatbotClient />;
}
