# Banishwor Athokpam — Apps & Open-Source Software

This repository powers [banishwor.github.io](https://banishwor.github.io/), my focused hub for **mobile apps, progressive web apps, and active open-source projects**. It also hosts `app-ads.txt`, `llms.txt`, and `sitemap.xml`.

> Looking for my full biography, r&eacute;sum&eacute;, academic credentials, teaching experience, or published books? Visit **[Full Profile & Books (`/aboutme/`)](https://banishwor.github.io/aboutme/)**.

---

## Live Applications

| App | Platform | Highlights | Links |
|---|---|---|---|
| **Manipur Calculator** | Android (Kotlin, Jetpack Compose, `BigDecimal`, Room) | Traditional Manipuri land units (*Pari, Lourak, Sangam*), Indian gold weights (*Tola, San, Chaning*), Loan EMI & interest math, 100% offline history. | [Google Play](https://play.google.com/store/apps/details?id=com.manipurcalculator.app) |
| **Manipuri Calendar** | Android & PWA (Kotlin, React 19, TypeScript) | Dual Meitei lunar & Gregorian calendar, 200+ festivals, instant search, 2×2 / 4×1 / 4×2 widgets. **Free & ad-free.** | [Google Play](https://play.google.com/store/apps/details?id=com.manipurcalendar) · [Web PWA](https://banishwor.github.io/manipuri-calendar-pwa/) · [PWA Source](https://github.com/banishwor/manipuri-calendar-pwa) |
| **Yek Salai** | Android & Web (React Native, Firebase Remote Config) | 1,221+ Meitei surnames across the 7 sacred clans, marriage compatibility (*Yek Tinnaba*, *Shairuk Tinnaba*), cultural FAQ. | [Google Play](https://play.google.com/store/apps/details?id=com.yeksalaiapp) · [Web Checker](https://banishwor.github.io/yek-salai-website/) · [Web Source](https://github.com/banishwor/yek-salai-website) |

### In Beta

- **Khutsuman (ꯈꯨꯠꯁꯨꯃꯟ)** — Offline-first digital Hisab ledger and daily attendance manager for construction supervisors and contractors (*Mohoriks*). Built with Kotlin, Jetpack Compose, Material Design 3, and encrypted Room DB. Includes multi-site tracking, worker advances, net profit, and WhatsApp-ready vector PDF receipts. Contact [banishwor@outlook.com](mailto:banishwor@outlook.com) for beta access.

---

## Active Open-Source Projects

| Repository | Stack | License | Description | Links |
|---|---|---|---|---|
| [`claristatus`](https://github.com/banishwor/claristatus) | Rust, Kotlin/Compose | AGPL-3.0 | Free, private Android WhatsApp Status HD optimizer (Quick Post + CapCraft editor, 1080p Classic/4/8/12 Mbps via on-phone `whatsapp-rust`, music page; 720p direct). | [Repo](https://github.com/banishwor/claristatus) · [Releases](https://github.com/banishwor/claristatus/releases) |
| [`dukandar-by-bani`](https://github.com/banishwor/dukandar-by-bani) | TypeScript, React 19, Vite 6, Dexie | MIT | Offline-first POS, inventory, double-entry ledger, and customer khata accounting PWA (308 tests, optional Drive backup, Privacy PIN). | [Live PWA](https://banishwor.github.io/dukandar-by-bani/) · [Repo](https://github.com/banishwor/dukandar-by-bani) |
| [`meitei-calendar-engine`](https://github.com/banishwor/meitei-calendar-engine) | Python | LGPL-3.0 | Astronomical Meitei lunisolar calendar generator computed from NASA DE421 ephemeris data (precomputed 1950–2099). | [Repo](https://github.com/banishwor/meitei-calendar-engine) |
| [`esei`](https://github.com/banishwor/esei) | Kotlin | GPL-3.0 | Active Android YouTube Music client fork (of `BitChord`) with encrypted auto-saving offline downloads, a smart 1–5 GB storage cap, Hi-Res lossless audio, gapless crossfade, and offline-first launch. | [Repo](https://github.com/banishwor/esei) · [Download Page](https://banishwor.github.io/esei/) · [Latest Release](https://github.com/banishwor/esei/releases/latest) |

---

## Archived R&D & Sunset Projects

- **LeikaiFix** *(Paused)* — Geotagged civic issue reporting prototype mapped to MLA constituencies with a neglected-constituencies leaderboard. Paused due to regulatory, administrative, and legal risks.
- **On-Device AI Keyboard** *(Archived)* — FlorisBoard fork running a compact offline LLM for paraphrasing, grammar fixes, and tone rewriting. Archived due to inference latency and RAM load on budget Android phones.
- **Viral Prompts** *(Sunset)* — Curated prompt library for Midjourney, DALL·E, Gemini, Stable Diffusion, and writing hooks. Sunset due to ongoing daily manual curation overhead.

---

## `app-ads.txt`

This repository hosts the authorized digital sellers file for my ad-supported apps:

```txt
# app-ads.txt for all apps by Banishwor Athokpam
# Covers: Manipur Calculator, Yek Salai, and any future apps.
# Last Updated: 2026-12-21
# Contact: banishwor@outlook.com
# Google AdMob - Primary Ad Network
google.com, pub-2126541360640458, DIRECT, f08c47fec0942fa0

# Additional Networks (Uncomment and add your IDs when you expand)
# facebook.com, XXXXXXXXXX, DIRECT, c3e20eee3f780d68
# unity.com, XXXXXXXXXX, DIRECT, 96cabb5fbdde37a7
```

---

## Site Architecture

Plain static site hosted on GitHub Pages — zero build step, zero runtime CSS framework:

- `index.html` — Semantic HTML5 + JSON-LD (`SoftwareApplication` & `SoftwareSourceCode`)
- `assets/styles.css` — Vanilla CSS with `:root` / `[data-theme="dark"]` design tokens
- `assets/app.js` — Theme toggle, accessible dropdown/mobile menu, iOS PWA modal, and screenshot lightbox
- `assets/*.webp` — Optimized icons (`160×160`) and screenshots (`≤720px` wide)
- `llms.txt` / `llms-full.txt` — Structured context for LLMs and AI agents

---

## Links & Support

- **Full Profile & Books**: [banishwor.github.io/aboutme/](https://banishwor.github.io/aboutme/)
- **Wall of Gratitude**: [banishwor.github.io/Wall-of-Gratitude/](https://banishwor.github.io/Wall-of-Gratitude/)
- **AI Summary**: [llms.txt](https://banishwor.github.io/llms.txt) · [llms-full.txt](https://banishwor.github.io/llms-full.txt)
- **Contact**: [banishwor@outlook.com](mailto:banishwor@outlook.com)
