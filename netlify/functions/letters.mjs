// Зберігає лише зашифровані листи. Списку листів немає; змінити чи видалити можна тільки з токеном автора.
import { getStore } from "@netlify/blobs";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

const MAX = 5_600_000;   // лист із фото та власною музикою
const hash = token => createHash("sha256").update(token).digest();
const json = (body, status = 200) => Response.json(body, { status, headers: { "cache-control": "no-store" } });

export default async (req, context) => {
  const store = getStore({ name: "letters", consistency: "strong" });
  const id = context.params.id;
  const body = async () => {
    const text = await req.text();
    if (text.length > MAX) throw 413;
    if (!/^[\w-]{20,}$/.test(text)) throw 400;
    return text;
  };
  try {
    if (!id) {
      if (req.method !== "POST") return json({ error: "method" }, 405);
      const data = await body(), newId = randomBytes(12).toString("base64url"), token = randomBytes(24).toString("base64url");
      await store.setJSON(newId, { data, owner: hash(token).toString("hex") });
      return json({ id: newId, token });
    }
    const letter = /^[\w-]{16}$/.test(id) && await store.get(id, { type: "json" });
    if (!letter) return json({ error: "not found" }, 404);
    // відповіді: надіслати може кожен, хто має посилання на лист; читати — тільки автор
    const isReply = new URL(req.url).pathname.replace(/\/$/, "").endsWith("/replies");
    const replies = getStore({ name: "replies", consistency: "strong" });
    if (isReply && req.method === "POST") {
      const data = await body();
      if (data.length > 6000) throw 413;
      const list = (await replies.get(id, { type: "json" })) || [];
      if (list.length >= 30) return json({ error: "full" }, 409);
      await replies.setJSON(id, [...list, { data, at: new Date().toISOString() }]);
      return json({ ok: true });
    }
    if (!isReply && req.method === "GET") return json({ data: letter.data });
    const token = req.headers.get("x-edit-token") || "";
    if (!timingSafeEqual(hash(token), Buffer.from(letter.owner, "hex"))) return json({ error: "forbidden" }, 403);
    if (isReply) return req.method === "GET" ? json({ replies: (await replies.get(id, { type: "json" })) || [] }) : json({ error: "method" }, 405);
    if (req.method === "PUT") await store.setJSON(id, { ...letter, data: await body() });
    else if (req.method === "DELETE") { await store.delete(id); await replies.delete(id); }
    else return json({ error: "method" }, 405);
    return json({ ok: true });
  } catch (error) {
    if (typeof error === "number") return json({ error: "bad request" }, error);
    console.error(error);
    return json({ error: "server" }, 500);
  }
};

export const config = {
  path: ["/api/letters", "/api/letters/:id", "/api/letters/:id/replies"],
  rateLimit: { windowLimit: 60, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
