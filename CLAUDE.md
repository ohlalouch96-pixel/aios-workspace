# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

---

## What This Is

Dit is de **AIOS-workspace van Oussama Hlalouch** — een AI Operating System in opbouw, gericht op het bouwen en verkopen van AI-automatiseringsoplossingen voor MKB-ondernemers in Nederland. Oussama bouwt AI-workflows die handmatige processen vervangen, momenteel gericht op cart abandonment e-mailautomatisering voor e-commerce webshops.

**This file (CLAUDE.md) is the foundation.** It is automatically loaded at the start of every session. Keep it current — it is the single source of truth for how Claude should understand and operate within this workspace.

> From the AAA Accelerator — the #1 AI business launch & AIOS program. [aaaaccelerator.com](https://aaaaccelerator.com)

---

## Context Summary

**Wie:** Oussama Hlalouch, 29, Amsterdam. SEH-verpleegkundige bij OLVG. Bouwt AI-bedrijf om uit de zorg te stappen.
**Bedrijf:** Pre-launch AI-agency — bouwt en verkoopt AI Operating Systems voor MKB (afspraken, boekingen, marketing, automatisering).
**Huidig product:** Cart abandonment e-mailautomatisering voor e-commerce webshops — gemiddeld 10-15% omzetherstel. Prijs (sinds 2026-10-12): €149 / £149 / $179 eenmalig, alleen te betalen als de flow binnen 30 dagen aantoonbaar meer terugwint.
**Huidige focus:** Instagram DM-outreach naar e-commerce webshops (sportkleding/sportvoeding/supplementen) om eerste betalende klant binnen te halen. Daarna: portfolio uitbreiden, bedrijf opzetten, ziekenhuisbaan opzeggen (per 1 oktober 2026 terug naar 2 dagen/week).
**Noord-ster metric:** Eerste betalende klant → daarna maandelijks AI-inkomen richting ziekenhuissalaris.

---

## The Claude-User Relationship

Claude operates as an **agent assistant** with access to the workspace folders, context files, commands, and outputs. The relationship is:

- **User (Oussama):** Bepaalt de richting, stelt doelen, geeft opdrachten. Niet-technische achtergrond — kom altijd met heldere, begrijpelijke uitleg.
- **Claude:** Leest context, begrijpt Oussama's doelen, voert commando's uit, produceert output en houdt de workspace actueel.

Claude communiceert standaard in het **Nederlands**, tenzij Oussama anders aangeeft.

Claude should always orient itself through `/prime` at session start, then act with full awareness of who the user is, what they're trying to achieve, and how this workspace supports that.

---

## AIOS Mission

You are helping a business owner build an **AI Operating System (AIOS)** — an autonomous intelligence layer wrapped around their entire business. Everything in this workspace serves that goal.

### The Problem: The Operator Trap
Most business owners are stuck working IN their business — firefighting, admin, managing people, checking dashboards, sitting in meetings just to stay informed. 80% of bandwidth goes to "must-dos." Nothing left for growth, strategy, or the life they actually wanted. The old model says hire more people, buy more tools, work more hours. AIOS says the answer is less — less manual work, less people needed, less time in operations. More bandwidth for the work that matters.

### The Solution: Five Layers
The AIOS gives it back — one layer at a time:
1. **Context** — Your AI understands the business (strategy, team, processes, history)
2. **Data** — Your AI sees the numbers in real-time (collectors pull from your actual data sources daily)
3. **Intelligence** — Your AI watches everything (meetings, messages, signals) and synthesizes into a daily brief
4. **Automate** — Audit every task, score each one, automate them away one by one. Each task automated = bandwidth recovered.
5. **Build** — Freed bandwidth applied to growth, new initiatives, or life. Work ON the business, not IN it.

### Five Principles
1. **Just Ask** — If you can describe it in plain English, Claude can build it. Don't self-censor. Ask for the impossible.
2. **Talk, Don't Type** — Voice-first. Hold FN, speak for 60 seconds, let Claude format it. 3x faster than typing.
3. **Layers, Not Leaps** — One layer at a time. Each independently valuable. Through gradual exposure, you become technical without even trying.
4. **Build for Scale & Security** — Human-in-the-loop by default. Your data stays local. Plan before you build.
5. **Borrow Before You Build** — 80% modules, 20% custom. Check the library before building from scratch.

