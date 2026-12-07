"""
Website — Search Console-cijfers insightance.ai (maandelijkse SEO-ronde)

Haalt uit Google Search Console op hoe vaak insightance.ai in Google verschijnt
(vertoningen), hoeveel klikken dat oplevert, op welke positie, en via welke
zoekwoorden, pagina's, landen en apparaten. Gebruikt in de SEO-ronde op de
eerste maandag van de maand (zie workflows/ga4_weekly_report.md).

Gebruik (CLI):
    python tools/gsc_report.py                       # 28 dagen t/m 3 dagen geleden
    python tools/gsc_report.py --start 2026-11-01 --end 2026-12-06

Toegang: zelfde service account als GA4 (GOOGLE_SERVICE_ACCOUNT_JSON), sinds
07-12-2026 gebruiker met recht "Beperkt" op domeinproperty sc-domain:insightance.ai;
Search Console API staat aan in Cloud-project aios-workspace-494503.

Let op: Google verbergt zoekwoorden met heel weinig vertoningen (privacy). Bij een
jonge site blijft de zoekwoordenlijst daardoor vaak leeg terwijl er wel vertoningen zijn.
Vertoningen via de websiteknop van het Google Bedrijfsprofiel tellen hier ook mee
(pagina met utm_medium=bedrijfsprofiel).
"""

import argparse
import sys
import urllib.parse
from datetime import date, timedelta
from pathlib import Path

WORKSPACE_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(WORKSPACE_ROOT / "scripts"))

from config import get_google_credentials_path  # noqa: E402
from google.oauth2 import service_account  # noqa: E402
from google.auth.transport.requests import AuthorizedSession  # noqa: E402

SITE = "sc-domain:insightance.ai"
API = "https://searchconsole.googleapis.com/webmasters/v3/sites/" + urllib.parse.quote(SITE, safe="")


def session():
    path = get_google_credentials_path()
    if not path:
        sys.exit("GOOGLE_SERVICE_ACCOUNT_JSON ontbreekt of bestand niet gevonden (.env)")
    creds = service_account.Credentials.from_service_account_file(
        path, scopes=["https://www.googleapis.com/auth/webmasters.readonly"])
    return AuthorizedSession(creds)


def query(s, start, end, dims, limit=25):
    r = s.post(f"{API}/searchAnalytics/query", json={
        "startDate": start.isoformat(), "endDate": end.isoformat(), "dimensions": dims, "rowLimit": limit}).json()
    if "error" in r:
        sys.exit(f"Search Console API-fout: {r['error'].get('message')}")
    return r.get("rows", [])


def main():
    ap = argparse.ArgumentParser(description="Search Console-cijfers insightance.ai")
    ap.add_argument("--start", help="YYYY-MM-DD, standaard 28 dagen voor --end")
    ap.add_argument("--end", help="YYYY-MM-DD, standaard 3 dagen geleden (Search Console loopt achter)")
    args = ap.parse_args()
    end = date.fromisoformat(args.end) if args.end else date.today() - timedelta(days=3)
    start = date.fromisoformat(args.start) if args.start else end - timedelta(days=27)

    s = session()
    sys.stdout.reconfigure(encoding="utf-8")
    tot = query(s, start, end, [])
    t = tot[0] if tot else {"clicks": 0, "impressions": 0, "position": 0}
    print(f"# Search Console insightance.ai  {start} t/m {end}\n")
    print(f"Vertoningen {int(t['impressions'])}, klikken {int(t['clicks'])}, gem. positie {round(t.get('position', 0), 1)}\n")
    for dims, title in [(["query"], "Zoekwoorden"), (["page"], "Pagina's"), (["country"], "Landen"), (["device"], "Apparaten")]:
        rows = query(s, start, end, dims)
        print(f"## {title}")
        if not rows:
            print("(geen of verborgen door Google: te weinig vertoningen)\n")
            continue
        print("| | Vertoningen | Klikken | Positie |\n|---|---|---|---|")
        for r in sorted(rows, key=lambda r: -r["impressions"]):
            print(f"| {r['keys'][0]} | {int(r['impressions'])} | {int(r['clicks'])} | {round(r['position'], 1)} |")
        print()


if __name__ == "__main__":
    main()
