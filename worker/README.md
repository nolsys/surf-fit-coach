# Gear reader setup (about 10 minutes)

1. Make a free Cloudflare account at dash.cloudflare.com.
2. Get an Anthropic API key at console.anthropic.com (add a few dollars of credit; each photo costs well under a cent).
3. On a computer with Node installed, in this `worker` folder:
   - `npx wrangler login`
   - `npx wrangler secret put ANTHROPIC_API_KEY` and paste the key when asked
   - `npx wrangler deploy`
4. Copy the address it prints (like `https://wayfinder-gear-reader.<you>.workers.dev`) into `GEAR_API` near the top of `app.js`.

The key stays on Cloudflare, never in the app. The worker only answers the app's own website.