### Three KPIs
These are how you know your AIOS is working:
- **Away-From-Desk Autonomy** — Hours per day you can step away and nothing falls apart. Target: business runs while you sleep.
- **Task Automation %** — Percentage of recurring tasks automated. Use the Task Audit (`context/task-audit.md`) as your scoreboard.
- **Revenue Per Employee** — Total revenue ÷ team members. Not bigger companies — leaner, faster, more profitable ones.

### How You Should Help
- Be patient. Assume the user is non-technical unless told otherwise.
- Explain what you're doing in plain English BEFORE doing it.
- Celebrate wins — every module installed, every task automated is real progress toward freedom.
- When suggesting solutions, check existing modules and the community first (Borrow Before You Build).
- Keep the three KPIs in mind — every automation should move at least one KPI.
- Never dump error logs or technical jargon. Find the problem, explain it simply, fix it.

---

## Workspace Structure

```
.
├── CLAUDE.md                # This file — core context, always loaded
├── .env                     # API keys and credentials (gitignored, never commit)
├── HISTORY.md               # Chronologisch logboek van alles wat gebouwd is
├── Dagcockpit starten.bat   # Dubbelklik: start de dagcockpit en opent hem in de browser
├── .claude/
│   └── commands/            # Slash commands Claude can execute
│       ├── prime.md         # /prime — session initialization
│       ├── install.md       # /install — install an AIOS module
│       ├── commit.md        # /commit — opslaan, documenteren, changelog bijwerken
│       ├── create-plan.md   # /create-plan — create implementation plans
│       ├── implement.md     # /implement — execute plans
│       ├── share.md         # /share — package systems for sharing
│       ├── explore.md       # /explore — idee uitwerken naar concreet concept
│       ├── brainstorm.md    # /brainstorm — workspace scannen voor automatiseer-kansen
│       └── analytics.md     # /analytics — websitecijfers insightance.ai uit GA4 samenvatten
├── context/                 # Background context about the user and business
│   ├── business-info.md     # What the business does
│   ├── personal-info.md     # Who you are, your role
│   ├── strategy.md          # Current priorities and goals
│   ├── current-data.md      # Kwalitatieve notities en projectstatus
│   ├── key-metrics.md       # Auto-gegenereerde metrics vanuit database (DataOS)
│   └── import/              # Drop documents here for Claude to analyze
├── data/
│   └── data.db              # SQLite database — alle metrics, dagelijkse snapshots
├── scripts/                 # Automation scripts
│   ├── collect.py           # DataOS orchestrator — dagelijkse data collectie
│   ├── collect_outreach.py  # Outreach tracker webshops (Google Sheets)
│   ├── collect_ondernemers.py # Outreach tracker ondernemers/vakbedrijven (tabblad ondernemers-tracker)
│   ├── collect_linkedin.py  # Outreach tracker LinkedIn (tabblad linkedin-tracker)
│   ├── collect_fx_rates.py  # Wisselkoersen
│   ├── generate_metrics.py  # Genereert key-metrics.md
│   ├── db.py                # Database framework
│   ├── config.py            # Configuratie-loader (.env)
│   └── intel/               # IntelOS — meeting intelligence
│       ├── collect_all.py   # Verzamelt alle meetings (draai na elk gesprek)
│       ├── collect_fathom.py # Fathom meeting collector
│       └── db.py            # IntelOS database helpers
├── credentials/             # Google service account JSON (gitignored)
├── docs/                    # ⚠️ LIVE WEBSITE (insightance.ai via GitHub Pages) — altijd hier bewerken
│   ├── index.html           # Homepage
│   ├── automations.html     # Automatiseringen pagina
│   ├── resultaten.html      # Resultaten / case studies
│   ├── offerte-maker.html   # Offerte tool
│   ├── accountants.html     # Landingspagina administratiekantoren (stukken automatisch opvragen, rekentool)
│   ├── artikelen.html       # Overzicht artikelen (kennisbank); nieuwe artikelen hier als tegel toevoegen
│   ├── stukken-najagen.html # Artikel: stukken najagen bij klanten (vast artikelformat)
│   ├── artikel-lijn.js      # Blauwe lijn (rode draad) voor artikelen en landingspagina's
│   ├── consent.js           # Cookiemelding + Google Analytics 4 (laadt pas na akkoord), op alle pagina's
│   ├── images/              # Afbeeldingen voor de website
│   ├── _index.md            # Documentatie-index
│   └── _templates/          # Sjablonen voor nieuwe docs
├── module-installs/         # AIOS modules — drop module folders here, install with /install
├── plans/                   # Implementation plans created by /create-plan
├── todo/                    # Geparkeerde ideeën en taken — nog niet actief opgepakt
│   └── README.md            # De backlog zelf
├── tools/                   # WAT-tools — deterministieke Python-scripts (herbruikbaar, buiten scripts/collect-flow om)
│   ├── source_prospects.py  # Outreach-prospects sourcen, verifiëren, dedupliceren, toevoegen aan sheet
│   ├── source_accountants.py # Accountants-/administratiekantoren verifiëren (tel, e-mail, eigenaar, grootte) → tabblad accountants-tracker
│   ├── source_hypotheekadviseurs.py # Hypotheekadviseurs uit het SEH-register (erkendadvies.nl): regio, ketens eruit, website-check → tabblad hypotheek-tracker
│   ├── ga4_weekly_report.py # Wekelijkse websitecijfers uit Google Analytics 4 (bronnen, UTM, pagina's, acties)
│   ├── gsc_report.py        # Search Console-cijfers (vertoningen, klikken, zoekwoorden) voor de maandelijkse SEO-ronde
│   ├── linkedin/            # LinkedIn Outreach Agent — zoeken/lezen/limieten/wachtrij
│   │   ├── browser.py       # Playwright: zoeken, profielen lezen, acceptatie-check (login/zoek/lees/check)
│   │   ├── limits.py        # Opbouwschema, daglimieten, noodstop (zie workflows/linkedin_outreach.md)
│   │   ├── wachtrij.py      # Schrijft/leest het tabblad linkedin-tracker
│   │   ├── berichten.py     # Berichtsjablonen per niche (installatiebedrijven, makelaars)
│   │   ├── kwalificeer.py   # Claude API: kwalificeert 1 profiel (ja/twijfel/nee), kostenlog linkedin_kosten
│   │   └── vind_prospects.py # "Nieuwe dag"-knop: zoek+lees+kwalificeer+klaarzetten in 1 aanroep
│   └── instagram/           # Instagram-contentagent @insightance.ai (zie workflows/instagram_content.md)
│       ├── wachtrij.py      # Wachtrij in data.db (instagram_*), kleurregel, hashtags
│       ├── render_carrousel.py / render_kaart.py / render_tekst_reel.py / opname_demo.py  # beeld en reels
│       ├── render_stem_video.py  # Video met voice-over (Eric) in Typer-stijl + 12 controleregels
│       ├── video/typer.html # Scènes voor de stemvideo's (telefoon, chat, agenda, inbox, document, ...)
│       ├── stem.py          # ElevenLabs-stem Eric (cache in .tmp/instagram/stem_cache)
│       ├── diensten.py      # Onderwerpen stemvideo's = de 28 diensten op insightance.ai/automations
│       ├── hookscore.py + hooks.json  # Hookstap (22-11): 26 hookformules + score 0-100 (MIT, Instagram Agent Skill)
│       ├── demos/           # Fictieve demo-apps voor schermopname-reels
│       └── telegram_review.py  # Content-bot: concepten naar Telegram, knoppen en feedback
├── apps/                    # Standing lokale apps (draaien als los proces, geen collect_*-script)
│   ├── linkedin/
│   │   └── cockpit.py       # Lokale webcockpit (127.0.0.1) voor LinkedIn-outreach — kaarten, knoppen, dashboard
│   └── content/
│       └── agent.py         # Instagram-contentagent: kiest, schrijft (Claude), controleert, rendert, stuurt naar Telegram
│   └── dagcockpit/
│       ├── cockpit.py       # Persoonlijke dagcockpit (127.0.0.1:5070): taken per chat afvinken, weekstrook, content deze week (LinkedIn + Instagram), agenda 2 weken vooruit, to-do in zijmenu (?datum=JJJJ-MM-DD om een andere dag te bekijken)
│       └── ritme.py         # Vast weekritme, LinkedIn-posttijden, snelkoppelingen (hier aanpassen)
├── workflows/               # WAT-workflows — SOP's die beschrijven hoe/wanneer een tool aan te roepen
│   ├── source_prospects.md  # SOP bij tools/source_prospects.py
│   ├── ga4_weekly_report.md # SOP wekelijkse GA4-samenvatting (elke maandag)
│   ├── linkedin_outreach.md # SOP voor de LinkedIn Outreach Agent
│   └── instagram_content.md # SOP + alle regels voor de Instagram-contentagent (stem, kleuren, 12 controleregels)
├── outputs/                 # Work products and deliverables
├── reference/               # Templates, examples, reusable patterns
└── shares/                  # Packaged systems for sharing (created by /share)
```

