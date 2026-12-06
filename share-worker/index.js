const MAX_CIPHERTEXT_BYTES = Math.ceil((4 * 1024 * 1024 + 64) * 4 / 3);
const MAX_REQUEST_BYTES = MAX_CIPHERTEXT_BYTES + 1024;
const SHARE_TTL_MS = 10 * 60 * 1000;

function json(body, status, origin) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store, private",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
      ...(origin ? {
        "Access-Control-Allow-Origin": origin,
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
        "Access-Control-Max-Age": "600",
        "Vary": "Origin",
      } : {}),
    },
  });
}

function randomId() {
  const bytes = crypto.getRandomValues(new Uint8Array(24));
  return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin");
    if (!origin || origin !== env.ALLOWED_ORIGIN) return new Response("Forbidden", { status: 403 });
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "600",
      "Vary": "Origin",
    } });

    const url = new URL(request.url);
    if (url.pathname === "/api/shares" && request.method === "POST") {
      const limited = await env.SHARE_CREATE_LIMITER.limit({
        key: request.headers.get("CF-Connecting-IP") || "unknown",
      });
      if (!limited.success) return json({ error: "rate_limited" }, 429, origin);
      const contentLength = Number(request.headers.get("Content-Length") || 0);
      if (contentLength > MAX_REQUEST_BYTES) return json({ error: "too_large" }, 413, origin);
      let value;
      try {
        value = await request.json();
      } catch {
        return json({ error: "invalid_json" }, 400, origin);
      }
      if (!value || typeof value.iv !== "string" || !/^[A-Za-z0-9_-]{16}$/.test(value.iv) ||
          typeof value.ciphertext !== "string" || !/^[A-Za-z0-9_-]+$/.test(value.ciphertext) ||
          value.ciphertext.length > MAX_CIPHERTEXT_BYTES) {
        return json({ error: "invalid_payload" }, 400, origin);
      }

      const id = randomId();
      const expiresAt = Date.now() + SHARE_TTL_MS;
      const stub = env.SHARES.get(env.SHARES.idFromName(id));
      const stored = await stub.fetch("https://share.internal/store", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ iv: value.iv, ciphertext: value.ciphertext, expiresAt }),
      });
      if (!stored.ok) return json({ error: "store_failed" }, 503, origin);
      return json({ id, expiresAt }, 201, origin);
    }

    const match = url.pathname.match(/^\/api\/shares\/([a-f0-9]{48})$/);
    if (match && request.method === "GET") {
      const stub = env.SHARES.get(env.SHARES.idFromName(match[1]));
      const consumed = await stub.fetch("https://share.internal/retrieve");
      if (consumed.status === 410) return json({ error: "expired" }, 410, origin);
      if (consumed.status === 404) return json({ error: "unavailable" }, 404, origin);
      if (!consumed.ok) return json({ error: "retrieve_failed" }, 503, origin);
      return new Response(await consumed.text(), {
        status: 200,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": "no-store, private",
          "X-Content-Type-Options": "nosniff",
          "Referrer-Policy": "no-referrer",
          "Access-Control-Allow-Origin": origin,
          "Vary": "Origin",
        },
      });
    }
    return json({ error: "not_found" }, 404, origin);
  },
};

export class ShareRecord {
  constructor(ctx) {
    this.ctx = ctx;
  }

  async fetch(request) {
    const url = new URL(request.url);
    if (request.method === "PUT" && url.pathname === "/store") {
      const value = await request.json();
      if (!Number.isFinite(value.expiresAt) || value.expiresAt <= Date.now()) {
        return new Response(null, { status: 400 });
      }
      await this.ctx.storage.put("record", value);
      await this.ctx.storage.setAlarm(value.expiresAt);
      return new Response(null, { status: 201 });
    }
    if (request.method === "GET" && url.pathname === "/retrieve") {
      const value = await this.ctx.storage.transaction(async (txn) => {
        const record = await txn.get("record");
        if (!record) return { status: 404 };
        await txn.delete("record");
        if (record.expiresAt <= Date.now()) return { status: 410 };
        return { status: 200, record };
      });
      if (value.status !== 200) return new Response(null, { status: value.status });
      return Response.json({ iv: value.record.iv, ciphertext: value.record.ciphertext }, {
        headers: { "Cache-Control": "no-store, private" },
      });
    }
    return new Response(null, { status: 404 });
  }

  async alarm() {
    await this.ctx.storage.deleteAll();
  }
}
