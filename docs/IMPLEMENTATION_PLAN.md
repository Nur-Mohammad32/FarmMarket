# ফার্মমার্কেট — Prototype Implementation Plan

Aethermind 2026 · Category 2.1 Agritech · SDG Target 2.3

This file lists what still has to be built, in the order the competition rules allow.

| Phase | Dates | What is allowed in the repo |
| --- | --- | --- |
| A. Round 1 mockup | now → 5 Dec 2026 | Static frontend mockup and documentation only |
| B. Build phase | 11 Dec 12:00 PM → 20 Dec 11:59 PM | Backend, database, API integrations, AI code |
| C. Demo Day | 21 Dec, 10:00 AM → 2:00 PM code freeze | Setup, final integration, UI polish |

> This document is a plan. It contains no backend, database or AI code. That code is written only after 11 Dec 2026, 12:00 PM (rulebook §5.3).

Tags: **[EXISTS]** already in the mockup · **[UPDATE]** change something that exists · **[NEW]** add it

---

## Phase A — before the Round 1 submission (deadline 5 Dec)

### A1. Compliance fixes (must do before the first commit)

- [x] Delete the empty `server/` and `data/` folders and `.dockerignore` (they look like backend scaffolding).
- [x] **[UPDATE]** `src/api.js`: replace the working logic with fixed demo values in `src/data/seed.js`:
  - `matchOffer()` scoring → a fixed `match: { score, reasons }` stored on each demo offer.
  - Price anomaly rule (median and 35% deviation) → a fixed `anomaly` object on the demo price records; a newly submitted price shows "Submitted for review".
  - `extract()` regex parser → a fixed demo result for one sample receipt.
  - Label each one in the UI as "Illustrative demo — real version built in the build phase".
- [x] Add `LICENSE` (MIT), as rulebook §7.1 requires.
- [x] Add a "Tools and AI used" section to `README.md` (rulebook §7.2): list every AI tool used to write code, text or data, plus outside libraries and datasets.
- [ ] Create a NEW public GitHub repo (its creation date must be on or after 25 Nov). Each member pushes from their own account.

### A2. Mockup screens to add (static UI, demo data only)

| # | Feature | Where | What to show | Done when |
| --- | --- | --- | --- | --- |
| 1 | **[NEW]** Sell-or-wait card | `pages/Dashboard.jsx`, under "Your best selling options" | Best net today, the range expected if the farmer waits 3 days, rain risk, spoilage note, confidence (Low/Medium/High), "Not enough data" state | [x] Card shows in both languages; every number labelled "illustrative" |
| 2 | **[NEW]** Glut early-warning banner | `pages/Dashboard.jsx` and `pages/Harvest.jsx` | "Tomato listings near you for the week of 15 Jan are about 3× usual", with actions: find a buyer early, stagger the harvest, check storage | [x] Banner links to Buyers and Storage; labelled "based on platform listings" |
| 3 | **[NEW]** Voice listing button | Listing modal in `components/Modals.jsx` | Mic button → demo transcript "পাঁচশো কেজি টমেটো, দশ দিন পরে" → form pre-filled → farmer confirms | [x] Pre-filled form is never saved without the farmer pressing Confirm |
| 4 | **[NEW]** Buyer payment-reliability badge | `pages/Buyers.jsx`, offer card | "Paid on time: 18 of 19 sales" or "New buyer — no history" | [x] Badge shown on each offer; late payers labelled clearly |
| 5 | **[UPDATE]** Payment timing in the comparison | `pages/Compare.jsx` | A "Paid when / how" column next to Estimated net | [x] Visible in the net-proceeds table |
| 6 | **[NEW]** Grade photo in the offer terms | Offer modal and offer card | Buyer's reference grade photo, plus deduction rules (for example "over 5% damaged → Tk 2/kg less") | [x] Shown before the farmer accepts |
| 7 | **[NEW]** Sahayak (field agent) mode | New page `pages/Sahayak.jsx`, plus a nav item | Register a farmer on their behalf, record pickup weight and grade, view assigned pickups | [x] Each record shows "Entered by Sahayak [name]" and needs farmer confirmation |
| 8 | **[NEW]** SMS preview | Notification popover in `components/Layout.jsx` | How an offer or weather alert would look as a 160-character Bangla SMS | [x] At least 2 sample SMS messages |
| 9 | **[EXISTS]** Maund → kg conversion, source labels, net-proceeds table, group consent, transport estimate, sales records | — | Check that the Bangla text is correct | — |
| 10 | **[NEW]** Voice assistant screen (Q&A) | Floating mic button on every page + a voice panel in `components/Layout.jsx` | Farmer speaks or types "কোন অফারে আমার বেশি টাকা থাকবে?" → screen shows what it heard ("আপনি জানতে চেয়েছেন: সেরা অফার, টমেটো ৫০০ কেজি — ঠিক আছে?") → answer card + answer text | [x] Bangla browser speech input and typing; shows the heard-question confirmation; no action is completed by voice alone |

