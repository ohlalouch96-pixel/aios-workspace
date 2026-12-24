# Workflow — Instagram-content @insightance.ai

**Status:** In bouw sinds 04-11-2026. Plan: `plans/2026-11-04-instagram-contentagent.md`.
**Tools:** `tools/instagram/` (bron_inlezen, wachtrij, render_carrousel, render_kaart, render_tekst_reel, opname_demo; later Telegram)
**Fase 1:** de agent maakt concepten, Oussama keurt elke post goed via Telegram en plaatst zelf. Niets gaat online zonder ✅.

## Doel

Volgers, exposure en bekendheid voor Insightance opbouwen op een aparte merkpagina. Leads komen later.
Geen nieuwe onderwerpen verzinnen: bron is `outputs/linkedin-content-serie.md`, aangevuld met actualiteiten.

## Harde regels

- **Engels.** Natuurlijk, idiomatisch, nooit letterlijk vertaald.
- **Nooit klantnamen** (MHL, FTUK of andere echte klanten), niet in tekst en niet in beeld. Cases anoniem ("an installation company").
- **Niets aan de live website (`docs/`) veranderen.** Demo's leven in `tools/instagram/demos/`.
- **Elke claim klopt en is herleidbaar.** Cijfers altijd online verifiëren voordat ze in een concept komen. Bij twijfel: weglaten.
- **Geen gezicht.** Naam alleen in de bio.

## Richting en toon

