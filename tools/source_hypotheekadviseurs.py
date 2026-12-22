"""
Outreach: Hypotheekadviseurs, prospect sourcing & verificatie

Nieuwe niche sinds 07-12-2026 (besluit brainstorm 30-11): zelfde pijn als
accountants (stukken najagen, klantcontact). Doel: onderzoeksbelgesprekken
met zelfstandige adviseurs en kleine kantoren (1-10 mensen).

Bron: het openbare register van Stichting Erkend Hypotheekadviseur (SEH,
erkendadvies.nl/adviseur-zoeken). De kaartpagina bevat alle gepubliceerde
adviseurs (naam, kantoor, plaats, telefoon); de profielpagina per adviseur
bevat de website. De Adfiz-ledenlijst is vooral verzekeringskantoren en
leverde weinig op.

Stappen:
    1. seh     : register ophalen (1 verzoek), filteren op regio, ketens/banken
                 eruit, kantoren met >4 erkende adviseurs landelijk eruit,
                 per kantoor 1 profiel ophalen voor de website (rustig, 1 tegelijk).
                 Schrijft .tmp/hyp_candidates.json
    2. verify  : per kantoor website checken (tel, e-mail, eigenaar, grootte),
                 dubbelen tegen tabblad hypotheek-tracker. Dry-run tenzij --append.

Gebruik:
    python tools/source_hypotheekadviseurs.py seh
    python tools/source_hypotheekadviseurs.py verify .tmp/hyp_candidates.json
    python tools/source_hypotheekadviseurs.py verify .tmp/hyp_candidates.json --append --max 50

Les ronde 1 (11-12-2026): het SEH-aantal telt alleen ERKENDE adviseurs, niet de
backoffice, assistenten of andere vestigingen. Daardoor kwamen 9 te grote
kantoren op de lijst. Sinds ronde 2 daarom ook (functie streng):
    - register: kantoor met adviseurs in 2+ plaatsen = meerdere vestigingen;
    - max 3 erkende adviseurs (was 4);
    - website + team/over-ons/services/contact-pagina's: "vestigingen", 2+
      verschillende plaatsnamen achter een postcode, front-/backoffice,
      binnendienst, relatiebeheerder, vacatures/werken bij, >4 personen met
      functie of >5 medewerkers volgens de site = laten vallen;
    - geen website = laten vallen (grootte niet te controleren).
Regel Oussama: klein maar niet te klein (2-4 mensen ideaal, eenmanszaak mag).
Let op: e-maildomein van een ander kantoor in de sheet = zelfde kantoor (bv.
Rianne Post met @langefa.nl hoort bij Lange Financieel Advies).

Hergebruikt check_one en de helpers van tools/source_accountants.py.
Sheet-veiligheid: elke range heeft de prefix "hypotheek-tracker!" (assert).
"""

import argparse
import collections
import json
import re
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

import source_accountants as sa  # noqa: E402
from source_makelaars import WORKSPACE_ROOT, _format_nl_phone, _get_sheet_service, normalize_domain  # noqa: E402

SHEET_TAB = "hypotheek-tracker"
SH = f"{SHEET_TAB}!"
HEADER = sa.HEADER

SEH_MAP = "https://www.erkendadvies.nl/adviseur-zoeken?weergave=map"
SEH_PROFIEL = "https://www.erkendadvies.nl/adviseur-zoeken/{uid}"
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"

REGIO = {
    "AMSTERDAM", "AMSTERDAM ZUIDOOST", "AMSTELVEEN", "DIEMEN", "DUIVENDRECHT",
    "OUDERKERK AAN DE AMSTEL", "BADHOEVEDORP", "LANDSMEER", "WEESP",
    "ZAANDAM", "KOOG AAN DE ZAAN", "ZAANDIJK", "WORMERVEER", "KROMMENIE",
    "ASSENDELFT", "OOSTZAAN", "WESTZAAN", "PURMEREND",
    "HAARLEM", "HEEMSTEDE", "ALMERE",
    # Uitbreiding 11-12-2026 (ronde 2): rest van de regio rond Amsterdam.
    "HOOFDDORP", "NIEUW-VENNEP", "ZWANENBURG", "AALSMEER", "UITHOORN", "ABCOUDE",
    "HILVERSUM", "BUSSUM", "NAARDEN", "HUIZEN", "BLARICUM", "LAREN", "MUIDEN",
    "BEVERWIJK", "HEEMSKERK", "VELSEN-NOORD", "IJMUIDEN", "DRIEHUIS", "SANTPOORT-NOORD",
    "ZANDVOORT", "BLOEMENDAAL", "OVERVEEN", "CASTRICUM", "UITGEEST", "WORMER",
    "EDAM", "VOLENDAM", "MONNICKENDAM", "ALKMAAR", "HEILOO", "HEERHUGOWAARD", "HOORN",
    "LELYSTAD", "ALMERE BUITEN", "ALMERE HAVEN", "ALMERE STAD", "ALMERE POORT",
}