### A3. Deploy and submit

- [x] `npm test`, `npm run lint` and `npm run build` pass with no errors.
- [ ] Deploy `dist/` to Vercel, Netlify or GitHub Pages; open the public link in a private window to check it.
- [ ] Add the live link and screenshots to `README.md`.
- [ ] Submit all 4 links: pitch-deck PDF (≤7 pages), YouTube video (≤3 min), GitHub repo, deployed mockup.

---

## Phase B — build phase (11 Dec 12:00 PM → 20 Dec)

### B1. Target structure

```
farmmarket-ai/
  src/                 React PWA (existing)
  backend/
    app/               FastAPI routes
    models/            database models
    ai/                anomaly, price_range, matching, pooling, ocr, sell_wait, glut, voice_assistant
    jobs/              price ingestion, anomaly scan, weather refresh
    tests/
  docs/
```

### B2. Database tables (PostgreSQL)

| Table | Key fields |
| --- | --- |
| users | id, role (farmer, buyer, coop, transporter, sahayak, admin), name, phone, upazila, language |
| listings | id, farmer_id, crop, variety, grade, quantity_kg, harvest_date, location, status |
| price_records | id, crop, market, price, unit, price_per_kg, price_type, source, source_type, observed_at, status, anomaly_score |
| offers | id, buyer_id, crop, grade, price_per_kg, min_kg, max_kg, pickup_location, transport_by, payment_method, payment_days, valid_until, conditions, grade_photo_url |
| matches | offer_id, listing_id, score, reasons (json), shown_at, farmer_action |
| groups | id, offer_id, target_kg, status |
| group_shares | group_id, farmer_id, quantity_kg, grade, consent, price_allocation, costs, payment_status |
| sales | id, listing_id, offer_id, final_kg, grade, deductions, gross, costs, net, paid_amount, paid_at, evidence_url |
| transport_requests | id, provider_id, lots (json), pickup_window, capacity_kg, fare_estimate, farmer_confirmed, provider_confirmed |
| review_queue | id, item_type, item_id, reason, status, reviewer_id |
| alerts | id, user_id, type (offer, weather, glut, sell_wait), body_bn, body_en, sent_sms, created_at |

### B3. API endpoints

| Area | Endpoints |
| --- | --- |
| Auth | `POST /auth/register`, `POST /auth/login` (phone + PIN) |
| Listings | `GET/POST/PATCH /listings` |
| Voice assistant | `POST /voice/query` (audio or text → intent → answer from our own APIs), `POST /voice/listing` (audio → pre-filled listing draft) |
| Prices | `GET /prices?crop&market&type`, `POST /prices` (sent through normaliser and anomaly check) |
| Offers | `GET/POST /offers`, `POST /offers/{id}/negotiate`, `POST /offers/{id}/accept` |
| Decision support | `GET /listings/{id}/options` (net proceeds), `GET /listings/{id}/matches`, `GET /listings/{id}/sell-or-wait`, `GET /alerts/glut?upazila` |
| Groups | `POST /groups`, `POST /groups/{id}/join`, `POST /groups/{id}/consent` |
| Transport | `GET /transport/suggest?group_id`, `POST /transport/requests`, `POST /transport/{id}/confirm` |
| Records | `POST /sales`, `POST /sales/extract` (OCR), `GET /sales/export.csv` |
| Review | `GET /review`, `POST /review/{id}/decision` |

