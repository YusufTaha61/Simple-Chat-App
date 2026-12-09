import { prisma } from "@/lib/prisma";
import { getSessionUserId } from "@/lib/session";

export async function GET() {
  const userId = await getSessionUserId();
  if (!userId) return Response.json({ error: "Not logged in" }, { status: 401 });

  // Last 100 messages, oldest first
  const latest = await prisma.message.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { user: { select: { username: true } } },
  });

  const messages = latest.reverse().map((m) => ({
    id: m.id,
    text: m.text,
    createdAt: m.createdAt,
    username: m.user.username,
  }));

  return Response.json({ messages });
}

export async function POST(request) {
  const userId = await getSessionUserId();
  if (!userId) return Response.json({ error: "Not logged in" }, { status: 401 });

  const { text } = await request.json().catch(() => ({}));
  const clean = typeof text === "string" ? text.trim() : "";

  if (!clean || clean.length > 500) {
    return Response.json({ error: "Message must be 1-500 characters" }, { status: 400 });
  }

  await prisma.message.create({ data: { text: clean, userId } });
  return Response.json({ ok: true });
}
