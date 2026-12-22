<div align="center">

# 🏠 RK Women's Hostel

### *A Comfortable Stay That Feels Like Home*

A modern, responsive **Women's Hostel / PG Management Website** built for **RK Women's Hostel**, located in **Poonamallee, Chennai, Tamil Nadu**.  
Designed for female college students and working women to explore rooms, homestyle food schedules, and verified amenities — paired with a secure **Supabase-powered Management Portal** featuring Two-Factor Authentication (2FA) and live room availability management.

<p align="center">
  <img src="https://img.shields.io/badge/React-19.3-61DAFB?style=for-the-badge&logo=react&logoColor=141414" alt="React" />
  <img src="https://img.shields.io/badge/Vite-8.3-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/JavaScript-ES_Modules-F7DF1E?style=for-the-badge&logo=javascript&logoColor=141414" alt="JavaScript" />
  <img src="https://img.shields.io/badge/Supabase-Auth_%26_PostgreSQL-3FCF8E?style=for-the-badge&logo=supabase&logoColor=141414" alt="Supabase" />
  <img src="https://img.shields.io/badge/Hosting-Netlify-00C7B7?style=for-the-badge&logo=netlify&logoColor=141414" alt="Netlify" />
</p>

<p align="center">
  <a href="#project-overview">Overview</a> •
  <a href="#key-features">Features</a> •
  <a href="#room-details">Rooms</a> •
  <a href="#food-and-dining">Food Menu</a> •
  <a href="#hostel-facilities">Facilities</a> •
  <a href="#technology-stack">Tech Stack</a> •
  <a href="#website-workflow">Workflow</a> •
  <a href="#installation-and-setup">Setup</a> •
  <a href="#supabase-configuration">Supabase</a> •
  <a href="#deployment">Deployment</a> •
  <a href="#author">Author</a>
</p>

---

| 📍 Location | 👥 Designed For | 🛏️ Room Types | 🔐 Admin Security |
| :--- | :--- | :--- | :--- |
| Poonamallee, Chennai, Tamil Nadu | College Students & Working Women | 2, 3, 4 Sharing AC & 8 Sharing Non-AC | Email + Password + 6-Digit Email OTP (2FA) & RLS |

</div>

---

## 📖 Project Overview

**RK Women's Hostel** is a full-stack web application that bridges public hostel discovery with internal room occupancy management.

- **For Prospective Residents & Parents:** The public-facing website presents a warm, welcoming experience where visitors can inspect room sharing categories, monthly rent inclusions, attached vs. common restroom details, 5 daily meal/milk timings, a 7-day interactive weekly food menu, verified campus facilities, hostel celebrations, visiting hours, and transparent evaluation guidance.
- **For Hostel Management:** Clicking the hostel logo in the top navigation bar opens a protected Management Portal backed by **Supabase Authentication**, a custom server-side **6-digit Email OTP (Two-Factor Authentication)** flow via Supabase Edge Functions and Resend, **native Supabase password reset links**, and a live **Management Dashboard** where authorized administrators can track bed occupancy and update room details in real time.

> **Note:** In this demo repository version, the public contact phone number is set to the placeholder `+91 00000 00000` and all call / WhatsApp action buttons are intentionally disabled.

---

## ❓ Problem Statement

Many small and mid-sized women's hostels and PGs rely on word-of-mouth, static pamphlets, or unorganized messaging threads to share information with students and parents. This creates several recurring challenges:

- Prospective residents struggle to find clear, structured information on room categories, rent inclusions, restroom types, AC charges, and food schedules in one place.
- Management lacks a lightweight, secure digital dashboard to track total capacity, occupied beds, and open vacancies across rooms.
- Publicly displayed room availability quickly becomes outdated without a database-backed editing workflow.
- Admin portals require strong protection so unauthorized users cannot alter room records or pricing.

---

## 🎯 Project Objectives