# Ronde 4 (22-12-2026): Utrecht en omgeving + Leiden/Den Haag (--regio utrecht-zh).
REGIO_UTRECHT_ZH = {
    "UTRECHT", "AMERSFOORT", "ZEIST", "NIEUWEGEIN", "HOUTEN", "IJSSELSTEIN", "WOERDEN",
    "MAARSSEN", "MAARSSENBROEK", "DE BILT", "BILTHOVEN", "BUNNIK", "VLEUTEN", "DE MEERN",
    "VIANEN", "MONTFOORT", "BREUKELEN", "SOEST", "SOESTERBERG", "BAARN", "LEUSDEN",
    "DRIEBERGEN-RIJSENBURG", "DOORN", "VEENENDAAL", "WIJK BIJ DUURSTEDE", "MIJDRECHT",
    "WILNIS", "VINKEVEEN", "NIEUWERSLUIS", "HOOGLAND",
    "LEIDEN", "LEIDERDORP", "OEGSTGEEST", "VOORSCHOTEN", "KATWIJK", "NOORDWIJK", "LISSE",
    "HILLEGOM", "SASSENHEIM", "NOORDWIJKERHOUT", "WARMOND", "ALPHEN AAN DEN RIJN",
    "WASSENAAR", "DEN HAAG", "'S-GRAVENHAGE", "S-GRAVENHAGE", "SCHEVENINGEN", "RIJSWIJK",
    "VOORBURG", "LEIDSCHENDAM", "NOOTDORP", "PIJNACKER", "ZOETERMEER", "DELFT",
    "WATERINGEN", "NAALDWIJK", "MONSTER", "HONSELERSDIJK", "DE LIER", "BERKEL EN RODENRIJS",
}
REGIOS = {"amsterdam": REGIO, "utrecht-zh": REGIO_UTRECHT_ZH}

# Banken, verzekeraars, franchiseketens en grote groepen: niet bellen.
KETENS = re.compile(
    r"rabo|abn|\bing\b|hypotheker|van bruggen|huis ?& ?hypotheek|hypotheekshop|veldsink|"
    r"volksbank|\bsns\b|regiobank|\basn\b|florius|obvion|independer|viisi|hypotheek ?visie|"
    r"nationale|lancyr|knab|aegon|allianz|a\.?s\.?r|achmea|centraal beheer|munt|argenta|bnp|"
    r"triodos|homefinance|hypotheek24|overstaphypotheek|qander|attens|ditzo|hypotheekbond|"
    r"zicht|klap|alpina|quintes|bon adviesgroep|nemas|robidus|zwitserleven|lloyds|delen|"
    r"lanschot|brunel|cmis|dynamic credit|ingage|freek hypotheek|hypotheeknet|geldwinkel|"
    r"ikbenfrits|frits financial|kok advies|vivantus|financieel centrum|makelaar|interim|eigen huis|finenzo|rodenhuis",
    re.I,
)
MAX_ADVISEURS = 3  # meer erkende adviseurs landelijk = te groot of keten (11-12: was 4)

# Les ronde 1 (11-12-2026): het SEH-aantal telt alleen erkende adviseurs, niet de
# backoffice of andere vestigingen. Daardoor glipten 9 te grote kantoren door.
# Nu ook op de website: teampagina tellen, vestigingen en front-/backoffice.
STRENG_PATHS = ["/team", "/ons-team", "/het-team", "/onze-mensen", "/over-ons", "/wie-zijn-wij",
                "/medewerkers", "/vestigingen", "/contact", "/over", "/services", "/onze-diensten",
                "/ons-kantoor"]
