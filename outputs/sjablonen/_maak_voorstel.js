// Maakt een voorstel (offerte) van Insightance in de huisstijl van de AV, VO en factuur.
// Gebruik: node _maak_voorstel.js <uitvoermap> [voorstel.json]
// Zonder json komt er een leeg sjabloon met [invulvelden].
// Ingevulde voorstellen horen in het klantenbestand, nooit in git.
const fs = require("fs");
const path = require("path");
const {
  Document, Packer, Paragraph, TextRun, AlignmentType, Table, TableRow, TableCell,
  WidthType, BorderStyle, Footer, Header, ImageRun, TabStopType, LevelFormat, PageNumber,
} = require("docx");

const UIT = process.argv[2];
const DATA = process.argv[3] ? JSON.parse(fs.readFileSync(process.argv[3], "utf8")) : {};
const LOGO = fs.readFileSync(process.env.LOGO_PAD || path.join(__dirname, "..", "avg", "logo-kop.png"));
const LOGO_W = 1610, LOGO_H = 293;

const NAVY = "17345F", BLAUW = "3D6AA8", GRIJS = "6B7280", LICHT = "D5DBE5", ZACHT = "F3F6FA", FONT = "Calibri";
const W = 9026;
const v = (k, leeg) => (DATA[k] !== undefined && DATA[k] !== "" ? String(DATA[k]) : leeg);
const lijst = (k, leeg) => (Array.isArray(DATA[k]) && DATA[k].length ? DATA[k] : leeg);
const euro = (n) => "€ " + Number(n).toLocaleString("nl-NL", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const bedrag = (k, leeg) => (typeof DATA[k] === "number" ? euro(DATA[k]) : leeg);

// **vet** in tekst ondersteunen
const T = (text, o = {}) => new TextRun({ text, font: FONT, size: 21, ...o });
const runs = (s, o = {}) => s.split(/(\*\*[^*]+\*\*)/).filter(Boolean).map((d) =>
  d.startsWith("**") ? T(d.slice(2, -2), { ...o, bold: true }) : T(d, o));
const P = (kids, o = {}) => new Paragraph({ children: typeof kids === "string" ? runs(kids) : kids, spacing: { after: 100 }, ...o });
const B = (s) => new Paragraph({ children: runs(s), numbering: { reference: "bol", level: 0 }, spacing: { after: 60 } });
const LABEL = (t, o = {}) => P([T(t.toUpperCase(), { size: 15, color: GRIJS, characterSpacing: 30 })], { spacing: { after: 60 }, ...o });
const PK = (kids, o = {}) => P(kids, { ...o, keepNext: true });
const KLEIN = (s, o = {}) => P([T(s, { size: 18, color: GRIJS, italics: true })], o);
let nr = 0;
const H = (t, nieuw) => new Paragraph({ pageBreakBefore: !!nieuw,
  children: [T(String(++nr) + "   ", { bold: true, color: BLAUW, size: 26 }), T(t, { bold: true, color: NAVY, size: 26 })],
  spacing: { before: 360, after: 140 }, keepNext: true,
  border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: LICHT, space: 6 } },
});
const geen = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const geenRand = { top: geen, bottom: geen, left: geen, right: geen, insideHorizontal: geen, insideVertical: geen };
const lijnOnder = { style: BorderStyle.SINGLE, size: 4, color: LICHT };

// ---- kop en voet: stijl A
const kop = new Header({ children: [new Paragraph({
  children: [T("VOORSTEL", { size: 15, color: GRIJS, characterSpacing: 30 }), new TextRun("\t"),
    new ImageRun({ type: "png", data: LOGO, transformation: { width: 150, height: Math.round(150 * LOGO_H / LOGO_W) } })],
  tabStops: [{ type: TabStopType.RIGHT, position: W }],
  border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: LICHT, space: 10 } },
  spacing: { after: 480 },
})] });
const voet = new Footer({ children: [new Paragraph({ tabStops: [{ type: TabStopType.CENTER, position: W / 2 }, { type: TabStopType.RIGHT, position: W }], children: [
  T("	Insightance  |  KvK 42220238  |  info@insightance.ai	pagina ", { size: 16, color: GRIJS }),
  new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 16, color: GRIJS }),
] })] });

// ---- titel
const titel = [
  new Paragraph({ children: [T("Voorstel", { size: 40, bold: true, color: NAVY })], spacing: { before: 120, after: 40 } }),
  new Paragraph({ children: [T(v("titel", "[Korte titel, bijv. Automatisch stukken opvragen bij klanten]"), { size: 26, color: BLAUW })], spacing: { after: 60 } }),
  new Paragraph({ alignment: AlignmentType.RIGHT, children: [T("Insightance, AI-automatisering voor het MKB", { size: 18, color: GRIJS })],
    border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: NAVY, space: 8 } }, spacing: { after: 360 } }),
];

