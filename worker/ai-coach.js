// Wayfinder Fit AI coach: one Cloudflare Worker for every AI feature in the app (Wayfinder plan, step 3).
// Routes (all POST, JSON in and out):
//   /gear   one photo of someone's gear            -> the app's gear names
//   /room   1 to 4 photos or video frames of a room -> gear, space limits and exercises to avoid
//   /clip   up to 8 frames of a land, skate or surf clip, plus the phone's body measurements -> rubric-based feedback, confidence, drills and gym picks
//   /form   up to 8 frames of a gym set             -> what's good, what to fix, one cue
//   /focus  the surfer's biggest weakness (text)    -> water drills, gym picks, breathing, visualisation
// Secret needed: ANTHROPIC_API_KEY (`npx wrangler secret put ANTHROPIC_API_KEY`). Never put the key in the app.
import Anthropic from "@anthropic-ai/sdk";

const GEAR = ["Full gym", "Dumbbells or kettlebells", "Resistance bands", "Pull-up bar", "Medicine ball", "Rower, bike or ski erg", "Box, bench or step", "Pool or ocean swims"];
const ALLOWED = ["https://nolsys.github.io", "http://localhost:8767"];
const MODEL = "claude-opus-5-5";
const MAX_IMG = 1_500_000; // base64 characters per image, about 1 MB

const json = (o, cors, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...cors, "Content-Type": "application/json" } });
const img = du => { const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(du || ""); return m && m[2].length <= MAX_IMG ? { type: "image", source: { type: "base64", media_type: m[1], data: m[2] } } : null; };
const images = (list, max) => { const out = (Array.isArray(list) ? list : []).slice(0, max).map(img); return out.length && out.every(Boolean) ? out : null; };
const str = (v, n = 400) => String(v ?? "").slice(0, n);
// The API's structured output doesn't accept maxItems, so the limit rides along unsent (non-enumerable) and is applied after.
const strArr = (n = 6) => Object.defineProperty({ type: "array", items: { type: "string" } }, "max", { value: n });
const cap = (schema, out) => { for (const [k, p] of Object.entries(schema.properties || {})) if (Array.isArray(out[k]) && p.max) out[k] = out[k].slice(0, p.max); return out; };
const obj = props => ({ type: "object", properties: props, required: Object.keys(props), additionalProperties: false });

// One structured call. Opus 5.5: thinking is always on, effort sets depth. Server-side fallback rescues a declined request.
async function ask(env, content, schema, effort = "medium") {
  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
  const res = await client.beta.messages.create({
    model: MODEL, max_tokens: 16000,
    betas: ["server-side-fallback-2026-07-01"], fallbacks: "default",
    output_config: { effort, format: { type: "json_schema", schema } },
    messages: [{ role: "user", content }]
  });
  if (res.stop_reason === "refusal") throw Object.assign(new Error("declined"), { status: 422 });
  if (res.stop_reason === "max_tokens") throw Object.assign(new Error("too long"), { status: 502 });
  const text = res.content.filter(b => b.type === "text").map(b => b.text).join("");
  return cap(schema, JSON.parse(text));
}

