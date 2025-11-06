// GET: liste publique (filtres), POST: créer annonce (auth requise)
import prisma from "../../../lib/prisma";
import { getSession } from "next-auth/react";

export default async function handler(req, res) {
  if (req.method === "GET") {
    const {  
      q, category, min_price, max_price, condition, page = 1, perPage = 20, type,
    } = req.query;

    const where = {
      isSold: false,
      AND: [],
    };

    if (q) {
      where.AND.push({
        OR: [
          { title: { contains: String(q), mode: "insensitive" } },
          { author: { contains: String(q), mode: "insensitive" } },
          { subject: { contains: String(q), mode: "insensitive" } },
        ],
      });
    }

    if (category) where.category = { slug: category };
    if (condition) where.AND.push({ condition: String(condition) });
    if (type) where.AND.push({ type: String(type) });
    if (min_price) where.AND.push({ price: { gte: Number(min_price) } });
    if (max_price) where.AND.push({ price: { lte: Number(max_price) } });

    const listings = await prisma.listing.findMany({
      where,
      include: { images: { orderBy: { orderIndex: "asc" } } },
      skip: (Number(page) - 1) * Number(perPage),
      take: Number(perPage),
      orderBy: { createdAt: "desc" },
    });
    return res.json({ data: listings });
  }

  if (req.method === "POST") {
    const session = await getSession({ req });
    if (!session?.user?.email) return res.status(401).json({ error: "Non authentifié" });

    const { 
      title, author, description, type = "BOOK", subject, schoolLevel, edition, isbn,
      publicationYear, binding, condition, price, categoryId, images = [],
    } = req.body;

    if (!title || !condition || price == null) return res.status(400).json({ error: "Champs requis manquants" });

    const seller = await prisma.user.findUnique({ where: { email: session.user.email } });
    const listing = await prisma.listing.create({
      data: {
        title,
        author,
        description,
        type,
        subject,
        schoolLevel,
        edition,
        isbn,
        publicationYear: publicationYear ? Number(publicationYear) : null,
        binding,
        condition,
        price: Number(price),
        seller: { connect: { id: seller.id } },
        category: categoryId ? { connect: { id: categoryId } } : undefined,
        images: {
          create: images.map((img, i) => ({ url: img.url, altText: img.altText || "", orderIndex: i })),
        },
      },
      include: { images: true },
    });

    return res.status(201).json({ data: listing });
  }

  return res.status(405).end();
}