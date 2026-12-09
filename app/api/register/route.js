import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/session";

export async function POST(request) {
  const { username, password } = await request.json().catch(() => ({}));
  const name = typeof username === "string" ? username.trim() : "";

  if (name.length < 3 || name.length > 30) {
    return Response.json({ error: "Username must be 3-30 characters" }, { status: 400 });
  }
  if (typeof password !== "string" || password.length < 6) {
    return Response.json({ error: "Password must be at least 6 characters" }, { status: 400 });
  }

  const existing = await prisma.user.findUnique({ where: { username: name } });
  if (existing) {
    return Response.json({ error: "Username is already taken" }, { status: 409 });
  }

  // Never store the plain password, only its hash
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({ data: { username: name, passwordHash } });

  await createSession(user.id);
  return Response.json({ ok: true });
}