const ROUTES = {
  async gear(b, env) {
    const pics = images([b.image], 1); if (!pics) return null;
    const out = await ask(env, [...pics, { type: "text", text: `This photo shows where someone trains. List the training equipment you can clearly see. Use only these names in "gear": ${JSON.stringify(GEAR)}. Use "Full gym" only for a commercial-style gym with racks and machines. A bench, box or sturdy step counts as "Box, bench or step". Leave out anything you are unsure of. "seen" is a short plain list of what you see.` }],
      obj({ gear: strArr(8), seen: { type: "string" } }), "low");
    return { gear: out.gear.filter(g => GEAR.includes(g)), seen: str(out.seen, 200) };
  },
  async room(b, env) {
    const pics = images(b.images, 4); if (!pics) return null;
    const lib = (Array.isArray(b.library) ? b.library : []).slice(0, 120).map(x => [str(x[0], 20), str(x[1], 60), str(x[2], 10)]);
    const ids = lib.map(x => x[0]);
    const out = await ask(env, [...pics, { type: "text", text: `These photos or video frames show the room or space where a surfer trains, and their gear.
1. "gear": the training equipment you can clearly see, using only these names: ${JSON.stringify(GEAR)}. "Full gym" only for a gym with racks and machines.
2. "ceiling": "low" if an overhead press or a jump could hit the ceiling or a beam, otherwise "ok". "floor": "small" if there is less than about 2 m by 2 m clear, "medium" up to about 3 m by 3 m, else "large".
3. "avoid": ids from this exercise library that would be unsafe or impossible in this space (for example jumps under a low ceiling, broad jumps or bounds in a small floor, slams on a fragile floor). Library as [id, name, equipment]: ${JSON.stringify(lib)}
4. "notes": up to 3 short, practical tips for training in this space, such as where to anchor a band.
Only include what you can see. Leave out anything you are unsure of.` }],
      obj({ gear: strArr(8), ceiling: { type: "string", enum: ["low", "ok"] }, floor: { type: "string", enum: ["small", "medium", "large"] }, avoid: strArr(40), notes: strArr(3) }));
    return { gear: out.gear.filter(g => GEAR.includes(g)), ceiling: out.ceiling, floor: out.floor, avoid: out.avoid.filter(i => ids.includes(i)), notes: out.notes.map(n => str(n, 200)) };
  },
  async clip(b, env) {
    const pics = images(b.frames, 8); if (!pics) return null;
    const r = b.rubric || {}, kind = ["land", "skate", "surf"].includes(b.kind) ? b.kind : "surf";
    const lib = (Array.isArray(b.library) ? b.library : []).slice(0, 120).map(x => [str(x[0], 20), str(x[1], 60)]), ids = lib.map(x => x[0]);
    const what = { land: "a close-up clip filmed on land (pop-ups or a drill)", skate: "a surfskate or skateboard drill", surf: "a surf clip filmed from the beach" }[kind];
    const out = await ask(env, [...pics, { type: "text", text: `These are ${pics.length} frames, in order, from ${what}. The surfer is working on: ${str(b.move, 80)}.
Their surfing assessment rubric for this move:
Achieved: ${str((r.a || []).join("; "))}
Merit: ${str((r.m || []).join("; "))}
Excellence: ${str((r.e || []).join("; "))}
The app's body tracker measured this on the phone (it can be wrong when the surfer is small or hidden by spray): ${str(b.metrics, 600)}
Coach this surfer like a calm, encouraging surf coach would. Judge only what the frames show; say so in "seen" if the surfer is too small, blurry or out of frame to judge.
"confidence": how sure you can be from these frames: "High", "Medium" or "Low". Surf clips from the beach are rarely "High".
"coach_check": true if a human coach should look at this clip before the surfer acts on it.
"level": the rubric level the frames best match, or "Can't tell". "good": up to 3 things done well. "fix": up to 3 things to change, most important first, each with the body part and what to do. "next_drill": one ${kind === "surf" ? "in-water" : kind === "skate" ? "skate" : "land"} drill for next session. "land_drill": one land or surfskate drill that builds it.
"gym": up to 4 exercise ids from this library [id, name] that build the strength, power or mobility this move needs: ${JSON.stringify(lib)}` }],
      obj({ seen: { type: "string" }, confidence: { type: "string", enum: ["High", "Medium", "Low"] }, coach_check: { type: "boolean" }, level: { type: "string", enum: ["Not yet", "Achieved", "Merit", "Excellence", "Can't tell"] }, good: strArr(3), fix: strArr(3), next_drill: { type: "string" }, land_drill: { type: "string" }, gym: strArr(4) }), "high");
    out.gym = out.gym.filter(i => ids.includes(i));
    if (kind === "surf" && out.confidence === "High") out.confidence = "Medium";
    return out;
  },
  async form(b, env) {
    const pics = images(b.frames, 8); if (!pics) return null;
    return ask(env, [...pics, { type: "text", text: `These are ${pics.length} frames, in order, from one set of ${str(b.exercise, 80)}. The coaching cue is: ${str(b.cue, 200)}
Judge only what the frames show and stay practical. This is coaching, not a medical assessment. "good": up to 3 things done well. "fix": up to 3 things to change, most important first. "cue": one short cue to say before the next set.` }],
      obj({ good: strArr(3), fix: strArr(3), cue: { type: "string" } }));
  },
  async focus(b, env) {
    const weak = str(b.weakness, 300); if (!weak) return null;
    const lib = (Array.isArray(b.library) ? b.library : []).slice(0, 120).map(x => [str(x[0], 20), str(x[1], 60)]);
    const out = await ask(env, [{ type: "text", text: `A surfer wants to fix this: "${weak}". Their level: ${str(b.level, 40)}. The waves they surf: ${str(b.breaks, 200)}.
Build a one-week focus plan. "water": up to 4 in-water drills. "skate": up to 2 surfskate drills. "gym": up to 5 exercise ids from this library [id, name] that build it: ${JSON.stringify(lib)}. "breathing": one breathing practice. "visualisation": a short visualisation script of 4 to 6 lines. Keep every line short and practical.` }],
      obj({ water: strArr(4), skate: strArr(2), gym: strArr(5), breathing: { type: "string" }, visualisation: strArr(6) }));
    const ids = lib.map(x => x[0]); out.gym = out.gym.filter(i => ids.includes(i)); return out;
  }
};

export default {
  async fetch(req, env) {
    const origin = req.headers.get("Origin") || "";
    const cors = { "Access-Control-Allow-Origin": ALLOWED.includes(origin) ? origin : ALLOWED[0], "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Vary": "Origin" };
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    const route = ROUTES[new URL(req.url).pathname.replace(/^\/+|\/+$/g, "")];
    if (req.method !== "POST" || !ALLOWED.includes(origin) || !route) return json({ error: "Not allowed" }, cors, 403);
    if (+(req.headers.get("Content-Length") || 0) > 13_000_000) return json({ error: "Too big. Send fewer or smaller pictures." }, cors, 413);
    let body; try { body = await req.json(); } catch { return json({ error: "Bad request" }, cors, 400); }
    try {
      const out = await route(body, env);
      return out ? json(out, cors) : json({ error: "Missing or oversized pictures or text" }, cors, 400);
    } catch (e) {
      if (e?.status === 422) return json({ error: "The coach couldn't review this one. Try another clip or photo." }, cors, 422);
      if (e instanceof Anthropic.RateLimitError) return json({ error: "The coach is busy. Try again in a minute." }, cors, 429);
      if (e instanceof Anthropic.APIError) {
        const info = { status: e.status ?? null, type: e.error?.error?.type ?? null, message: String(e.error?.error?.message ?? "").slice(0, 200) };
        console.log("Anthropic API error", JSON.stringify(info));
        return json({ error: "The coach is busy. Try again soon.", detail: info }, cors, 502);
      }
      if (e instanceof SyntaxError) return json({ error: "The coach's answer didn't come through. Try again." }, cors, 502);
      throw e;
    }
  }
};
