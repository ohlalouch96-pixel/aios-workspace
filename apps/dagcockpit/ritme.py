"""
Dagcockpit — vast weekritme

Hier staat welke taken op welke dag terugkomen en wanneer er LinkedIn-content
live gaat. Aanpassen = dit bestand bewerken; de cockpit leest het bij elke
paginaweergave opnieuw in (geen herstart nodig voor de inhoud, wel voor nieuwe
velden).

Dagen: 0 = maandag ... 6 = zondag.
"""

ALLE_DAGEN = {0, 1, 2, 3, 4, 5, 6}

# Kaarten in de cockpit, in deze volgorde. "kleur" bepaalt het labeltje.
CHATS = {
    "LinkedIn": "blauw",
    "Instagram": "paars",
    "Accountants en administratiekantoren": "blauw",
    "Hypotheekadviseurs": "oranje",
    "Website": "paars",
    "Content": "oranje",
    "Algemeen": "grijs",
}

# Terugkerende taken. "dagen" = set weekdagen, of "laatste_zaterdag" voor de
# laatste zaterdag van de maand. "kort" = korte omschrijving voor de weekstrook.
# "vanaf": "JJJJ-MM-DD" = taak telt pas vanaf die datum.
# "overslaan": {"JJJJ-MM-DD", ...} = taak vervalt op die datums.
# "toon_altijd": True = staat elke dag in de kaart; op dagen buiten "dagen" grijs, niet aan te vinken en telt niet mee.
# "agenda": kortere titel voor de Agenda-tegel.
# "optioneel": True = telt alleen mee in de voortgang (tegel, cirkel, weekstrook) als hij is afgevinkt.
TAKEN = [
    # linkedin_verversen/connecties/followups gepauzeerd 23-11: outreach (connectieverzoeken +
    # berichten opvolgen) staat op een lager pitje, weinig reacties, focus nu op de accountants-
    # /administratiekantoren-coldcaller. LinkedIn-posten (LINKEDIN_WEKELIJKS)
    # loopt gewoon door. Terugzetten zodra outreach weer wordt opgepakt.
    # linkedin_check ("Posts evalueren", do) verwijderd 17-12 op verzoek van Oussama; LinkedIn-posten loopt door.
    # webshop_followups verwijderd 30-11: webshops afgebouwd, geen follow-ups meer.
    {"id": "instagram_post", "titel": "Post plaatsen / plannen", "chat": "Instagram", "ritme": "Dagelijks", "dagen": ALLE_DAGEN},
    {"id": "instagram_kwartier", "titel": "Kwartiertje reageren", "chat": "Instagram", "ritme": "Dagelijks", "dagen": ALLE_DAGEN},
    # ondernemers_followups verwijderd 24-11: geen follow-ups meer naar installatiebedrijven/makelaars.
    # Belrondes optioneel sinds 30-11: tellen alleen mee in de voortgang als ze afgevinkt zijn.
    # belronde installatiebedrijven en makelaars verwijderd 21-12 (tegel weg op verzoek Oussama).
    {"id": "accountants_belronde", "titel": "Belronde", "chat": "Accountants en administratiekantoren", "ritme": "Ma t/m vr", "dagen": {0, 1, 2, 3, 4}, "kort": "Belronde", "toon_altijd": True, "optioneel": True},
    # Hypotheekadviseurs sinds 08-12: tweede niche naast accountants, belronde ook optioneel.
    {"id": "hypotheek_belronde", "titel": "Belronde", "chat": "Hypotheekadviseurs", "ritme": "Ma t/m vr", "dagen": {0, 1, 2, 3, 4}, "toon_altijd": True, "optioneel": True},
    {"id": "ga4", "titel": "Websitecijfers (GA4)", "chat": "Website", "ritme": "Maandag", "dagen": {0}, "kort": "Websitecijfers", "agenda": "Websitecijfers (GA4)"},
    # Verplaatst van zaterdag naar zondag op 21-12 (verzoek Oussama).
    {"id": "instagram_klaarzetten", "titel": "Instagram-content volgende week inplannen", "chat": "Instagram-content", "ritme": "Zondag", "dagen": {6}, "kort": "Instagram inplannen", "vanaf": "2026-11-21", "agenda": "Instagram-content volgende week inplannen"},
    {"id": "content_maand", "titel": "Content volgende maand klaarzetten (LinkedIn + Telegram)", "chat": "Content", "ritme": "Laatste zaterdag", "dagen": "laatste_zaterdag", "kort": "Content klaarzetten", "agenda": "LinkedIn-content volgende maand klaarzetten",
     # 26-12 vervalt: januari wordt op za 9-1 ingepland (losse afspraak in de Agenda).
     "overslaan": {"2026-12-26"}},
]

# Volgorde waarin een dag zijn label in de weekstrook krijgt (eerste die die dag valt wint).
WEEKSTROOK_VOORRANG = ["content_maand", "instagram_klaarzetten", "ga4", "accountants_belronde"]