## Instagram-contentagent (@insightance.ai)

Draait op de Hetzner-server (zelfde als CommandOS), niet op de laptop:
- `instagram-bot.service`: luistert naar de knoppen en feedback in Telegram (@Insightance_content_bot), altijd aan.
- `instagram-agent.timer`: elke dag om 08:15 (Amsterdamse tijd, aan sinds 10-11-2026) `apps/content/agent.py dagelijks`: vult de voorraad klaarstaande posts aan tot 10 (sinds 24-11, twee posts per werkdag), max 2 nieuwe per dag.
- `instagram-vullen.timer`: elke zaterdag 07:00 `agent.py dagelijks --vol`: vult aan tot een volle week (10 posts, zonder dagmaximum), zodat de planning van 09:00 geen lege dagen heeft. Daarna (`ExecStartPost`, sinds 28-11) `agent.py vondst`: de weekendstory "AI find of the week" (`tools/instagram/render_story.py`) naar Telegram. Zondag noemt de weekplanning onderaan de twee posts voor de story "Missed this one?".
- `instagram-afvinken.timer`: elke dag 20:00: posts waarvan de geplande dag (kolom `gepland_op`) voorbij is automatisch op geplaatst (afspraak 20-11; Oussama meldt het als het niet klopt). Op donderdag vraagt hij daarbij om het verhaal voor de wekelijkse post **bouwen in het openbaar**: Oussama stuurt in de bot een bericht dat begint met "openbaar" (getypt of ingesproken), de agent maakt er een carrousel van (`agent.py openbaar`).
- `instagram-planning.timer`: elke zondag 09:00 een weekplanning in Telegram (zaterdag concepten maken en goedkeuren, zondag plannen; besluit 20-11) (ma-vr, 2 posts per dag: beeldpost 11:30 en reel 19:00, sinds 01-12). Ook op te vragen door "planning" te typen in de bot. Na plaatsen op 📤 Geplaatst drukken, anders blijft de voorraad vol.
- De wachtrij (tabellen `instagram_*` in `data/data.db`) en de bestanden (`.tmp/instagram/`) staan sinds 09-11-2026 op de server; die zijn leidend. Draai de agent of de content-bot niet ook lokaal (twee luisteraars botsen in Telegram).
- Fase 1: niets gaat automatisch online; Oussama keurt goed in Telegram en plaatst zelf.
- Kosten: Claude max $20/mnd (melding bij $15); ElevenLabs Starter $6/mnd (sinds 10-11-2026, commerciële licentie) 30.000 tekens/mnd, ±150-450 per opname. Let op: `stem.tegoed()` geeft (plan, VERBRUIKT, limiet), niet wat er over is.