### B4. AI components

| # | Component | Input → output | Method | Guardrail | Metric to show on Demo Day |
| --- | --- | --- | --- | --- | --- |
| 1 | Price normalisation + anomaly detection | Raw price → Tk/kg, price type, anomaly flag | Unit conversion (maund = 40 kg; original unit kept). Robust z-score (median/MAD) per crop × market × price type over 14 days; flag if \|z\| > 3.5 | Flag → review queue; never auto-reject | Precision on 30 hand-labelled test prices |
| 2 | Price range estimate | Crop, market, date → P10–P90 Tk/kg for the next 7 days | Quantile gradient boosting or a seasonal baseline, trained on AgriPriceBD + DAM history | Below the minimum history → "Not enough data" | Interval coverage on held-out months (target near 80%) |
| 3 | Buyer matching | Listing → ranked offers with reasons | Hard filters (crop, grade, date window, distance), then a weighted score; learning-to-rank from accept/decline once data exists | Top 3 reasons shown in Bangla | Correct ranking on 15 test cases |
| 4 | Lot pooling + route planning | Lots + truck capacity + time windows → pooled lots and route | Cluster nearby lots by pickup window; OR-Tools capacity-constrained routing | Suggestion only; both sides confirm | Fare per kg, pooled vs separate trips |
| 5 | Bangla receipt OCR | Receipt image → weight, rate, amount, date | Tesseract (ben + eng) → field parser; optional LLM step validated against a strict JSON schema | Every field confirmed by the farmer | Field accuracy on 20 test receipts |
| 6 | Sell-or-wait signal | Listing + best offer → sell now / waiting may help / not enough data | Expected net from waiting = P50 forecast − storage cost − spoilage rate × days; confidence from interval width and rain forecast | Never decides for the farmer; always shows confidence | Back-test: how often "wait" would have earned more |
| 7 | Glut early warning | Listings by crop × upazila × week → alert | Upcoming volume compared with the historical norm and open buyer demand; alert when the ratio is far above normal | Labelled "based on platform listings"; suggests actions only | Alerts raised on seeded glut scenarios |
| 8 | Bangla voice assistant (stretch) | Bangla speech → intent + details → answer computed by our own system → Bangla speech | Speech-to-text → intent and slot parser → calls our APIs → Bangla answer templates → text-to-speech (details in B4.1) | Repeats what it heard and asks "ঠিক আছে?"; never accepts an offer or moves money by voice alone; never invents a number | Intent accuracy on 30 recorded phrases, including Jashore accents |

Recommendation text is built from computed numbers. An LLM may rephrase it but never adds a number.

### B4.1 Voice assistant design

The assistant only understands the question. Every number in its answer comes from our own APIs, so it is not a thin wrapper around an outside AI (rulebook §7.2), and it cannot invent a price.

**Pipeline:** Bangla speech → text (STT) → intent + details (crop, quantity, date, offer) → our API → Bangla answer template → speech (TTS) + the same answer as text on screen.

**Scope for the 10 days: 5 intents only**

| Intent | Example the farmer says | Answer comes from |
| --- | --- | --- |
| Create listing | "পাঁচশো কেজি টমেটো, দশ দিন পরে" | Pre-filled listing form → farmer confirms |
| Today's price | "আজ যশোরে টমেটোর দাম কত?" | Price board API (with source and time) |
| Best offer | "কোন অফারে আমার বেশি টাকা থাকবে?" | Net-proceeds API |
| Sell or wait | "এখন বেচবো, নাকি অপেক্ষা করবো?" | Sell-or-wait API (with confidence) |
| Payment status | "আমার আগের বিক্রির টাকা কবে পাবো?" | Sales records API |

Anything else → "দুঃখিত, এটা এখনো বুঝতে পারি না" plus buttons for the 5 supported actions.