# LinkedIn-content die automatisch live gaat (ingepland in LinkedIn's planner).
# Zie outputs/linkedin-content-serie.md voor de pijlers.
# Nieuw ritme vanaf 8-12-2026 (besluit Oussama 30-11): LinkedIn in het Nederlands,
# terug naar 2x/week, doelgroep accountants/administratiekantoren/hypotheekadviseurs.
# De oude 4 Engelse pijlers (Automation Simplified/The Other Shift/Myth Check/The
# Fork) zijn gestopt, niet verwijderd uit de content-serie (kan later terugkomen).
# Dag verschoven 21-12 (besluit Oussama): woensdag -> donderdag, vanaf de week van
# 4 januari 2027 (Tue 5 jan + Thu 7 jan). Week 22/23 dec (kerstavond) en week 29 dec/
# 31 dec (oudjaarsavond) blijven/bleven uitzonderingen, zie content-serie.md.
# "vanaf"/"tot" (JJJJ-MM-DD, optioneel): post geldt alleen in die periode.
# Besluit 21-12: 2026 nog di + wo, vanaf januari 2027 di + do.
LINKEDIN_WEKELIJKS = [
    {"dag": 1, "tijd": "10:30", "pijler": "Kantoreninzicht"},   # dinsdag, Post 1: uit de belgesprekken
    {"dag": 2, "tijd": "11:00", "pijler": "Persoonlijk", "tot": "2026-12-31"},    # woensdag t/m 2026
    {"dag": 3, "tijd": "11:00", "pijler": "Persoonlijk", "vanaf": "2027-01-01"},  # donderdag vanaf 2027
]

# Instagram: standaard aantal ingeplande posts per dag (per dag aan te passen in de cockpit).
# Wekelijks op zaterdag klaargezet, eerste keer za 21-11-2026.
INSTAGRAM_STANDAARD_AANTAL = 1
# Standaard per weekdag (0 = ma ... 6 = zo), sinds 21-12: ma-vr 2 posts, za 1 story, zo 2 stories.
# Wat Oussama zelf per dag kiest in de cockpit gaat altijd voor.
INSTAGRAM_STANDAARD_PER_DAG = {0: 2, 1: 2, 2: 2, 3: 2, 4: 2, 5: 1, 6: 2}
# Dagen waarop Instagram post (ma-vr sinds 24-11). Andere dagen (weekend): stories, aantal zelf te kiezen (sinds 28-11).
INSTAGRAM_POSTDAGEN = {0, 1, 2, 3, 4}

# Korte pijlernamen voor de contenttegel.
PIJLER_KORT = {"Automation Simplified": "Automation", "The Other Shift": "Other Shift", "Myth Check": "Myth Check", "The Fork": "The Fork", "Kantoreninzicht": "Kantoreninzicht", "Persoonlijk": "Persoonlijk"}

# The Fork: 2x per maand op woensdag 16:00, vaste datums (JJJJ-MM-DD). Aanvullen bij het klaarzetten van een nieuwe maand.
LINKEDIN_LOS = [
    {"datum": "2026-11-11", "tijd": "16:00", "pijler": "The Fork"},
    {"datum": "2026-11-25", "tijd": "16:00", "pijler": "The Fork"},
]

SNELKOPPELINGEN = [
    # (titel, url of None = wordt in cockpit.py ingevuld)
    ("Outreach-tracker", None),
    ("LinkedIn-cockpit", None),
    ("Google Bedrijfsprofiel", "https://share.google/IeAqzslBZK05QWRRy"),
    ("Google Analytics", "https://analytics.google.com/"),
    ("Search Console", "https://search.google.com/search-console?resource_id=sc-domain:insightance.ai"),
    ("insightance.ai", "https://insightance.ai/"),
    ("Administratie", "/administratie"),
]

# Eenmalige herinneringen die bij de allereerste start worden ingeladen (daarna via "Taak toevoegen").
STARTHERINNERINGEN = [
    {"titel": "Reviewlink naar MHL en FTUK sturen", "chat": "Algemeen", "datum": "2026-11-14"},
    {"titel": "Bing checken: staat Insightance erop?", "chat": "Algemeen", "datum": "2026-11-24"},
    {"titel": "Vervolgafspraak fysiotherapeut", "chat": "Algemeen", "datum": "2026-11-18"},
    {"titel": "Btw-nummer binnen?", "chat": "Algemeen", "datum": "2026-11-26"},
    {"titel": "Google-post plaatsen", "chat": "Algemeen", "datum": "2026-11-28"},
    {"titel": "SEO-gesprek: eerste cijfers Search Console", "chat": "Algemeen", "datum": "2026-11-28"},
]

# Quote bovenaan de cockpit: elke dag een willekeurige (blijft de hele dag hetzelfde).
QUOTES = [
    "Iedere dag een klein beetje beter. Een beetje slimmer, een beetje sterker.",
    "Vandaag word je een betere versie van jezelf dan gisteren.",
    "Hou vol. Succes ligt om de hoek.",
    "Eén gesprek kan alles veranderen. Voer het vandaag.",
    "Kleine stappen, elke dag. Zo bouw je iets groots.",
    "Discipline brengt je verder dan motivatie ooit zal doen.",
    "Je eerste klant komt niet door wachten, maar door doen.",
    "Wie elke dag zaait, oogst vroeg of laat.",
    "Je kunt niet verliezen als je niet opgeeft.",
    # 08-12 aangevuld (bekende quotes, vrij vertaald) zodat ze minder vaak terugkomen.
    "Het lijkt altijd onmogelijk, tot het gedaan is.",
    "Alles wat je wilt, ligt aan de andere kant van je angst.",
    "Of je nu denkt dat je het kunt of niet: je hebt gelijk.",
    "Je hoeft niet goed te zijn om te beginnen. Je moet beginnen om goed te worden.",
    "Zelfvertrouwen is de herinnering aan wat je al gelukt is.",
    "Elke keer dat je je angst recht aankijkt, word je sterker.",
    "De snelste weg eruit is er dwars doorheen.",
    "Doe wat je kunt, met wat je hebt, waar je nu bent.",
    "Moed is rustig blijven als de druk het hoogst is.",
    "Later heb je meer spijt van wat je niet deed dan van wat je wel deed.",
]

# Vaste taken die ook in de tegel Binnenkort komen (naast de eenmalige herinneringen).
BINNENKORT_VAST = ["ga4", "content_maand", "instagram_klaarzetten"]
