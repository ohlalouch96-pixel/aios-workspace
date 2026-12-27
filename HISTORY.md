# Workspace History

> Chronologisch logboek van alles wat gebouwd is in deze workspace. Wordt bijgewerkt elke sessie.
> Meest recente entries bovenaan. Elke entry heeft een datum, titel en bullet points.
>
> **Hoe het werkt:** Als je `/commit` uitvoert na betekenisvol werk, voegt Claude hier automatisch een entry aan toe.
> Je hoeft dit bestand niet zelf bij te houden.

---

## 2026-12-27

### Website: nieuwe footer en blauwe lijn in artikelen

- Footer op alle 9 pagina's in kolommen (gekozen uit 3 voorbeelden): Diensten, Voor wie, Lezen (Artikelen + "Blog binnenkort"), Contact (E-mail, WhatsApp, LinkedIn, Instagram); logo linkt naar home; NL/EN vertaald
- Mobiel: alles gecentreerd, onderregel © / KvK / Btw / Privacybeleid in het midden
- Artikel "Stukken najagen" heeft nu de blauwe lijn in de rechtermarge (leesbalk, buigt in het slotblok); herbruikbaar voor nieuwe artikelen via `docs/artikel-lijn.js`

## 2026-12-09

### Juridisch pakket en sjablonen voor de eerste klant

- Algemene voorwaarden ingekort (17 artikelen) en verwerkersovereenkomst zonder begrippen; kop in stijl A (titel links, logo rechts) en akkoord per e-mail naar info@insightance.ai geldt als ondertekening
- Factuursjabloon: `outputs/sjablonen/_maak_factuur.js` (json per factuur, betaalschema 50/50, KOR-zin; adres en IBAN alleen uit .env)
- Voorstelsjabloon: `outputs/sjablonen/_maak_voorstel.js` (situatie, oplossing, vorm, planning, investering, wat Insightance nodig heeft, akkoord met "reply met 'akkoord'"); tekst namens Insightance, voettekst gecentreerd, paginanummer rechts
- Lege sjablonen en fictieve voorbeelden staan buiten GitHub in het klantenbestand (`_Sjablonen`); ingevulde documenten nooit in de repo

---

## 2026-11-13

### Insightance Website: KvK in de footer en blauwe lijn direct goed

- KvK 42220238 in de footer van de 7 Insightance-pagina's ("© 2026 Insightance · Amsterdam · KvK 42220238"), ook in de Engelse versie en op mobiel; btw-nummer straks als extra `<span class="foot-reg">` erachter (commit 6844066, 12-11)
- Niet op klant-/demopagina's (offerte-maker, review-tool, FTUK) en niet in docs/voorbeeld/
- Blauwe lijn meet voortaan de vaste plek van blokken (offsetTop-keten) in plaats van hun plek tijdens het inschuiven; liep na laden ~14px door de FTUK-tegel op resultaten (ook automations, demo, webshops, vakbedrijven + bouwscripts) (commit ad15976)
- Getest op 1440/1920/2560px (lijn gelijk na laden en na scrollen, nergens door tekst) en mobiel/tablet (lijn uit, KvK volledig in beeld)

---

## 2026-11-14

### Dagcockpit: persoonlijk dagoverzicht

