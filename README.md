# Nia — Accessible Mobility & Places in Nairobi

Nia is a web platform designed to connect persons with disabilities, older adults, and caregivers in Nairobi with disability-trained transport partners and accessible vehicles—while attaching each passenger's exact mobility, boarding, and communication requirements to every ride request before dispatch.

Alongside trip booking, Nia includes an **Accessible Places Directory**, an **Employer 5% PWD Quota Portal**, and a **Hospital & Physiotherapy Referral** workflow.

---

## Core Features

### 1. Mobility Profiles & 7-Step Accessible Booking
- **Saved Mobility Profiles:** Store disability category, mobility aid (`manual_folding`, `power_wheelchair`, `walker_cane`, or `none`), vehicle access (`hydraulic_lift`, `folding_ramp`, `low_step_only`, or step-free), 4-point tie-down straps, transfer assistance, escort seats, guide-dog cabin space, extra boarding time (`+2` to `+15` mins), and communication preferences (`TEXT ONLY — No phone calls`, `Audio driver & plate announcements`, `Notify caregiver`, or `Voice & text`).
- **7-Step Booking Flow & Simplified Mode:** Supports one-off, on-demand, and recurring schedules (e.g., Tuesday & Thursday physiotherapy or weekday commutes) with a toggle between Guided Step-by-Step mode, all-steps view, and Simplified Essential Flow.
- **Transparent Fare Breakdown:** Displays corridor base fare, accessibility equipment/training premium, predictable schedule savings, and a standard ride-hail benchmark.

### 2. Caregiver Booking, Live Tracking & Safety
- **Book on Behalf of Loved Ones:** Caregivers select a linked mobility profile (e.g., Mama Esther Njeri or Faith Muthoni) and receive arrival and drop-off status updates.
- **Written Communication & Public Trip Sharing:** In-app text messaging with quick replies (supporting Deaf and hard-of-hearing riders without voice calls) and shareable trip links (`?share=<token>`).
- **Emergency Assistance (SOS):** Quick access to Nairobi emergency numbers (`999`, `1199`, St. John Ambulance), pre-formatted WhatsApp emergency sharing, and simulated nearest-responder dispatch.

### 3. Driver & Partner Desk
- **Pre-Acceptance Needs Visibility:** Drivers inspect the passenger's attached mobility profile, `TEXT ONLY — DO NOT CALL` alerts, extra boarding minutes, and exact step-free drop-off bay before accepting.
- **Training & Verification Gate:** 4-module disability etiquette and wheelchair securement curriculum paired with a 4-question verification quiz.
- **Large-Print Kerbside Greeting Card:** High-visibility gate greeting showing vehicle plate, driver details, deployed ramp/lift readiness, boarding window, and drop-off instructions.
- **Nairobi Accessible Routing Panel:** Local graph router across 9 Nairobi corridors prioritizing smooth asphalt, avoiding roadwork bottlenecks, and avoiding heavy traffic.

### 4. Accessible Places Directory
- Maintains three strict, non-collapsible verification states:
  1. **Confirmed accessible** (field-verified with date)
  2. **Reported by users** (community reports with date and report count)
  3. **Not confirmed** (accessibility unknown)
- Tracks five attributes per venue: step-free entrance, accessible toilet, accessible drop-off bay, lift availability, and staff assistance, and passes the verified drop-off point directly into ride booking.

### 5. Employer Quota Portal & Hospital Referrals
- **Employer Portal:** Manage employee accessible commute passes, project monthly/annual corridor commute costs, track against Kenya's **Persons with Disabilities Act 2025 (5% employment target)**, and export CSV summaries.
- **Hospital Referrals:** Create outpatient physiotherapy referrals linked to a patient's mobility profile, compatible transport partner, and recurring schedule.

---

## Accessibility Support (WCAG 2.2 AA Focus)

