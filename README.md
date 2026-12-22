<div align="center">

# RK Women's Hostel

*A modern, responsive website and management portal for **RK Women's Hostel**, Poonamallee, Chennai.*

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=141414)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES_Modules-F7DF1E?style=flat-square&logo=javascript&logoColor=141414)
![Supabase](https://img.shields.io/badge/Supabase-Auth_%26_DB-3FCF8E?style=flat-square&logo=supabase&logoColor=141414)
![Netlify](https://img.shields.io/badge/Netlify-Hosted-00C7B7?style=flat-square&logo=netlify&logoColor=141414)

</div>

---

## 🏠 About the Project

**RK Women's Hostel** is a web application for a women's hostel and PG located in **Poonamallee, Chennai, Tamil Nadu**. It helps college students and working women explore rooms, food schedules, and facilities, while giving hostel management a protected **Supabase-powered dashboard** to manage room capacity, occupancy, and monthly fees.

> **Demo note:** The public phone number is set to the placeholder `+91 00000 00000`, and call/WhatsApp buttons are disabled in this demo build.

---

## 📸 Screenshots

| Home | About Us |
| :---: | :---: |
| ![Home](public/assets/Screenshots/Homepage.png) | ![About Us](public/assets/Screenshots/Aboutus.png) |

| Rooms | Food & Menu |
| :---: | :---: |
| ![Rooms](public/assets/Screenshots/Rooms.png) | ![Food and Menu](public/assets/Screenshots/Food&menu.png) |

| Facilities | Celebrations |
| :---: | :---: |
| ![Facilities](public/assets/Screenshots/Facilities.png) | ![Celebrations](public/assets/Screenshots/Celebrations.png) |

| Contact |
| :---: |
| ![Contact](public/assets/Screenshots/Contact.png) |

> *No Management Dashboard screenshot is present in `public/assets/Screenshots/` yet; it can be added here later.*

---

## ✨ Key Features

- **Room Details & Pricing** — Live room cards from Supabase (with fallback data) showing sharing type, monthly rent, availability, restroom type (*Attached* for 2-sharing, *Common* for others), `Food, EB & Wi-Fi Included`, and `AC Charges Extra` on AC rooms:

  | Room Type | Monthly Rent | Restroom |
  | :--- | :---: | :---: |
  | 2-Sharing AC | ₹8,000 / person | Attached |
  | 3-Sharing AC | ₹7,000 / person | Common |
  | 4-Sharing AC | ₹6,000 / person | Common |
  | 8-Sharing Non-AC | ₹4,500 / person | Common |

- **Weekly Food Menu** — Five daily meal/milk timings (*Morning Milk*, *Breakfast*, *Lunch with morning packing*, *Evening Milk*, *Dinner*) and an interactive 7-day South Indian menu.
- **Hostel Facilities** — Displays 11 amenities including RO drinking water, 3-time dining, CCTV, resident female warden, Wi-Fi, hot water, housekeeping, canteen power backup, shared wardrobes, locker cupboards, and laundry terrace.
- **Photo Gallery** — 3-image room gallery in the About section and an auto-sliding celebrations carousel (*Pongal*, *Ayudha Pooja*, *Onam*, and *Women's Day*).
- **Contact Information** — Hostel address, Google Maps link, visiting & gate-closing hours, and enquiry form layout (call/WhatsApp actions disabled for demo).
- **Management Login & Dashboard** — Protected `/management-login`, `/reset-password`, and `/management-dashboard` routes featuring Supabase Auth, `app_metadata` role verification, 6-digit email OTP (2FA) via Edge Function + Resend, native password reset links, occupancy donut chart, KPIs, and live room editing secured by RLS.

---

## 🛠️ Tech Stack

| Technology | Purpose |
| :--- | :--- |
| **React** (`19`) | UI components and state management (bundled with Vite `8`) |
| **Tailwind CSS** (`v4`) | Responsive styling and warm chocolate/ivory theme |
| **JavaScript** (ES Modules) | Application logic (plus a Deno TypeScript Edge Function for 2FA OTP) |
| **Supabase** | PostgreSQL database, Row Level Security (RLS), Auth, and Edge Functions |
| **Netlify** | Production hosting and continuous deployment |

---

## 🚀 Installation & Setup

```bash
# 1. Clone the repository
git clone https://github.com/shankarim005-spec/<your-repo-name>.git
cd "RK women's Hostel"

# 2. Install dependencies
npm install

# 3. Create your local environment file
cp .env.example .env

# 4. Start the development server
npm run dev
```

Other scripts: `npm run build` (production bundle in `dist/`), `npm run preview`, and `npm run lint`.

### Environment Variables

Add placeholder values in `.env` (never commit real secrets or `service_role` keys):

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

> For the optional management 2FA flow, run `supabase/mfa_setup.sql` in the Supabase SQL Editor, set Edge Function secrets (`RESEND_API_KEY`, `TRANSACTIONAL_SENDER_EMAIL`), and deploy `send-mfa-otp`.

---

## 👩‍💻 Author

**Shankari M.**  
GitHub: [https://github.com/shankarim005-spec](https://github.com/shankarim005-spec)
