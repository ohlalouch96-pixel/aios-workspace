"""
Instagram — losse afbeelding ("kaart") in strakke stijl (@insightance.ai)

Sinds 19-12 geen handgetekende schets op servet/scherm/whiteboard meer: Oussama keurde bij #58 en #60
de caption goed maar vond het beeld "te simpel". Beide werden vervangen door een strak, handgemaakt
beeld (donkere kleurenset, panelen, accentkleur, vaste logokleuren); die stijl is nu de standaard.

Afbeelding van 1080x1350 met een titel (*kernwoord* in de accentkleur) en een diagram:
    {"type": "venn", "titel": "...", "links": "...", "rechts": "...", "midden": "..."}
    {"type": "fork", "titel": "...", "keuze_a": "...", "uitkomst_a": ["...", "..."], "keuze_b": "...", "uitkomst_b": "..."}
    {"type": "lijst", "items": [{"tekst": "...", "ok": true}, {"tekst": "...", "ok": false}]}
    {"type": "voor_na", "links_kop": "Before", "links": ["..."], "rechts_kop": "After", "rechts": ["..."]}
    {"type": "stappen", "stappen": ["...", "...", "..."]}             (3 of 4)
    {"type": "grafiek", "lijn": "stijgend", "notitie": "...", "x": "...", "y": "..."}
    {"type": "loop", "stappen": ["...", "...", "..."], "midden": "optioneel"}
Kleur: "kleurenset" in de spec of het argument scene (een kleurenset uit de kleurregel: navy, zwart,
blauw, groen, creme, rood, paars). Oude ondergrondnamen (servet, scherm, ...) worden navy.

Gebruik (CLI):
    python tools/instagram/render_kaart.py spec.json [--scene groen] [--uit pad.png]
"""

import argparse
import html
import json
import math
import random
import re
import sys
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

HIER = Path(__file__).resolve().parent
FONTS = (HIER / "fonts").as_uri()
TMP = HIER.parent.parent / ".tmp" / "instagram"
NEG = "#FF5A4F"

# zelfde kleurensets als de video's (render_stem_video.VIDEO_KLEUREN), hier los zodat dit script licht blijft
KLEUREN = {
    "navy":  dict(donker="#0F2547", acc="#7FA8FF", accfg="#0F2547", licht="#F5F8FC", lfg="#17345F", kaart="#17345F", rand="#24477A", grijs="#8FA3C2"),
    "zwart": dict(donker="#0A0A0A", acc="#D4F53C", accfg="#0A0A0A", licht="#F4F3EE", lfg="#0A0A0A", kaart="#1A1A1A", rand="#2A2A2A", grijs="#8A8A85"),
    "blauw": dict(donker="#1A4FDB", acc="#FFD84D", accfg="#17345F", licht="#FFFFFF", lfg="#17345F", kaart="#1F5EFF", rand="#3D74FF", grijs="#C7D6FF"),
    "groen": dict(donker="#153B2E", acc="#B6F36B", accfg="#153B2E", licht="#F2F6EE", lfg="#153B2E", kaart="#1D4A3A", rand="#2A5C49", grijs="#9DB5A8"),
    "creme": dict(donker="#2B2420", acc="#F0784A", accfg="#2B2420", licht="#F3EDE2", lfg="#2B2420", kaart="#3A312B", rand="#4A3F37", grijs="#A89A8C"),
    "rood":  dict(donker="#7E1F18", acc="#FFC9B8", accfg="#7E1F18", licht="#FFF7F3", lfg="#2A1512", kaart="#93281F", rand="#A8362C", grijs="#E4AFA6"),
    "paars": dict(donker="#2D1B5A", acc="#F59BD0", accfg="#2D1B5A", licht="#F7F4FD", lfg="#2D1B5A", kaart="#3A2670", rand="#4B3586", grijs="#B3A6D6"),
}
SCENES = list(KLEUREN)  # voor oudere aanroepen: "scene" is nu een kleurenset


def e(t):
    return html.escape(str(t or "").replace("*", ""))


def accent(t):
    """*woord* -> woord in de accentkleur."""
    stukken = re.split(r"\*([^*]+)\*", str(t or ""))
    return "".join(f'<span class="a">{html.escape(s)}</span>' if i % 2 else html.escape(s) for i, s in enumerate(stukken))