- **Visual & Reading Controls:** `100% / 115% / 130%` text scaling, High-Contrast Mode (2px borders and maximum text contrast), Dark Mode, Dyslexia-Friendly Typography (`Lexend` / `Atkinson Hyperlegible`), Increased Line Spacing (`1.85`), Reduced Motion, Larger Touch Targets (`48px+`), and Simplified Reading Mode (`65ch` column).
- **Keyboard & Screen-Reader Support:** Semantic landmarks, skip links, focus-trapped modals with focus restoration, roving `tabindex` tablists/radiogroups, and `aria-live="polite"` status announcements.
- **Voice Guide & Visual Captions:** Spoken instructions and optional microphone voice commands/field dictation (via browser Web Speech API) paired with persistent on-screen visual captions so no information relies solely on audio.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8
- **Styling & UI:** Tailwind CSS v4 (`@tailwindcss/vite`), CSS custom property design tokens, `lucide-react`, `motion`
- **Authentication & Database:** Firebase Web SDK v13 (Google Sign-In via Firebase Authentication + Cloud Firestore with ESLint-validated `firestore.rules`)
- **Browser APIs:** Web Speech API (`speechSynthesis` & `SpeechRecognition`), `localStorage`

---

## Live vs. Simulated Functionality

| Capability | Status | Notes |
| :--- | :--- | :--- |
| **Google Sign-In** | Live | Firebase Authentication (`signInWithPopup` with `GoogleAuthProvider`) |
| **User Account & Private Contact Storage** | Live | Cloud Firestore (`/users/{uid}` and `/users/{uid}/private/info`) protected by `firestore.rules` |
| **Mobility Profiles, Bookings, Places, Employer & Hospital Flows** | Local Client State | Interactive workflows pre-seeded with Nairobi demo data; rides persist locally in `localStorage` |
| **Accessible Corridor Routing** | Local Algorithm | Dijkstra-style routing over 9 Nairobi nodes (`src/utils/accessibleRouting.ts`) |
| **Voice Guide & Dictation** | Browser API | Native `window.speechSynthesis` / `SpeechRecognition` with visual fallback |
| **M-Pesa STK Push** | Simulated | Explicitly marked demo prompt with no real mobile money charge |
| **Live GPS & Responder Proximity** | Simulated | Locally interpolated coordinates and nearest Nairobi responder distances |
| **Emergency SOS Dispatch** | Hybrid | Simulated dispatch reference in-app alongside real `tel:` and `wa.me` links |

---

## Project Structure

```text
├── firebase-blueprint.json        # Firestore schema Intermediate Representation (UserProfile, UserPrivateInfo)
├── firestore.rules                # Cloud Firestore security rules
├── firestore.rules.test.ts        # Adversarial payload test cases for Firestore rules
├── eslint.config.mjs              # ESLint configuration with @firebase/eslint-plugin-security-rules
├── index.html                     # Entry HTML with fonts and metadata
├── src/
│   ├── App.tsx                    # Root state, auth lifecycle, role routing, and workspace shell
│   ├── firebase.ts                # Firebase app, Auth, and named Firestore DB initialization
│   ├── index.css                  # Tailwind v4 setup and accessibility/contrast CSS tokens
│   ├── data/
│   │   └── mockNairobiData.ts     # Nairobi corridors, sample profiles, places, partners, and training data
│   ├── services/
│   │   └── userAccountService.ts  # Firestore read/write helpers for /users/{uid} and /users/{uid}/private/info
│   ├── types/
│   │   └── nia.ts                 # Shared TypeScript domain interfaces
│   ├── utils/
│   │   ├── accessibleRouting.ts   # Nairobi accessible road-graph router
│   │   ├── voiceGuide.ts          # Voice command parser and screen instruction catalog
│   │   └── voiceSpeech.ts         # Browser Web Speech synthesis wrapper
│   └── components/                # UI views, modals, navigation, and accessibility controls
└── vite.config.ts                 # Vite configuration
```

---

## Local Setup & Commands

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Environment variables:**
   Copy `.env.example` if configuring environment variables for local hosting:
   ```bash
   cp .env.example .env
   ```
   Firebase client configuration is loaded from `firebase-applet-config.json`.

3. **Start the development server (port 3000):**
   ```bash
   npm run dev
   ```

4. **Type-check, build, and lint security rules:**
   ```bash
   npm run lint
   npm run build
   npx eslint firestore.rules
   ```
