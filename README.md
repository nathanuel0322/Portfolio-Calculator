# Portfolio Calculator

Pick a few stocks, a starting balance, and a date in the past. The app shows what that portfolio would be worth today, stock by stock.

**Live site:** https://portfolio-calculator.pages.dev

![Building a portfolio of AAPL, MSFT, and NVDA from 2015 to today, then viewing the results](docs/demo.gif)

## Features

- Build a portfolio of up to five US stocks, with a starting balance and a weight for each one.
- Pick any start and end date. Price history goes back more than 30 years.
- See each holding's value over time on line charts, the allocation on a pie chart, and the profit or loss for every stock.
- Prices are adjusted for splits and dividends, so a stock split never shows up as a crash.
- Sign in with an email and password. Every search is saved, and you can rerun a past search with one click.

## Tech stack

- React 18, TypeScript, and Vite
- Tailwind CSS
- Recharts for the charts
- Firebase Authentication and Cloud Firestore for accounts and saved searches
- Tiingo end-of-day prices, served through a Cloudflare Pages Function
- Hosted on Cloudflare Pages

## How it works

The browser never talks to Tiingo directly. It calls `/api/prices`, a Cloudflare Pages Function in [`functions/api/prices.ts`](functions/api/prices.ts). The function checks the request, adds the API key on the server, and asks Tiingo for daily prices in the chosen range. It sends back only the date and the adjusted closing price for each trading day, so the key never reaches the browser.

## Running it locally

You need Node 20 or newer, a Firebase project with email sign-in and Firestore turned on, and a free [Tiingo](https://www.tiingo.com) API key.

1. Install the dependencies:

   ```bash
   npm install
   ```

2. Create a `.env` file with your Firebase settings:

   ```
   VITE_API_KEY=
   VITE_AUTH_DOMAIN=
   VITE_PROJECT_ID=
   VITE_STORAGE_BUCKET=
   VITE_MESSAGING_SENDER_ID=
   VITE_APP_ID=
   ```

3. Create a `.dev.vars` file with your Tiingo key:

   ```
   TIINGO_TOKEN=
   ```

4. Build the app and serve it with the price function:

   ```bash
   npm run build && npx wrangler pages dev dist
   ```

   Then open http://localhost:8788.

`npm run dev` serves the front end only, so price lookups fail there. Both `.env` and `.dev.vars` are git-ignored.

## Credits

This started as a team project with [Camilo Chafloque](https://github.com/JuanCamiloChafloque/Portfolio-Calculator) and prnvjn. I later took it over, migrated it to TypeScript, and moved the price data to Tiingo.