def icoon(ok):
    return f'<div class="ic {"ok" if ok else "nee"}">{"✓" if ok else "✕"}</div>'


def lijst(spec):
    items = [i for i in spec.get("items", []) if i.get("tekst")][:5]
    rijen = "".join(f'<div class="rij{"" if it.get("ok", True) else " uit"}">{icoon(it.get("ok", True))}<p>{e(it["tekst"])}</p></div>' for it in items)
    return f'<div class="kolom gap">{rijen}</div>'


def voor_na(spec):
    links = "".join(f'<li><span class="x">✕</span>{e(t)}</li>' for t in spec.get("links", [])[:4] if t)
    rechts = "".join(f'<li>{icoon(True)}{e(t)}</li>' for t in spec.get("rechts", [])[:4] if t)
    return (f'<div class="twee"><div class="kaart"><div class="lab">{e(spec.get("links_kop") or "Before")}</div><ul class="voor">{links}</ul></div>'
            f'<div class="kaart licht"><div class="lab pil">{e(spec.get("rechts_kop") or "After")}</div><ul class="na">{rechts}</ul></div></div>')


def stappen(spec):
    st = [s for s in spec.get("stappen", []) if s][:4]
    delen = []
    for i, s in enumerate(st):
        laatste = i == len(st) - 1
        delen.append(f'<div class="stap{" eind" if laatste else ""}"><div class="nr">{i + 1}</div><p>{e(s)}</p></div>')
        if not laatste:
            delen.append('<div class="pijl">↓</div>')
    return f'<div class="kolom">{"".join(delen)}</div>'


def venn(spec):
    cx1, cx2, cy, r = 330, 630, 300, 250
    svg = (f'<svg width="960" height="600" viewBox="0 0 960 600"><defs><clipPath id="vl"><circle cx="{cx1}" cy="{cy}" r="{r}"/></clipPath></defs>'
           f'<circle cx="{cx1}" cy="{cy}" r="{r}" fill="var(--licht)" fill-opacity=".10" stroke="var(--grijs)" stroke-width="4"/>'
           f'<circle cx="{cx2}" cy="{cy}" r="{r}" fill="var(--acc)" fill-opacity=".14" stroke="var(--acc)" stroke-width="4"/>'
           f'<circle cx="{cx2}" cy="{cy}" r="{r}" clip-path="url(#vl)" fill="var(--acc)" fill-opacity=".9"/></svg>')
    return (f'<div class="venn">{svg}<div class="vt" style="left:95px;width:250px">{e(spec.get("links"))}</div>'
            f'<div class="vt" style="left:615px;width:250px;color:var(--acc)">{e(spec.get("rechts"))}</div>'
            f'<div class="vmid"><span class="pijlop">↑</span><div class="pil groot">{e(spec.get("midden"))}</div></div></div>')


def fork(spec):
    ua = [u for u in spec.get("uitkomst_a", []) if u][:2]
    a = "".join(f'<div class="chip">{icoon(True)}{e(u)}</div>' for u in ua)
    return (f'<div class="kolom gap"><div class="tak"><div class="keuze licht">{e(spec.get("keuze_a"))}</div><div class="naar">→</div><div class="uitk">{a}</div></div>'
            f'<div class="of">OR</div>'
            f'<div class="tak"><div class="keuze">{e(spec.get("keuze_b"))}</div><div class="naar grijs">→</div>'
            f'<div class="uitk"><div class="chip nee">{icoon(False)}{e(spec.get("uitkomst_b"))}</div></div></div></div>')