// ---- partijen
const kolom = (titelTekst, regels, breedte) => new TableCell({
  width: { size: breedte, type: WidthType.DXA }, borders: geenRand,
  children: [LABEL(titelTekst), ...regels.map((r, i) => P([T(r, i === 0 ? { bold: true } : {})], { spacing: { after: 30 } }))],
});
const partijen = new Table({
  width: { size: W, type: WidthType.DXA }, columnWidths: [4513, 4513], borders: geenRand,
  rows: [new TableRow({ children: [
    kolom("Voorstel voor", [v("klant", "[Bedrijfsnaam klant]"), v("t_a_v", "t.a.v. [naam contactpersoon]")], 4513),
    kolom("Van", ["Insightance", "Oussama Hlalouch", "info@insightance.ai"], 4513),
  ] })],
});
const gegeven = (label, waarde) => new TableCell({
  width: { size: 2256, type: WidthType.DXA }, borders: geenRand,
  children: [LABEL(label), P([T(waarde, { bold: true })])],
});
const VORM = DATA.vorm; // "onderhoud" | "overdracht" | undefined (sjabloon)
const gegevens = new Table({
  width: { size: W, type: WidthType.DXA }, columnWidths: [2256, 2256, 2257, 2257], borders: geenRand,
  rows: [new TableRow({ children: [
    gegeven("Datum", v("datum", "[datum]")),
    gegeven("Geldig tot", v("geldig_tot", "[datum + 30 dagen]")),
    gegeven("Voorstelnummer", v("nummer", "[2027-001]")),
    gegeven("Vorm", VORM === "overdracht" ? "Overdracht" : VORM === "onderhoud" ? "Met onderhoud" : "[Met onderhoud / Overdracht]"),
  ] })],
});

// ---- 1 Uw situatie
const situatie = [
  H("Uw situatie"),
  ...lijst("situatie", [
    "[Beschrijf in 2 of 3 zinnen hoe het nu gaat, in de woorden van de klant uit het gesprek. Bijv.: Elk kwartaal vraagt u bij ruim 80 klanten bonnen en afschriften op. Dat gaat per mail en telefoon, en een groot deel komt pas na twee of drie keer vragen binnen.]",
  ]).map((s) => P(s)),
  ...(DATA.kost_nu || !Object.keys(DATA).length ? [P("**Wat het nu kost:** " + v("kost_nu", "[bijv. ±6 uur per week aan nabellen en mailen]"))] : []),
];

// ---- 2 De oplossing
const oplossing = [
  H("De oplossing"),
  P(v("oplossing", "[Eén zin wat de automatisering doet. Bijv.: Een automatisering die zelf de juiste stukken opvraagt, herinneringen stuurt en bijhoudt wat binnen is.]")),
  LABEL("Wat de automatisering doet", { spacing: { before: 120, after: 60 } }),
  ...lijst("doet", ["[Stap 1, bijv. stuurt op een vaste datum elke klant een persoonlijk verzoek]", "[Stap 2]", "[Stap 3]"]).map(B),
  ...(lijst("niet", null) || !Object.keys(DATA).length ? [
    LABEL("Niet in dit voorstel", { spacing: { before: 160, after: 60 } }),
    ...lijst("niet", ["[Wat er bewust niet in zit, bijv. koppeling met het boekhoudpakket]"]).map(B),
    KLEIN("Wilt u later iets toevoegen, dan bespreken we dat eerst en krijgt u vooraf een prijs (meerwerk)."),
  ] : []),
];

// ---- 3 Vorm
const vormKaart = (kopTekst, tekst, gekozen) => new TableCell({
  width: { size: 4413, type: WidthType.DXA },
  borders: { top: geen, bottom: geen, right: geen, left: { style: BorderStyle.SINGLE, size: 24, color: gekozen ? BLAUW : LICHT } },
  shading: { type: "clear", color: "auto", fill: gekozen ? ZACHT : "FFFFFF" },
  margins: { top: 140, bottom: 140, left: 220, right: 200 },
  children: [P([T(kopTekst, { bold: true, color: NAVY })]), P([T(tekst, { size: 19 })], { spacing: { after: 0 } })],
});
const ONDERHOUD_TXT = "De automatisering draait op de beveiligde server van Insightance. Insightance houdt haar draaiend en up-to-date, en lost storingen op. U heeft er geen omkijken naar.";
const OVERDRACHT_TXT = "Insightance bouwt de automatisering en zet haar op uw eigen server of computer. Daarna beheert u haar zelf. Hulp na de overdracht is meerwerk.";
const vorm = [
  H("Vorm"),
  ...(VORM ? [new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: [W], rows: [new TableRow({ cantSplit: true, children: [
      VORM === "overdracht" ? vormKaart("Overdracht", OVERDRACHT_TXT, true) : vormKaart("Met onderhoud", ONDERHOUD_TXT, true),
    ] })] })]
    : [KLEIN("[Kies één vorm en laat de andere weg.]"),
      new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: [4413, 200, 4413], rows: [new TableRow({ cantSplit: true, children: [
        vormKaart("Met onderhoud (aanbevolen)", ONDERHOUD_TXT, true),
        new TableCell({ width: { size: 200, type: WidthType.DXA }, borders: geenRand, children: [P("")] }),
        vormKaart("Overdracht", OVERDRACHT_TXT, false),
      ] })] })]),
];