- Lokale app `apps/dagcockpit/cockpit.py` (http://127.0.0.1:5070, start met `Dagcockpit starten.bat`): taken van vandaag per chat (LinkedIn, Webshops, Ondernemers en makelaars, Website, Content, Algemeen) om af te vinken, voortgang "x van y", weekstrook met voortgang per dag, LinkedIn-posts van deze week (gepland groen, geplaatst doorgestreept met vinkje), Binnenkort, snelkoppelingen, notitie voor vandaag, taak toevoegen
- Weekritme in `apps/dagcockpit/ritme.py`: dagelijks LinkedIn + webshops, ma t/m do belronde, maandag GA4, donderdag LinkedIn-check, laatste zaterdag van de maand content klaarzetten; geen outreach-aantallen (bewust)
- Eenmalige taken die blijven liggen schuiven door met "Van <datum>"; opslag in tabellen `dagcockpit_*` in data.db
- Ontwerp gekozen uit drie voorbeelden (A: kaarten met navy zijmenu)

### Google-zichtbaarheid

- KvK-inschrijving (42220238), Google Bedrijfsprofiel live en aangevuld (Calendly, social, openingsdatum, eerste post rekentool), Search Console met sitemap en GA4-koppeling, Bing Places geïmporteerd

---

## 2026-10-30

### DataOS: ondernemers-track in de metrics en eerlijke reactietelling

- Nieuwe collector `scripts/collect_ondernemers.py` leest het tabblad "ondernemers-tracker" (alleen lezen) naar tabel `ondernemers` en draait automatisch mee met `collect.py`
- `generate_metrics.py`: aparte secties voor webshops, ondernemers en totaal; reacties tellen nu alle "Ja ..."-varianten mee (was alleen exact "Ja"), met afwijzingen en warme leads bij naam; bericht 2 telt op datum zodat de webshop-e-mailreeks meetelt
- `/prime` haalt voortaan eerst verse data op en rapporteert beide tracks
- Stand 30-10: webshops 825/1.065 benaderd, 66 reacties (8,0%), 6 warm; ondernemers 344/472 benaderd, 14 reacties (4,1%), allemaal afgewezen
- current-data.md en strategy.md bijgewerkt met deze cijfers

---

## 2026-10-16

### Insightance Website: werkcomputers en grote schermen

- Met "animaties uit" (o.a. OLVG-werkcomputers) volgt de blauwe lijn nu het scrollen; tellers staan bewust direct op hun eindwaarde
- Schermen vanaf 1800px: alles 10% groter, vanaf 2400px 15% (CSS zoom); lijncode rekent mee met de vergroting

---

## 2026-10-13

### Insightance Website — Landingspagina voor vakbedrijven

- Nieuwe pagina insightance.ai/vakbedrijven (alleen NL), bestemming voor de ondernemers-outreach; niet in het menu, wel in de footer ("Voor vakbedrijven") en de sitemap
- Kop "Offertes in één klik. Zonder Word, Excel of overtypen." met een voorbeeldofferte van een verzonnen bedrijf (Klaverveld), cv-ketelprijs middenin de marktprijs (€ 2.202,20 incl. btw)
- "Probeer het zelf"-offertetool (4 klussen, 9%/21% btw per regel, verstuur-bevestiging als demo) en een rekentool (offertes x minuten, 90% van MHL, 46 werkweken)
- Bewijs: één grote MHL-tegel met de quote van Mohammed; daarnaast "Dit kan ook", werkwijze, FAQ
- Eigen Nederlands linkvoorbeeld (`docs/images/og-vakbedrijven.png`)
- Alle pagina's: blokken schuiven één keer zacht in zonder eerst te verspringen; menubalk sluit aan op de bovenrand (homepage had een 8px rand) en de knoppen onderin staan dichter bij de rand op iPhone
- Bronnen: `outputs/landingspagina-vakbedrijven/_maak_vakbedrijven.py` en `_maak_og_vakbedrijven.py`

### Insightance Website — Kritische ronde: vasthouden van bezoekers

- Homepage: onder "Voor wie" links "Speciaal voor jouw branche" naar Vakbedrijven en Webshops
- Resultaten: onder elke case "Zoiets ook voor jouw bedrijf?" met Plan een gesprek (MHL ook "Probeer de offertetool")
- Profielfoto 411 KB -> 13 KB (oussama.webp)
- Mobiel (homepage): werkwijze-stappen inklapbaar, extra rekentooltaken achter "Meer taken tonen", categorie-tegels weg, Voor wie scrolt naar sectiebegin en klapt dicht bij tweede tik, overal 48px tussen secties (17,2 -> 16,2 schermen)
- LinkedIn: MHL-case-post (NL) ingepland 14-10 11:00 (`outputs/linkedin-mhl-case/`)

---

## 2026-10-12

### Insightance Website — Rekentool op de homepage

- Nieuwe sectie "Hoeveel tijd kun jij terugwinnen?" tussen Klantcases en Werkwijze: taken aanklikken (incl. eigen taak) met uren per week, uurwaarde-schuif, resultaat als dashboard (meter met legenda, jaarbedrag, 3 cijfertegels), rekent met 50-70% automatiseerbaar en 46 werkweken
- "Rekentool" in het menu, verwijzingen bij "Het probleem" en "Wat levert het je op?"; deelbare link insightance.ai/#rekentool
- Blauwe lijn verborgen onder 1300px op homepage, automations en demo (liep daar door tekst)
- Webshop-voorbeeldmail: kop "Je bent iets vergeten"
- Bron: `outputs/rekentool/_maak_rekentool.py`

### Insightance Website — Landingspagina voor webshops

- Nieuwe pagina insightance.ai/webshops (NL/EN, automatische taalkeuze), bedoeld als bestemming voor de webshop-outreach; niet in het menu, wel in de footer ("Voor webshops") en de sitemap
- Kop "7 van de 10 winkelmandjes worden nooit afgerekend. Haal die omzet terug." met een realistische voorbeeldmail van een verzonnen webshop (Saelvo) en de uitleg dat het in de eigen huisstijl komt
- Rekentool: bestellingen per maand x orderbedrag, 70% verlaten mandjes, 5-10% terug te halen (voorzichtig gerekend)
- Hoe het werkt (3 mails), wat je krijgt (Klaviyo; Shopify, WooCommerce e.a.), bewijs met de reeks in beeld en quotes van MHL en FTUK, werkwijze zoals op de homepage, FAQ
- Bron: `outputs/landingspagina-webshops/_maak_webshops.py`
- Advies outreach: link in mail 2-4 en ondertekening, op Instagram pas na een reactie

### Insightance Website — Tweede kritische ronde

- Zoekmachines (Googlebot e.d.) krijgen altijd de Nederlandse versie; bezoekers nog steeds hun eigen taal
- FAQ "Wat gebeurt er met mijn gegevens?" eerlijker: gegevens gaan alleen langs de diensten waarop het systeem draait (AI, beveiligde server)
- Naam in het browsertabblad wisselt mee met NL/EN
- Grotere tikvlakken rond kleine links op touchscreens (footer, demo-/case-links, Terug), zonder zichtbare verandering
- Bewust niet gedaan: bronnen bij de cijfers in "Het probleem", prijsindicatie, Nederlandse Calendly; KvK-nummer volgt na inschrijving

### Insightance — Engels voor internationaal

- Website kiest zelf de taal: toestel met Nederlands als eerste taal krijgt NL, alle andere EN; eigen keuze via NL/EN-knop blijft onthouden
- Linkvoorbeeld (tegel + titel/tekst) in het Engels: "Less manual work. More room to grow."
- Engelse LinkedIn-banner gemaakt (`outputs/linkedin-banner-2026/linkedin-banner-navy-EN-UPLOAD.png`); Engelse websitekop blijft bewust "Manual work disappears. Growth takes over."
- LinkedIn voor/na-post met BEFORE/AFTER-afbeelding (`outputs/website-metamorfose/post/linkedin-voor-na-mobiel.png`)

---

## 2026-10-11

### Insightance Website — WhatsApp terug en frisse-blik-screening

- WhatsApp-knop, WhatsApp-links en telefoonnummer weer zichtbaar (tijdelijk verborgen geweest voor de voor/na-story)
- Volledige screening live site: geen fouten, kapotte links of afbeeldingen op desktop en mobiel
- Linkvoorbeeld toegevoegd: bij delen op LinkedIn/WhatsApp verschijnt een navy kaart met logo en kopregel (`docs/images/og-insightance.png`, bron `outputs/logo-2026/_maak_og.py`)
- Sitemap, robots.txt en bedrijfsgegevens voor Google; klanttools (MHL, FTUK) uit de zoekresultaten gehouden
- Eigen 404-pagina in de huisstijl
- Oude previewpagina's en 30 testscreenshots uit de bouwfase verwijderd
- Pop-up/nieuwsbrief-idee geparkeerd in `todo/README.md` tot er bezoekerscijfers zijn

---

## 2026-10-09

### Insightance Website — Verbeteringen na de lancering

- Echte favicon-bestanden (navy logo), zodat Google het logo kan tonen in plaats van een wereldbol
- "Hoe Insightance werkt" en "Tarieven" samengevoegd tot één sectie "Werkwijze": 5 stappen met wat elke stap kost (gratis kennismaking en voorstel, 50% bij akkoord, 50% als alles werkt), menu aangepast
- Over Insightance: nieuwe tekst ("goed werk begint bij goede systemen") en de zin over het werk dat gedaan zou moeten worden onder de quote
- Klantcases op mobiel: wolkjes en FTUK-dashboard passen nu in het vlak (homepage en resultaten)
- Demo-pagina: blauwe lijn loopt altijd door tot onderaan
- Voor wie: pagina verspringt niet meer op mobiel; FAQ: één vraag tegelijk open
- Contactformulier: bedrijfsnaam optioneel; demo-links heten "Bekijk een demo"

---

## 2026-10-08

### Insightance Website — Nieuwe Website Live (licht/blauw redesign)

**Nieuwe look op alle pagina's** (homepage, automations, resultaten, demo, privacybeleid)
- Van donker/goud naar licht/blauw, met de doorlopende blauwe lijn ("rode draad")
- Overal je-vorm, rustigere letters (Playfair alleen voor koppen), meer witruimte tussen secties
- Lettertypes staan nu op de eigen site (`docs/fonts/`), geen Google Fonts meer
- Nieuwe demo-pagina met 4 afspeelbare scenario's, resultatenpagina met sectorkeuze

**Inhoud**
- Werkwijze in 4 stappen met per stap wat de klant krijgt, 50/50-betaling benoemd
- AI-assessment van €300 geschrapt: na het gesprek een gratis voorstel met vaste prijs
- WhatsApp-knop in plaats van chat, Calendly-agenda als pop-up bij Contact
- Contactformulier verstuurt via Formspree (telefoon optioneel), cookiemelding behouden
- Privacybeleid vernieuwd (Calendly, WhatsApp), datum 8 oktober 2026
- MHL-schermafbeelding vervangen door versie met onleesbare klantgegevens

**Back-up oude site:** `outputs/website-backup-live-2026-10-08/`

---

## 2026-06-25

### Insightance Website — Subpagina's Gesynchroniseerd & UX Verbeterd

**Resultaten sectie (homepage)**
- Titel gewijzigd naar "Wat we bouwen, werkt", oude titel werd subtitel
- Navbar anchor fix: "Resultaten" link verwees naar #cases, nu correct #resultaten
- FTUK "Bekijk case study" link gaat nu direct naar `resultaten.html#ftuk` (anchor op Case 02)

**Resultaten pagina (resultaten.html)**
- Navbar volledig gesynchroniseerd met hoofdwebsite: NL/EN pill-toggle, transparante CTA-knop
- Nav-links vervangen door "← Terug naar homepage" (verwijst terug naar #resultaten sectie)
- NL/EN toggle bug opgelost: `textContent` overschreef de spans, nu correct
- Footer vervangen door exacte kopie van hoofdwebsite (met e-mail/WhatsApp/LinkedIn iconen)
- CTA blok onder cases: kleinere lettergrootte, niet meer vetgedrukt

**Diensten pagina (automations.html)**
- Navbar gesynchroniseerd met hoofdwebsite: zelfde NL/EN pill, CTA-knop stijl
- Nav-links vervangen door "← Terug naar homepage" (verwijst terug naar #services sectie)
- Footer toegevoegd (ontbrak volledig) — exacte kopie van hoofdwebsite

---

## 2026-06-18

### Insightance Website — Logo's & Case Study Verbeterd

**Logo's tool-strip (echte merkkleuren)**
- Slack: vervangen door officieel 4-kleurig SVG (rood, blauw, groen, geel)
- Anthropic/Claude: vervangen door officieel starburst SVG (#D97757 terracotta)
- Google AI: vervangen door Gemini-ster SVG met gradient (blauw → paars → rood)
- Lovable: vervangen door officieel L-shape SVG met gradient (oranje → roze → blauw)
- Gmail: vervangen door officieel 5-kleurig SVG via Wikimedia (Google merkkleurem)
- Make: vervangen door inline SVG met officiële paarse gradient (#EE2FEE → #240342)

**Navigatie**
- "Resultaten" toegevoegd aan desktop- en mobiel menu (link naar #cases)
- "AI-systemen" verwijderd uit nav
- "jouw" gewijzigd naar "uw" in CTA-tekst

**MHL case study — story-first herstructurering**
- Labels gewijzigd van Situatie/Oplossing naar Vroeger/Nu
- Vroeger-tekst uitgebreid met concreet stappenproces (Word openen, kopiëren, PDF exporteren, mailen)
- 90%-metric verplaatst naar linkerkolom onderaan
- Rechterkolom: quote Mohammed → screenshot systeem → "Herkent u dit?" → CTA
- Aparte donkere demo-sectie verwijderd, alles geïntegreerd in één kaart
- Demo-banner tekst vereenvoudigd (uitprobeer-tekst verwijderd)
- Screenshot van systeem toegevoegd als statisch beeld (docs/images/mhl-demo-preview.jpg)
- CTA aangepast naar "Wat zou dit voor uw bedrijf opleveren?"

**Bio geschreven voor Looma (netwerk platform)**
- "I build AI automations for small businesses looking to cut down on manual work, early days but already working with my first clients. Always keen to connect with people in AI, tech or entrepreneurship. Based in Amsterdam."

---

## 2026-06-15

### Insightance — Eerste Klant & Infrastructuur Live

**FTUK project (gratis pilot)**
- Analyse van FTUK gedaan: prop trading firm, €50k/maand adspend, gebruikt HYROS
- Voorstel #002 gemaakt: AI Media Intelligence systeem (creative intelligence, competitor monitoring, geo trends)
- Akkoord ontvangen: gratis pilot (Abdelilah is familie)
- Hetzner server opgezet (91.99.172.227, CPX22, Ubuntu 22.04)
- n8n geïnstalleerd via Docker op eigen server
- Workflow 1 gebouwd: dagelijks rapport (Schedule → Claude → Brevo email)
- Workflow 2 gebouwd: Telegram alerts via @ftuk_alerts_bot
- Wacht op: WooCommerce API en HYROS viewer toegang van Abdelilah Ibrahimi

**MHL Installatieservice (gratis pilot)**
- Analyse gedaan van mhl-installatieservice.nl
- Intake vragenlijst opgesteld
- Voorstel #001 gemaakt (gratis pilot, €0)
- Offerte aanvraagformulier gebouwd (outputs/offerte-formulier-mhl.html)
- Volgende stap: formulier plaatsen op Wix website (vader uitnodigen als editor)

**Insightance infrastructuur**
- Website live op https://insightance.ai (GitHub Pages + Cloudflare)
- Email live: oussama@insightance.ai (Google Workspace, Gmail geactiveerd)
- DNS volledig omgezet naar Cloudflare
- Google Workspace MX records en DKIM ingesteld
- HTTPS bevestigd werkend via Cloudflare SSL

---

## 2026-04-25

### InfraOS Installatie
- Git geïnitialiseerd en workspace getrackt
- .gitignore aangemaakt (beschermt .env en credentials)
- .env.example aangemaakt als publieke sleutelsjabloon
- Drie kern-API-sleutels ingesteld: Anthropic, OpenAI, Google Gemini
- HISTORY.md aangemaakt (dit bestand)
- docs/ systeem aangemaakt met routing-index en sjablonen
- /commit commando geïnstalleerd
- /prime en /implement bijgewerkt met InfraOS-bewustzijn

### ContextOS Installatie
- Alle 4 context-bestanden geschreven op basis van CV, LinkedIn en chat-interview
- CLAUDE.md gepersonaliseerd met Context Summary voor Oussama's AI-agency
- /prime getest en werkend bevestigd