def grafiek(spec):
    stijgend = (spec.get("lijn") or "stijgend") == "stijgend"
    w, h, x0, y0 = 860, 560, 70, 490
    ys = [430, 400, 360, 250, 90] if stijgend else [100, 140, 220, 340, 450]
    xs = [x0 + 20, 260, 420, 600, 810]
    pts = list(zip(xs, ys))
    d = f"M{pts[0][0]} {pts[0][1]} " + " ".join(f"T{x} {y}" for x, y in pts[1:])
    kx, ky = pts[2]
    svg = (f'<svg width="{w}" height="{h}" viewBox="0 0 {w} {h}">'
           f'<path d="M{x0} 40 L{x0} {y0} L{w - 20} {y0}" stroke="var(--grijs)" stroke-width="4" fill="none" stroke-linecap="round"/>'
           f'<path d="{d} L{xs[-1]} {y0} L{xs[0]} {y0} Z" fill="var(--acc)" fill-opacity=".14"/>'
           f'<path d="{d}" stroke="var(--acc)" stroke-width="10" fill="none" stroke-linecap="round"/>'
           f'<circle cx="{kx}" cy="{ky}" r="22" fill="var(--acc)" fill-opacity=".3"/><circle cx="{kx}" cy="{ky}" r="11" fill="var(--acc)"/></svg>')
    noti_left, noti_top = max(20, kx - 330), (ky - 90 if stijgend else ky + 110)
    return (f'<div class="kaart graf">{svg}<div class="noti" style="left:{noti_left}px;top:{noti_top}px">{e(spec.get("notitie"))}</div>'
            f'<div class="as y">{e(spec.get("y"))}</div><div class="as x">{e(spec.get("x"))}</div></div>')


def loop(spec):
    st = [s for s in spec.get("stappen", []) if s][:4]
    n, cx, cy, r = max(len(st), 1), 480, 330, 255
    pijlen = ""
    for i in range(n):
        a1 = -math.pi / 2 + 2 * math.pi * i / n + 0.55
        a2 = -math.pi / 2 + 2 * math.pi * (i + 1) / n - 0.55
        x1, y1, x2, y2 = cx + r * math.cos(a1), cy + r * math.sin(a1), cx + r * math.cos(a2), cy + r * math.sin(a2)
        groot = 1 if (a2 - a1) > math.pi else 0
        t = a2 + math.pi / 2
        p = [(x2 + 26 * math.cos(t + 2.5), y2 + 26 * math.sin(t + 2.5)), (x2, y2), (x2 + 26 * math.cos(t - 2.5), y2 + 26 * math.sin(t - 2.5))]
        pijlen += (f'<path d="M{x1:.1f} {y1:.1f} A{r} {r} 0 {groot} 1 {x2:.1f} {y2:.1f}" stroke="var(--acc)" stroke-width="8" fill="none" stroke-linecap="round"/>'
                   f'<path d="M{p[0][0]:.1f} {p[0][1]:.1f} L{p[1][0]:.1f} {p[1][1]:.1f} L{p[2][0]:.1f} {p[2][1]:.1f}" stroke="var(--acc)" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>')
    knopen = ""
    for i, s in enumerate(st):
        a = -math.pi / 2 + 2 * math.pi * i / n
        x, y = cx + r * math.cos(a), cy + r * math.sin(a)
        knopen += f'<div class="knoop{" licht" if i == 0 else ""}" style="left:{x - 150:.0f}px;top:{y - 48:.0f}px">{e(s)}</div>'
    mid = f'<div class="lmid">{e(spec.get("midden"))}</div>' if spec.get("midden") else ""
    return f'<div class="lus"><svg width="960" height="660" viewBox="0 0 960 660">{pijlen}</svg>{knopen}{mid}</div>'


MAKERS = {"venn": venn, "fork": fork, "lijst": lijst, "voor_na": voor_na, "stappen": stappen, "grafiek": grafiek, "loop": loop}


