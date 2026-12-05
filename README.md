# ফার্মমার্কেট

**From harvest to fair price.** A responsive, browser-based farm-to-market decision-support app for comparing market prices, buyer offers and selling costs before deciding where and when to sell.

The app runs entirely in the browser. There is no backend, database server, server-side authentication, SMS, or payment service. Profile and activity data are stored in the browser's `localStorage` on the current device.

## Get started

Requirements: Node.js 20+ and npm.

```bash
npm install
npm run dev
```

Open the Vite URL shown in the terminal (normally `http://localhost:5173`).

To create a production build and preview it locally:

```bash
npm run build
npm run preview
```

## Publish as a website

GitHub Actions builds and publishes every push to the `release` branch. The repository's Pages source must be set to **GitHub Actions**. The public site URL is `https://nur-mohammad32.github.io/FarmMarket/`.

## Deploy to Vercel

Import `Nur-Mohammad32/FarmMarket` into Vercel and select `release` as the production branch. Use the Vite preset with the repository root as the project directory; the default build command is `npm run build` and the output directory is `dist`. No environment variables are required. Leave `VITE_BASE_PATH` unset so the app uses `/` on Vercel; the GitHub Pages workflow sets its own base path independently.

The app is browser-only: profile data and the PIN stay in each browser's local storage and are not shared across devices. The Vercel deployment does not add server-side authentication or a database.

## Profiles and roles

New users choose a Farmer or Buyer profile, then enter their name and Bangladesh mobile number and choose a division, district and upazila/thana. Union/ward and village/area details make the address more specific. Farm size and crop preferences are optional for farmers; buyers can record crop interests. The top-bar demo role switch also previews the Sahayak and Admin screens; it is not authentication or role-based access control.

Registration requires a 4-digit PIN, and sign-in uses the registered mobile number and PIN. The phone number stays in this browser and is not verified. The PIN is stored as a salted hash in this browser and is not sent to or verified by a server. This local PIN gate is not server-based account security; someone with access to the browser's local data can bypass it. Profiles and activity stay on this device and are not shared with other users. Logging out keeps the profile and activity saved and returns to the PIN sign-in screen; the language preference remains saved. Clearing this browser's site data also clears saved data. Existing profiles created before PIN sign-in was added will be prompted to set a PIN.

## Features

- Farmer dashboard, harvest listings and crop planner; buyer dashboard with local lot recommendations, produce browsing, lot details, offer tracking and an orders-and-payments placeholder; illustrative Admin dashboard.
- Market price history and net-proceeds comparisons.
- Buyer offers, negotiation and farmer-confirmed workflows.
- Group selling, transport estimates, storage and collection-centre listings.
- Sales records, payment tracking and CSV export.
- Sell-or-wait and glut alerts, buyer payment-history summaries, buyer grade-reference photos and Bangla SMS previews.
- Sahayak field-agent screens (temporary screen state only), a pre-filled voice-listing form that requires farmer confirmation, and a bilingual voice assistant with browser speech input and role-specific examples.
- English/Bangla interface toggle.
- Browser-local 4-digit PIN sign-in for farmer and buyer profiles.
- Responsive layouts and browser-local data persistence.

Prices, buyers, providers, facilities, Admin metrics and offline weather are local illustrative records, not live market data. Buyer recommendations use a simple local rule, and the dashboard does not have completed buyer-order or payment data; order placement, pickup and payment recording are not implemented, so order-time PIN confirmation is not available yet. Buyer payment-history summaries and reference photos are not independently verified. Uploaded offer photos are stored in this browser only. Buyer scores, price-review flags and receipt extraction use fixed examples; the app does not run live matching, anomaly analysis, receipt parsing or a trained AI model. Receipt review supports one supplied sample only. Forecasts, comparisons and prices do not guarantee a sale or profit. The voice assistant transcribes speech only in supported browsers, and the browser's speech service may process audio externally; FarmMarket does not save audio or transcripts.

## Project structure

- `src/` — React application, pages, components and browser-local data workflows.
- `src/data/seed.js` — local reference records for prices, offers and workflows.
- `src/data/locations.json` — bilingual Bangladesh division, district and upazila reference data.
- `src/api.js` — frontend-only state and workflow helpers; mutations persist to `localStorage`.

The administrative location reference data is from [Open Admin Data's Bangladesh administrative divisions dataset](https://github.com/open-admin-data/bangladesh-administrative-divisions), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## Tools and AI used

- **AI-assisted work:** GitHub Copilot was used to implement and review application features. Matching, price-review and receipt behavior use fixed rule-based examples, not live AI features.
- **Application libraries:** React, React DOM and Lucide React.
- **Build and quality tools:** Vite, `@vitejs/plugin-react`, ESLint, `eslint-plugin-react`, `eslint-plugin-react-hooks`, `@eslint/js` and `globals`.
- **Dataset:** Open Admin Data's Bangladesh administrative divisions dataset, used by `src/data/locations.json` (CC BY 4.0).
- **Local reference data:** Prices, offers, weather, payment history and other market records in `src/data/seed.js` are examples, not live market data; no external market-price dataset is included.

Before submission, add any other AI tools used by the team to write project code, text or data.

## Quality checks

```bash
npm test
npm run lint
npm run build
```
