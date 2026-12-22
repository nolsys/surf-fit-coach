# AI coach server setup (about 15 minutes)

One small Cloudflare Worker, `ai-coach.js`, runs every AI feature in the app: gear from a photo, fitting workouts to your space, clip feedback (land, skate and surf clips), gym form feedback and My focus plans. It replaces the older `gear-reader.js`.

1. Make a free Cloudflare account at dash.cloudflare.com.
2. Make an Anthropic Console account at platform.claude.com, add some credit, and create an API key. Set a monthly spend limit there too, because anyone who finds the server's address could try to use it.
3. On a computer with Node installed, in this `worker` folder:
   - `npm install`
   - `npx wrangler login`
   - `npx wrangler secret put ANTHROPIC_API_KEY` and paste the key when asked
   - `npx wrangler deploy`
4. Copy the address it prints (like `https://wayfinder-ai-coach.<you>.workers.dev`) into `AI_API` near the top of `app.js`.

The key stays on Cloudflare, never in the app. The server only answers the app's own website (nolsys.github.io).

Cost: it uses Claude Opus 5.5. A clip review sends 8 small frames and usually costs a few cents; a gear photo or space scan costs less. Check real costs in the Console after a few tries.
