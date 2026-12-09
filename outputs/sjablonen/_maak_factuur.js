// Maakt een factuur van Insightance in de huisstijl van de algemene voorwaarden.
// Gebruik: node _maak_factuur.js <uitvoermap> [factuur.json]
// Zonder json komt er een leeg sjabloon met [invulvelden].
// Eigen adres en IBAN komen uit .env (EIGEN_*), nooit in git.
const fs = require("fs");
const path = require("path");
const {
  Document, Packer, Paragraph, TextRun, AlignmentType, Table, TableRow, TableCell,
  WidthType, BorderStyle, Footer, Header, ImageRun, TabStopType,
} = require("docx");

const UIT = process.argv[2];
const DATA = process.argv[3] ? JSON.parse(fs.readFileSync(process.argv[3], "utf8")) : {};
const ENV = process.env.ENV_PAD || path.join(__dirname, "..", "..", ".env");
const LOGO = fs.readFileSync(process.env.LOGO_PAD || path.join(__dirname, "..", "avg", "logo-kop.png"));
const LOGO_W = 1610, LOGO_H = 293;

// .env lezen (alleen EIGEN_*)
const env = {};
fs.readFileSync(ENV, "utf8").split(/\r?\n/).forEach((r) => {
  const m = r.match(/^(EIGEN_[A-Z_]+)=(.*)$/);
  if (m) env[m[1]] = m[2].replace(/^"|"$/g, "").trim();
});
const IBAN = env.EIGEN_IBAN || "[IBAN]";
const TNV = env.EIGEN_TNV || "O. Hlalouch";

const NAVY = "17345F", BLAUW = "3D6AA8", GRIJS = "6B7280", LICHT = "D5DBE5", FONT = "Calibri";
const v = (k, leeg) => (DATA[k] !== undefined && DATA[k] !== "" ? String(DATA[k]) : leeg);
const euro = (n) => "€ " + Number(n).toLocaleString("nl-NL", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const T = (text, o = {}) => new TextRun({ text, font: FONT, size: 20, ...o });
const P = (kids, o = {}) => new Paragraph({ children: Array.isArray(kids) ? kids : [T(kids)], spacing: { after: 40 }, ...o });
const LABEL = (t) => P([T(t.toUpperCase(), { size: 15, color: GRIJS, characterSpacing: 30 })], { spacing: { after: 60 } });
const geen = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const geenRand = { top: geen, bottom: geen, left: geen, right: geen, insideHorizontal: geen, insideVertical: geen };

// ---- kop: zelfde stijl A als AV/VO
const kop = new Header({ children: [new Paragraph({
  children: [T("FACTUUR", { size: 15, color: GRIJS, characterSpacing: 30 }), new TextRun("\t"),
    new ImageRun({ type: "png", data: LOGO, transformation: { width: 150, height: Math.round(150 * LOGO_H / LOGO_W) } })],
  tabStops: [{ type: TabStopType.RIGHT, position: 9026 }],
  border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: LICHT, space: 10 } },
  spacing: { after: 480 },
})] });

const voet = new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [
  T("Insightance  |  KvK 42220238  |  Btw-id NL005595038B50  |  info@insightance.ai", { size: 16, color: GRIJS }),
] })] });

// ---- titel
const titel = [
  new Paragraph({ children: [T("Factuur", { size: 40, bold: true, color: NAVY })], spacing: { before: 120, after: 60 } }),
  new Paragraph({ alignment: AlignmentType.RIGHT, children: [T("Insightance, AI-automatisering voor het MKB", { size: 18, color: GRIJS })],
    border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: NAVY, space: 8 } }, spacing: { after: 360 } }),
];

// ---- twee kolommen: klant links, Insightance rechts
const kolom = (titelTekst, regels, breedte) => new TableCell({
  width: { size: breedte, type: WidthType.DXA }, borders: geenRand,
  children: [LABEL(titelTekst), ...regels.map((r, i) => P([T(r, i === 0 ? { bold: true, size: 21 } : {})]))],
});
const partijen = new Table({
  width: { size: 9026, type: WidthType.DXA }, columnWidths: [4513, 4513], borders: geenRand,
  rows: [new TableRow({ children: [
    kolom("Factuur aan", [
      v("klant", "[Bedrijfsnaam klant]"),
      v("t_a_v", "t.a.v. [naam contactpersoon]"),
      v("klant_adres", "[Straat en huisnummer]"),
      v("klant_postcode", "[Postcode en plaats]"),
    ], 4513),
    kolom("Van", [
      "Insightance",
      "Oussama Hlalouch",
      env.EIGEN_ADRES || "[Eigen adres]",
      env.EIGEN_POSTCODE_PLAATS || "[Postcode en plaats]",
      "KvK 42220238",
      "Btw-id NL005595038B50",
    ], 4513),
  ] })],
});