- Provide a clean, mobile-friendly public website tailored to **RK Women's Hostel, Poonamallee**.
- Clearly present room sharing options, monthly fees, rent inclusions (`Food, EB & Wi-Fi Included`), and restroom facilities (`Attached Restroom` for 2-sharing, `Common Restroom` for others).
- Showcase daily meal timings, lunch-packing convenience, and a day-by-day interactive weekly menu.
- Highlight campus amenities, cultural celebrations, and an honest in-person evaluation checklist instead of fabricated reviews.
- Connect room listings to a live **Supabase PostgreSQL** database with graceful fallback to sample data (`src/data/hostelData.js`) when offline or unconfigured.
- Protect all administrative writes with **Supabase Auth**, **role verification (`app_metadata.role`)**, **session-bound 6-digit Email OTP (2FA)**, and **PostgreSQL Row Level Security (RLS)**.

---

## ✨ Key Features

### Public Website (`/`)

| Feature | Description |
| :--- | :--- |
| **🏠 Home Page (Hero)** | Warm chocolate-brown hero section featuring the hostel building exterior, tagline, *Explore Rooms* button, 4 highlight badges (*Comfortable Rooms*, *Homely Food*, *Free Wi-Fi*, *Safe & Secure*), and a location pill linking to Google Maps directions. |
| **ℹ️ About Us** | Introduces the hostel's environment for students and working women, with a **3-image room photo gallery**, feature cards (*Safety & Discipline*, *Clean & Homely*), and disabled demo enquiry buttons. |
| **🛎️ Our Services** | Three-card overview highlighting *Comfortable Rooms*, *Homestyle Food*, and *Wi-Fi & Facilities* with smooth scroll navigation to each section. |
| **🛏️ Room Details and Availability** | Displays live room cards fetched from Supabase (with automatic fallback to `src/data/hostelData.js`). Shows AC/Non-AC badges, facility bullets, restroom type, monthly rent, rent inclusions, `AC Charges Extra` notice on AC rooms, and live availability indicators. |
| **🌟 Our Benefits** | Deep coffee-brown highlight section with a 2×2 benefit grid and room photograph. |
| **🍽️ Food & Weekly Menu** | Five meal-timing cards (with custom SVG icons) plus an interactive 7-day tabbed schedule covering breakfast, lunch, and dinner. |
| **🏢 Hostel Facilities** | Responsive grid displaying 11 campus amenities with Lucide icons and hover styling. |
| **📸 Photo Gallery & Celebrations** | Room photography in the About Us 3-image gallery plus an automatic, seamless 3-second **Celebrations Carousel** showcasing *Pongal Thirunaal*, *Ayudha Pooja & Saraswathi Pooja*, *Onam Festival & Pookkalam*, and *Women's Day Celebration*. |
| **✅ Visitor Evaluation Notice** | Transparent 4-step in-person evaluation checklist encouraging residents and parents to inspect rooms, sample food, verify security, and speak directly with residents. |
| **📞 Contact Information** | Displays contact rows (demo number `+91 00000 00000`, call/WhatsApp actions disabled), hostel address with Google Maps link, visiting & gate-closing hours, and the room enquiry form layout. |
| **🧭 Navigation & Footer** | Sticky warm ivory navbar with active-section indicator, mobile drawer menu, management-login logo entry, deep chocolate footer, and floating back-to-top button. |

### Management Portal

| Feature | Description |
| :--- | :--- |
| **🔐 Management Login (`/management-login`)** | Email & password sign-in via Supabase Auth, trusted `app_metadata.role` check (`management` or `admin`), followed by a mandatory **6-digit Email OTP (2FA)** verification screen with auto-focus, paste support, arrow/backspace navigation, 5-minute expiry timer, 5-attempt limit, and 60-second resend cooldown. |
| **🔑 Forgot Password & Reset (`/reset-password`)** | Native Supabase password recovery link flow (`resetPasswordForEmail`) with neutral anti-enumeration messaging, `PASSWORD_RECOVERY` event handling, URL error detection, password strength checklist, and automatic sign-out after reset so a fresh login + 2FA is always required. |
| **📊 Management Dashboard (`/management-dashboard`)** | Protected dashboard displaying KPI summary cards (*Total Rooms*, *Total Capacity*, *Available Beds*, *Occupied Beds*), an SVG **Room Occupancy Overview** donut chart, room-type-wise occupancy breakdown, and live refresh. |
| **✏️ Room Management** | Dedicated *Rooms Management* tab with a structured room table and edit modal supporting updates to `room_number`, `room_type`, `capacity`, `occupied_beds`, and `monthly_fee`, with inline validation and live Supabase persistence enforced by RLS. |

