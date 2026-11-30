# Brainstorm: sneller naar de eerste betalende klant

**Created:** 2026-11-30
**Status:** Complete

---

## Current State

### Already Automated
- Instagram-contentagent (dagelijks posts en video's naar Telegram ter goedkeuring)
- Prospects zoeken en controleren (tools voor accountants, makelaars, webshops, ondernemers) naar Google Sheets
- Dagcockpit (dagtaken, weekritme, agenda, to-do)
- DataOS, wekelijks GA4-rapport, Fathom/IntelOS, CommandOS (Telegram)
- LinkedIn Outreach Agent: gebouwd, gepauzeerd sinds 23-11

### Still Manual
- Demo voor de accountants (bestaat nog niet)
- Belresultaten verwerken na elk gesprek
- Terugbelronde voorbereiden (per kantoor terugzoeken wat er gezegd is)
- Offerte, contract, factuur (zodra er een klant is)
- Instagram plaatsen (goedkeuren via Telegram, plaatsen handmatig)
- Workshop "AI veilig in de zorg" (presentatie en quiz, voor januari)

### Data Available
- accountants-tracker (~118 kantoren, belresultaten, 8 leads: 2 warm, 6 lauw)
- outputs/accountants-inzichten.md (pijnpunten per gesprek, niet in git)
- Fathom-transcripts, Instagram-wachtrij, GA4, agenda

## Situatie
Webshops, makelaars en installatiebedrijven zijn gestopt. Alleen accountants- en administratiekantoren lopen nog. Toets 30-11: 20 gesprekken, 9 Ja, 6 Twijfel, 5 Nee (45%), toch doorgaan. Terugbelronde op 09-12. Oussama wil meer doen om sneller aan een eerste betalende klant te komen.

## Opportunities Identified

### 1. Aanbod voor de terugbelronde
- **Impact:** High | **Feasibility:** Easy
- **Besluit:** pas bouwen (demo, pilot) NADAT een kantoor een afspraak heeft gemaakt; dat geeft ongeveer een week bouwtijd en voorkomt bouwen voor niets.
- **Vóór 09-12 klaar:** 1 à 2 zinnen waarom ze een afspraak zouden maken, en een prijsindicatie in het hoofd. Oussama doet dit zelf.

### 2. Hypotheekadviseurs als tweede niche (gekozen)
- **Impact:** High | **Feasibility:** Easy
- **Waarom:** zelfde pijn als accountants (stukken te laat, onvolledig of dubbel aangeleverd), dus één oplossing voor twee markten. Ondersteund door Kifid-uitspraken, reviews en Adfiz (tijdgebrek grootste knelpunt).
- **Aanpak:** zelfde onderzoeksbelscript (aangepast), zelfde beslisregel (20 gesprekken, minimaal 50% Ja), eigen tabblad, sourcing-tool.
- **Planning:** deze week de accountantslijst afronden; volgende week (vanaf 07-12) lijst en belscript maken (in een aparte chat) en beginnen met bellen.

### 3. LinkedIn in het Nederlands
- **Impact:** Medium | **Feasibility:** Easy
- **Besluit:** overstappen van Engels naar Nederlands (doelgroep is Nederlands; Engels voelt "ver van mijn bed"). Eerdere Engelse posts mogen vertaald (natuurlijk, niet letterlijk) opnieuw geplaatst worden.
- **Verwachting:** geen directe leadbron, wel visitekaartje: wie gebeld wordt, zoekt hem op.
- **Open:** frequentie terug van 3 à 4 naar 2 per week (advies Claude).

### 4. Accountants als doorverwijzer (later)
- **Impact:** High | **Feasibility:** Easy
- Pas na de eerste deal ter sprake brengen.

## Afgewezen
- Tandartsen (geen hard bewijs voor een automatiseerbaar pijnpunt; meest genoemde last is agressie; vaste praktijksystemen)
- Kappers (lage budgetten, eerder geprobeerd)
- LinkedIn koude outreach opnieuw starten

## Quick Wins
- Belzinnen en prijsindicatie voor 09-12
- LinkedIn naar Nederlands

## Big Bets
- Eén "ontbrekende stukken"-oplossing verkopen aan twee markten (accountants en hypotheekadviseurs)

## Decision
Deze week: accountantslijst afbellen. Vóór 09-12: belzinnen en prijsindicatie. Volgende week: hypotheekadviseurs (lijst + belscript in aparte chat, dan bellen). LinkedIn: overstappen naar Nederlands.

## Notes
- Bouwwerk gaat in aparte chats; deze chat levert alleen prompts.
