import { requireServerAdmin } from "@/lib/auth/server";

export default async function Page() {
  await requireServerAdmin("/auth/login", "/chatbot");
  return <h1>Users Management</h1>;
}