// ---- factuurgegevens als nette rij
const gegeven = (label, waarde) => new TableCell({
  width: { size: 2256, type: WidthType.DXA }, borders: geenRand,
  children: [LABEL(label), P([T(waarde, { bold: true })])],
});
const gegevens = new Table({
  width: { size: 9026, type: WidthType.DXA }, columnWidths: [2256, 2256, 2257, 2257], borders: geenRand,
  rows: [new TableRow({ children: [
    gegeven("Factuurdatum", v("datum", "[datum]")),
    gegeven("Vervaldatum", v("vervaldatum", "[datum + 14 dagen]")),
    gegeven("Factuurnummer", v("nummer", "[2027-001]")),
    gegeven("Uw referentie", v("referentie", "[voorstel / ordernr.]")),
  ] })],
});

// ---- regels
const regels = DATA.regels && DATA.regels.length ? DATA.regels : [
  { omschrijving: "[Omschrijving, bijv. Bouw automatisering klantherinneringen, 50% bij akkoord]", bedrag: null },
  { omschrijving: "[Eventuele tweede regel, bijv. Onderhoud februari 2027]", bedrag: null },
];
const lijnOnder = { style: BorderStyle.SINGLE, size: 4, color: LICHT };
const cel = (kids, breedte, o = {}) => new TableCell({
  width: { size: breedte, type: WidthType.DXA },
  borders: { top: geen, left: geen, right: geen, bottom: o.rand || lijnOnder },
  margins: { top: 100, bottom: 100, left: 0, right: 0 },
  shading: o.vul ? { type: "clear", color: "auto", fill: o.vul } : undefined,
  children: kids,
});
const B = [7026, 2000];
const kopRij = new TableRow({ tableHeader: true, children: [
  cel([P([T("OMSCHRIJVING", { size: 15, color: "FFFFFF", characterSpacing: 30, bold: true })], { indent: { left: 120 } })], B[0], { vul: NAVY, rand: geen }),
  cel([P([T("BEDRAG", { size: 15, color: "FFFFFF", characterSpacing: 30, bold: true })], { alignment: AlignmentType.RIGHT, indent: { right: 120 } })], B[1], { vul: NAVY, rand: geen }),
] });
const regelRijen = regels.map((r) => new TableRow({ children: [
  cel([P(r.omschrijving, { indent: { left: 120 } })], B[0]),
  cel([P(r.bedrag === null || r.bedrag === undefined ? "€ [bedrag]" : euro(r.bedrag), { alignment: AlignmentType.RIGHT, indent: { right: 120 } })], B[1]),
] }));
const totaal = regels.every((r) => typeof r.bedrag === "number") ? euro(regels.reduce((s, r) => s + r.bedrag, 0)) : "€ [totaal]";
const totaalRij = new TableRow({ children: [
  cel([P([T("Totaal", { bold: true, color: NAVY, size: 22 })], { alignment: AlignmentType.RIGHT })], B[0], { rand: { style: BorderStyle.SINGLE, size: 12, color: NAVY } }),
  cel([P([T(totaal, { bold: true, color: NAVY, size: 22 })], { alignment: AlignmentType.RIGHT, indent: { right: 120 } })], B[1], { rand: { style: BorderStyle.SINGLE, size: 12, color: NAVY } }),
] });
const tabel = new Table({ width: { size: 9026, type: WidthType.DXA }, columnWidths: B, rows: [kopRij, ...regelRijen, totaalRij] });