---

## 🛏️ Room Details

Verified from `src/data/hostelData.js` and `src/services/roomsService.js`:

| Room Category | Type | Capacity | Monthly Rent (per person) | Restroom | Rent Inclusions & Notes | Default Demo Status |
| :--- | :---: | :---: | :---: | :---: | :--- | :---: |
| **2-Sharing AC Room** | AC Room | 2 | **₹8,000** / month | Attached Restroom | Food, EB & Wi-Fi Included • **AC Charges Extra** | Unavailable |
| **3-Sharing AC Room** | AC Room | 3 | **₹7,000** / month | Common Restroom | Food, EB & Wi-Fi Included • **AC Charges Extra** | Unavailable |
| **4-Sharing AC Room** | AC Room | 4 | **₹6,000** / month | Common Restroom | Food, EB & Wi-Fi Included • **AC Charges Extra** | Unavailable |
| **8-Sharing Non-AC Room** | Non-AC Room | 8 | **₹4,500** / month | Common Restroom | Food, EB & Wi-Fi Included | Available |

> **Restroom Assignment Rule:** The app automatically identifies 2-sharing rooms using capacity or room type (covering both AC and Non-AC 2-sharing rooms) to display **Attached Restroom**; all other room types display **Common Restroom**.  
> **Live Data Note:** When connected to Supabase, room titles, capacity, occupied beds, open beds, and monthly rent are loaded dynamically from the `Rooms` table.

---

## 🍽️ Food and Dining

Fresh, hygienic South Indian home-cooked meals prepared daily using purified RO drinking water.

### ⏰ Daily Meal & Milk Timings

| Meal | Timing | Details |
| :--- | :--- | :--- |
| **Morning Milk** | `6:30 AM – 7:30 AM` | Milk provided; add your preferred mix. |
| **Breakfast** | `6:30 AM – 9:30 AM` | Freshly prepared South Indian breakfast. |
| **Lunch** | `12:30 PM – 2:30 PM` | **Lunch Box Availability:** Lunch is prepared in the morning so residents can pack and carry it for college or work. |
| **Evening Milk** | `6:00 PM – 7:00 PM` | Evening milk provided. |
| **Dinner** | `8:00 PM – 9:30 PM` | Freshly prepared dinner. |

### 📅 Sample Weekly Food Menu

| Day | Breakfast | Lunch *(Morning Packing)* | Dinner |
| :--- | :--- | :--- | :--- |
| **Monday** | Pongal & Dal Sambar | Variety Rice | Chapathi, Channa & Egg |
| **Tuesday** | Idly, Sambar & Chutney | White Rice, Vegetable & Sambar | Dosa, Sambar & Chutney |
| **Wednesday** | Pasta | White Rice & Keerai Kuzhambu | Rice, Fish Fry & Kuzhambu |
| **Thursday** | Upma or Kichadi | Brinji | Wheat Dosa & Chutney |
| **Friday** | Idly, Sambar & Chutney | Rice, Vegetable & Sambar | Dosa, Sambar & Chutney |
| **Saturday** | Semiya | Rice with Kara Kuzhambu or Curd | Egg Fried Rice |
| **Sunday** | Poori & Potato Masala | Rice, Chicken Gravy & Rasam | Rice, Rasam & Appalam |

---

## 🏢 Hostel Facilities

Verified facilities currently rendered in `src/components/FacilitiesSection.jsx` from `src/data/hostelData.js`:

