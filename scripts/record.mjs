// Records every coach phrase with ElevenLabs into audio/<coach>/<key>.mp3.
// Needs ELEVENLABS_API_KEY. Voice IDs live in voices.json. Only new or changed phrases are recorded.
import fs from "node:fs";
import crypto from "node:crypto";
import { COACHES, phrases } from "./phrases.js";
const key = process.env.ELEVENLABS_API_KEY;
if (!key) { console.error("Missing ELEVENLABS_API_KEY secret."); process.exit(1); }
const voices = JSON.parse(fs.readFileSync("voices.json", "utf8"));
const manPath = "audio/manifest.json";
const man = fs.existsSync(manPath) ? JSON.parse(fs.readFileSync(manPath, "utf8")) : {};
const only = (process.env.ONLY_COACH || "").trim();
let made = 0, chars = 0;
for (const c of COACHES) {
  if (only && only !== c.id) continue;
  const v = voices[c.id];
  if (!v || !v.voice_id) { console.log(`Skipping ${c.name}: no voice_id in voices.json`); continue; }
  fs.mkdirSync(`audio/${c.id}`, { recursive: true });
  man[c.id] ||= {};
  for (const [k, text] of phrases(c)) {
    const h = crypto.createHash("sha1").update(v.voice_id + "|" + text).digest("hex").slice(0, 10);
    const file = `audio/${c.id}/${k}.mp3`;
    if (man[c.id][k] === h && fs.existsSync(file)) continue;
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${v.voice_id}?output_format=mp3_44100_64`, {
      method: "POST", headers: { "xi-api-key": key, "Content-Type": "application/json", Accept: "audio/mpeg" },
      body: JSON.stringify({ text, model_id: v.model || "eleven_multilingual_v2", voice_settings: { stability: v.stability ?? 0.45, similarity_boost: 0.8, style: v.style ?? 0.3, use_speaker_boost: true } })
    });
    if (!r.ok) { console.error(`Failed ${c.id}/${k}: ${r.status} ${await r.text()}`); process.exit(1); }
    fs.writeFileSync(file, Buffer.from(await r.arrayBuffer()));
    man[c.id][k] = h; made++; chars += text.length;
    fs.writeFileSync(manPath, JSON.stringify(man, null, 1));
  }
}
fs.writeFileSync(manPath, JSON.stringify(man, null, 1));
console.log(`Recorded ${made} new clips (${chars} characters).`);
