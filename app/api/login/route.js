import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/session";

export async function POST(request) {
  const { username, password } = await request.json().catch(() => ({}));
  const name = typeof username === "string" ? username.trim() : "";

  const user = name ? await prisma.user.findUnique({ where: { username: name } }) : null;
  const valid = user && typeof password === "string" && (await bcrypt.compare(password, user.passwordHash));

  if (!valid) {
    return Response.json({ error: "Wrong username or password" }, { status: 401 });
  }

  await createSession(user.id);
  return Response.json({ ok: true });
}
