// Next.js API route: POST -> { filename, contentType } => { url, key }
import { getSession } from "next-auth/react";
import { createPresignedPutUrl } from "../../../lib/s3";
import { nanoid } from "nanoid";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  const session = await getSession({ req });
  if (!session?.user?.email) return res.status(401).json({ error: "Non authentifié" });

  const { filename, contentType } = req.body;
  if (!filename || !contentType) return res.status(400).json({ error: "filename & contentType requis" });

  const userId = session.user.id || session.user.email;
  const key = `uploads/${userId}/${nanoid()}_${filename}`;

  try {
    const presign = await createPresignedPutUrl({ key, contentType });
    return res.json({ url: presign.url, key });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Impossible de créer URL présignée" });
  }
}