| Facility | Description |
| :--- | :--- |
| **Purified RO Drinking Water** | Multi-stage RO purification unit with 24/7 drinking water dispensers on all floors. |
| **3-Time Homestyle Dining** | Nutritious breakfast, lunch (prepared in the morning for packing), and dinner prepared hygienically every day. |
| **CCTV Surveillance** | Continuous CCTV monitoring in entry gates, corridors, and common areas for safety oversight. |
| **Resident Female Warden** | Full-time resident warden on campus to attend to medical needs, queries, and daily guidance. |
| **High-Speed Wi-Fi** | Reliable internet connectivity for online classes, examinations, and remote IT work. |
| **Hot Water Facility** | Geyser installation in bathrooms providing hot water for morning baths throughout the year. |
| **Daily Housekeeping** | Dedicated staff for regular sweeping, mopping of rooms, and daily disinfection of bathrooms. |
| **Canteen Power Backup** | Power backup is available in the dining and canteen area. |
| **Shared Wardrobe** | Common wardrobe space is available for residents to store their belongings. |
| **Locker Cupboards** | Lockable cupboards are available for residents to keep their personal belongings secure. |
| **Washing & Drying Terrace** | Designated laundry wash area and spacious sunny terrace for drying clothes securely. |

---

## 🛠️ Technology Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend Library** | React `19.3` | Component-based UI architecture and state management |
| **Build Tool** | Vite `8.3` | Fast development server and optimized production bundling |
| **Language** | JavaScript (ES Modules) & TypeScript (Edge Function) | Application logic and Deno-based Supabase Edge Function |
| **Styling** | Tailwind CSS `v4` (`@tailwindcss/vite`) | Utility-first responsive styling with custom chocolate/ivory theme tokens |
| **Icons** | Lucide React `1.61` | Clean, consistent vector icons across public and dashboard views |
| **Typography** | Google Fonts (*Playfair Display*, *Plus Jakarta Sans*) | Editorial serif headings paired with readable sans-serif body text |
| **Backend & Database** | Supabase (PostgreSQL + RLS) | Room catalog storage, real-time updates, and row-level security policies |
| **Authentication** | Supabase Auth (`@supabase/supabase-js` `2.118`) | Email/password login, trusted `app_metadata` role verification, and native password reset links |
| **2FA / Email OTP** | Supabase Edge Functions (Deno) + Resend API | Server-side CSPRNG 6-digit OTP generation, atomic PostgreSQL advisory locking, and transactional email delivery |
| **Linting** | Oxlint `1.88` | Fast static code analysis and lint checks |
| **Hosting** | Netlify | Continuous deployment from GitHub for the Vite production build |

### 🎨 Color Palette

| Role | Color | Hex |
| :--- | :--- | :--- |
| Primary Dark Background | Dark Chocolate Brown | `#3B1F14` |
| Secondary Dark Background | Deep Coffee Brown | `#512B1B` |
| Accent | Warm Terracotta | `#8B3E18` |
| Primary Highlight / CTA | Golden Beige | `#F6CF91` |
| Secondary Accent | Champagne Gold | `#E8B66B` |
| Primary Light Background | Warm Ivory | `#FFF9F2` |
| Alternate Light Background | Soft Beige | `#F3E5D5` |
| Border / Separator | Soft Bronze | `#B98A63` |

---

## 🔄 Website Workflow

### Resident Browsing Workflow

```text
Visitor opens website (/)
  ├── Explores Hero, About Us (3-image gallery) & Services
  ├── Views Rooms & Live Availability (loaded from Supabase `Rooms`, with fallback to `hostelData.js`)
  ├── Checks Meal Timings & Switches Days in the Interactive Weekly Food Menu
  ├── Reviews 11 Campus Facilities & Celebrations Auto-Carousel
  ├── Reads 4-Step Visitor Evaluation Checklist
  └── Views Contact Info, Address, Visiting Hours & Google Maps Location
```

### Management Portal & 2FA Workflow

```text
Admin clicks RK Women's Hostel logo in Navbar (/management-login)
  ├── Enters Email & Password → Verified via Supabase Auth (Factor 1)
  ├── Role Check → Must have trusted `app_metadata.role` = 'management' or 'admin'
  ├── Edge Function `send-mfa-otp`:
  │     ├── Generates unbiased CSPRNG 6-digit OTP + 16-byte salt
  │     ├── Calls atomic RPC `issue_management_mfa_challenge` (advisory lock, 60s cooldown, 5/hr limit)
  │     ├── Dispatches email via Resend API
  │     └── Invalidates challenge (without deleting rate-limit row) if delivery fails
  ├── Admin enters 6-digit OTP → Verified via RPC `verify_management_mfa_otp` (session_id bound, max 5 attempts, 5-min expiry)
  ├── Redirects to /management-dashboard
  │     ├── Views KPIs, Donut Occupancy Chart & Room-Type Breakdown
  │     └── Edits room details → Enforced by RLS (requires management role + verified session MFA)
  └── Forgot Password Flow:
        ├── Clicks "Forgot Password?" → Enters email → Sends Supabase recovery link
        ├── Opens /reset-password → Handles `PASSWORD_RECOVERY` event & validates session
        ├── Sets strong new password via `supabase.auth.updateUser()`
        └── Immediately signs out recovery session & clears MFA → Requires fresh Login + 2FA
```