def css(k):
    titel_css = """
.top{position:absolute;left:70px;top:72px;font:800 26px Inter;letter-spacing:.16em;color:var(--grijs)}
h1{position:absolute;left:70px;right:70px;top:120px;font:900 var(--tg)/1.03 Inter;letter-spacing:-.045em;color:#fff}
h1 .a,.a{color:var(--acc)}
.inhoud{position:absolute;left:60px;right:60px;top:var(--it);bottom:150px;display:flex;flex-direction:column;justify-content:center}
.logo{position:absolute;left:0;right:0;bottom:52px;display:flex;justify-content:center;align-items:center;gap:12px;font:700 27px Inter;color:rgba(255,255,255,.78)}"""
    return f"""@font-face{{font-family:Inter;font-weight:100 900;src:url('{FONTS}/inter-latin.woff2')}}
*{{margin:0;padding:0;box-sizing:border-box}}
:root{{--donker:{k['donker']};--acc:{k['acc']};--accfg:{k['accfg']};--licht:{k['licht']};--lfg:{k['lfg']};--kaart:{k['kaart']};--rand:{k['rand']};--grijs:{k['grijs']};--neg:{NEG}}}
.s{{position:relative;width:1080px;height:1350px;overflow:hidden;font-family:Inter;color:#fff;
  background:radial-gradient(ellipse 90% 60% at 50% 42%,var(--kaart) 0%,var(--donker) 58%,color-mix(in srgb,var(--donker) 70%,#000) 100%)}}
{titel_css}
.kaart{{background:color-mix(in srgb,var(--kaart) 80%,#000);border:2px solid var(--rand);border-radius:34px;padding:38px 40px}}
.kaart.licht{{background:var(--licht);color:var(--lfg);border-color:transparent}}
.kolom{{display:flex;flex-direction:column}} .gap{{gap:22px}}
.lab{{font:900 26px Inter;letter-spacing:.14em;color:var(--grijs);margin-bottom:24px}}
.pil{{display:inline-block;background:var(--acc);color:var(--accfg);border-radius:40px;padding:12px 24px;letter-spacing:.12em}}
.ic{{flex:none;width:66px;height:66px;border-radius:20px;display:flex;align-items:center;justify-content:center;font:900 36px Inter}}
.ic.ok{{background:var(--acc);color:var(--accfg)}} .ic.nee{{background:var(--neg);color:#fff}}
.rij{{display:flex;align-items:center;gap:26px;padding:28px 32px;border-radius:28px;background:color-mix(in srgb,var(--kaart) 80%,#000);border:2px solid var(--rand)}}
.rij p{{font:800 40px/1.2 Inter;letter-spacing:-.01em}}
.rij.uit{{border-color:var(--neg)}} .rij.uit p{{color:var(--grijs)}}
.twee{{display:flex;gap:24px}} .twee>div{{flex:1;min-height:560px}}
ul{{list-style:none}} li{{display:flex;align-items:center;gap:18px;font:700 36px/1.25 Inter;margin-top:34px}}
.voor li{{color:var(--grijs)}} .x{{flex:none;width:44px;text-align:center;color:var(--neg);font:900 34px Inter}}
.na .ic{{width:52px;height:52px;font-size:28px;border-radius:16px}}
.stap{{display:flex;align-items:center;gap:26px;padding:28px 32px;border-radius:28px;background:color-mix(in srgb,var(--kaart) 80%,#000);border:2px solid var(--rand)}}
.stap p{{font:800 38px/1.2 Inter}}
.nr{{flex:none;width:70px;height:70px;border-radius:22px;background:var(--rand);display:flex;align-items:center;justify-content:center;font:900 36px Inter;color:var(--acc)}}
.stap.eind{{background:var(--acc);border-color:var(--acc);color:var(--accfg)}} .stap.eind .nr{{background:var(--accfg);color:var(--acc)}}
.pijl{{text-align:center;color:var(--acc);font:900 40px Inter;margin:8px 0}}
.venn{{position:relative;width:960px;height:760px}} .venn svg{{position:absolute;left:0;top:0}}
.vt{{position:absolute;top:250px;text-align:center;font:800 36px/1.2 Inter}}
.vmid{{position:absolute;left:0;right:0;top:560px;text-align:center}}
.pijlop{{display:block;color:var(--acc);font:900 44px Inter;margin-bottom:6px}}
.pil.groot{{font:900 36px/1.2 Inter;letter-spacing:-.01em;padding:20px 36px;max-width:820px}}
.tak{{display:flex;align-items:center;gap:20px}}
.keuze{{flex:none;width:340px;padding:30px 30px;border-radius:28px;font:800 36px/1.2 Inter;background:color-mix(in srgb,var(--kaart) 80%,#000);border:2px solid var(--rand)}}
.keuze.licht{{background:var(--licht);color:var(--lfg);border-color:transparent}}
.naar{{color:var(--acc);font:900 48px Inter}} .naar.grijs{{color:var(--neg)}}
.uitk{{flex:1;display:flex;flex-direction:column;gap:16px}}
.chip{{display:flex;align-items:center;gap:16px;padding:18px 20px;border-radius:22px;border:2px solid var(--acc);font:700 30px/1.2 Inter}}
.chip .ic{{width:50px;height:50px;font-size:26px;border-radius:15px}} .chip.nee{{border-color:var(--neg);color:var(--grijs)}}
.of{{text-align:center;font:900 28px Inter;letter-spacing:.2em;color:var(--grijs)}}
.graf{{position:relative;height:680px;padding:50px 40px}} .graf svg{{position:absolute;left:40px;top:60px}}
.noti{{position:absolute;max-width:400px;background:var(--licht);color:var(--lfg);border-radius:22px;padding:18px 24px;font:800 30px/1.2 Inter;box-shadow:0 20px 40px rgba(0,0,0,.3)}}
.as{{position:absolute;font:800 22px Inter;letter-spacing:.12em;color:var(--grijs);text-transform:uppercase}}
.as.y{{left:130px;top:40px}} .as.x{{right:80px;bottom:40px}}
.lus{{position:relative;width:960px;height:660px}} .lus svg{{position:absolute;left:0;top:0}}
.knoop{{position:absolute;width:300px;min-height:96px;display:flex;align-items:center;justify-content:center;text-align:center;padding:18px 22px;border-radius:26px;
  background:color-mix(in srgb,var(--kaart) 80%,#000);border:2px solid var(--rand);font:800 30px/1.2 Inter}}
.knoop.licht{{background:var(--acc);color:var(--accfg);border-color:var(--acc)}}
.lmid{{position:absolute;left:330px;top:290px;width:300px;text-align:center;font:900 38px/1.15 Inter;color:var(--acc)}}"""