// ---- 4 Planning
const PL = [2400, 4626, 2000];
const plCel = (tekst, breedte, o = {}) => new TableCell({
  width: { size: breedte, type: WidthType.DXA },
  borders: { top: geen, left: geen, right: geen, bottom: o.kop ? geen : lijnOnder },
  shading: o.kop ? { type: "clear", color: "auto", fill: NAVY } : undefined,
  margins: { top: 90, bottom: 90, left: 120, right: 120 },
  children: [P(o.kop ? [T(tekst, { size: 15, color: "FFFFFF", characterSpacing: 30, bold: true })] : runs(tekst, o.vet ? { bold: true } : {}), { spacing: { after: 0 } })],
});
const planRegels = lijst("planning", [
  ["Intake", "We lopen samen alles door en u levert de toegang en gegevens aan.", "[week 1]"],
  ["Bouwen", "Insightance bouwt de automatisering en houdt u op de hoogte.", "[week 2-3]"],
  ["Testen", "U test 7 werkdagen en meldt wat niet goed gaat. Dat lost Insightance kosteloos op.", "[week 4]"],
  ["Live", "De automatisering draait voor uw gewone werk.", "[datum]"],
]);
const planning = [
  H("Planning"),
  new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: PL, rows: [
    new TableRow({ tableHeader: true, children: [plCel("STAP", PL[0], { kop: 1 }), plCel("WAT", PL[1], { kop: 1 }), plCel("WANNEER", PL[2], { kop: 1 })] }),
    ...planRegels.map((r) => new TableRow({ cantSplit: true, children: [plCel(r[0], PL[0], { vet: 1 }), plCel(r[1], PL[1]), plCel(r[2], PL[2])] })),
  ] }),
  KLEIN("De planning gaat uit van tijdige aanlevering van wat in stap 6 staat.", { spacing: { before: 80 } }),
];

// ---- 5 Investering
const INV = [6526, 2500];
const invRij = (wat, toelichting, prijs, o = {}) => new TableRow({ cantSplit: true, children: [
  new TableCell({ width: { size: INV[0], type: WidthType.DXA }, borders: { top: geen, left: geen, right: geen, bottom: lijnOnder },
    margins: { top: 110, bottom: 110, left: 120, right: 120 },
    children: [P([T(wat, { bold: true, color: NAVY })], { spacing: { after: 20 } }), P([T(toelichting, { size: 18, color: GRIJS })], { spacing: { after: 0 } })] }),
  new TableCell({ width: { size: INV[1], type: WidthType.DXA }, borders: { top: geen, left: geen, right: geen, bottom: lijnOnder },
    margins: { top: 110, bottom: 110, left: 120, right: 120 },
    children: [P([T(prijs, { bold: true, size: 24, color: NAVY })], { alignment: AlignmentType.RIGHT, spacing: { after: 0 } })] }),
] });
const metOnderhoud = VORM !== "overdracht";
const investering = [
  H("Investering"),
  new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: INV, rows: [
    invRij("Bouwen (eenmalig)", "50% bij akkoord, 50% na oplevering en acceptatie", bedrag("prijs_bouw", "€ [bedrag]")),
    ...(metOnderhoud ? [invRij("Onderhoud per maand", "Eerste maand gratis, daarna maandelijks opzegbaar met een opzegtermijn van 1 maand" + (VORM ? "" : " (alleen bij Met onderhoud)"), bedrag("prijs_maand", "€ [bedrag]"))] : []),
    invRij("Meerwerk", "Alleen na uw akkoord vooraf, met een prijsindicatie", bedrag("uurtarief", "€ [bedrag]") + " p/u"),
  ] }),
  ...(metOnderhoud ? [
    LABEL("In het maandbedrag zit", { spacing: { before: 200, after: 60 } }),
    B("hosting op de beveiligde server van Insightance;"),
    B("AI-gebruik tot " + bedrag("ai_tegoed", "€ [bedrag]") + " per maand (ruim genoeg voor normaal gebruik);"),
    B("beveiligingsupdates en technische updates;"),
    B("storingen: binnen één werkdag opgepakt;"),
    B("kleine aanpassingen tot 1 uur per maand, bijvoorbeeld een tekst in een mail wijzigen."),
  ] : []),
  KLEIN(v("btw_zin", "Insightance valt onder de kleineondernemersregeling: er komt geen btw bij deze bedragen."), { spacing: { before: 160 } }),
];