// ---- betaalschema (bij betaling in termijnen, bijv. 50% bij akkoord / 50% na oplevering)
// json: "termijn": {"totaal": 1500, "nu": "50% bij akkoord", "later": "50% na oplevering en acceptatie", "later_bedrag": 750}
// Zonder json (sjabloon) komt er een blok met invulvelden; met json zonder "termijn" geen blok.
const TERM = DATA.termijn || (Object.keys(DATA).length ? null : { totaal: null, nu: "50% bij akkoord", later: "50% na oplevering en acceptatie", later_bedrag: null });
const schemaRij = (label, bedrag, o = {}) => new TableRow({ children: [
  new TableCell({ width: { size: 7026, type: WidthType.DXA }, borders: geenRand, margins: { top: 40, bottom: 40, left: 0, right: 0 },
    children: [P([T(label, o)], { alignment: AlignmentType.RIGHT })] }),
  new TableCell({ width: { size: 2000, type: WidthType.DXA }, borders: geenRand, margins: { top: 40, bottom: 40, left: 0, right: 0 },
    children: [P([T(bedrag, o)], { alignment: AlignmentType.RIGHT, indent: { right: 120 } })] }),
] });
const bedr = (n, leeg) => (typeof n === "number" ? euro(n) : leeg);
const schema = TERM ? [
  P([T("BETAALSCHEMA", { size: 15, color: GRIJS, characterSpacing: 30 })], { alignment: AlignmentType.RIGHT, spacing: { before: 120, after: 60 } }),
  new Table({ width: { size: 9026, type: WidthType.DXA }, columnWidths: [7026, 2000], borders: geenRand, rows: [
    schemaRij("Totale prijs", bedr(TERM.totaal, "€ [totaal]"), { color: GRIJS }),
    schemaRij("Deze factuur (" + TERM.nu + ")", totaal, { bold: true, color: NAVY }),
    schemaRij("Nog te voldoen (" + TERM.later + ")", bedr(TERM.later_bedrag, "€ [restant]"), { color: GRIJS }),
  ] }),
  P([T("Voor het restant ontvangt u na de oplevering een aparte factuur.", { size: 18, color: GRIJS, italics: true })], { alignment: AlignmentType.RIGHT, spacing: { before: 40, after: 0 } }),
] : [];

// ---- btw en betalen
const kor = P([T("Vrijgesteld van btw op grond van de kleineondernemersregeling.", { italics: true, color: GRIJS, size: 18 })],
  { alignment: AlignmentType.RIGHT, spacing: { before: 120, after: 480 } });
const betaal = new Table({
  width: { size: 9026, type: WidthType.DXA }, columnWidths: [9026],
  rows: [new TableRow({ children: [new TableCell({
    width: { size: 9026, type: WidthType.DXA },
    borders: { top: geen, bottom: geen, right: geen, left: { style: BorderStyle.SINGLE, size: 24, color: BLAUW } },
    shading: { type: "clear", color: "auto", fill: "F3F6FA" },
    margins: { top: 160, bottom: 160, left: 240, right: 240 },
    children: [
      LABEL("Betalen"),
      P([T("Graag het totaalbedrag binnen 14 dagen overmaken op "), T(IBAN, { bold: true }), T(" t.n.v. " + TNV + ", onder vermelding van factuurnummer "), T(v("nummer", "[2027-001]"), { bold: true }), T(".")]),
      P([T("Vragen over deze factuur? Mail naar info@insightance.ai.", { color: GRIJS, size: 18 })], { spacing: { before: 80 } }),
    ],
  })] })],
});

const doc = new Document({
  creator: "Insightance", title: "Factuur Insightance",
  styles: { default: { document: { run: { font: FONT, size: 20 }, paragraph: { spacing: { after: 40, line: 276 } } } } },
  sections: [{
    properties: { page: { margin: { top: 1300, bottom: 1100, left: 1440, right: 1440 } } },
    headers: { default: kop }, footers: { default: voet },
    children: [...titel, partijen, P("", { spacing: { after: 280 } }), gegevens, P("", { spacing: { after: 360 } }), tabel, ...schema, kor, betaal],
  }],
});

const naam = DATA.nummer ? `Factuur ${DATA.nummer} ${DATA.klant || ""}`.trim() : "Factuur Insightance (sjabloon)";
Packer.toBuffer(doc).then((b) => { fs.writeFileSync(path.join(UIT, naam + ".docx"), b); console.log("klaar: " + naam); });