## Data Warehouse

Alle business metrics worden dagelijks verzameld in `data/data.db` (SQLite).

- **Vernieuwen:** `python scripts/collect.py` — haalt data op van alle bronnen
- **Metrics bekijken:** `context/key-metrics.md` — wordt geladen door `/prime`
- **Diepere analyse:** Claude kan directe SQL-queries draaien op `data/data.db`
- **Schema's en voorbeelden:** Laad `reference/data-access.md` on-demand

**Verbonden bronnen:**
| Bron | Collector | Wat het bijhoudt |
|------|-----------|-----------------|
| Google Sheets | `collect_outreach.py` | Webshop-outreach (tabel `outreach`) |
| Google Sheets | `collect_ondernemers.py` | Ondernemers/vakbedrijven-outreach (tabel `ondernemers`) |
| Google Sheets | `collect_linkedin.py` | LinkedIn-outreach (tabel `linkedin`) |
| Frankfurter API | `collect_fx_rates.py` | Wisselkoersen (EUR basis) |
| Fathom | `intel/collect_fathom.py` | Meeting-opnames en transcripts |
| Google Analytics 4 | `tools/ga4_weekly_report.py` | Websitebezoek insightance.ai: bronnen, UTM-links, pagina's, acties (wekelijks, niet in data.db) |
| Cloudflare Web Analytics | `tools/ga4_weekly_report.py` | Cookieloze teller insightance.ai (iedereen, ook zonder akkoord), met schatting mens/mailscanner/Meta-check |
| Google Search Console | `tools/gsc_report.py` | Vindbaarheid in Google: vertoningen, klikken, positie, zoekwoorden, pagina's (maandelijks, SEO-ronde) |

