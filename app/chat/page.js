import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUserId } from "@/lib/session";
import Chat from "./Chat";

export const dynamic = "force-dynamic";

export default async function ChatPage() {
  const userId = await getSessionUserId();
  const user = userId ? await prisma.user.findUnique({ where: { id: userId } }) : null;
  if (!user) redirect("/login");

  return <Chat username={user.username} />;
}