// ---- 6 Wat ik van u nodig heb
const nodig = [
  H("Wat Insightance van u nodig heeft"),
  ...lijst("nodig", ["[bijv. toegang tot het e-mailadres waarmee u klanten mailt]", "[bijv. de lijst met klanten en hun contactgegevens]"]).map(B),
  B("een vast aanspreekpunt voor vragen tijdens het bouwen en testen."),
];

// ---- 7 Akkoord
const VO = DATA.verwerkersovereenkomst;
const tekenCel = (label) => new TableCell({
  width: { size: 2800, type: WidthType.DXA },
  borders: { top: geen, left: geen, right: geen, bottom: { style: BorderStyle.SINGLE, size: 4, color: GRIJS } },
  margins: { top: 0, bottom: 60, left: 0, right: 200 },
  children: [LABEL(label, { keepNext: true }), P("", { spacing: { after: 380 } })],
});
const tussen = () => new TableCell({ width: { size: 313, type: WidthType.DXA }, borders: geenRand, children: [P("")] });
const akkoord = [
  H("Akkoord"),
  PK("Op dit voorstel en de opdracht zijn de algemene voorwaarden van Insightance van toepassing. Die zijn bij dit voorstel gevoegd."),
  ...(VO === true ? [PK("Omdat de automatisering met persoonsgegevens werkt, hoort er ook een verwerkersovereenkomst bij. Die is eveneens bijgevoegd.")]
    : VO === false ? [] : [KLEIN("[Werkt de automatisering met echte persoonsgegevens? Zet dan hier: Omdat de automatisering met persoonsgegevens werkt, hoort er ook een verwerkersovereenkomst bij. Die is eveneens bijgevoegd.]", { keepNext: true })]),
  PK("Dit voorstel is geldig tot " + v("geldig_tot", "[datum + 30 dagen]") + "."),
  new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: [W], rows: [new TableRow({ children: [new TableCell({
    width: { size: W, type: WidthType.DXA },
    borders: { top: geen, bottom: geen, right: geen, left: { style: BorderStyle.SINGLE, size: 24, color: BLAUW } },
    shading: { type: "clear", color: "auto", fill: ZACHT },
    margins: { top: 160, bottom: 160, left: 240, right: 240 },
    children: [
      P([T("Akkoord? Een reply met ‘akkoord’ naar ", { bold: true, color: NAVY }), T("info@insightance.ai", { bold: true, color: BLAUW }), T(" is voldoende.", { bold: true, color: NAVY })], { spacing: { after: 40 }, keepNext: true }),
      P([T("Daarna ontvangt u de eerste factuur (50%) en plannen we de intake.", { size: 19, color: GRIJS })], { spacing: { after: 0 }, keepNext: true }),
    ],
  })] })] }),
  P("", { spacing: { after: 240 }, keepNext: true }),
  LABEL("Liever ondertekenen? Voor akkoord:", { keepNext: true }),
  new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: [2800, 313, 2800, 313, 2800], borders: geenRand, rows: [new TableRow({ children: [
    tekenCel("Naam"), tussen(), tekenCel("Datum"), tussen(), tekenCel("Handtekening"),
  ] })] }),
];

const doc = new Document({
  creator: "Insightance", title: "Voorstel Insightance",
  numbering: { config: [{ reference: "bol", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT,
    style: { paragraph: { indent: { left: 400, hanging: 260 } }, run: { color: BLAUW } } }] }] },
  styles: { default: { document: { run: { font: FONT, size: 21 }, paragraph: { spacing: { after: 100, line: 276 } } } } },
  sections: [{
    properties: { page: { margin: { top: 1300, bottom: 1100, left: 1440, right: 1440 } } },
    headers: { default: kop }, footers: { default: voet },
    children: [...titel, partijen, P("", { spacing: { after: 200 } }), gegevens,
      ...situatie, ...oplossing, ...vorm, ...planning, ...investering, ...nodig, ...akkoord],
  }],
});

const naam = DATA.nummer ? `Voorstel ${DATA.nummer} ${DATA.klant || ""}`.trim() : "Voorstel Insightance (sjabloon)";
Packer.toBuffer(doc).then((b) => { fs.writeFileSync(path.join(UIT, naam + ".docx"), b); console.log("klaar: " + naam); });
