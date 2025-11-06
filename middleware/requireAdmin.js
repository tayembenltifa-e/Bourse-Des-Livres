// Exemple middleware/guard pour Next.js API routes
import prisma from "../lib/prisma";
import { getSession } from "next-auth/react";

export async function requireAdmin(req, res, handler) {
  const session = await getSession({ req });
  if (!session?.user?.email) {
    return res.status(401).json({ error: "Non authentifié" });
  }
  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user || !user.isAdmin) {
    return res.status(403).json({ error: "Accès admin requis" });
  }
  return handler(req, res, { user });
}