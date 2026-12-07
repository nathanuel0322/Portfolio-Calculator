export interface PricePoint {
    date: string; // YYYY-MM-DD
    close: number; // split- and dividend-adjusted close
}

export interface DataResult {
    initialBalance: number;
    initialDate: string;
    weight: number;
    data: PricePoint[];
    sharesondayone: number;
}

export interface Allocation {
    symbol: string;
    weight: number;
}

// Daily prices from start to end (inclusive), oldest first. Throws an Error with a user-facing message.
export async function getPriceHistory(symbol: string, start: string, end: string): Promise<PricePoint[]> {
    const response = await fetch(`/api/prices?${new URLSearchParams({ symbol, start, end })}`);
    const body = await response.json().catch(() => null);
    if (!response.ok || !body?.prices?.length) {
        throw new Error(body?.error ?? `Couldn't load prices for ${symbol}.`);
    }
    return body.prices;
}

// How each holding of the portfolio moved between start and end. Throws if any symbol fails.
export async function buildPortfolio(
    balance: number,
    start: string,
    end: string,
    allocation: Allocation[]
): Promise<{ [symbol: string]: DataResult }> {
    const entries = await Promise.all(
        allocation.map(async ({ symbol, weight }) => {
            const data = await getPriceHistory(symbol, start, end);
            const initialBalance = balance * (weight / 100);
            const result: DataResult = {
                initialBalance: parseFloat(initialBalance.toFixed(2)),
                initialDate: start,
                weight,
                data,
                sharesondayone: initialBalance / data[0].close,
            };
            return [symbol, result] as const;
        })
    );
    return Object.fromEntries(entries);
}
