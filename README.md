<div align="center">

# 🦸‍♂️ SuperHero Information Portal 🦸‍♀️

### _563 heroes and villains. One React app. Zero API keys._

A single-page React application for browsing comic-book characters — powered by the open
[akabab superhero API](https://akabab.github.io/superhero-api/), wrapped in a caching
Express/serverless layer so the front end never talks to a third party directly.

<br/>

[![React](https://img.shields.io/badge/React-18.2-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![React Router](https://img.shields.io/badge/React_Router-6.14-CA4245?style=for-the-badge&logo=reactrouter&logoColor=white)](https://reactrouter.com/)
[![Express](https://img.shields.io/badge/Express-4.22-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![Sass](https://img.shields.io/badge/Sass-SCSS-CC6699?style=for-the-badge&logo=sass&logoColor=white)](https://sass-lang.com/)
[![Formik](https://img.shields.io/badge/Formik_+_Yup-2.4-2563EB?style=for-the-badge)](https://formik.org/)
[![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com/)

<br/>

<img src="docs/screenshots/home.png" alt="SuperHero Information Portal — main page" width="100%"/>

<br/><br/>

**🌍 Language / Sprache** &nbsp;·&nbsp; [🇬🇧 **English**](#-english) &nbsp;·&nbsp; [🇩🇪 **Deutsch**](#-deutsch)

</div>

---

<a id="-english"></a>

# 🇬🇧 English

## ✨ Features

| | Feature | What it does |
|:---:|:---|:---|
| 🎲 | **Random hero of the day** | Picks a random character on load; hit **TRY IT** to reroll |
| 🧱 | **Infinite character grid** | Loads 9 heroes at a time with a **LOAD MORE** button, all the way to the last of the 563 |
| 🗂️ | **Side panel** | Clicking a card previews its bio and power stats next to the grid; the panel stays in view while you scroll |
| 🔍 | **Search by name** | Best match first (`thor` → Thor, not Lex Luthor), up to 5 more matches as links; ignores case, spaces and hyphens |
| 📇 | **Character detail page** | Biography, appearance, work and power stat bars at `/characters/:id` |
| 📱 | **Responsive** | Desktop, tablet and phone layouts; on phones a card opens the detail page directly |
| ⌨️ | **Keyboard accessible** | Cards are focusable and respond to <kbd>Enter</kbd> / <kbd>Space</kbd> |
| 💀 | **Skeletons & spinners** | Pulsing placeholders while data is in flight, never a blank box |
| 🛡️ | **Error boundaries** | Each panel fails independently — one broken widget can't take down the page |
| ⚡ | **Code splitting** | Routes are lazy-loaded through `React.lazy` + `<Suspense>` |
| 🔎 | **SEO-ready** | Per-route `<title>` and meta description via `react-helmet-async` |
| 🗄️ | **Server-side caching** | The full hero list is fetched once and cached in memory for 24 h |

---

## 🖼️ Screenshots

<div align="center">

### 🏠 Main page — random hero, character grid and search

<img src="docs/screenshots/home.png" alt="Main page" width="90%"/>

<br/><br/>

### 🦇 Character detail page

<img src="docs/screenshots/single-character.png" alt="Single character page" width="90%"/>

<br/><br/>

<table>
<tr>
<td width="45%" valign="top" align="center">

### 🧱 Grid & pagination

<img src="docs/screenshots/character-grid.png" alt="Character grid with Load more" width="100%"/>

</td>
<td width="55%" valign="top" align="center">

### 🔍 Search

<img src="docs/screenshots/search.png" alt="Character search" width="100%"/>

<br/><br/>

### 🤖 404 page

<img src="docs/screenshots/not-found.png" alt="404 page" width="100%"/>

</td>
</tr>
</table>

</div>

---

## 🚀 Quick Start

> **No API key. No `.env` file. No registration.** Clone it and run it.

```bash
git clone https://github.com/rodionspi/marvel-app.git
```

```bash
cd marvel-app && npm install
```

```bash
npm run dev
```

That's it. 🎉 `npm run dev` starts **both** processes at once:

| Process | URL | Role |
|:---|:---|:---|
| 🎨 React dev server | http://localhost:3001 | The UI (hot reload) |
| 🛠️ Express hero API | http://localhost:5001 | Fetches, caches and serves hero data |

The `proxy` field in `package.json` forwards every `/api/*` call from the dev server to
Express, so the browser only ever sees one origin.

---

## 🧩 Tech Stack

<div align="center">

| Layer | Technology |
|:---|:---|
| **UI** | React 18 · React Router 6 · React Transition Group |
| **Forms** | Formik · Yup |
| **Styling** | Sass (SCSS modules per component) |
| **Meta / SEO** | react-helmet-async |
| **Types** | PropTypes |
| **Backend (local)** | Express 4 · dotenv |
| **Backend (prod)** | Vercel serverless functions |
| **Tooling** | Create React App 5 · concurrently · cross-env |
| **Testing** | Jest (front end) · Node's built-in test runner (API) |
| **Data** | [akabab/superhero-api](https://github.com/akabab/superhero-api) + jsDelivr CDN images |

</div>

---

## 🏗️ How It Works

```mermaid
flowchart LR
    A["🌐 Browser<br/>React SPA"] -->|"/api/superhero/*"| B["🛠️ Express server.js<br/>(local)"]
    A -->|"/api/superhero/*"| C["☁️ Vercel functions<br/>api/superhero/*"]
    B --> D["📦 lib/heroes.js<br/>in-memory cache · 24 h TTL"]
    C --> D
    D -->|"once per TTL"| E["🦸 akabab superhero-api<br/>all.json"]
    A -->|"images"| F["🖼️ jsDelivr CDN"]
```

Both runtimes share the exact same data module, [`lib/heroes.js`](lib/heroes.js):

1. 🚚 On first request it downloads `all.json` once (**~900 KB, 563 heroes**).
2. 🗃️ It builds an `id → hero` `Map` and keeps it in memory for **24 hours**
   (override with `HERO_CACHE_TTL_MS`).
3. 🔁 Concurrent requests share a single in-flight promise — no thundering herd.
4. 🩹 If a refresh fails but stale data exists, the stale data is served instead of an error.
5. 🧾 The request handlers live in [`lib/api.js`](lib/api.js), so Express and Vercel return the
   same status codes and `Cache-Control` headers (successful lookups may be cached by the
   browser for 5 minutes and by the Vercel CDN for a day; `/random` is never cached).

---

## 🔌 API Reference

All endpoints are served under `/api/superhero`.

| Method | Endpoint | Description |
|:---|:---|:---|
| `GET` | `/api/superhero/page/:offset` | 9 heroes with an ID ≥ `:offset`, plus `nextOffset` and `ended` |
| `GET` | `/api/superhero/id/:id.json` | A single hero by ID (`404` if there is none) |
| `GET` | `/api/superhero/:id` | A single hero by ID (short form) |
| `GET` | `/api/superhero/random` | A random hero (never cached) |
| `GET` | `/api/superhero/search/:name` | **Partial** name match, best first, at most 10 results plus the `total` count |

<details>
<summary>📄 <strong>Example — <code>GET /api/superhero/page/1</code></strong></summary>

```jsonc
{
  "characters": [
    {
      "id": 1,
      "name": "A-Bomb",
      "slug": "1-a-bomb",
      "powerstats": { "intelligence": 38, "strength": 100, "speed": 17, "durability": 80, "power": 24, "combat": 64 },
      "appearance": { "gender": "Male", "race": "Human", "height": ["6'8", "203 cm"] },
      "biography": { "fullName": "Richard Milhouse Jones", "publisher": "Marvel Comics" },
      "images": { "xs": "…", "sm": "…", "md": "…", "lg": "…" }
    }
    // … 8 more
  ],
  "nextOffset": 10,
  "ended": false
}
```

</details>

<details>
<summary>🔍 <strong>Example — <code>GET /api/superhero/search/hulk</code></strong></summary>

```jsonc
{
  "response": "success",
  "total": 3,
  "results": [ /* Hulk, Red Hulk, She-Hulk — exact match first */ ]
}
```

Not found returns `{ "response": "error", "error": "character with given name not found", "total": 0, "results": [] }`.

</details>

---

## 🗂️ Project Structure

```
marvel-app/
├── 📁 api/                          # Vercel serverless functions
│   └── superhero/
│       ├── [id].js                  # /api/superhero/:id and /api/superhero/random
│       ├── id/[id].js               # /api/superhero/id/:id.json
│       ├── page/[offset].js         # /api/superhero/page/:offset
│       └── search/[name].js         # /api/superhero/search/:name
├── 📁 lib/
│   ├── heroes.js                    # 🧠 shared cache + lookup logic
│   ├── api.js                       # 🧾 request handlers shared by Express and Vercel
│   └── __tests__/                   # 🧪 node:test specs for both
├── 📁 src/
│   ├── components/
│   │   ├── app/                     # router + layout shell
│   │   ├── appHeader/  appBanner/   # header and Avengers banner
│   │   ├── randomChar/              # 🎲 random hero widget
│   │   ├── charList/                # 🧱 grid + "load more"
│   │   ├── charInfo/                # 📇 details side panel
│   │   ├── charSearch/              # 🔍 Formik + Yup search form
│   │   ├── powerStats/              # 📊 power stat bars
│   │   ├── pages/                   # MainPage · 404 · SingleCharPage
│   │   ├── errorBoundary/           # 🛡️ per-panel error isolation
│   │   ├── skeleton/  spinner/  errorMessage/
│   ├── hooks/http.hook.js           # fetch wrapper: loading / error state
│   ├── services/SuperHeroService.js # API calls + response normalisation
│   ├── resources/                   # images + API base path
│   └── style/                       # SCSS: variables, buttons, layout
├── 📁 docs/screenshots/             # 📸 the images in this README
├── server.js                        # Express server (API + static build)
└── vercel.json                      # SPA rewrite that skips /api
```

---

## 📜 Scripts

| Command | What it does |
|:---|:---|
| `npm run dev` | 🚀 React (`:3001`) **and** the Express API (`:5001`) together |
| `npm start` | 🎨 React dev server only — needs `npm run server` running alongside |
| `npm run server` | 🛠️ Express API only on `:5001` (also serves `build/` if it exists) |
| `npm run build` | 📦 Production bundle into `build/` |
| `npm test` | 🧪 Front-end tests (Jest) in watch mode |
| `npm run test:server` | 🧪 API and cache tests (`lib/__tests__`) with Node's test runner |
| `npm run deploy` | 🌐 Push `build/` to GitHub Pages via `gh-pages` |

### ⚙️ Environment variables

Everything has a working default — a `.env` file is entirely optional.

| Variable | Default | Purpose |
|:---|:---|:---|
| `PORT` | `5001` | Port for the Express hero API |
| `HERO_CACHE_TTL_MS` | `86400000` (24 h) | How long the hero list stays cached |

---

## ☁️ Deployment

The repository is set up for **Vercel** out of the box:

- 🧩 Every file under `api/` becomes its own serverless function.
- 🔀 [`vercel.json`](vercel.json) rewrites all non-`/api` paths to `index.html`, so deep links
  such as `/characters/70` survive a hard refresh.
- 🧠 Each function reuses `lib/heroes.js`, so a warm lambda answers straight from memory.

```bash
npx vercel --prod
```

> ⚠️ `npm run deploy` publishes to **GitHub Pages**, which is static-only — the `/api` layer
> won't exist there and the app will not be able to load characters.

---

## 🐞 Known Issues & Roadmap

Honest list of what still needs work:

- [ ] ↩️ **The grid starts over after leaving the page.** Opening a detail page and coming back
      reloads the list from the first 9 heroes. This matters most on phones, where a card opens
      the detail page directly.
- [ ] 🧪 **No component tests yet.** The data layer and the API are covered; rendering tests would
      need `@testing-library/react` 13+ for React 18.

Fixed:

- [x] 📱 **Responsive layout** for desktop, tablet and phone.
- [x] 🧱 **"Load more" stopped after 351 heroes.** A page starting inside a gap of three missing IDs
      returned an error; pages are now cut from the sorted list, so all 563 heroes load.
- [x] 🎲 **Random hero could show the error robot.** The dataset has **168 gaps** in the ID range
      `1–731`; the server now picks from the heroes that exist (`/api/superhero/random`).
- [x] 🔍 **Search showed only the first substring match** (`Thor` → *Lex Lu**thor***). Results are
      ranked, a list of other matches is shown, and "no match" no longer shows the error robot.
- [x] 🗂️ **The side panel never showed anything**, because a click on a card left the page.
- [x] 🧪 **Tests** for the API, the cache and the data transformation.

---

## 🙏 Credits

- 🦸 Character data — [**akabab/superhero-api**](https://github.com/akabab/superhero-api) (563 characters,
  269 Marvel · 155 DC · 15 Dark Horse and more)
- 🖼️ Character artwork — served from **jsDelivr CDN**
- ⚛️ Built with **Create React App**

## 📄 License

This repository does not ship a license file yet. If you plan to reuse the code, please add one
first. Character names, artwork and logos remain the property of their respective owners.

<div align="center">

**Made with ❤️, ⚛️ React and far too many superheroes.**

</div>

---
---

<a id="-deutsch"></a>

# 🇩🇪 Deutsch

## ✨ Funktionen

| | Funktion | Beschreibung |
|:---:|:---|:---|
| 🎲 | **Zufallsheld des Tages** | Wählt beim Laden einen zufälligen Charakter — **TRY IT** würfelt neu |
| 🧱 | **Endloses Charakter-Raster** | Lädt 9 Helden pro Klick über **LOAD MORE**, bis zum letzten der 563 |
| 🗂️ | **Seitenleiste** | Ein Klick auf eine Karte zeigt Biografie und Powerstats neben dem Raster; die Leiste scrollt mit |
| 🔍 | **Suche nach Namen** | Bester Treffer zuerst (`thor` → Thor, nicht Lex Luthor), bis zu 5 weitere als Links; ignoriert Groß-/Kleinschreibung, Leerzeichen und Bindestriche |
| 📇 | **Detailseite je Charakter** | Biografie, Erscheinung, Beruf und Powerstats als Balken unter `/characters/:id` |
| 📱 | **Responsiv** | Layouts für Desktop, Tablet und Smartphone; auf dem Smartphone öffnet eine Karte direkt die Detailseite |
| ⌨️ | **Tastaturbedienbar** | Karten sind fokussierbar und reagieren auf <kbd>Enter</kbd> / <kbd>Leertaste</kbd> |
| 💀 | **Skeletons & Spinner** | Pulsierende Platzhalter während des Ladens statt leerer Flächen |
| 🛡️ | **Error Boundaries** | Jedes Panel scheitert für sich — ein Fehler reißt nicht die Seite mit |
| ⚡ | **Code-Splitting** | Routen werden per `React.lazy` + `<Suspense>` nachgeladen |
| 🔎 | **SEO-tauglich** | Eigener `<title>` und Meta-Description pro Route via `react-helmet-async` |
| 🗄️ | **Server-seitiges Caching** | Die Heldenliste wird einmal geladen und 24 Std. im Speicher gehalten |

---

## 🖼️ Screenshots

<div align="center">

### 🏠 Startseite — Zufallsheld, Charakter-Raster und Suche

<img src="docs/screenshots/home.png" alt="Startseite" width="90%"/>

<br/><br/>

### 🦇 Detailseite eines Charakters

<img src="docs/screenshots/single-character.png" alt="Charakter-Detailseite" width="90%"/>

<br/><br/>

<table>
<tr>
<td width="45%" valign="top" align="center">

### 🧱 Raster & Nachladen

<img src="docs/screenshots/character-grid.png" alt="Charakter-Raster mit Load more" width="100%"/>

</td>
<td width="55%" valign="top" align="center">

### 🔍 Suche

<img src="docs/screenshots/search.png" alt="Charaktersuche" width="100%"/>

<br/><br/>

### 🤖 404-Seite

<img src="docs/screenshots/not-found.png" alt="404-Seite" width="100%"/>

</td>
</tr>
</table>

</div>

---

## 🚀 Schnellstart

> **Kein API-Key. Keine `.env`-Datei. Keine Registrierung.** Klonen und starten.

```bash
git clone https://github.com/rodionspi/marvel-app.git
```

```bash
cd marvel-app && npm install
```

```bash
npm run dev
```

Fertig. 🎉 `npm run dev` startet **beide** Prozesse gleichzeitig:

| Prozess | URL | Aufgabe |
|:---|:---|:---|
| 🎨 React-Dev-Server | http://localhost:3001 | Die Oberfläche (Hot Reload) |
| 🛠️ Express-Helden-API | http://localhost:5001 | Lädt, cacht und liefert die Heldendaten |

Das `proxy`-Feld in der `package.json` leitet jeden `/api/*`-Aufruf des Dev-Servers an Express
weiter — der Browser sieht dadurch immer nur einen Origin.

---

## 🧩 Technologie-Stack

<div align="center">

| Ebene | Technologie |
|:---|:---|
| **Oberfläche** | React 18 · React Router 6 · React Transition Group |
| **Formulare** | Formik · Yup |
| **Styling** | Sass (SCSS pro Komponente) |
| **Meta / SEO** | react-helmet-async |
| **Typen** | PropTypes |
| **Backend (lokal)** | Express 4 · dotenv |
| **Backend (Produktion)** | Vercel Serverless Functions |
| **Werkzeuge** | Create React App 5 · concurrently · cross-env |
| **Tests** | Jest (Frontend) · eingebauter Test-Runner von Node (API) |
| **Daten** | [akabab/superhero-api](https://github.com/akabab/superhero-api) + Bilder vom jsDelivr-CDN |

</div>

---

## 🏗️ Funktionsweise

```mermaid
flowchart LR
    A["🌐 Browser<br/>React-SPA"] -->|"/api/superhero/*"| B["🛠️ Express server.js<br/>(lokal)"]
    A -->|"/api/superhero/*"| C["☁️ Vercel Functions<br/>api/superhero/*"]
    B --> D["📦 lib/heroes.js<br/>Cache im Speicher · 24 Std. TTL"]
    C --> D
    D -->|"einmal pro TTL"| E["🦸 akabab superhero-api<br/>all.json"]
    A -->|"Bilder"| F["🖼️ jsDelivr-CDN"]
```

Beide Laufzeitumgebungen nutzen dasselbe Datenmodul, [`lib/heroes.js`](lib/heroes.js):

1. 🚚 Beim ersten Aufruf wird `all.json` genau einmal geladen (**ca. 900 KB, 563 Helden**).
2. 🗃️ Daraus entsteht eine `id → Held`-`Map`, die **24 Stunden** im Speicher bleibt
   (anpassbar über `HERO_CACHE_TTL_MS`).
3. 🔁 Gleichzeitige Anfragen teilen sich ein einziges laufendes Promise — kein Thundering Herd.
4. 🩹 Schlägt eine Aktualisierung fehl, werden vorhandene alte Daten ausgeliefert statt eines Fehlers.
5. 🧾 Die Request-Handler liegen in [`lib/api.js`](lib/api.js), damit Express und Vercel dieselben
   Statuscodes und `Cache-Control`-Header liefern (erfolgreiche Abfragen darf der Browser
   5 Minuten und das Vercel-CDN einen Tag cachen; `/random` wird nie gecacht).

---

## 🔌 API-Referenz

Alle Endpunkte liegen unter `/api/superhero`.

| Methode | Endpunkt | Beschreibung |
|:---|:---|:---|
| `GET` | `/api/superhero/page/:offset` | 9 Helden mit ID ≥ `:offset`, dazu `nextOffset` und `ended` |
| `GET` | `/api/superhero/id/:id.json` | Ein einzelner Held per ID (`404`, wenn es keinen gibt) |
| `GET` | `/api/superhero/:id` | Ein einzelner Held per ID (Kurzform) |
| `GET` | `/api/superhero/random` | Ein zufälliger Held (wird nie gecacht) |
| `GET` | `/api/superhero/search/:name` | **Teiltreffer** im Namen, beste zuerst, höchstens 10 Ergebnisse plus Gesamtzahl `total` |

<details>
<summary>📄 <strong>Beispiel — <code>GET /api/superhero/page/1</code></strong></summary>

```jsonc
{
  "characters": [
    {
      "id": 1,
      "name": "A-Bomb",
      "slug": "1-a-bomb",
      "powerstats": { "intelligence": 38, "strength": 100, "speed": 17, "durability": 80, "power": 24, "combat": 64 },
      "appearance": { "gender": "Male", "race": "Human", "height": ["6'8", "203 cm"] },
      "biography": { "fullName": "Richard Milhouse Jones", "publisher": "Marvel Comics" },
      "images": { "xs": "…", "sm": "…", "md": "…", "lg": "…" }
    }
    // … 8 weitere
  ],
  "nextOffset": 10,
  "ended": false
}
```

</details>

<details>
<summary>🔍 <strong>Beispiel — <code>GET /api/superhero/search/hulk</code></strong></summary>

```jsonc
{
  "response": "success",
  "total": 3,
  "results": [ /* Hulk, Red Hulk, She-Hulk — exakter Treffer zuerst */ ]
}
```

Ohne Treffer: `{ "response": "error", "error": "character with given name not found", "total": 0, "results": [] }`.

</details>

---

## 🗂️ Projektstruktur

```
marvel-app/
├── 📁 api/                          # Vercel Serverless Functions
│   └── superhero/
│       ├── [id].js                  # /api/superhero/:id und /api/superhero/random
│       ├── id/[id].js               # /api/superhero/id/:id.json
│       ├── page/[offset].js         # /api/superhero/page/:offset
│       └── search/[name].js         # /api/superhero/search/:name
├── 📁 lib/
│   ├── heroes.js                    # 🧠 gemeinsamer Cache + Suchlogik
│   ├── api.js                       # 🧾 Request-Handler für Express und Vercel
│   └── __tests__/                   # 🧪 node:test-Specs für beides
├── 📁 src/
│   ├── components/
│   │   ├── app/                     # Router + Layout-Rahmen
│   │   ├── appHeader/  appBanner/   # Kopfzeile und Avengers-Banner
│   │   ├── randomChar/              # 🎲 Zufallsheld-Widget
│   │   ├── charList/                # 🧱 Raster + „Load more“
│   │   ├── charInfo/                # 📇 Detail-Seitenleiste
│   │   ├── charSearch/              # 🔍 Suchformular (Formik + Yup)
│   │   ├── powerStats/              # 📊 Powerstat-Balken
│   │   ├── pages/                   # MainPage · 404 · SingleCharPage
│   │   ├── errorBoundary/           # 🛡️ Fehler pro Panel isolieren
│   │   ├── skeleton/  spinner/  errorMessage/
│   ├── hooks/http.hook.js           # fetch-Wrapper: Lade- und Fehlerstatus
│   ├── services/SuperHeroService.js # API-Aufrufe + Aufbereitung der Antworten
│   ├── resources/                   # Bilder + API-Basispfad
│   └── style/                       # SCSS: Variablen, Buttons, Layout
├── 📁 docs/screenshots/             # 📸 die Bilder in dieser README
├── server.js                        # Express-Server (API + statischer Build)
└── vercel.json                      # SPA-Rewrite, das /api ausspart
```

---

## 📜 Skripte

| Befehl | Wirkung |
|:---|:---|
| `npm run dev` | 🚀 React (`:3001`) **und** Express-API (`:5001`) zusammen |
| `npm start` | 🎨 Nur der React-Dev-Server — benötigt parallel `npm run server` |
| `npm run server` | 🛠️ Nur die Express-API auf `:5001` (liefert auch `build/`, falls vorhanden) |
| `npm run build` | 📦 Produktions-Bundle nach `build/` |
| `npm test` | 🧪 Frontend-Tests (Jest) im Watch-Modus |
| `npm run test:server` | 🧪 API- und Cache-Tests (`lib/__tests__`) mit dem Test-Runner von Node |
| `npm run deploy` | 🌐 `build/` per `gh-pages` auf GitHub Pages veröffentlichen |

### ⚙️ Umgebungsvariablen

Alles hat einen funktionierenden Standardwert — eine `.env`-Datei ist rein optional.

| Variable | Standard | Zweck |
|:---|:---|:---|
| `PORT` | `5001` | Port der Express-Helden-API |
| `HERO_CACHE_TTL_MS` | `86400000` (24 Std.) | Wie lange die Heldenliste gecacht bleibt |

---

## ☁️ Deployment

Das Repository ist ohne Zusatzarbeit für **Vercel** vorbereitet:

- 🧩 Jede Datei unter `api/` wird zu einer eigenen Serverless Function.
- 🔀 [`vercel.json`](vercel.json) leitet alle Pfade außer `/api` auf `index.html` um, damit
  Deep Links wie `/characters/70` auch nach einem harten Reload funktionieren.
- 🧠 Jede Function nutzt `lib/heroes.js` mit, eine warme Lambda-Funktion antwortet also direkt aus dem Speicher.

```bash
npx vercel --prod
```

> ⚠️ `npm run deploy` veröffentlicht auf **GitHub Pages**. Das ist rein statisch — die
> `/api`-Ebene existiert dort nicht und die App kann keine Charaktere laden.

---

## 🐞 Bekannte Probleme & Roadmap

Ehrliche Liste dessen, was noch offen ist:

- [ ] ↩️ **Das Raster beginnt nach dem Verlassen der Seite von vorn.** Wer eine Detailseite öffnet
      und zurückkehrt, sieht wieder nur die ersten 9 Helden. Das betrifft vor allem Smartphones,
      wo eine Karte direkt die Detailseite öffnet.
- [ ] 🧪 **Noch keine Komponententests.** Datenschicht und API sind abgedeckt; Render-Tests
      bräuchten `@testing-library/react` ab Version 13 für React 18.

Erledigt:

- [x] 📱 **Responsives Layout** für Desktop, Tablet und Smartphone.
- [x] 🧱 **„Load more“ brach nach 351 Helden ab.** Begann eine Seite in einer Lücke von drei
      fehlenden IDs, kam ein Fehler zurück; Seiten werden jetzt aus der sortierten Liste geschnitten,
      alle 563 Helden laden.
- [x] 🎲 **Der Zufallsheld konnte den Fehler-Roboter zeigen.** Der Datensatz hat **168 Lücken** im
      ID-Bereich `1–731`; der Server wählt jetzt aus den vorhandenen Helden (`/api/superhero/random`).
- [x] 🔍 **Die Suche zeigte nur den ersten Teiltreffer** (`Thor` → *Lex Lu**thor***). Treffer
      werden jetzt bewertet, weitere Treffer erscheinen als Liste, und „kein Treffer“ zeigt nicht
      mehr den Fehler-Roboter.
- [x] 🗂️ **Die Seitenleiste blieb immer leer**, weil ein Klick auf eine Karte die Seite verließ.
- [x] 🧪 **Tests** für API, Cache und Datenaufbereitung.

---

## 🙏 Danksagungen

- 🦸 Charakterdaten — [**akabab/superhero-api**](https://github.com/akabab/superhero-api) (563 Charaktere,
  269 Marvel · 155 DC · 15 Dark Horse und weitere)
- 🖼️ Charakterbilder — ausgeliefert vom **jsDelivr-CDN**
- ⚛️ Erstellt mit **Create React App**

## 📄 Lizenz

Dieses Repository enthält noch keine Lizenzdatei. Wer den Code weiterverwenden möchte, sollte
zuerst eine ergänzen. Charakternamen, Bilder und Logos bleiben Eigentum der jeweiligen Rechteinhaber.

<div align="center">

**Mit ❤️, ⚛️ React und viel zu vielen Superhelden gebaut.**

</div>