VESTIGING_RE = re.compile(r"\bvestigingen\b|onze kantoren|\btwee kantoren|\bdrie kantoren|\bkantoren in ", re.I)
OFFICE_RE = re.compile(
    r"back[\s\-]?office|front[\s\-]?office|binnendienst|dossierbehandelaar|hypotheekondersteun|"
    r"relatiebeheerder|commercieel medewerker|assistent[\s\-]adviseur|werken bij|\bvacatures?\b", re.I)
POSTCODE_RE = re.compile(r"\b[1-9]\d{3}\s?[A-Z]{2}\s+([A-Z][A-Za-z\-]+(?:\s(?:aan|a/d|op)\s(?:de\s)?[A-Z][a-z]+)?)")
MAX_PERSONEN = 4  # meer namen met functie op de site = te groot

# Functiewoorden van hypotheekadviseurs toevoegen aan de eigenaar-herkenning.
sa.FUNCTIE_WOORDEN += r"|erkend hypotheekadviseur|hypotheekadviseur|financieel adviseur|financieel planner"
sa.PERSOON_RE = re.compile(sa.NAAM + r"\s*[,\-|(–:]?\s*((?i:" + sa.FUNCTIE_WOORDEN + r"))")
sa.NAAM_STOPWOORDEN |= {"hypotheek", "hypotheken", "financieel", "erkend", "onafhankelijk",
                        "stichting", "certificering", "federatie", "aandeelhouders", "commercieel"}
# Nep-adressen uit sitebouwer-sjablonen en cookie-teksten (gezien 07-12).
sa.PLACEHOLDER_RE = re.compile(
    sa.PLACEHOLDER_RE.pattern + r"|example@|test@|mymail@|uw@email|jane@mail|@mail\.com|@email\.com|"
    r"@google\.com|@domain\.|@mailservice\.",
    re.I,
)


def _curl(url, out=None, timeout=40):
    cmd = ["curl", "-sL", "-A", UA, "--max-time", str(timeout), url]
    r = subprocess.run(cmd, capture_output=True, timeout=timeout + 10)
    return r.stdout.decode("utf-8", errors="ignore")


def _veld(s, k):
    m = re.search(r"\b" + k + r':("[^"]*"|null|true|false|\[[^\]]*\])', s)
    if not m or m.group(1) == "null":
        return None
    v = m.group(1)
    return v[1:-1] if v.startswith('"') else v


def parse_seh(html):
    rows = []
    for m in re.finditer(r"\{id:(\d+),uid:(\d+),(.*?)profile_points:\d+", html):
        s = m.group(3)
        rows.append({
            "uid": m.group(2),
            "naam": _veld(s, "formatted_name"),
            "kantoor": (_veld(s, "company_name") or "").strip(),
            "plaats": (_veld(s, "place") or "").strip(),
            "telefoon": _veld(s, "phone_number"),
            "toon_naam": _veld(s, "display_name") == "true",
            "website": _veld(s, "website"),
        })
    return rows


def _norm(naam):
    return re.sub(r"\b(b\.?v\.?|v\.?o\.?f\.?)\b", "", naam.lower()).strip(" .,")


