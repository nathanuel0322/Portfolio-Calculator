# Portfolio-Calculator

- No pull requests: I'm the only programmer here. When work is done, commit it without asking, but ask before pushing: a push to `main` deploys the live site (Cloudflare Pages; the old Netlify site is gone).
- Stock prices come from Tiingo through `functions/api/prices.ts`, which needs the `TIINGO_TOKEN` secret (Cloudflare Pages settings; `.dev.vars` locally). Test it with `npm run build && npx wrangler pages dev dist`.
- Live site: https://portfolio-calculator.pages.dev (also the GitHub homepage link). The README demo GIF is `docs/demo.gif`.
- Tiingo free plan: 50 requests/hour, 1,000/day, 500 symbols/month, shared by all visitors, and licensed for internal use only (a public site technically needs a redistribution licence).
- Open: the Alpha Vantage key is still valid at Alpha Vantage (only the Cloudflare variable was deleted), so revoke it there; the Results line chart draws a dot on every point (turn dots off in `Results.tsx`).