"AI without the hype." Eerlijk over wat AI wel en niet kan; prikt door hype én angst. Informatief, niet formeel.
**Mix van informatie én bewijs (04-11):** niet alleen uitleg, ook laten zien wat AI concreet oplevert en wat er mogelijk is (demo's van offertes, dashboards, rekentool, klantenservice, resultaten). Bewijs is wat mensen willen zien. Reken op ongeveer de helft informatief, de helft bewijs/mogelijkheden.
Mag schuren en uitdagen, maar altijd vanuit deskundigheid: nooit klinken als iemand die maar wat roept.
Oprichtersdagboek (The Other Shift) alleen in stories. Actualiteiten altijd vanuit "wat betekent dit echt voor jouw bedrijf?".

## Tekst (caption en slides)

1. **Eerste zin = scroll-stopper.** Dat is bij elke post het hoofddoel. Schurend, verrassend of herkenbaar. Test: zou deze zin alleen iemand laten stoppen? Zo niet, herschrijven.
2. **Compact, korter dan LinkedIn.** Hook + maximaal 2 korte alinea's (samen max ±35 woorden, zo kort mogelijk; 22-11) + afsluiter. Geen lappen tekst.
3. **Geen AI-toon** (writing-style skill): geen gedachtestreepjes, geen "Not X. Not Y."-reeksen, geen woorden als simply/seamless/leverage/robust, geen "That's it."-afsluiters, zinslengte afwisselen, niet elke zin op een eigen regel.
4. **Slides:** één gedachte per slide, kort. Cover = de hook. Laatste slide = afsluiter of zachte uitnodiging ("Follow for AI without the hype ⚡" of een variant, niet elke keer dezelfde).
5. **Hashtags: 3 tot 5, steeds anders** (Instagram staat sinds dec 2025 max 5 toe). Ook het aantal wisselt: nooit twee posts achter elkaar met hetzelfde aantal (dus niet steeds 3). Passend bij het onderwerp, geen vaste set, nooit dezelfde hashtag als in de vorige post (`wachtrij.py hashtags` geeft de recente). Actualiteit: een hashtag over dat nieuws (tool, bedrijf, onderwerp). The Fork: geen hashtags.
7. **Vaste afsluiter** onder de vraag, boven de hashtags, op bijna elke post (niet bij The Fork). Volgorde: tekst → vraag → afsluiter → hashtags. Tekst: zie "Afsluiter" hieronder.
6. Bron-teksten van LinkedIn zijn het vertrekpunt, niet de eindtekst: herschrijven voor een informeler, scrollend publiek.

## Afsluiter

Wat hij bouwt + uitnodiging voor een DM, op één regel. Sinds 22-11 korter (de oude van 04-11 was twee lange zinnen en maakte de caption een lap tekst). Geen belgesprek noemen (Oussama peilt eerst via DM of iemand echt interesse heeft), altijd eindigen op ⚡ als herkenningsteken (zelfde als in de bio).

```
I build AI solutions for the problems that slow your business down. Curious what's possible for yours? Send me a DM ⚡
```

Boven de afsluiter staat een scheidingslijn `------------` (12 streepjes, eigen regel), zodat men ziet wat bij de post hoort en wat standaard is (22-11). Wordt automatisch toegevoegd door `wachtrij.volledige_caption`.

Video's met stem: het eindscherm toont "Want to know more?" (netjes geschreven), Eric zegt "You wanna know more? Send me a DM." (spreektaal mag in de stem, niet in beeld; 22-11). Uitzondering tekstreels (`render_tekst_reel.py`, 12-12): daar staat de afsluiter als laatste beat letterlijk in beeld terwijl Eric hem zegt (Oussama: "je hoort hem wel, maar je ziet hem niet"). Tekstreels voelden met de standaardregels (1 s rust, 3 s per zin) te traag; goedgekeurd tempo in de spec: `"tempo": 1.3, "rust": 0.3, "min_scene": 1.5` (±16 s voor 6 zinnen). **Video's met stem (stem_video) sinds 20-12 standaard snel:** `SNEL_TEMPO` in `apps/content/agent.py` = `"tempo": 1.35, "rust": 0.35, "min_scene": 1.8` (#55 ging van 24 naar ±18 s, Oussama: "zo is hij goed"). In `video/typer.html` verschijnen items daarom uiterlijk 1,4 s voor het einde van de scène, anders vallen ze weg bij het snelle tempo.

## Hookstap (sinds 22-11, alle soorten posts)

Bron: de open-source Instagram Agent Skill (MIT, Jake Schincariol). `tools/instagram/hookscore.py` en `hooks.json` zijn daaruit overgenomen. Werking in `apps/content/agent.py` (`kies_hook`):
1. Claude bedenkt 3 hooks, elk met een andere formule uit `hooks.json`. Alleen de 17 formules die bij "without the hype" passen (`HOOK_FORMULES`), en niet de 3 die het laatst gebruikt zijn. Per hook een `lijn` (eerste zin van de caption; bij een video met Eric ook zijn eerste zin) en een `scherm` (max 6 woorden, in beeld vanaf frame 1).
2. Er vallen hooks af met een cijfer dat niet in de bron staat, met meer dan 6 woorden in beeld, of met een gedachtestreepje.
3. **Duidelijkheidscheck** (`duidelijk`): Claude leest de hook als een drukke ondernemer zonder context. Snapt die de tekst in beeld niet in één seconde, dan valt hij af. Aanleiding: "Dear customer is the robot" scoorde 80, maar niemand begreep hem. De score meet vorm, niet begrip.
4. `hookscore.py` geeft elke hook een score van 0 tot 100. De hoogste wint. **Minimaal 75 (Oussama, 28-11)**: lager wil hij niet zien. Onder de 75 volgen tot twee nieuwe rondes; lukt het dan nog niet, dan komt er geen concept.
   Waarom hooks bleven steken op ±50: zonder een concreet detail staat SPECIFICITY op 15. De prompt vraagt nu om vijf dingen:
   - een concreet detail: een getal uit de bron, of een waar getalwoord als two/half/twice;
   - twee spanningswoorden;
   - een kernwoord in de eerste 3 woorden;
   - 'you' of een gebiedende wijs;
   - 5 tot 12 woorden.

   Voorbeeld met score 80: "Stop typing the same welcome email twice."
5. Hoofdletters: carrousel-covers in HOOFDLETTERS (A). Reels en losse afbeeldingen in gewone zinsopbouw (B).
6. Waar de hook komt:
   - carrousel: de cover;
   - tekst-reel: beat 1;
   - demo-reel: vervangt de vaste openingstekst van de demo;
   - video met Eric: zijn eerste zin plus de kop in beeld;
   - schets: de titel;
   - alle soorten: het begin van de caption.
7. De hook (formule en score) staat in `spec.json` en in Telegram ("🎣 Hook: 80/100 · formule"). Later vergelijken met de echte views uit Insights: welke formules werken voor dit publiek.
8. Uitzetten: `HOOKSTAP_AAN = False`. Kosten: ±$0,10 extra per concept.

Oussama checkt de hook daarna zelf in Telegram. Bij een proef altijd vooraf zeggen wat het is, welk onderwerp en of er geluid bij hoort.

## Actualiteiten: één controle (sinds 06-11, was dubbel; dubbel kostte te veel tijd)

1. Zoek nieuws dat relevant is voor ondernemers (niet puur voor techneuten), alleen uit officiële bronnen of gevestigde nieuwssites, geen blogs of samenvattingen.
2. **Controle:** lees de bron zelf en check namen, cijfers en datums. Alleen gecheckte feiten gaan de post in, geen "voorbeelden" die je niet kon nagaan.
3. Klopt het niet: onderwerp vervalt, geen concept naar Oussama.
4. In Telegram altijd de **bronlink(s)** meesturen, zodat Oussama zelf kan controleren voordat hij goedkeurt.

## Beeld

- Carrousel 1080×1350 via `tools/instagram/render_carrousel.py` (stijl goedgekeurd 04-11, zie `outputs/instagram-stijl/_overzicht-v2.png`).
  Cover: groot vet Inter, kernwoord in accentkleur. Binnenslides licht met label-pil en markering. Cijferslide: groot Playfair-cijfer. Myth Check: aanhalingsteken + Playfair-citaat.
- **Kleurregel (aangepast 15-11, Oussama: te veel blauw):** navy ongeveer 1 op de 3 of minder, nooit twee blauwige posts achter elkaar (navy, blauw en wit tellen als blauw), verder steeds de kleur die het langst niet gebruikt is (zwart-lime, groen, creme, rood, paars). Demo-reels hebben een vaste kleur per demo; na een blauwige post kiest de agent een niet-blauwe demo. `wachtrij.kies_kleur` kiest volgens deze regel.
- **Losse afbeelding (kaart), strakke stijl sinds 19-12.** `tools/instagram/render_kaart.py` tekent geen schets op een ondergrond (servet, scherm, whiteboard, ...) meer: Oussama keurde bij #58 en #60 de caption goed maar vond het beeld "te simpel". Nu: donkere kleurenset volgens de kleurregel (`wachtrij.kies_kleur`), grote titel met *kernwoord* in de accentkleur, panelen/kaarten met iconen, vaste logokleuren. Zelfde 7 diagramtypes en velden (venn, fork, lijst, voor_na, stappen, grafiek, loop), dus de agent schrijft hetzelfde. Wissel de diagramtypes af. Wordt een beeld toch afgewezen: met de hand een strak beeld in dezelfde stijl maken, caption laten staan.
- Nooit de oude zwart-gouden LinkedIn-afbeeldingen. Elke post krijgt nieuw beeld.
- **Logo altijd in de vaste merkkleuren (19-11):** op donker witte streep + boog #9DBBE3, op licht navy streep #17345F + boog #3D6AA8. Nooit de accentkleur van de kleurenset; Oussama wil herkenbaar blijven. `render_carrousel.logo()` regelt dit voor carrousels en tekst-reels.
- Reels 1080×1920, geen muziek (Oussama voegt die zelf toe als hij wil). Tekst-reel: `tools/instagram/render_tekst_reel.py` (beats van 2-4 sec, 12-16 sec totaal, levert ook cover.jpg). Rendert ±1 min per reel; vereist imageio-ffmpeg.
- **Tekst- en demo-reels: alleen tekst + muziek, geen stem (besluit 10-11, na het bekijken van de versies met Eric).** De tekst vertelt het verhaal al, veel mensen kijken zonder geluid, en muziek uit de Instagram-bibliotheek helpt het bereik. Muziekadvies dus voor een video zonder stem (mag wat voller). Eric blijft alleen voor de video's met voice-over over een dienst (`stem_video`), die om de stem heen zijn gebouwd. Test 2 à 3 weken: kijktijd, gedeeld/opgeslagen en DM's van beide soorten vergelijken. De tools kunnen nog wel met stem (`--stem`/`--zonder-stem`, afsluiter als eigen zin, controle op overgeslagen woorden), mocht dat terugkomen.

## Contentmix (sinds 24-11: 10 posts per week, ma-vr twee per dag)

Elke werkdag één beeldpost om 11:30 (sinds 01-12, was 14:00) en één reel om 19:00, nooit twee reels op één dag. Variatieregel (Oussama 24-11): twee posts die direct na elkaar komen hebben nooit dezelfde kleur, zijn nooit allebei blauwig (navy/blauw/wit), en nooit hetzelfde soort onderwerp (serie, soort of dienst). Dat geldt ook over het weekend heen: vrijdag 19:00 en maandag 11:30 tellen als opeenvolgend. Actualiteit alleen op woensdag; verder kiest de weekplanning willekeurig door elkaar (`botst` in `weekplanning`). Een post die Oussama vooraf op een dag zet (`gepland_op`) blijft daar staan; een eigen tijdstip staat in `data/instagram_vaste_tijden.json` (bv. robotvideo #17 di 1-12 om 14:00). De agent houdt de voorraad half reels, half beeldposts (`kies_soort`).

| Soort | Inhoud | Hoe vaak |
|---|---|---|
| Carrousel | Automation Simplified, Myth Check, anonieme cases | 2 à 3 per week |
| Reel | Fictieve demo-schermopname (bewijs) of bewegende tekst | samen ±2 à 3 per week, demo's vaker dan tekst |
| Actualiteit | AI-nieuws, dubbel gecheckt | ±1 per week |
| Losse afbeelding | The Fork | **GESTOPT sinds 28-11** (slechtst scorende serie, Oussama). #30 in de week van 30-11 was de laatste. Een losse afbeelding is nu altijd een strak diagram (venn, lijst, voor/na, stappen, grafiek, loop; sinds 19-12 geen schets meer). Vervanger nog te bedenken. |
| Story-tekst | The Other Shift, achter de schermen | voorstel, Oussama zet het op een eigen foto |
| Bouwen in het openbaar | Oussama's eigen week: wat hij deed en leerde (serie BUILDING IN PUBLIC) | 1 per week, zie hieronder |

### Weekendstories (sinds 28-11)

In het weekend komt er niets in de feed, alleen stories. Die zijn voor iedereen die AI volgt, dus niet alleen voor ondernemers. Geen polls of quizzen (besluit Oussama).

**Zaterdag: "AI find of the week"**
- Wat het is: één echt AI-ding dat iedereen dit weekend kan proberen, zoals een nieuwe of onbekende functie in ChatGPT, Gemini, Copilot of een vergelijkbare tool.
- Bron: alleen de eigen aankondiging of helppagina van het bedrijf, of een gevestigde nieuwssite, gelezen en nagekeken. Lukt dat niet, dan is er geen story.
- Hoe hij gemaakt wordt: `agent.py vondst` maakt een staand beeld van 1080x1920 met `tools/instagram/render_story.py`, in de basiskleur. Het bevat een titel met kernwoord in geel, een uitleg van hooguit 22 woorden, 2 tot 3 stappen en de bron.
- Wanneer: hij draait automatisch na het vullen van zaterdag 07:00 (`ExecStartPost` in `instagram-vullen.service`) en gaat naar Telegram met knoppen.
- Opslag: soort `vondst`. Telt niet mee voor de voorraad, de kleurregel of de weekplanning.

**Zondag: "Missed this one?"**
- De weekplanning van 09:00 noemt onderaan de twee sterkste posts van de afgelopen werkweek. Eerst de handgemaakte posts en bouwen in het openbaar, daarna de hoogste hookscore (`terugblik` in `telegram_review.py`).
- Oussama deelt ze in zijn story met de tekst "Missed this one? 👀".
- Deed een andere post het in Insights duidelijk beter, dan deelt hij die.

### Bouwen in het openbaar (vaste serie sinds 24-11)

Aanleiding: de post "I called 32 accounting firms in one day" (#10) deed het zonder promotie het best van alles (200+ views in 18 uur). Echt, herkenbaar, met een belofte in de eerste zin.

- Donderdag 20:00 vraagt de bot in Telegram om het verhaal van de week (zit in `telegram_review.py afvinken`).
- Oussama typt of spreekt in, beginnend met het woord **openbaar** (bijv. "openbaar: deze week 40 kantoren gebeld..."). Minimaal 5 woorden na het woord.
- De bot start `agent.py openbaar "<verhaal>"`: carrousel 3-5 slides, serie BUILDING IN PUBLIC, eerste persoon, alleen zijn eigen feiten en cijfers, minstens één les waarin hij zich vergiste, slot = vraag aan de kijker. Caption mag hier tot ±80 woorden, eindigt op een vraag, geen DM-afsluiter (soort `openbaar`), altijd #buildinpublic. Verhaal bewaard als `verhaal.txt` in de conceptmap.
- In de weekplanning gaat deze post als eerste mee (vers).

## Muziekadvies (bij elk concept met video)

Bij elke reel in het Telegram-bericht één korte regel muziekadvies, passend bij inhoud én kleur. Voorbeelden: navy/uitleg → rustige lo-fi of zachte piano; zwart/rood Myth Check → strakke, licht spannende beat; groen stappenplan → luchtig, positief akoestisch; actualiteit → neutraal, licht nieuwsachtig ritme. Video met stem (09-11, getest met voorbeeldmuziek): uptempo en vrolijk (±110-120 BPM), zonder zang, zacht eronder (muziek ±15%, origineel geluid 100%); zoektermen 'upbeat corporate', 'positive tech', 'happy commercial'. Rustige piano afgewezen: voelde plechtig/somber. Geen specifiek nummer verzinnen; type/sfeer en eventueel een zoekterm voor de Instagram-muziekbibliotheek. Oussama voegt de muziek zelf toe bij het plaatsen.

## Demo-reels

**Zo echt mogelijk (04-11):** desktop-software op een echt beeldscherm, met inzoomen op waar geklikt wordt, herkenbare situaties uit de praktijk (bijv. cv-ketel vervangen, ROAS per advertentiekanaal), realistische cijfers die onderling kloppen. Doel: de kijker denkt "dit gaat over mij". Fictieve bedrijven en gegevens, maar alleen functionaliteit die echt gebouwd kan worden. Onderwerpen: offerte-maker, dashboard, binnenkomende factuur, WhatsApp-bericht, klantenservice-chat, rekentool, calculaties. Zonder n8n.

- Demo-pagina's: `tools/instagram/demos/<naam>.html` + standaardscript `<naam>.json`. Valuta altijd **US dollar** (besluit 05-11). Klaar (7):
  `offerte` (beeldscherm, cv-ketel vervangen), `dashboard` (beeldscherm, omzet/ROAS per kanaal), `calculatie` (laptop, dakdekker),
  `factuur` (beeldscherm, donkere app, factuur automatisch uitgelezen), `whatsapp` (telefoon, kapper boekt via WhatsApp),
  `klantenservice` (tablet, webshop-chat met overdracht naar mens), `rekentool` (telefoon, Insightance-rekentool, formule = website).
- **Afwisseling:** wissel toestel (beeldscherm, laptop, telefoon, tablet) én app-opmaak (zijbalk/bovenbalk, licht/donker, accentkleur). Chat/WhatsApp altijd op een telefoon. Op een telefoon niet inzoomen (snijdt af), telefoon is groot genoeg.
- Opnemen: `python tools/instagram/opname_demo.py tools/instagram/demos/offerte.json` → reel.mp4 + cover.jpg. Frame voor frame (scherp), ±45 sec renderen.
- Nieuwe demo: zelfde opbouw (`_demo.css`/`_demo.js`), velden via `focusVeld`/`typLetter`, animaties via CSS of `animeer()`. Geen native `<select>` (popup komt niet in beeld), gebruik een eigen lijst.
- Fictieve namen: generiek, geen bestaande merken, e-mail/domein op `.example` of een algemeen voorbeeldadres.
- **Rondleiding eigen website (10-11):** `demos/website.json` (`"server": true`) neemt de echte site uit `docs/` op in het beeldscherm via een lokale server (niets naar de live site, geen cookiemelding, geen GA, Engels). Klantnamen (resultatenblok, case-labels, naam in de hero-kaart) worden alleen in de opname verborgen. Route: home, scrollen, automations (opent op Klantcontact, niet de cart-agent), rekentool met offertes + facturen, contact. Concept #7, eenmalig (niet in de agent-rotatie).

## Stappen per concept

1. `python tools/instagram/wachtrij.py volgende` → onderwerp uit de bron (of een actualiteit, zie boven).
2. Tekst schrijven volgens de regels hierboven; feiten checken.
3. `python tools/instagram/wachtrij.py kleur` en `... hashtags` voor kleurenset en recent gebruikte hashtags.
4. Spec (JSON) maken en renderen: `python tools/instagram/render_carrousel.py spec.json`.
5. Vastleggen: `python tools/instagram/wachtrij.py opslaan spec.json`.
6. Naar Telegram ter goedkeuring: `python tools/instagram/telegram_review.py stuur <id>`. Knoppen en feedback verwerkt `... luister` (draait straks altijd op de server). Feedback staat in tabel `instagram_feedback` (verwerkt=0) en wordt door de agent opgepakt. Content-bot: @Insightance_content_bot, `.env`: INSTAGRAM_BOT_TOKEN + INSTAGRAM_CHAT_ID (privéchat, NIET de groep-ID van TELEGRAM_CHAT_ID).

## Video met voice-over (Typer-stijl, sinds 06-11)

- Stem: Eric via ElevenLabs (`tools/instagram/stem.py`, cache in `.tmp/instagram/stem_cache/`). Oussama's eigen stem getest en afgewezen.
- Renderen: `python tools/instagram/render_stem_video.py tools/instagram/video/<naam>.json` (scènes in `tools/instagram/video/typer.html`).
- **De agent maakt ze zelf (stap d, 09-11):** soort `stem_video` in `apps/content/agent.py` (±14% van de mix). Kiest de volgende dienst, laat Claude het script schrijven, controleert vóór de opname (5-7 beats, 35-70 woorden, kop = gesproken woorden in dezelfde volgorde, alleen tags [confident]/[curious]/[warm]/[excited], tijden als '9 PM', 'op'-woorden worden echt gezegd, maxima per scène), zet ' [long pause]' achter de laatste zin, één inademing op een willekeurige plek, en meet na de opname toon en volume per zin (volume automatisch gelijk; zakt een zin weg en is er tegoed: één nieuwe opname). Alleen als er ≥700 ElevenLabs-tekens over zijn, anders een ander soort post. Gratis proef: `python apps/content/agent.py maak --soort stem_video --zonder-stem` (geen Eric, niet naar Telegram).
- Algemene scènes voor alle diensten: hook, telefoon (AI-telefoniste), chat (web/WhatsApp), agenda, inbox, document (scannen + velden), dashboard (tegels + grafiek + waarschuwing), checklist, notificaties, eind.
- Scènes in `video/typer.html`: getal, mandje, mails, meldingen (cart-recovery) en klok, offerte, totaal, pdf, akkoord (offerte-tool, 09-11), eind. Nieuwe scènes eerst zonder stem bekijken (geen tegoed), pas daarna Eric laten inspreken. Specs: `video/cart_recovery.json`, `video/offerte.json`. Soort in de wachtrij: `stem_video`.
- **Onderwerpen = de diensten op de website (besluit 09-11).** Elke video met stem gaat over één dienst uit het overzicht op insightance.ai (`docs/automations.html`, 28 diensten in 6 categorieën: sales, klantcontact, finance, HR, data, intern). `python tools/instagram/diensten.py volgende` kiest: eerst elke dienst één keer, nooit twee keer achter elkaar dezelfde categorie; nieuwe diensten op de site komen vanzelf mee. Per video: herkenbaar probleem → wat de AI doet → resultaat, fictief bedrijf, volgens de 12 controleregels. Een dienst zonder passende scènes krijgt eerst nieuwe scènes (zonder stem bekijken, geen tegoed), pas daarna Eric. De dienst gaat mee in de spec (`"dienst"`) zodat de wachtrij bijhoudt wat al geweest is.
- Stem: profiel `eric_v3` (nieuwste model, stability 0.0 = proef D, regie-tags per zin: alleen [confident], [curious], [warm], [excited]; [understated] en [softly] laten hem wegzakken). Eric ademt zelf af en toe; dat blijft staan. Spec: per beat `zegt` (woorden) + `uitspraak` (met tags).
- Tempo: hele stem 20% sneller (`ERIC` in render_stem_video, gratis, toon blijft gelijk). 09-11 gekozen: 10%; 10-11 voelde dat te traag, nu 20%. De goedgekeurde offertevideo houdt zijn eigen 10%.
- Pauzes: de tool maakt elke pauze gelijk (1,0 s rust in beeld + 0,25 s voorloop) door alleen echte stilte (onder -60 dB) in te korten of te verlengen. **Nooit zelf een ademhaling toevoegen**: een vaste ademhaling voor elke zin klonk nep (06-11). Zinsgrenzen worden op het geluid gemeten: de woordtijden van v3 lopen uit.

- **Tijden zoals mensen ze zeggen (09-11):** Eric zegt "It's 9 PM", nooit "nine at night". Schrijf in `zegt`/`uitspraak` dus "9 PM" (zelfde als in beeld).
- **Geluid even lang als beeld (09-11):** stopte het geluidsspoor eerder dan het beeld, dan haperde het einde op de telefoon. De tool vult het geluid nu aan met stilte (apad).
- **Laatste woord niet laten afkappen (09-11):** ElevenLabs v3 kapt het laatste woord soms af (video hapert aan het eind). Zet altijd " [long pause]" achter de laatste zin in `uitspraak`; de tool geeft een melding en fadet uit als het toch gebeurt.

### Controleregels (vóór Oussama een video ziet, besluit 06-11)

Automatisch (de tool stopt bij een fout):
1. Eén doorlopende opname, nooit per zin inspreken.
2. Beeld blijft na het laatste woord van elke zin 1,0 s staan (gekozen 09-11; 1,5 s voelde te lang, 0,75 s te krap).
3. Elke scène minstens 3,0 s in beeld.
4. Stem = gekozen profiel; aantal gehoorde woorden = aantal woorden in het script.
4b. Elk woord echt uitgesproken (10-11): Eric sloeg "background" over terwijl de woordtijden van ElevenLabs klopten. De opname wordt daarom uitgeschreven (OpenAI Whisper, ±$0,002 per video) en vergeleken met het script; mist er een woord, dan een melding en maakt de agent één nieuwe opname.
5. Bedragen kloppen op elk moment (subtotaal = som, teller = som van de meldingen die al in beeld zijn).

Zelf bekijken op `controle.png` (per scène begin, midden, rust):
6. Tekst in beeld volgt de woordvolgorde van wat Eric zegt.
7. Niets valt buiten beeld of overlapt, alles binnen de veilige zone.
8. Rustig tempo, elementen op het gesproken woord, niet te veel tegelijk.
9. Kleur volgens de kleurregel (15-11): navy hooguit ±1 op 3, nooit twee blauwige posts achter elkaar, verder de langst niet gebruikte kleur (`wachtrij.kies_kleur`). Tekst goed leesbaar in die set.
10. Cijfers met bron gecheckt, geen klantnamen, geen gedachtestreepjes.

Bij elke nieuwe versie:
11. Vergelijken met de laatst goedgekeurde versie en melden wat er veranderd is, ook bijeffecten.
12. Alleen veranderen wat gevraagd is.

## Geleerd

- **Stem bijstellen (09-11):** regie-tags [understated] en [softly] laten Eric omlaag gaan in toon; gebruik [confident] voor zinnen die even krachtig moeten blijven. Tempo/volume per zin gratis bijstellen via `"stem"` in de spec (toonhoogte kunstmatig verhogen NIET doen: verandert de klankkleur, klonk als een andere stem; een zinseinde gaat van nature iets omlaag en dat is goed), eerst `--alleen-stem` laten beluisteren, pas daarna de video (alleen nieuwe opnames kosten tegoed). Een zin mag uit een tweede opname van hetzelfde hele script komen (`"opname": "alt"`); toonhoogte per zin nameten.
- **Voice-over (06-11):** zelf toegevoegde stilte was niet het probleem (ElevenLabs-pauzes zijn ook digitale stilte); wel het knippen door een ademhaling en een vlakkere opname. Hele script in één keer inspreken, niet per zin: per zin klonk elke beat als een herstart met een dode pauze ertussen. Tekst in beeld volgt exact de woordvolgorde van wat gezegd wordt (anders hoor je iets anders dan je leest). Animaties rustig (±0,7 s in) en op het gesproken woord, niet "tak tak tak". Scènes lopen in elkaar over (inhoud glijdt weg net voor de volgende zin).
- **Bot reageerde niet op knoppen (15-11):** IPv6 van de server naar Telegram viel weg; Python probeerde eerst IPv6 en bleef hangen ("Read timed out" in data/instagram-bot.log). Opgelost met `precedence ::ffff:0:0/96  100` in /etc/gai.conf (IPv4 eerst, backup /etc/gai.conf.backup-2026-11-15). Een te oude knopklik laat de bot niet meer vastlopen. Check bij "knop doet niets": `curl -4/-6 .../getMe` en `getWebhookInfo` (pending_update_count).
- **Weekplanning (20-11):** Oussama plant elk weekend de hele week in. De bot stuurt elke zondag 09:00 een voorstel (zaterdag: concepten om 07:00, goedkeuren en aanpassen op zaterdag; zondag: planning) (`telegram_review.py planning`, timer `instagram-planning.timer`): ma-vr, sinds 24-11 twee posts per dag: beeldpost 11:30 en reel 19:00 (was 1 per dag om 14:00; beeldpost sinds 01-12 om 11:30), bouwen in het openbaar en actualiteiten eerst, actualiteit op woensdag; advertenties en story-ideeën staan apart. "planning" typen in de bot geeft het voorstel ook. Voorraad daarom 10 (sinds 24-11, was 5). **Afspraak (20-11): de week is vol vóór de planning komt**: zaterdag 07:00 vult de agent aan tot 10 posts (2 per vrije dag) zonder dagmaximum (`instagram-vullen.timer`, `--vol`); advertenties en story-ideeën tellen niet mee.
- **Planning en onderwerpen (20-11):** dagen die Oussama zelf al gevuld heeft staan in `data/instagram_planning_vol.json` (lijst met datums); de planning slaat ze over en de agent maakt zaterdag precies genoeg concepten voor de vrije dagen. Een actualiteit komt op woensdag. Onderwerpen worden willekeurig gekozen: uit de LinkedIn-serie (`outputs/linkedin-content-serie.md`, zowel geplaatste als nog geplande posts) en af en toe (±1 op 3 carrousels/tekst-reels) een van de 28 diensten van insightance.ai/automations. Geen vaste volgorde of rode lijn. Nooit concepten opnieuw sturen die al in Telegram staan.
- **Open idee — mogelijke vervanger voor The Fork (16-12, nog niet besloten, Oussama komt er zelf op terug):** kale tekst-op-achtergrond quote-posts, zoals @thebizkore ("As a business owner you realize PEOPLE DO NOT READ.") en @neelhome ("nobody talks about how fast your business can grow if you're lowkey mentally insane."). Zelfde herkenbare/schurende toon als "The Other Shift", minimale productie-inspanning (geen ontwerp, geen foto's). Kanttekening: die twee voorbeelden komen van accounts met honderdduizenden volgers, dus het bereik van Insightance zal niet meteen vergelijkbaar zijn — de tekst moet op zichzelf sterk genoeg zijn. Nog geen voorbeeldposts uitgewerkt, nog geen besluit of dit The Fork vervangt of ernaast komt.
- **Automatisch afvinken (20-11):** de weekplanning bewaart per post de dag (`gepland_op`); elke dag om 20:00 (`instagram-afvinken.timer`, `telegram_review.py afvinken`) gaan posts van die dag of eerder stil (zonder bericht) automatisch op geplaatst. Oussama hoeft niet meer op 📤 te drukken; klopt het niet, dan meldt hij het en zetten we de status terug.
- **Logo overal identiek (20-12):** altijd de originele navy merkkleuren zoals op de website: navy streep #17345F met boog #3D6AA8, op elke ondergrond en in elke kleurenset, zonder vakje, zonder witte variant, zonder doorzichtigheid. Eén functie: `render_carrousel.logo()` (ook gebruikt door tekstreels en kaarten); handgemaakte beelden gebruiken dezelfde functie of exact deze kleuren. Oussama: "originele logo = gewoon de kleur van het logo, navyblauw".
- **Quote-reels (sinds 20-12):** tweet-stijl beeld (profielfoto `docs/images/oussama.png`, naam "Oussama Hlalouch", @insightance.ai, géén blauw vinkje, Helvetica, wit of zwart om en om), geplaatst als reel van ±6 s; muziek voegt Oussama zelf toe in Instagram. **1 per 2 weken als EXTRA post op dinsdag 14:00** (besluit 20-12, tijd 14:00 vast), bovenop de vaste 11:30 en 19:00, vervangt niets; de weekplanning toont hem als "Quote-reel (extra)" (spec serie "QUOTE"). Start di 05-01-2027, daarna 19-01, 02-02, ... Niet vaker. Soort `quote` in de wachtrij: caption = alleen één korte zin, geen hashtags, geen volg-regel en geen DM-afsluiter (besluit 20-12). Teksten uit zijn eigen ervaring, de hookscore past niet bij dit format (virale voorbeelden scoren 39/48). Voorraad (goedgekeurd 20-12), volgorde 5, 4, 1, 6, 2, 3:
  1. A warm lead isn't warm until it's in your calendar.
  2. Starting a business is easy. Still showing up in month eight is the hard part.
  3. I called dozens of businesses this week. The best conversation ended with "I'm retiring."
  4. Nobody talks about how many "not now"s it takes to get one "yes".
  5. Night shifts taught me one thing about business: if it can go wrong at 3 AM, write the protocol at 3 PM.
  6. Most business owners don't need AI. They need one less thing that depends on them.
- **Onderwerpen op pauze (24-12):** facturen/betalingsherinneringen en cart recovery (Oussama: "daar praten we iedere post over"). `wachtrij.ONDERWERP_PAUZE` filtert bronnen, diensten (Abandoned Cart Email Agent, AI Invoicing System) en demo's (factuur, rekentool); de prompt verbiedt ze ook als voorbeeld. Pauze opheffen = regel aanpassen in `tools/instagram/wachtrij.py`.
