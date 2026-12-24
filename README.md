# Swiggyy — Full-Stack Food, Grocery & Dining App (React 18 + Node.js)

Original-branded food delivery, quick-commerce grocery (**BiteMart**), and table booking (**Dineout**) app built with **React 18 + Vite + React Router v6** and **Express + JSON-file persistence**.

## Features Added from All 9 Reference Screens
- **Onboarding & Auth (`/login`)**: Orange hero banner with `Skip` guest mode, country-code mobile input (`+91` default), legal modals, **6-digit OTP** boxes with auto-advance/paste/backspace, edit mobile button, live resend countdown (`00:30`), `Get via SMS` & `Get via Call` buttons, demo OTP auto-fill.
- **Location Selection & Permission (`/location`)**: Searchable areas & saved addresses, `Turn on Location` modal with **Precise vs Approximate** circular maps + expandable privacy note, `Add New Address` form, `Request Address` WhatsApp share link, and saved-address overflow menu (`⋮`).
- **Notification Permission Overlay**: System-style dark rounded dialog (`Allow` / `Don't allow`) synced with browser Notification API & Account preferences.
- **Multi-Vertical Navigation**: Curved folder tabs switching seamlessly between **Food** (`/`), **BiteMart** (`11 Mins` grocery store at `/mart`), and **Dineout** (`/dineout` table bookings).
- **Explore All Categories Transition**: Dark espresso-to-light gradient transition overlay (`Continue to Food`) with BiteMart watermark peek.
- **Rich Food Home (`/`)**: Live address bar, **2026 Recap / How India Swiggyy'd** story modal, hamburger drawer (`☰`), rotating search pill with **Voice Search** mic, animated **VEG** switch, sticky sub-category bar (`All`, `99 Store`, `Offers`, `Party`, `Bolt 15 Min`, `Food on Train`), ticking **80% OFF countdown banner**, brand promo carousel, **`MIN Rs. 100 OFF` | `FAST DELIVERY`** toggle, horizontal deal cards with Favorite hearts & `AD` tags, **99 Store** quick-add horizontal row (`Meals at ₹99 + Free Delivery`), **Free Cash ₹30** wallet banner, and **What's on your mind?** cuisine bubbles.
- **6-Tab Bottom Navigation**: `Food`, `Bolt` (15 Min), `99 store`, `EatRight` (macro/calorie filter), `Reorder` (one-tap reorder & favorites), and **`WIN UP TO ₹1000`** lucky spin reward modal.
- **Cart, Orders & Account**: Supports Food & BiteMart carts, **Free Cash redemption** (orders ₹99+), **99 Store free delivery**, coupons (`WELCOME50`, `FLAT75`, `BITE20`, `PARTY150`, `BOLT40`), tip, delivery instructions, train PNR/coach support, live tracking with cancellation refund, and Light/Dark theme switcher.

## Run (Windows PowerShell, Node 18+)
```powershell
cd "swiggyy app"
npm run setup
# Terminal 1
npm run server      # API on http://localhost:5000
# Terminal 2
npm run client      # App on http://localhost:5173
```

Demo login: any 10-digit number starting with `6–9` (or tap **Skip** for Guest Mode). Demo 6-digit OTP appears on screen with an **Auto-fill** button.
