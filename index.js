/**
 * Cloudflare Worker — سيرفر مجاني بيبعت إشعارات عن طريق Firebase Cloud Messaging (FCM)،
 * عشان الإشعار يوصل حتى لو التطبيق مقفول خالص.
 *
 * مجاني ١٠٠٪ ومحتاج صفر بطاقة بنك، على عكس Firebase Cloud Functions.
 *
 * الأسرار المطلوبة (تتحط بالأمر: npx wrangler secret put NAME):
 *   FIREBASE_SA_JSON    -> محتوى ملف Service Account JSON كامل (سطر واحد)
 *   FIREBASE_PROJECT_ID -> معرف مشروعك، مثال: sohba-978a4
 *   APP_SECRET          -> كلمة سر بسيطة من اختيارك، تمنع أي حد غريب يبعت إشعارات بدالك
 *
 * التطبيق (index.html) بيبعت طلب POST للسيرفر ده لما حاجة تستاهل إشعار
 * (رسالة جديدة، دعوة لروم...)، وهو اللي يكلم FCM فعليًا.
 */

export default {
  async fetch(req, env) {
    if (req.method !== "POST") return new Response("Not found", { status: 404 });

    let body;
    try { body = await req.json(); } catch { return new Response("Bad JSON", { status: 400 }); }

    if (body.secret !== env.APP_SECRET) {
      return new Response("Unauthorized", { status: 401 });
    }
    const { token, title, text, url, tag } = body;
    if (!token || !title) return new Response("Missing token/title", { status: 400 });

    try {
      const accessToken = await getGoogleAccessToken(env);
      const res = await fetch(
        `https://fcm.googleapis.com/v1/projects/${env.FIREBASE_PROJECT_ID}/messages:send`,
        {
          method: "POST",
          headers: { authorization: `Bearer ${accessToken}`, "content-type": "application/json" },
          body: JSON.stringify({
            message: {
              token,
              notification: { title, body: text || "" },
              data: { url: url || "./", tag: tag || "shilla" },
              webpush: { fcm_options: { link: url || "./" } },
            },
          }),
        }
      );
      const data = await res.json();
      if (!res.ok) return new Response(JSON.stringify(data), { status: 502 });
      return new Response(JSON.stringify({ ok: true }), { headers: { "content-type": "application/json" } });
    } catch (e) {
      return new Response("Server error: " + e.message, { status: 500 });
    }
  },
};

/* ===================== Google OAuth2 (Service Account) ===================== */

async function getGoogleAccessToken(env) {
  const sa = JSON.parse(env.FIREBASE_SA_JSON);
  const header = { alg: "RS256", typ: "JWT" };
  const now = Math.floor(Date.now() / 1000);
  const claims = {
    iss: sa.client_email,
    scope: "https://www.googleapis.com/auth/firebase.messaging",
    aud: "https://oauth2.googleapis.com/token",
    iat: now,
    exp: now + 3600,
  };
  const enc = o => btoa(JSON.stringify(o)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const unsigned = `${enc(header)}.${enc(claims)}`;

  const key = await crypto.subtle.importKey(
    "pkcs8", pemToBuf(sa.private_key),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]
  );
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(unsigned));
  const jwt = `${unsigned}.${btoa(String.fromCharCode(...new Uint8Array(sig))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")}`;

  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: `grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=${jwt}`,
  });
  const data = await res.json();
  if (!data.access_token) throw new Error("Google auth failed: " + JSON.stringify(data));
  return data.access_token;
}

function pemToBuf(pem) {
  const b64 = pem.replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
  const bin = atob(b64);
  const buf = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
  return buf.buffer;
}
