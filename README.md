# ফার্মমার্কেট (FarmMarket)

**From harvest to fair price.** A marketplace that helps smallholder vegetable farmers in Bangladesh compare buyer offers by the money they actually keep after costs, find buyers before harvest, and sell together in larger lots.

**Live demo:** https://farm-market-sigma.vercel.app/

Aethermind 2026 · Category 2.1 Agriculture (Agritech) · UN SDG Target 2.3

> **Round 1 note:** this repository contains only the static, frontend-only mockup and documentation (rulebook 5.3). All data is illustrative, and AI features are shown with fixed examples. Backend, database and AI code will be built during 11–20 December 2026.

## The problem

Small vegetable farmers usually decide where to sell after the crop is cut, with a single price quote from a local trader and no way to compare options. Three gaps meet at that moment:

- **Information:** no comparable, cost-adjusted prices, and mixed units such as a 60 kg "maund".
- **Scale:** lots too small for supershops, processors or a full truck.
- **Timing:** no buyer lined up before harvest, so produce is sold under pressure or lost in gluts.

## How it works

1. **List:** the farmer lists a crop about 10 days before harvest (crop, kg, harvest date).
2. **Match:** the lot is shown to suitable, verified buyers.
3. **Offer:** buyers send offers with price, quantity, pickup and payment terms; the service fee is shown upfront.
4. **Compare:** the farmer sees offers ranked by **money in hand** after transport, commission and payment time, then accepts, counters or declines. Neighbours can combine produce into a group lot.
5. **Pickup:** a local field agent (Sahayak) records weight and grade; small orders use self-service weighing with a scale photo.
6. **Payment:** the buyer pays the farmer directly by bKash or bank; the farmer confirms receipt.

The farmer always makes the final decision. FarmMarket never forces a sale or guarantees a price.

## Roles

| Role | What they do |
| --- | --- |
| Farmer | Lists crops, compares offers, sells individually or in a group. Always free. |
| Buyer | Supershops, processors, caterers and wholesalers. Browse lots and make offers. |
| Sahayak | Local field agent who onboards farmers and checks weight and grade at pickup. |
| Admin | Platform team that verifies buyers, reviews flagged prices and handles billing. |

## Business model

Buyers pay a crop-based service fee only when a sale is completed: 1% for low-value crops, 1.5% for regular vegetables and 2% for high-value crops. There are no subscriptions, and farmers never pay. Buyers pay farmers directly; the platform invoices its fee monthly.

## Features in this mockup

- **Farmers:** simple home screen with the best offer and alerts, crop listing, offer comparison by net proceeds, group selling, sales records with CSV export.
- **Buyers:** upcoming lots with recommendations, lot details with a grade reference photo, offers with the fee shown upfront, offer tracking.
- **Decision support (illustrative):** sell-or-wait card, glut warning, buyer payment-reliability summary, price-review flags.
- **Sahayak and Admin:** illustrative screens for field work, buyer verification, fee invoices and platform metrics.
- **Accessibility:** Bangla and English interface, responsive layout for mobile, voice assistant demo.
- **Local profiles:** onboarding with Bangladesh location data and a 4-digit PIN; all data stays in the browser.

### Try the demo

1. Open the [live demo](https://farm-market-sigma.vercel.app/) and create a local profile. Nothing is verified or sent anywhere.
2. As a **farmer**, use Home, Sell, Offers and My account.
3. Use the **demo role switch** in the top bar to view the Buyer, Sahayak and Admin screens.
4. Switch between **বাংলা** and **English** from the top bar.

## Tech stack

| Layer | Now (Round 1 mockup) | Planned (build phase) |
| --- | --- | --- |
| Frontend | React 18, Vite, Lucide React | Same, as a PWA |
| Backend | None (browser `localStorage`) | Python FastAPI, PostgreSQL |
| AI | Fixed illustrative examples | Price anomaly detection, two-way matching, price-range model, glut warning |
| Hosting | Vercel | Vercel (frontend) and Render or Railway (API) |



## Limitations

- This is a frontend-only prototype. Profiles, PINs and activity are stored in the browser and are not shared between devices.
- Prices, offers, weather and metrics are illustrative examples, not live market data.
- Voice input works only in browsers that support speech recognition.

## AI tools and outside services

As required by rulebook 7.2:

- **AI tools:** GitHub Copilot (code); Claude by Anthropic (planning documents, README and pitch text).
- **Outside services:** browser Web Speech API (voice input), Google Fonts (Hind Siliguri, Plus Jakarta Sans), Vercel (hosting), GitHub Actions (build workflow).
- **Open-source libraries:** React, React DOM, Lucide React, Vite, `@vitejs/plugin-react`, ESLint and its React plugins.
- **Data:** [Bangladesh administrative divisions](https://github.com/open-admin-data/bangladesh-administrative-divisions) by Open Admin Data (CC BY 4.0). All market data is illustrative.

## License

Released under the [MIT License](LICENSE).