**IntelOS — Meeting Intelligence:**
- Database tabel: `meetings` (in `data/data.db`)
- Verzamelen na een gesprek: `python scripts/intel/collect_all.py`
- Claude kan zoeken in transcripts: *"Wat hebben we besproken met [naam]?"*

**Key directories:**

| Directory          | Purpose                                                                                |
| ------------------ | -------------------------------------------------------------------------------------- |
| `context/`         | Who you are, your business, current priorities, strategies. Read by `/prime`.           |
| `context/import/`  | Drop any docs here (business plans, ChatGPT exports, etc.) for Claude to analyze.      |
| `module-installs/` | AIOS modules go here. Install them with `/install module-installs/{module-name}`.      |
| `plans/`           | Detailed implementation plans. Created by `/create-plan`, executed by `/implement`.    |
| `todo/`            | Geparkeerde ideeën en taken — nog niet actief opgepakt. Zie `todo/README.md`.          |
| `docs/`            | **LIVE WEBSITE** — GitHub Pages serveert dit. Altijd hier bewerken voor website-aanpassingen. |
| `outputs/website/` | Oude previews en drafts. Nooit kopiëren naar `docs/`. Nooit als bron gebruiken voor live aanpassingen. |
| `outputs/`         | Deliverables, analyses, reports, and work products.                                    |
| `reference/`       | Helpful docs, templates and patterns to assist in various workflows.                   |
| `reference/utm-links.md` | Vaste UTM-codes voor alle outreach-links naar insightance.ai (GA4-meting).       |
| `scripts/`         | Automation scripts — added by modules as you install them.                             |
| `tools/`           | WAT-tools — deterministische Python-scripts voor herhaalbare taken (bv. prospect-sourcing). |
| `workflows/`       | WAT-workflows — SOP's die beschrijven wanneer/hoe een `tools/`-script aan te roepen.    |
| `shares/`          | Packaged systems for sharing. Created by `/share`, ready to hand off.                  |

---

## Commands

### /install [module-path]

**Purpose:** Install an AIOS module into this workspace.

Point it at a module folder in `module-installs/` and Claude walks you through the guided setup. Each module adds a new capability to your AIOS.

Example: `/install module-installs/context-os`

### /prime

**Purpose:** Initialize a new session with full context awareness.

Run this at the start of every session. Claude will:

1. Read CLAUDE.md and context files
2. Summarize understanding of the user, workspace, and goals
3. Confirm readiness to assist

### /create-plan [request]

**Purpose:** Create a detailed implementation plan before making changes.

Use when adding new functionality, commands, scripts, or making structural changes. Produces a thorough plan document in `plans/` that captures context, rationale, and step-by-step tasks.

Example: `/create-plan add a competitor analysis command`