---

## 📁 Project Folder Structure

Verified against the current repository:

```text
RK women's Hostel/
├── public/
│   ├── assets/                        # Public static images
│   ├── favicon.svg
│   └── icons.svg
├── src/
│   ├── assets/                        # Bundled room, food, building & festival images
│   │   ├── about-room-cot.jpg
│   │   ├── about-room-study.png
│   │   ├── about-room-wardrobe.jpg
│   │   ├── ayudha-pooja-celebration.jpg
│   │   ├── homestyle-food-collage.jpg
│   │   ├── onam-celebration.jpg
│   │   ├── pongal-celebration.jpg
│   │   ├── rk-hostel-building.jpg
│   │   ├── room-2-sharing.jpg
│   │   ├── room-3-sharing.jpg
│   │   ├── room-4-sharing.jpg
│   │   ├── room-8-sharing.png
│   │   ├── wifi-facilities.png
│   │   └── womens-day-celebration.jpg
│   ├── components/
│   │   ├── AboutSection.jsx           # About Us + 3-image room gallery
│   │   ├── BenefitsSection.jsx        # 2×2 benefit grid section
│   │   ├── ContactSection.jsx         # Contact details, hours & enquiry form
│   │   ├── FacilitiesSection.jsx      # 11 campus amenities grid
│   │   ├── FestivalsSection.jsx       # Auto-sliding celebrations carousel
│   │   ├── FloatingActions.jsx        # Back-to-top floating button
│   │   ├── FoodSection.jsx            # 5 meal timings & 7-day weekly menu
│   │   ├── Footer.jsx                 # Footer with links & campus office info
│   │   ├── Hero.jsx                   # Hero banner, highlights & location pill
│   │   ├── Navbar.jsx                 # Sticky navbar & mobile drawer
│   │   ├── ReviewsNoticeSection.jsx   # 4-step visitor evaluation checklist
│   │   ├── RoomsSection.jsx           # Room cards & live Supabase availability
│   │   └── ServicesSection.jsx        # 3-card services overview
│   ├── context/
│   │   └── AuthContext.jsx            # Auth state, 2FA gating & recovery events
│   ├── data/
│   │   └── hostelData.js              # Centralized hostel config & fallback data
│   ├── hooks/
│   │   └── useScrollReveal.js         # IntersectionObserver scroll animations
│   ├── lib/
│   │   └── supabase.js                # Supabase client initialization
│   ├── pages/
│   │   ├── ManagementDashboard.jsx    # KPI overview, donut chart & room editor
│   │   ├── ManagementLogin.jsx        # Login, 6-digit 2FA OTP & Forgot Password link request
│   │   ├── PublicHome.jsx             # Composes all public website sections
│   │   └── ResetPassword.jsx          # Native Supabase password reset page
│   ├── services/
│   │   ├── authService.js             # Role checks & password reset helpers
│   │   ├── mfaService.js              # Edge Function OTP dispatch & session checks
│   │   └── roomsService.js            # Room fetch, transform & RLS-checked updates
│   ├── App.jsx                        # Client-side routing (/, /management-login, /management-dashboard, /reset-password)
│   ├── index.css                      # Tailwind v4 import, theme tokens & animations
│   └── main.jsx                       # React entry point
├── supabase/
│   ├── functions/
│   │   ├── send-mfa-otp/
│   │   │   └── index.ts               # Deno Edge Function (Resend OTP delivery)
│   │   ├── deno.d.ts
│   │   ├── deno.json
│   │   └── tsconfig.json
│   └── mfa_setup.sql                  # Schema, atomic OTP RPCs, session checks & Rooms RLS
├── .env.example                       # Environment variable template
├── .gitignore
├── .oxlintrc.json                     # Oxlint configuration
├── index.html                         # HTML shell, SEO meta tags & Google Fonts
├── package.json                       # Dependencies and npm scripts
├── vite.config.js                     # Vite + React + Tailwind v4 configuration
└── README.md
```

