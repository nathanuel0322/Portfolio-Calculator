// Cloudflare Pages Function: GET /api/prices?symbol=AAPL&start=YYYY-MM-DD&end=YYYY-MM-DD
// Proxies Tiingo end-of-day prices so the API token never reaches the browser.
// Returns { prices: [{ date, close }] }, where close is the split- and dividend-adjusted close.

interface Env {
    TIINGO_TOKEN?: string;
}

interface TiingoPrice {
    date: string;
    adjClose: number;
}

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const SYMBOL = /^[A-Za-z0-9.-]{1,12}$/;

function json(body: unknown, status = 200, headers: Record<string, string> = {}): Response {
    return new Response(JSON.stringify(body), {
        status,
        headers: { "Content-Type": "application/json", ...headers },
    });
}

export async function onRequestGet({ request, env }: { request: Request; env: Env }): Promise<Response> {
    const params = new URL(request.url).searchParams;
    const symbol = params.get("symbol") ?? "";
    const start = params.get("start") ?? "";
    const end = params.get("end") ?? "";

    if (!SYMBOL.test(symbol) || !DATE.test(start) || !DATE.test(end) || start > end) {
        return json({ error: "Invalid symbol or date range." }, 400);
    }
    if (!env.TIINGO_TOKEN) {
        return json({ error: "The price service isn't configured." }, 500);
    }

    // Tiingo writes share classes with a dash (BRK-B), listings often use a dot (BRK.B).
    const ticker = encodeURIComponent(symbol.replace(".", "-").toLowerCase());
    const upstream = await fetch(
        `https://api.tiingo.com/tiingo/daily/${ticker}/prices?startDate=${start}&endDate=${end}&resampleFreq=daily`,
        { headers: { Authorization: `Token ${env.TIINGO_TOKEN}`, "Content-Type": "application/json" } }
    );

    if (upstream.status === 404) {
        return json({ error: `No price data found for ${symbol}.` }, 404);
    }
    if (upstream.status === 429) {
        return json({ error: "The price service is busy. Please try again later." }, 429);
    }
    if (!upstream.ok) {
        return json({ error: `Couldn't load prices for ${symbol}.` }, 502);
    }

    const rows = (await upstream.json()) as TiingoPrice[];
    if (!Array.isArray(rows) || rows.length === 0) {
        return json({ error: `No prices for ${symbol} between ${start} and ${end}.` }, 404);
    }

    const prices = rows.map((row) => ({ date: row.date.substring(0, 10), close: row.adjClose }));
    return json({ prices }, 200, { "Cache-Control": "public, max-age=3600" });
}