**Rules**
- Show what was heard and ask "ঠিক আছে?" before acting.
- Accepting an offer, confirming a group share or anything about money always needs a button press.
- Buttons and typing always remain available.
- If an outside LLM is used for intent parsing, its output must match a strict JSON schema; it never writes numbers into the answer.

**STT/TTS options to test on 11–12 Dec (pick by accuracy on our test phrases, do not assume):**
- STT: Chrome Web Speech API (`bn-BD`), Google Cloud Speech-to-Text (Bengali), OpenAI Whisper (Bengali).
- TTS: Google Cloud Text-to-Speech Bengali voices, or the browser's built-in speech synthesis.

The initial browser speech input uses Web Speech API with `bn-BD`; this is provisional until the 30-phrase accuracy test. TTS remains deferred. Depending on the browser, audio may be sent to its speech service; the assistant tells the farmer to review the transcript before submitting it.

**Test set:** 30 recorded phrases (5 intents × 6 phrasings), including rural and Jashore-style pronunciation. Report intent accuracy, slot accuracy and response time.

**Later (after the pilot):** IVR phone-call version for farmers without smartphones.

### B5. Integrations

- [ ] Open-Meteo weather forecast (store the source and fetch time).
- [ ] Bangla STT and TTS provider (chosen after the 11–12 Dec test; keys kept out of the repo).
- [ ] Price ingestion from DAM reports and the AgriPriceBD dataset (store the source on every row).
- [ ] SMS through a sandbox or provider test mode (no real bulk sends in the demo).
- [ ] Image upload for grade photos and receipts.

### B6. Frontend wiring

- [ ] Replace `src/api.js` localStorage calls with a fetch client for the API.
- [ ] Connect each Phase A static screen to its real endpoint.
- [ ] Add loading, empty, error and "Not enough data" states everywhere.
- [ ] Make it a PWA (manifest and offline shell); test on a low-end Android phone.

### B7. Testing

- [ ] Unit tests for the normaliser, anomaly detection, matching and the net-proceeds calculation.
- [ ] Seeded end-to-end demo: list → compare → sell-or-wait → match → group → transport → record.
- [ ] Test with 3–5 farmers by phone or video on 19 Dec; write down what confused them.

### B8. Day plan and commit rule

Commit on at least 8 of the 10 days (plan: all 10). Every member who codes pushes from their own GitHub account.

| Day | Focus |
| --- | --- |
| 11 Dec | Repo structure, DB schema, FastAPI skeleton, load price data |
| 12 Dec | Listings and offers CRUD, login, unit normaliser, demo seed data |
| 13 Dec | Price board API, anomaly detection, review queue, weather |
| 14 Dec | Net-proceeds engine, buyer matching v1 |
| 15 Dec | Group ledger, price range model |
| 16 Dec | Transport pooling and routes, glut warning, OCR pipeline |
| 17 Dec | Sell-or-wait signal, Bangla explanations, SMS sandbox |
| 18 Dec | Deploy, end-to-end test, polish Bangla text; voice intent parser on typed text (stretch) |
| 19 Dec | Farmer testing, fixes; voice assistant: connect STT and TTS, run the 30-phrase test (stretch) |
| 20 Dec | Hardening, metrics, README (tools and AI used), demo script |

**If you fall behind, cut in this order:** voice assistant (keep only voice listing, or drop voice entirely) → OCR → route planning. The core must always work: price board, net proceeds, matching, sell-or-wait, group ledger.

---

## Phase C — Demo Day (21 Dec)

- [ ] 10:00–12:30: set up, test the live deployment, final polish only.
- [ ] 2:00 PM code freeze: no more commits.
- [ ] 20-minute slot: 8 min live demo · 5 min business model · 5 min Q&A.
- [ ] Demo path: Rahima's 500 kg tomato listing → price board → net-proceeds table → sell-or-wait → ask the voice assistant "কোন অফারে আমার বেশি টাকা থাকবে?" → glut warning → match reasons → group lot → transport suggestion → sales record.
- [ ] At least 2 team members present on campus.