def pagina(spec, kleur):
    k = KLEUREN.get(kleur, KLEUREN["navy"])
    titel = spec.get("titel") or ""
    lengte = len(titel.replace("*", ""))
    tg, it = (104, 400) if lengte <= 24 else (88, 420) if lengte <= 42 else (74, 430)
    serie = "THE FORK" if spec.get("type") == "fork" else "AUTOMATION SIMPLIFIED"
    inhoud = MAKERS[spec["type"]](spec)
    logo = ('<svg width="40" height="40" viewBox="0 0 44 44" fill="none"><rect x="19" y="6" width="6" height="32" rx="1" fill="#fff"/>'
            '<path d="M8 36 Q14 28 22 22 Q30 16 36 8" stroke="#9DBBE3" stroke-width="2.6" fill="none" stroke-linecap="round"/>'
            '<circle cx="8" cy="36" r="2.8" fill="#9DBBE3"/><circle cx="36" cy="8" r="2.8" fill="#9DBBE3"/></svg>')  # vaste merkkleuren op donker (19-11)
    return (f'<html><head><meta charset="utf-8"><style>{css(k)}</style></head><body><div class="s" style="--tg:{tg}px;--it:{it}px">'
            f'<div class="top">{serie}</div><h1>{accent(titel)}</h1><div class="inhoud">{inhoud}</div>'
            f'<div class="logo">{logo}@insightance.ai</div></div></body></html>')


def scherp(pad):
    """Op dubbele resolutie gerenderd, netjes terug naar 1080x1350: strakkere letters en lijnen."""
    Image.open(pad).resize((1080, 1350), Image.LANCZOS).save(pad, optimize=True)


def render(spec, uit, scene=None):
    kleur = spec.get("kleurenset") or scene
    if kleur not in KLEUREN:
        kleur = scene if scene in KLEUREN else "navy"
    uit.parent.mkdir(parents=True, exist_ok=True)
    tmp = uit.with_suffix(".html")
    tmp.write_text(pagina(spec, kleur), encoding="utf-8")
    with sync_playwright() as p:
        try:
            browser = p.chromium.launch(channel="chrome")
        except Exception:
            browser = p.chromium.launch()
        pg = browser.new_page(viewport={"width": 1080, "height": 1350}, device_scale_factor=2)
        pg.goto(tmp.as_uri())
        pg.evaluate("document.fonts.ready")
        pg.wait_for_timeout(200)
        pg.locator(".s").screenshot(path=str(uit))
        scherp(uit)
        browser.close()
    tmp.unlink()
    return uit


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("spec")
    ap.add_argument("--scene", choices=SCENES, help="kleurenset")
    ap.add_argument("--uit")
    args = ap.parse_args()
    spec_pad = Path(args.spec)
    uit = (Path(args.uit) if args.uit else TMP / f"{spec_pad.stem}.png").resolve()
    print(render(json.loads(spec_pad.read_text(encoding="utf-8")), uit, args.scene or random.choice(SCENES)))


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main()
