// GET / PATCH / DELETE
import prisma from "../../../lib/prisma";
import { getSession } from "next-auth/react";

export default async function handler(req, res) {
  const { id } = req.query;

  if (req.method === "GET") {
    const listing = await prisma.listing.findUnique({
      where: { id },
      include: { images: { orderBy: { orderIndex: "asc" } }, seller: { select: { id: true, name: true, email: true } } },
    });
    if (!listing) return res.status(404).json({ error: "Annonce introuvable" });
    return res.json({ data: listing });
  }

  const session = await getSession({ req });
  if (!session?.user?.email) return res.status(401).json({ error: "Non authentifié" });

  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  const listing = await prisma.listing.findUnique({ where: { id } });
  if (!listing) return res.status(404).json({ error: "Annonce introuvable" });

  const isOwner = listing.sellerId === user.id;
  const isAdmin = user.isAdmin;

  if (req.method === "PATCH") {
    if (!isOwner && !isAdmin) return res.status(403).json({ error: "Droits insuffisants" });

    const data = req.body || {};
    const updatable = (({
      title, author, description, price, condition, isSold, categoryId,
    }) => ({ title, author, description, price, condition, isSold, categoryId }))(data);

    if (updatable.isSold === true && listing.isSold === false) {
      updatable.soldAt = new Date();
    }

    const updated = await prisma.listing.update({
      where: { id },
      data: updatable,
    });
    return res.json({ data: updated });
  }

  if (req.method === "DELETE") {
    if (!isOwner && !isAdmin) return res.status(403).json({ error: "Droits insuffisants" });
    await prisma.listing.delete({ where: { id } });
    return res.status(204).end();
  }

  return res.status(405).end();
}