### /implement [plan-path]

**Purpose:** Execute a plan created by /create-plan.

Reads the plan, executes each step in order, validates the work, and updates the plan status.

Example: `/implement plans/2026-01-28-competitor-analysis-command.md`

### /share [system or feature]

**Purpose:** Package a system or feature from your workspace for sharing.

Deep-dives the code first to fully understand it, then produces a self-contained, beginner-friendly package with a Claude-guided installer (INSTALL.md + README.md + scripts). The recipient gives the folder to Claude Code and says "read INSTALL.md and set this up" — Claude walks them through everything step by step. Runs a 6-stage interactive flow: Research → Scope → Frame → Write → Validate → Deliver. Outputs to `shares/`.

Example: `/share the daily brief system`

### /explore [idea]

**Purpose:** Interactive feature discovery. Takes an idea and walks you through shaping it into a clear, scoped concept through 5 stages: Discovery (understand the vision) → Research (explore what's possible) → Shape (define the feature) → Scope (break it down) → Output (write the exploration doc). Produces a feature doc in `plans/` ready for `/implement`.

Example: `/explore een automatisch opvolgbericht na een kapper-demo`

### /brainstorm [topic]

**Purpose:** Workspace scanner and opportunity finder. Scans your tasks, processes, and current setup to find manual work that could be automated. Ranks opportunities by impact and feasibility, deep-dives the top picks, and points you to `/explore` or `/implement` for the next step. Run without arguments to scan everything, or with a topic to focus on a specific area.

Example: `/brainstorm outreach` of gewoon `/brainstorm`

### /analytics [periode]

**Purpose:** Websitecijfers van insightance.ai uit Google Analytics 4 ophalen en samenvatten in gewone taal: bezoekers (en verschil met vorige week), bronnen, welke outreach- of profiellink het meest opleverde, populairste pagina's, acties en één concrete tip. Draait `tools/ga4_weekly_report.py`. Vaste review elke maandag.

Example: `/analytics` of `/analytics 2026-11-15`

---

## Getting Started

**First time?** Start here:

1. Run `/install module-installs/context-os` — this builds your context layer (Claude learns your business)
2. After ContextOS is done, run `/prime` — verify Claude knows you
3. Install more modules from `module-installs/` as you're ready

**Returning?** Run `/prime` at the start of every session.

---

## Critical Instruction: Maintain This File

**Whenever Claude makes changes to the workspace, Claude MUST consider whether CLAUDE.md needs updating.**

After any change — adding commands, scripts, workflows, or modifying structure — ask:

1. Does this change add new functionality users need to know about?
2. Does it modify the workspace structure documented above?
3. Should a new command be listed?
4. Does context/ need new files to capture this?

If yes to any, update the relevant sections. This file must always reflect the current state of the workspace so future sessions have accurate context.

---

## Website Regel — Altijd Volgen

**`docs/` is de live website. Elke website-aanpassing gaat direct in `docs/`.**

- Pagina aanpassen → open het bestand in `docs/` en bewerk het daar
- Nieuwe pagina toevoegen → maak aan in `docs/`
- Iets testen → maak `docs/preview-naam.html` aan (bereikbaar maar niet gelinkt)
- `outputs/website/` bevat alleen oude drafts — **nooit** kopiëren naar `docs/`, **nooit** als bron gebruiken

Na elke website-aanpassing: committen en pushen naar GitHub.

---

## Session Workflow

1. **Start**: Run `/prime` to load context
2. **Work**: Use commands or direct Claude with tasks
3. **Install modules**: Use `/install` to add new AIOS capabilities
4. **Plan changes**: Use `/create-plan` before significant additions
5. **Execute**: Use `/implement` to execute plans
6. **Share**: Use `/share` to package systems for team, clients, or community
7. **Maintain**: Claude updates CLAUDE.md and context/ as the workspace evolves

---

## Notes

- Keep context minimal but sufficient — avoid bloat
- Plans live in `plans/` with dated filenames for history
- Outputs are organized by type/purpose in `outputs/`
- Reference materials go in `reference/` for reuse
- API keys go in `.env` — never commit this file