---

## 📸 Screenshots

Add your project screenshots inside `docs/screenshots/` using the filenames below to populate this gallery automatically on GitHub.

| Home Page | Rooms & Availability |
| :---: | :---: |
| ![Home Page](docs/screenshots/home.png) | ![Rooms and Availability](docs/screenshots/rooms.png) |
| *Expected path: `docs/screenshots/home.png`* | *Expected path: `docs/screenshots/rooms.png`* |

| Food & Weekly Menu | Hostel Facilities |
| :---: | :---: |
| ![Food and Weekly Menu](docs/screenshots/food-menu.png) | ![Hostel Facilities](docs/screenshots/facilities.png) |
| *Expected path: `docs/screenshots/food-menu.png`* | *Expected path: `docs/screenshots/facilities.png`* |

| Photo Gallery & Celebrations | Management Dashboard |
| :---: | :---: |
| ![Photo Gallery and Celebrations](docs/screenshots/gallery.png) | ![Management Dashboard](docs/screenshots/management-dashboard.png) |
| *Expected path: `docs/screenshots/gallery.png`* | *Expected path: `docs/screenshots/management-dashboard.png`* |

---

## 💻 Installation and Setup

### Prerequisites

- **Node.js** (v18+ recommended) and **npm**
- A **Supabase** project (optional for public preview — the site falls back to `src/data/hostelData.js` if unconfigured)
- A **Resend** account (required only to send management 2FA OTP emails)