def cmd_seh(args):
    html = _curl(SEH_MAP, timeout=90)
    alle = parse_seh(html)
    if not alle:
        sys.exit("SEH-register gaf geen adviseurs terug (pagina veranderd of geblokkeerd).")
    landelijk = collections.Counter(_norm(r["kantoor"]) for r in alle)
    plaatsen = collections.defaultdict(set)
    for r in alle:
        if r["plaats"]:
            plaatsen[_norm(r["kantoor"])].add(r["plaats"].upper())
    cache = {}
    if Path(args.output).exists():
        for x in json.load(open(args.output, encoding="utf-8")):
            cache[_norm(x["name"])] = x.get("url", "")
    per_kantoor = collections.defaultdict(list)
    for r in alle:
        if r["plaats"].upper() in REGIOS[args.regio] and r["kantoor"]:
            per_kantoor[_norm(r["kantoor"])].append(r)
    cands, weg = [], collections.Counter()
    for k, advs in per_kantoor.items():
        if KETENS.search(k):
            weg["keten/bank"] += 1
            continue
        if landelijk[k] > MAX_ADVISEURS:
            weg["te groot"] += 1
            continue
        if len(plaatsen[k]) > 1:
            weg["meerdere vestigingen (register)"] += 1
            continue
        cands.append((k, advs))
    print(f"SEH: {len(alle)} adviseurs landelijk | regio: {len(per_kantoor)} kantoren | "
          f"over: {len(cands)} | eruit: {dict(weg)}")

    out = []
    for i, (k, advs) in enumerate(sorted(cands)):
        a = advs[0]
        website = a.get("website") or cache.get(k)
        if not website and k not in cache:
            p = _curl(SEH_PROFIEL.format(uid=a["uid"]), timeout=60)
            m = re.search(r'uid:' + a["uid"] + r',.*?website:("[^"]*"|null)', p, re.S)
            website = m.group(1)[1:-1] if m and m.group(1) != "null" else None
            time.sleep(args.pauze)
        namen = [x["naam"] for x in advs if x["toon_naam"] and x["naam"]]
        tel = next((x["telefoon"] for x in advs if x["telefoon"]), None)
        out.append({
            "name": a["kantoor"], "url": website or "", "city": a["plaats"].title(),
            "bron": "SEH-register", "seh_adviseurs": namen, "seh_telefoon": tel,
            "seh_aantal": landelijk[k],
        })
        print(f"  [{i + 1}/{len(cands)}] {a['kantoor']} -> {website or 'geen website'}")
    Path(args.output).parent.mkdir(parents=True, exist_ok=True)
    json.dump(out, open(args.output, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    print(f"Kandidaten: {len(out)} -> {args.output}")


def streng(url):
    """Reden om te laten vallen (str) of None. Kijkt naar teampagina, vestigingen, front-/backoffice."""
    pages = []
    for path in [""] + STRENG_PATHS:
        r = sa.fetch(url.rstrip("/") + path, sa.HEADERS_BASIC, timeout=12)
        if r["ok"] and r["status_code"] < 400 and len(r["body"]) > 500:
            pages.append(r["body"])
    if not pages:
        return None
    tekst = sa._tekst("\n".join(pages))
    if VESTIGING_RE.search(tekst):
        return "meerdere vestigingen (site)"
    m = OFFICE_RE.search(tekst)
    if m:
        return f"front-/backoffice of personeel ({m.group(0).lower()})"
    plaatsen = {p.lower() for p in POSTCODE_RE.findall(tekst)}
    if len(plaatsen) > 1:
        return f"meerdere vestigingen (adressen: {', '.join(sorted(plaatsen))})"
    personen = {n.lower() for p in pages for n, _ in sa.extract_personen(p)}
    if len(personen) > MAX_PERSONEN:
        return f"te groot ({len(personen)} personen op site)"
    aantal = sa.extract_aantal("\n".join(pages))
    if aantal and aantal > 5:
        return f"te groot ({aantal} medewerkers volgens site)"
    return None


def check(c, alleen06=False):
    """Website checken; valt terug op SEH-gegevens als de site niets geeft."""
    if not c.get("url") and alleen06 and (c.get("seh_telefoon") or "").replace(" ", "").startswith("06"):
        # Ronde 3-afspraak: geen website maar wel een 06 uit het register = bellen, grootte checken bij bellen.
        r = {"name": c["name"], "url": "", "city": c.get("city", ""), "bron": c.get("bron", ""),
             "status": "qualified", "email": "", "telefoon": "", "mobiel": False, "eigenaar": "",
             "grootte": "onbekend", "groot": False, "zonder_site": True}
    elif c.get("url"):
        r = sa.check_one(c)
        if r["status"] == "qualified" or r.get("reason", "").startswith("geen telefoon"):
            reden = streng(c["url"])
            if reden:
                r.update(status="dropped", reason=reden)
                return r
    else:
        r = {"name": c["name"], "url": "", "city": c.get("city", ""), "bron": c.get("bron", ""),
             "status": "dropped", "reason": "geen website (grootte niet te controleren)"}
        return r
    if r.get("email"):
        r["email"] = re.sub(r"^AA(?=info@)", "", r["email"])
    if r.get("eigenaar"):
        # "Finaforte Verzekeringen Johan van Vliet": woorden uit kantoornaam/vak vooraan weghalen.
        weg = set(c["name"].lower().split()) | {"verzekeringen", "hypotheken", "advies"}
        woorden = r["eigenaar"].split()
        while len(woorden) > 2 and woorden[0].lower() in weg:
            woorden.pop(0)
        r["eigenaar"] = " ".join(woorden)
    seh_tel = c.get("seh_telefoon")
    if seh_tel and not re.search(r"[\s\-]", seh_tel.strip()):  # alleen kale cijfers opmaken
        digits = re.sub(r"\D", "", seh_tel).replace("0031", "0", 1)
        if digits.startswith("31"):
            digits = "0" + digits[2:]
        seh_tel = _format_nl_phone(digits) if len(digits) == 10 else seh_tel
    if r["status"] == "dropped" and seh_tel:
        # Site onbereikbaar of zonder gegevens, maar het register heeft een nummer: bruikbaar.
        r.update(status="qualified", email="", telefoon="", mobiel=False, eigenaar="", grootte="onbekend", groot=False)
    if r["status"] != "qualified":
        return r
    # Telefoon: 06 uit het register gaat voor (vaak direct de adviseur zelf).
    if seh_tel and (seh_tel.startswith("06") or not r.get("telefoon")):
        r["telefoon"], r["mobiel"] = seh_tel, seh_tel.startswith("06")
    namen = c.get("seh_adviseurs") or []
    if len(namen) == 1 and not r.get("eigenaar"):
        r["eigenaar"] = f"{namen[0]} (erkend adviseur, eigenaar?)"
    elif namen and not r.get("eigenaar"):
        r["eigenaar"] = ", ".join(namen) + " (erkende adviseurs)"
    n = c.get("seh_aantal") or 0
    if r.get("grootte") == "onbekend" and n:
        r["grootte"] = f"{n} erkend adviseur(s) (SEH)"
    r["groot"] = bool(r.get("groot"))
    return r


def ensure_tab(service, sheet_id):
    meta = service.spreadsheets().get(spreadsheetId=sheet_id).execute()
    if SHEET_TAB in [s["properties"]["title"] for s in meta["sheets"]]:
        return
    service.spreadsheets().batchUpdate(
        spreadsheetId=sheet_id, body={"requests": [{"addSheet": {"properties": {"title": SHEET_TAB}}}]}
    ).execute()
    rng = f"{SH}A1:L1"
    assert rng.startswith(SH)
    service.spreadsheets().values().update(
        spreadsheetId=sheet_id, range=rng, valueInputOption="RAW", body={"values": [HEADER]}
    ).execute()
    print(f"Tabblad '{SHEET_TAB}' aangemaakt met kopregel.")


def get_existing(service, sheet_id):
    rng = f"{SH}A:F"
    assert rng.startswith(SH)
    rows = service.spreadsheets().values().get(spreadsheetId=sheet_id, range=rng).execute().get("values", [])
    names, domains, emails = set(), set(), set()
    for row in rows[1:]:
        row = row + [""] * (6 - len(row))
        if row[0].strip():
            names.add(row[0].strip().lower())
        d = normalize_domain(row[2])
        if d:
            domains.add(d)
        if row[5].strip():
            emails.add(row[5].strip().lower())
    return names, domains, emails, len(rows)


def build_row(r):
    notities = [f"Bron: {r['bron']}."] if r.get("bron") else []
    if r.get("mobiel"):
        notities.append("Telefoon is mobiel (06).")
    if r.get("groot"):
        notities.append("Let op: mogelijk groter kantoor, check vóór bellen.")
    if r.get("zonder_site"):
        notities.append("Geen website: grootte niet gecontroleerd, check bij bellen.")
    return [r["name"], r["city"], r["url"], r.get("eigenaar", ""), r.get("telefoon", ""),
            r.get("email", ""), r.get("grootte", ""), "", "", "", "", " ".join(notities)]


def cmd_verify(args):
    cands = json.load(open(args.candidates_file, encoding="utf-8"))
    service, sheet_id = _get_sheet_service()
    if args.append:
        ensure_tab(service, sheet_id)
    try:
        names, domains, emails, n_rows = get_existing(service, sheet_id)
    except Exception:
        names, domains, emails, n_rows = set(), set(), set(), 0

    nieuw, seen_n, seen_d = [], set(), set()
    for c in cands:
        n, d = c["name"].strip().lower(), normalize_domain(c.get("url", ""))
        if KETENS.search(n) or n in names or n in seen_n or (d and (d in domains or d in seen_d)):
            continue
        seen_n.add(n)
        if d:
            seen_d.add(d)
        nieuw.append(c)
    print(f"Kandidaten: {len(cands)} | nieuw: {len(nieuw)}")

    results = []
    with ThreadPoolExecutor(args.workers) as ex:
        for fut in as_completed([ex.submit(check, c, args.alleen06) for c in nieuw]):
            results.append(fut.result())

    qualified, seen_e = [], set()
    for r in results:
        if r["status"] != "qualified":
            continue
        e = (r.get("email") or "").lower()
        if e and (e in emails or e in seen_e):
            r.update(status="dropped", reason="e-mailadres al bekend")
            continue
        if r["groot"]:
            r.update(status="dropped", reason="te groot volgens site")
            continue
        if args.alleen06 and not r.get("mobiel"):
            r.update(status="dropped", reason="geen 06-nummer")
            continue
        if e:
            seen_e.add(e)
        qualified.append(r)
    # Zelfde kantoor onder twee namen: e-maildomein is de website van een ander kantoor.
    site_domeinen = {normalize_domain(r["url"]): r["name"] for r in qualified if r.get("url")}
    for r in list(qualified):
        e = r.get("email") or ""
        ed = e.split("@")[-1].lower() if "@" in e else ""
        eigen = normalize_domain(r.get("url", ""))
        if ed and ed != eigen and ed in site_domeinen and site_domeinen[ed] != r["name"]:
            r.update(status="dropped", reason=f"hoort bij {site_domeinen[ed]}")
            qualified.remove(r)
    dropped = [r for r in results if r["status"] == "dropped"]
    # Voorkeur: met telefoon, 06 eerst, eigenaar bekend.
    qualified.sort(key=lambda x: (not x.get("telefoon"), not x.get("mobiel"), not x.get("eigenaar"), x["name"].lower()))
    if args.max:
        qualified = qualified[: args.max]

    for r in qualified:
        flag = " [06]" if r.get("mobiel") else ""
        print(f"[OK]{flag} {r['name']} | {r['city']} | {r.get('eigenaar') or '-'} | "
              f"{r.get('telefoon') or '-'} | {r.get('email') or '-'} | {r.get('grootte')}")
    for r in dropped:
        print(f"[DROP] {r['name']}: {r['reason']}")
    json.dump({"qualified": qualified, "dropped": dropped}, open(args.output, "w", encoding="utf-8"),
              ensure_ascii=False, indent=2)
    print(f"\nQualified: {len(qualified)} | Dropped: {len(dropped)} | {args.output}")

    if not args.append:
        print("(Dry-run: niets naar de sheet geschreven.)")
        return
    if not qualified:
        return
    start = max(n_rows, 1) + 1
    rows = [build_row(r) for r in sorted(qualified, key=lambda x: (x["city"], x["name"].lower()))]
    rng = f"{SH}A{start}:L{start + len(rows) - 1}"
    assert rng.startswith(SH)
    service.spreadsheets().values().update(
        spreadsheetId=sheet_id, range=rng, valueInputOption="RAW", body={"values": rows}
    ).execute()
    print(f"Toegevoegd: {len(rows)} rijen ({rng})")


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("seh")
    s.add_argument("--output", default=str(WORKSPACE_ROOT / ".tmp" / "hyp_candidates.json"))
    s.add_argument("--pauze", type=float, default=1.5, help="seconden tussen profielverzoeken")
    s.add_argument("--regio", choices=sorted(REGIOS), default="amsterdam")
    v = sub.add_parser("verify")
    v.add_argument("candidates_file")
    v.add_argument("--append", action="store_true")
    v.add_argument("--max", type=int, default=0)
    v.add_argument("--alleen06", action="store_true",
                   help="alleen kantoren met een 06-nummer; zonder website mag dan ook (grootte niet gecontroleerd)")
    v.add_argument("--workers", type=int, default=6)
    v.add_argument("--output", default=str(WORKSPACE_ROOT / ".tmp" / "source_hyp_results.json"))
    args = ap.parse_args()
    {"seh": cmd_seh, "verify": cmd_verify}[args.cmd](args)


if __name__ == "__main__":
    main()
