// Wayfinder Fit gear reader: a Cloudflare Worker.
// The app sends a photo; this asks Claude what training gear is in it and returns the app's gear names.
// Secret needed: ANTHROPIC_API_KEY (set with `npx wrangler secret put ANTHROPIC_API_KEY`). Never put the key in the app.
const GEAR = ["Full gym", "Dumbbells or kettlebells", "Resistance bands", "Pull-up bar", "Medicine ball", "Rower, bike or ski erg", "Box, bench or step"];
const ALLOWED = ["https://nolsys.github.io", "http://localhost:8767"];

export default {
  async fetch(req, env) {
    const origin = req.headers.get("Origin") || "";
    const cors = { "Access-Control-Allow-Origin": ALLOWED.includes(origin) ? origin : ALLOWED[0], "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" };
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    if (req.method !== "POST" || !ALLOWED.includes(origin)) return new Response("Not allowed", { status: 403, headers: cors });
    let body; try { body = await req.json(); } catch { return new Response("Bad request", { status: 400, headers: cors }); }
    const m = /^data:(image\/(?:jpeg|png|webp));base64,(.+)$/.exec(body.image || "");
    if (!m || m[2].length > 1_500_000) return new Response("Send one JPEG under about 1 MB", { status: 400, headers: cors });
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({
        model: "claude-haiku-5-5", max_tokens: 300,
        messages: [{ role: "user", content: [
          { type: "image", source: { type: "base64", media_type: m[1], data: m[2] } },
          { type: "text", text: `This photo shows where someone trains. List the training equipment you can clearly see.\nReply with JSON only: {"gear": [...], "seen": "short plain list of what you see"}.\nUse only these names in "gear": ${JSON.stringify(GEAR)}. Use "Full gym" only for a commercial-style gym with racks and machines. A bench, box or sturdy step counts as "Box, bench or step". Leave anything you are unsure of out.` }
        ] }]
      })
    });
    if (!r.ok) return new Response("Gear reader is busy, try again", { status: 502, headers: cors });
    const out = await r.json();
    let parsed = { gear: [], seen: "" };
    try { parsed = JSON.parse((out.content?.[0]?.text || "").replace(/^```json|```$/g, "").trim()); } catch {}
    const gear = (parsed.gear || []).filter(g => GEAR.includes(g));
    return new Response(JSON.stringify({ gear, seen: String(parsed.seen || "").slice(0, 200) }), { headers: { ...cors, "Content-Type": "application/json" } });
  }
};