### Local Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/shankarim005-spec/<your-repo-name>.git
   cd "RK women's Hostel"
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Create your `.env` file** from the template (see [Environment Variables](#environment-variables)):
   ```bash
   cp .env.example .env
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173/` in your browser.

### Available Scripts (`package.json`)

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Vite local development server |
| `npm run build` | Creates the optimized production build in `dist/` |
| `npm run preview` | Locally previews the production build |
| `npm run lint` | Runs `oxlint` across the repository |

---

## 🗄️ Supabase Configuration

### 1. Database Table (`public."Rooms"`)

The frontend queries `public."Rooms"` (with automatic fallback to lowercase `public."rooms"`). Ensure the table contains these columns:

| Column | Type | Notes |
| :--- | :--- | :--- |
| `id` | `BIGINT` / `INTEGER` | Primary key |
| `room_number` | `TEXT` / `INTEGER` | Room identifier (ordered ascending) |
| `room_type` | `TEXT` | e.g., `2-Sharing AC`, `3-Sharing AC`, `4-Sharing AC`, `8-Sharing Non-AC` |
| `capacity` | `INTEGER` | Total beds in the room |
| `occupied_beds` | `INTEGER` | Currently occupied beds |
| `monthly_fee` | `NUMERIC` / `INTEGER` | Monthly fee per person (INR) |

### 2. Two-Factor Authentication & RLS Migration

Run [`supabase/mfa_setup.sql`](supabase/mfa_setup.sql) in **Supabase Dashboard → SQL Editor → New Query**. This sets up:

- `pgcrypto` verification (fails clearly if `digest` or `gen_random_bytes` are unavailable)
- `public.management_mfa_codes` and `public.management_mfa_sessions` tables (with strict `session_id NOT NULL` binding and RLS denying direct client access)
- Atomic, `service_role`-only RPCs: `issue_management_mfa_challenge()` (user-level advisory lock, 60-second cooldown across all sessions, 5/hour limit) and `cancel_management_mfa_challenge()` (invalidates challenge without deleting rate-limit history)
- Authenticated RPCs: `verify_management_mfa_otp()` and `check_management_mfa_session()`
- Reconciled RLS policies on `Rooms` / `rooms`: preserves public `SELECT` access while restricting `INSERT`, `UPDATE`, and `DELETE` to authenticated management users with verified MFA for their current login session

### 3. Assign Management Role

In Supabase Auth, assign the trusted `app_metadata.role` (never `user_metadata`) to your admin account:

```sql
UPDATE auth.users
SET raw_app_meta_data = COALESCE(raw_app_meta_data, '{}'::jsonb) || '{"role": "management"}'::jsonb
WHERE email = 'your-admin-email@example.com';
```

### 4. Deploy the `send-mfa-otp` Edge Function

```bash
npx supabase secrets set RESEND_API_KEY="your_resend_api_key" TRANSACTIONAL_SENDER_EMAIL="your-verified-sender@example.com"
npx supabase functions deploy send-mfa-otp
```

*(For initial testing with Resend before verifying a custom domain, set `TRANSACTIONAL_SENDER_EMAIL="onboarding@resend.dev"` and send to your Resend account email.)*

### 5. Password Reset & Redirect URL Settings

In **Supabase Dashboard → Authentication**:

- **URL Configuration → Redirect URLs:** Add your local and production reset URLs (e.g., `http://localhost:5173/reset-password` and `https://your-site.netlify.app/reset-password`).
- **Email Templates → Reset Password:** Keep the native confirmation link (`{{ .ConfirmationURL }}`) so users land on `/reset-password`.
- **Attack Protection:** Enable **Prevent user enumeration**.

---

## 🔐 Environment Variables

Create a `.env` file in the project root using **placeholder values only** — never commit real keys or `service_role` secrets:

```env
# Supabase Project URL (Project Settings → API)
VITE_SUPABASE_URL=https://your-project-ref.supabase.co

# Supabase Publishable / Anon Key (safe for browser use with RLS enabled)
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key

# Alternative variable name also supported by src/lib/supabase.js:
# VITE_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key

# Optional build-time email allowlist (comma-separated) for UI gating
# Note: Database RLS strictly checks app_metadata.role on the server side.
# VITE_MANAGEMENT_EMAILS=admin@example.com
```

### Supabase Edge Function Secrets (Server-Side Only)

Configured via `npx supabase secrets set` (never placed in `.env` or frontend code):

| Secret | Purpose |
| :--- | :--- |
| `RESEND_API_KEY` | API key for sending 6-digit login OTP emails via Resend |
| `TRANSACTIONAL_SENDER_EMAIL` | Verified sender email address for OTP emails |

---

## 🚀 Deployment

This project is deployed as a static Vite single-page application on **Netlify** via GitHub integration.

### Deploy on Netlify

1. Push this repository to **GitHub**.
2. Log in to **Netlify** → **Add new site** → **Import an existing project** → select your GitHub repository.
3. Configure the build settings:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
4. Under **Site configuration → Environment variables**, add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. *(Recommended for direct route reloads)* Ensure client-side routes (`/management-login`, `/management-dashboard`, `/reset-password`) resolve to `index.html` by adding a `_redirects` rule in Netlify or `public/_redirects`:
   ```text
   /*    /index.html   200
   ```
6. Click **Deploy site**, then add your live Netlify URL to **Supabase → Authentication → URL Configuration → Redirect URLs**.

---

## 🔮 Future Enhancements

- Real-time contact enquiry submission backed by Supabase or a transactional email service once live contact details are configured
- Dynamic food menu editing from the Management Dashboard
- Resident admission and inquiry tracking module
- Automated email/SMS alerts when beds become available
- Dedicated filterable photo gallery view with full-size lightbox preview
- Multi-admin audit logging for room updates

---

## 📊 Project Status

**Active / Completed Demo Build**

- ✅ Responsive public website with all hostel sections implemented
- ✅ Centralized configuration with Supabase live data & graceful fallback
- ✅ Management Portal with Supabase Auth, `app_metadata` role verification, and native password reset link flow
- ✅ Server-side 6-digit Email OTP (2FA) SQL migration and Deno Edge Function ready for manual Supabase deployment
- ✅ Demo phone placeholder (`+91 00000 00000`) applied with call/WhatsApp actions disabled
- ✅ Production build (`npm run build`) verified cleanly

---

## 👩‍💻 Author

**Shankari M.**

- GitHub: [@shankarim005-spec](https://github.com/shankarim005-spec)

---

<div align="center">

*Built with care for **RK Women's Hostel**, Poonamallee, Chennai, Tamil Nadu.*

</div>
