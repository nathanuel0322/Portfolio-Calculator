# Portfolio-Calculator

- No pull requests: I'm the only programmer here. When work is done, commit it without asking, but ask before pushing: a push to `main` deploys the live site (Cloudflare Pages; the old Netlify site is gone).
- Stock prices come from Tiingo through `functions/api/prices.ts`, which needs the `TIINGO_TOKEN` secret (Cloudflare Pages settings; `.dev.vars` locally). Test it with `npm run build && npx wrangler pages dev dist`.
