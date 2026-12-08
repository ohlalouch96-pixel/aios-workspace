// Maakt de verwerkersovereenkomst (met bijlagen) en de invul-uitleg voor Insightance.
const fs = require("fs");
const path = require("path");
const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Table, TableRow, TableCell,
  WidthType, ShadingType, BorderStyle, LevelFormat, PageBreak, Footer, PageNumber, Header, ImageRun,
} = require("docx");

const UIT = process.argv[2];
const NAVY = "17345F";
const FONT = "Calibri";

const styles = {
  default: { document: { run: { font: FONT, size: 22 }, paragraph: { spacing: { after: 120, line: 276 } } } },
  paragraphStyles: [
    { id: "Title", name: "Title", basedOn: "Normal", next: "Normal", run: { font: FONT, size: 40, bold: true, color: NAVY }, paragraph: { spacing: { before: 0, after: 120 }, keepNext: true } },
    { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 30, bold: true, color: NAVY }, paragraph: { spacing: { before: 360, after: 160 }, keepNext: true, outlineLevel: 0 } },
    { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 24, bold: true, color: NAVY }, paragraph: { spacing: { before: 240, after: 80 }, keepNext: true, outlineLevel: 1 } },
  ],
};
const numbering = {
  config: [
    { reference: "bol", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 270 } } } }] },
  ],
};

// ---- helpers
const runs = (t) => {
  // **vet** ondersteuning
  const delen = t.split(/(\*\*[^*]+\*\*)/g).filter(Boolean);
  return delen.map((d) => d.startsWith("**") ? new TextRun({ text: d.slice(2, -2), bold: true }) : new TextRun(d));
};
const P = (t, opt = {}) => new Paragraph({ children: runs(t), ...opt });
const H1 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(t)] });
const H2 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(t)] });
const B = (t) => new Paragraph({ numbering: { reference: "bol", level: 0 }, children: runs(t), spacing: { after: 60 } });
// genummerd lid: "3.2  tekst"
const L = (nr, t) => new Paragraph({ children: [new TextRun({ text: nr + "\t", bold: true }), ...runs(t)], indent: { left: 567, hanging: 567 }, tabStops: [{ type: "left", position: 567 }] });
const PB = () => new Paragraph({ children: [new PageBreak()] });
const KADER = (t) => new Table({
  width: { size: 9026, type: WidthType.DXA }, columnWidths: [9026],
  rows: [new TableRow({ children: [new TableCell({
    width: { size: 9026, type: WidthType.DXA },
    shading: { type: ShadingType.CLEAR, fill: "EEF3FC", color: "auto" },
    margins: { top: 120, bottom: 120, left: 180, right: 180 },
    borders: { top: { style: BorderStyle.SINGLE, size: 6, color: "1D4ED8" }, bottom: { style: BorderStyle.SINGLE, size: 6, color: "1D4ED8" }, left: { style: BorderStyle.SINGLE, size: 6, color: "1D4ED8" }, right: { style: BorderStyle.SINGLE, size: 6, color: "1D4ED8" } },
    children: (Array.isArray(t) ? t : [t]).map((x) => P(x, { spacing: { after: 60 } })),
  })] })],
});
const rand = { style: BorderStyle.SINGLE, size: 4, color: "BFC8D6" };
const randen = { top: rand, bottom: rand, left: rand, right: rand };
// tabel met kop; kolombreedtes in DXA (som 9026)
const TABEL = (kop, rijen, breed) => new Table({
  width: { size: 9026, type: WidthType.DXA }, columnWidths: breed,
  rows: [
    new TableRow({ tableHeader: true, children: kop.map((k, i) => new TableCell({
      width: { size: breed[i], type: WidthType.DXA }, borders: randen,
      shading: { type: ShadingType.CLEAR, fill: NAVY, color: "auto" }, margins: { top: 80, bottom: 80, left: 120, right: 120 },
      children: [new Paragraph({ children: [new TextRun({ text: k, bold: true, color: "FFFFFF" })], spacing: { after: 0 } })],
    })) }),
    ...rijen.map((r) => new TableRow({ cantSplit: true, children: r.map((c, i) => new TableCell({
      width: { size: breed[i], type: WidthType.DXA }, borders: randen, margins: { top: 80, bottom: 80, left: 120, right: 120 },
      children: String(c).split("|").map((x) => P(x, { spacing: { after: 40 } })),
    })) })),
  ],
});
const LOGO_W = 1173, LOGO_H = 184;
const LOGO = fs.readFileSync(path.join(__dirname, "logo-kop.png"));
const kop = (titel) => new Header({ children: [new Paragraph({
  children: [new ImageRun({ type: "png", data: LOGO, transformation: { width: 175, height: Math.round(175 * LOGO_H / LOGO_W) } }),
    new TextRun({ text: "	" + titel, size: 16, color: "6B7280" })],
  tabStops: [{ type: "right", position: 9026 }],
  border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: NAVY, space: 6 } },
  spacing: { after: 240 },
})] });
const IN = "";
// Nette ondertekening: twee kolommen zonder rasters, met invullijnen
const lijn = { style: BorderStyle.SINGLE, size: 4, color: "9AA6B8" };
const geen = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const VELD = (label, waarde, hoog) => [
  new Paragraph({ children: [new TextRun({ text: label.toUpperCase(), size: 15, color: "6B7280", characterSpacing: 20 })], spacing: { before: 200, after: 40 } }),
  new Paragraph({ children: [new TextRun({ text: waarde || "", size: 22 })], border: { bottom: lijn }, spacing: { after: 0, before: hoog ? hoog : 0 } }),
];
const KOLOM = (titel, v) => new TableCell({
  width: { size: 4313, type: WidthType.DXA },
  borders: { top: { style: BorderStyle.SINGLE, size: 18, color: NAVY }, bottom: geen, left: geen, right: geen },
  margins: { top: 160, bottom: 0, left: 0, right: 0 },
  children: [
    new Paragraph({ children: [new TextRun({ text: titel, bold: true, color: NAVY, size: 24 })], spacing: { after: 40 } }),
    ...VELD("Naam", v.naam), ...VELD("Functie", v.functie), ...VELD("Plaats", v.plaats), ...VELD("Datum", ""), ...VELD("Handtekening", "", 1000),
  ],
});
const PKOLOM = (titel, rol, v) => new TableCell({
  width: { size: 4313, type: WidthType.DXA },
  borders: { top: { style: BorderStyle.SINGLE, size: 18, color: NAVY }, bottom: geen, left: geen, right: geen },
  margins: { top: 160, bottom: 0, left: 0, right: 0 },
  children: [
    new Paragraph({ children: [new TextRun({ text: titel, bold: true, color: NAVY, size: 24 })], spacing: { after: 0 } }),
    new Paragraph({ children: [new TextRun({ text: rol, italics: true, color: "6B7280", size: 18 })], spacing: { after: 40 } }),
    ...VELD("Bedrijfsnaam", v.naam), ...VELD("KvK-nummer", v.kvk), ...VELD("Adres", v.adres), ...VELD("Vertegenwoordigd door", v.door), ...VELD("E-mail", v.mail),
  ],
});
const PARTIJEN = () => new Table({
  width: { size: 9026, type: WidthType.DXA }, columnWidths: [4313, 400, 4313],
  borders: { top: geen, bottom: geen, left: geen, right: geen, insideHorizontal: geen, insideVertical: geen },
  rows: [new TableRow({ cantSplit: true, children: [
    PKOLOM("De Klant", "verwerkingsverantwoordelijke", {}),
    new TableCell({ width: { size: 400, type: WidthType.DXA }, borders: { top: geen, bottom: geen, left: geen, right: geen }, children: [new Paragraph("")] }),
    PKOLOM("Insightance", "verwerker", { naam: "Insightance (eenmanszaak)", kvk: "42220238", adres: "Amsterdam", door: "Oussama Hlalouch, eigenaar", mail: "oussama@insightance.ai" }),
  ] })],
});
const TEKENVAK = () => new Table({
  width: { size: 9026, type: WidthType.DXA }, columnWidths: [4313, 400, 4313],
  borders: { top: geen, bottom: geen, left: geen, right: geen, insideHorizontal: geen, insideVertical: geen },
  rows: [new TableRow({ cantSplit: true, children: [
    KOLOM("Namens de Klant", {}),
    new TableCell({ width: { size: 400, type: WidthType.DXA }, borders: { top: geen, bottom: geen, left: geen, right: geen }, children: [new Paragraph("")] }),
    KOLOM("Namens Insightance", { naam: "Oussama Hlalouch", functie: "Eigenaar", plaats: "Amsterdam" }),
  ] })],
});
const voet = () => new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [
  new TextRun({ text: "Verwerkersovereenkomst Insightance, versie december 2026  |  pagina ", size: 16, color: "6B7280" }),
  new TextRun({ children: [PageNumber.CURRENT], size: 16, color: "6B7280" }),
] })] });

// ================= DEEL A: CONTRACT =================
const contract = [
  new Paragraph({ style: "Title", children: [new TextRun("Verwerkersovereenkomst")] }),
  P("Versie december 2026", { spacing: { after: 240 } }),
  H1("Partijen"),
  PARTIJEN(),
  P("", { spacing: { after: 120 } }),
  P("Partijen hebben een afspraak gemaakt over het bouwen en eventueel beheren van een automatisering (hierna: “de Opdracht”). Bij die Opdracht verwerkt Insightance persoonsgegevens voor de Klant. Partijen leggen in deze overeenkomst vast hoe dat gebeurt, zoals artikel 28 lid 3 van de Algemene verordening gegevensbescherming (AVG) vereist."),

  H1("Artikel 1. Begrippen"),
  P("Woorden als persoonsgegevens, verwerken, betrokkene, verwerkingsverantwoordelijke, verwerker, subverwerker en inbreuk in verband met persoonsgegevens (datalek) hebben in deze overeenkomst dezelfde betekenis als in de AVG. Verder betekent:"),
  B("**Oplossing:** de automatisering die Insightance voor de Klant bouwt en eventueel beheert, zoals beschreven in Bijlage 1."),
  B("**Variant Onderhoud:** de Oplossing draait op een server van Insightance en Insightance beheert haar doorlopend."),
  B("**Variant Overdracht:** Insightance bouwt de Oplossing en draagt haar volledig over aan de Klant (op een eigen server of eigen computer van de Klant), waarna Insightance geen toegang meer heeft."),
  B("**Algemene voorwaarden:** de Algemene voorwaarden van Insightance, die bij het voorstel zijn gevoegd en ook op de Opdracht van toepassing zijn."),
  B("**Schriftelijk:** op papier of per e-mail."),

  H1("Artikel 2. Onderwerp en rolverdeling"),
  L("2.1", "De Klant is verwerkingsverantwoordelijke. Hij bepaalt waarom en waarvoor persoonsgegevens worden verwerkt. Insightance is verwerker en verwerkt de persoonsgegevens alleen voor de Klant."),
  L("2.2", "Welke persoonsgegevens het betreft, van welke betrokkenen, voor welk doel en hoe lang, staat in Bijlage 1."),
  L("2.3", "De Klant staat ervoor in dat hij de persoonsgegevens rechtmatig mag (laten) verwerken en dat het doel en de manier van verwerken passen binnen de AVG."),
  L("2.4", "De Klant kiest in Bijlage 1 voor de Variant Onderhoud of de Variant Overdracht. Wat in deze overeenkomst alleen voor één variant geldt, staat er steeds bij."),

  H1("Artikel 3. Werken op instructie"),
  L("3.1", "Insightance verwerkt persoonsgegevens alleen op Schriftelijke instructie van de Klant. Deze overeenkomst en Bijlage 1 gelden als die instructie. Insightance gebruikt de persoonsgegevens nooit voor eigen doeleinden."),
  L("3.2", "Is Insightance wettelijk verplicht om persoonsgegevens anders te verwerken, dan meldt zij dat vooraf aan de Klant, tenzij de wet dat verbiedt."),
  L("3.3", "Vindt Insightance dat een instructie van de Klant in strijd is met de AVG of andere privacywetgeving, dan meldt zij dat direct aan de Klant."),
  L("3.4", "Burgerservicenummers (BSN) en kopieën van identiteitsbewijzen verwerkt Insightance alleen als de Klant daar een wettelijke plicht of grondslag voor heeft, bijvoorbeeld op grond van de Wwft, en alleen voor zover dat voor de Oplossing nodig is."),

  H1("Artikel 4. Looptijd en de twee varianten"),
  L("4.1", "Deze overeenkomst gaat in op de datum van ondertekening."),
  L("4.2", "**Variant Onderhoud:** de overeenkomst loopt zolang Insightance de Oplossing beheert of anderszins persoonsgegevens voor de Klant verwerkt."),
  L("4.3", "**Variant Overdracht:** de overeenkomst geldt voor de bouw- en testperiode. Zij eindigt op het moment dat Insightance de Oplossing heeft overgedragen, alle toegang van Insightance tot de systemen van de Klant is ingetrokken en artikel 12 is uitgevoerd. Vanaf de overdracht is de Klant zelf verantwoordelijk voor de Oplossing, de server of computer waarop zij draait en de afspraken met de leveranciers die hij daarbij gebruikt."),
  L("4.4", "Verplichtingen die naar hun aard doorlopen, zoals geheimhouding (artikel 5) en aansprakelijkheid (artikel 13), blijven ook na het einde gelden."),

  H1("Artikel 5. Geheimhouding"),
  L("5.1", "Insightance houdt de persoonsgegevens en alle andere vertrouwelijke informatie van de Klant geheim."),
  L("5.2", "Alleen Insightance zelf (de eigenaar) heeft toegang tot de persoonsgegevens. Schakelt Insightance ooit een medewerker of freelancer in die toegang krijgt, dan legt zij die persoon dezelfde geheimhoudingsplicht op."),
  L("5.3", "De geheimhouding geldt niet als de wet of een rechterlijke uitspraak Insightance verplicht om gegevens te verstrekken. Insightance meldt dat dan vooraf aan de Klant, tenzij dat niet mag."),

  H1("Artikel 6. Beveiliging"),
  L("6.1", "Insightance neemt passende technische en organisatorische maatregelen om de persoonsgegevens te beveiligen tegen verlies en onrechtmatige verwerking, zoals artikel 32 AVG vraagt. Daaronder vallen in elk geval: toegang tot de gegevens alleen voor Insightance zelf, met tweestapsverificatie; versleuteld verkeer; een beveiligde server in Duitsland met regelmatige updates en back-ups; per klant een afgeschermde omgeving; niet meer gegevens verwerken of bewaren dan nodig; en AI-verwerking via de zakelijke Claude API, waarbij gegevens niet worden gebruikt om modellen te trainen."),
  L("6.2", "Insightance mag de maatregelen aanpassen, zolang het beveiligingsniveau daardoor niet lager wordt."),
  L("6.3", "De Klant beoordeelt zelf of de maatregelen passen bij de gegevens die hij laat verwerken, en meldt het Schriftelijk als hij aanvullende maatregelen nodig vindt. Extra maatregelen op verzoek van de Klant kunnen kosten met zich meebrengen; Insightance overlegt daar vooraf over."),

  H1("Artikel 7. Subverwerkers"),
  L("7.1", "De Klant geeft Insightance algemene toestemming om de subverwerkers uit Bijlage 2 in te schakelen."),
  L("7.2", "Wil Insightance een nieuwe subverwerker inschakelen of een bestaande vervangen, dan meldt zij dat minstens 14 dagen vooraf Schriftelijk aan de Klant. De Klant kan binnen die 14 dagen met redenen bezwaar maken. Komen partijen er dan samen niet uit, dan mag de Klant de Opdracht beëindigen voor het deel waarvoor de nieuwe subverwerker nodig is."),
  L("7.3", "Insightance legt elke subverwerker minstens dezelfde privacyverplichtingen op als in deze overeenkomst staan. Insightance blijft tegenover de Klant verantwoordelijk voor wat haar subverwerkers doen."),
  L("7.4", "Systemen die de Klant zelf afneemt, zoals zijn eigen e-mailaccount (Google of Microsoft), boekhoudpakket (bijvoorbeeld Exact Online) of WhatsApp Business-account (Meta), zijn geen subverwerkers van Insightance. De Klant heeft daarvoor een eigen overeenkomst met die leverancier. Insightance sluit er alleen op aan, met de toegang die de Klant haar geeft."),

  H1("Artikel 8. Doorgifte buiten de Europese Economische Ruimte"),
  L("8.1", "Insightance verwerkt persoonsgegevens zoveel mogelijk binnen de Europese Economische Ruimte (EER). De server van Insightance staat in Duitsland."),
  L("8.2", "Voor AI-verwerking gebruikt Insightance de Claude API van Anthropic, waarbij gegevens naar de Verenigde Staten kunnen gaan. Deze doorgifte gebeurt op basis van de standaardcontractbepalingen (Standard Contractual Clauses) van de Europese Commissie uit 2021, die onderdeel zijn van de verwerkersovereenkomst die Insightance met Anthropic heeft. Volgens de zakelijke voorwaarden van Anthropic worden gegevens die via de API worden verwerkt niet gebruikt om AI-modellen te trainen."),
  L("8.3", "Insightance geeft geen persoonsgegevens door naar andere landen buiten de EER zonder voorafgaande Schriftelijke toestemming van de Klant en zonder passende waarborgen zoals de AVG die vraagt."),

  H1("Artikel 9. Hulp aan de Klant"),
  L("9.1", "Wil een betrokkene zijn rechten uitoefenen, zoals inzage, correctie of verwijdering, dan helpt Insightance de Klant daarbij voor zover dat redelijk is. Komt zo'n verzoek bij Insightance binnen, dan stuurt zij het binnen 2 werkdagen door naar de Klant en beantwoordt het niet zelf."),
  L("9.2", "Insightance helpt de Klant ook, voor zover redelijk, bij een gegevensbeschermingseffectbeoordeling (DPIA), een voorafgaande raadpleging van de Autoriteit Persoonsgegevens en het nakomen van de beveiligingsplicht."),
  L("9.3", "Kost deze hulp meer dan een uur per verzoek, dan mag Insightance de extra tijd tegen haar gebruikelijke uurtarief rekenen, na overleg vooraf."),

  H1("Artikel 10. Datalekken"),
  L("10.1", "Ontdekt Insightance een datalek, of heeft zij een redelijk vermoeden daarvan, dan meldt zij dat **binnen 24 uur** na ontdekking aan de vertegenwoordiger van de Klant op het voorblad (op het e-mailadres dat daar staat), of aan een andere contactpersoon die de Klant Schriftelijk doorgeeft."),
  L("10.2", "Insightance geeft daarbij, voor zover bekend: wat er is gebeurd en wanneer, welke soorten persoonsgegevens en hoeveel betrokkenen het ongeveer betreft, wat de waarschijnlijke gevolgen zijn, en welke maatregelen zij heeft genomen of voorstelt. Informatie die nog niet bekend is, levert zij zo snel mogelijk na."),
  L("10.3", "De Klant beslist of het datalek wordt gemeld bij de Autoriteit Persoonsgegevens (dat moet binnen 72 uur) en aan de betrokkenen. Insightance meldt niet zelf, tenzij de wet haar daartoe verplicht."),
  L("10.4", "Insightance neemt direct de maatregelen die redelijkerwijs nodig zijn om het datalek te stoppen en de gevolgen te beperken, en houdt een overzicht bij van alle datalekken."),

  H1("Artikel 11. Controle (audit)"),
  L("11.1", "De Klant mag controleren of Insightance zich aan deze overeenkomst houdt."),
  L("11.2", "Dat gebeurt in eerste instantie met een vragenlijst. Insightance beantwoordt redelijke vragen van de Klant Schriftelijk en binnen 3 weken."),
  L("11.3", "Is de vragenlijst niet genoeg, dan mag de Klant maximaal één keer per jaar een controle laten uitvoeren door een onafhankelijke deskundige die geheimhouding heeft beloofd. De Klant meldt dat minstens 4 weken vooraf. De controle mag het werk van Insightance niet onnodig verstoren."),
  L("11.4", "De kosten van een controle zijn voor de Klant. Blijkt uit de controle dat Insightance deze overeenkomst op een belangrijk punt niet nakomt, dan betaalt Insightance de redelijke kosten en lost zij de tekortkoming zo snel mogelijk op."),
  L("11.5", "Een controle door de Autoriteit Persoonsgegevens of een andere toezichthouder is altijd mogelijk; daar werkt Insightance aan mee."),

  H1("Artikel 12. Teruggeven en verwijderen na afloop"),
  L("12.1", "Eindigt de overeenkomst, dan geeft Insightance binnen **30 dagen** de persoonsgegevens die de Klant nog wil hebben terug in een gangbaar bestandsformaat, en verwijdert zij daarna alle persoonsgegevens en kopieën. Dat geldt ook voor back-ups en logbestanden, en voor gegevens bij subverwerkers."),
  L("12.2", "Bij de **Variant Overdracht** gebeurt dit direct na de overdracht: Insightance verwijdert dan alle persoonsgegevens die zij tijdens de bouw- en testperiode heeft gehad en geeft alle toegang tot de systemen van de Klant terug."),
  L("12.3", "Insightance bevestigt de verwijdering Schriftelijk aan de Klant."),
  L("12.4", "Insightance hoeft gegevens niet te verwijderen als de wet haar verplicht ze langer te bewaren. Zij gebruikt ze dan voor niets anders en verwijdert ze zodra dat mag."),

  H1("Artikel 13. Aansprakelijkheid"),
  L("13.1", "Iedere partij is aansprakelijk voor schade die ontstaat doordat zij deze overeenkomst of de AVG niet nakomt."),
  L("13.2", "Voor de omvang en de beperking van de aansprakelijkheid van Insightance geldt artikel 15 van de Algemene voorwaarden (in het kort: maximaal het bedrag dat de Klant in de 12 maanden vóór de schadeveroorzakende gebeurtenis voor de Opdracht heeft betaald, geen indirecte schade, en geen beperking bij opzet of bewuste roekeloosheid). Deze regel staat bewust op één plek, zodat beide documenten nooit iets anders zeggen."),
  L("13.3", "De rechten die betrokkenen op grond van de AVG (artikel 82) zelf hebben, worden door deze overeenkomst niet beperkt."),
  L("13.4", "Een boete die de Autoriteit Persoonsgegevens aan een partij oplegt, blijft voor rekening van die partij, tenzij de boete aantoonbaar het gevolg is van een tekortkoming van de andere partij; dan geldt artikel 13.2."),
  L("13.5", "De Klant meldt schade zo snel mogelijk, en uiterlijk binnen 12 maanden nadat hij de schade heeft ontdekt, Schriftelijk aan Insightance."),

  H1("Artikel 14. Wijzigingen"),
  L("14.1", "Wijzigingen in deze overeenkomst gelden alleen als beide partijen ze Schriftelijk hebben afgesproken."),
  L("14.2", "Bijlage 1 kan per nieuwe Opdracht worden aangevuld. Bijlage 2 kan Insightance actualiseren volgens artikel 7.2."),
  L("14.3", "Verandert de wet zodanig dat deze overeenkomst moet worden aangepast, dan passen partijen haar in goed overleg aan."),

  H1("Artikel 15. Rangorde"),
  L("15.1", "Deze overeenkomst hoort bij de Algemene voorwaarden. Gaat het om persoonsgegevens en staat er in de Algemene voorwaarden, het voorstel of een andere afspraak tussen partijen iets anders, dan gaat deze overeenkomst voor. Voor al het andere gelden de Algemene voorwaarden."),

  H1("Artikel 16. Toepasselijk recht en geschillen"),
  L("16.1", "Op deze overeenkomst is Nederlands recht van toepassing."),
  L("16.2", "Partijen proberen een geschil eerst samen op te lossen. Lukt dat niet, dan wordt het voorgelegd aan de bevoegde rechter in het arrondissement Amsterdam."),

  PB(),
  H1("Ondertekening"),
  P("Aldus overeengekomen en ondertekend:", { spacing: { after: 240 } }),
  TEKENVAK(),
  new Paragraph({ spacing: { before: 240 }, children: [new TextRun({ text: "Ondertekenen kan ook door hierboven uw naam, “akkoord” en de datum te typen en dit document per e-mail terug te sturen naar info@insightance.ai. Dat geldt als ondertekening.", size: 18, italics: true, color: "555555" })] }),
];

// ================= BIJLAGE 1 =================
const bijlage1 = [
  PB(),
  H1("Bijlage 1. Gegevens van deze opdracht"),
  P("Deze bijlage beschrijft de Opdracht en de persoonsgegevens die daarbij worden verwerkt. Krijgt de Klant later een nieuwe oplossing, dan wordt een nieuwe of aangevulde Bijlage 1 opgesteld, met datum."),
  H2("1. De oplossing"),
  TABEL(["Onderdeel", "Invulling"], [
    ["Naam van de oplossing", ""],
    ["Wat doet de oplossing (doel van de verwerking)", ""],
    ["Gekozen variant", "\u2610 Variant Onderhoud (draait op server van Insightance, doorlopend beheer)|\u2610 Variant Overdracht (bouwen en overdragen, daarna geen toegang)"],
    ["Startdatum", ""],
    ["Verwachte datum overdracht (alleen Variant Overdracht)", ""],
  ], [3200, 5826]),
  H2("2. Welke persoonsgegevens"),
  TABEL(["Soort gegevens", "Van toepassing"], [
    ["Naam, adres, e-mail, telefoonnummer", "\u2610"],
    ["Inhoud van e-mails en berichten (ook WhatsApp)", "\u2610"],
    ["Financiële gegevens (facturen, betalingen, banktransacties, IBAN)", "\u2610"],
    ["Documenten van klanten (loonstroken, jaaropgaven, contracten)", "\u2610"],
    ["Kopie identiteitsbewijs en/of BSN (alleen bij een wettelijke plicht, zoals de Wwft)", "\u2610"],
    ["Gegevens van medewerkers van de Klant (naam, e-mail, inloggegevens)", "\u2610"],
  ], [7400, 1626]),
  P("Bijzondere persoonsgegevens (zoals gezondheid, religie of strafrechtelijke gegevens) worden niet verwerkt."),
  H2("3. Van wie (betrokkenen)"),
  TABEL(["Betrokkenen", "Van toepassing"], [
    ["Klanten van de Klant (en hun contactpersonen)", "\u2610"],
    ["Medewerkers van de Klant", "\u2610"],
    ["Leveranciers of andere relaties van de Klant", "\u2610"],
  ], [7400, 1626]),
];

// ================= BIJLAGE 2 =================
const bijlage2 = [
  PB(),
  H1("Bijlage 2. Beveiligingsmaatregelen in gewone taal"),
  P("Zo beveiligt Insightance de gegevens van de Klant. Insightance mag deze maatregelen verbeteren, maar niet verslechteren (artikel 6.2)."),
  H2("Toegang"),
  B("Alleen de eigenaar van Insightance heeft toegang tot de server, de oplossingen en de gegevens."),
  B("Overal waar het kan staat tweestapsverificatie aan (inloggen met wachtwoord plus een code op de telefoon)."),
  B("Wachtwoorden zijn lang en uniek en staan in een wachtwoordkluis, niet in losse bestanden."),
  B("Insightance krijgt van de Klant alleen de toegang die voor de oplossing nodig is (bijvoorbeeld alleen lezen waar schrijven niet nodig is). Na afloop wordt die toegang ingetrokken."),
  H2("Server en opslag (Variant Onderhoud)"),
  B("De server staat in een beveiligd datacenter van Hetzner in Duitsland (binnen de EU), met een eigen verwerkersovereenkomst."),
  B("Inloggen op de server kan alleen met een digitale sleutel, niet met een wachtwoord. Een firewall laat alleen het hoognodige verkeer door, en herhaalde inlogpogingen worden automatisch geblokkeerd."),
  B("De oplossing draait niet met de hoogste beheerrechten (geen root-gebruiker)."),
  B("Verkeer tussen de oplossing en andere systemen is versleuteld (https/TLS)."),
  B("Updates en beveiligingspatches worden regelmatig geïnstalleerd."),
  B("Er worden back-ups gemaakt, die net zo goed beveiligd zijn als de server zelf en ook onder de bewaartermijnen vallen."),
  H2("Zo weinig mogelijk gegevens"),
  B("De oplossing verwerkt alleen de gegevens die nodig zijn voor de taak, en bewaart ze niet langer dan in Bijlage 1 staat."),
  B("De Oplossing wordt gebouwd met eigen code in afgeschermde containers (Docker), zodat elke klant zijn eigen, gescheiden omgeving heeft."),
  B("Bouwen en testen gebeurt waar het kan met nep- of testgegevens in plaats van echte gegevens."),
  B("Persoonsgegevens worden niet op de laptop van Insightance bewaard, behalve tijdelijk als dat voor een taak echt nodig is; daarna worden ze verwijderd."),
  H2("AI-verwerking"),
  B("Voor AI wordt de zakelijke Claude API van Anthropic gebruikt. Volgens de voorwaarden van Anthropic worden die gegevens niet gebruikt om AI-modellen te trainen."),
  B("Aan de AI wordt alleen gegeven wat nodig is voor de taak. Waar het kan worden namen of nummers weggelaten of vervangen."),
  B("Bij taken met gevolgen voor klanten (zoals een mail versturen) kan de Klant ervoor kiezen dat de oplossing alleen een concept klaarzet en een mens het eerst controleert."),
  H2("Controle en incidenten"),
  B("De oplossing houdt logbestanden bij van wat er gebeurt, zodat fouten en misbruik terug te vinden zijn. Die logbestanden bevatten zo min mogelijk persoonsgegevens."),
  B("Bij een (vermoed) datalek volgt Insightance artikel 10: melden binnen 24 uur, schade beperken en vastleggen."),
  B("De laptop van Insightance is versleuteld, heeft een schermvergrendeling en up-to-date beveiligingssoftware."),
];

// ================= BIJLAGE 3 =================
const bijlage3 = [
  PB(),
  H1("Bijlage 2. Subverwerkers"),
  P("Dit zijn de partijen die Insightance kan inschakelen bij het verwerken van persoonsgegevens voor de Klant."),
  TABEL(["Subverwerker", "Wat doet deze partij", "Waar", "Waarborg"], [
    ["Hetzner Online GmbH, Gunzenhausen (Duitsland)", "Hosting van de server waarop de oplossing draait", "Duitsland (EU)", "Verwerkersovereenkomst (AV-Vertrag) met Insightance"],
    ["Anthropic PBC, San Francisco (Verenigde Staten)", "AI-verwerking via de Claude API (bijvoorbeeld tekst lezen, samenvatten, concept-antwoord maken)", "Verenigde Staten", "Data Processing Addendum met EU-standaardcontractbepalingen (2021); API-gegevens worden niet gebruikt voor training"],
    ["Meta Platforms Ireland Ltd. (alleen als Insightance het WhatsApp Business-account beheert)", "Versturen en ontvangen van WhatsApp-berichten", "EU, met mogelijke doorgifte naar de VS", "Verwerkersvoorwaarden van Meta voor WhatsApp Business; doorgifte op basis van de EU-standaardcontractbepalingen of het EU-VS Data Privacy Framework"],
  ], [2300, 2700, 1500, 2526]),
  P(""),
  P("Systemen die de Klant zelf afneemt (zoals Google, Microsoft, Exact Online of een eigen WhatsApp Business-account) zijn geen subverwerkers van Insightance; zie artikel 7.4."),
  P("Laatst bijgewerkt: december 2026."),
];

const contractDoc = new Document({
  creator: "Insightance", title: "Verwerkersovereenkomst Insightance", styles, numbering,
  sections: [{ properties: { page: { margin: { top: 1300, bottom: 1300, left: 1440, right: 1440 } } }, headers: { default: kop("Verwerkersovereenkomst") }, footers: { default: voet() },
    children: [...contract, ...bijlage1, ...bijlage3] }],
});

// ================= ALGEMENE VOORWAARDEN =================
const av = [
  new Paragraph({ style: "Title", children: [new TextRun("Algemene voorwaarden")] }),
  P("Insightance, versie december 2026", { spacing: { after: 240 } }),
  P("Insightance is een eenmanszaak van Oussama Hlalouch, ingeschreven bij de KvK onder nummer 42220238, e-mail oussama@insightance.ai, website insightance.ai."),

  H1("Artikel 1. Begrippen"),
  B("**Insightance:** de eenmanszaak Insightance (KvK 42220238), eigenaar Oussama Hlalouch."),
  B("**Klant:** het bedrijf of de organisatie die Insightance een Opdracht geeft."),
  B("**Voorstel:** de offerte of het voorstel van Insightance, met daarin wat er gebouwd wordt, de prijs, de planning en de gekozen vorm van samenwerking."),
  B("**Opdracht:** de afspraak tussen Klant en Insightance zoals beschreven in het geaccepteerde Voorstel."),
  B("**Oplossing:** de automatisering die Insightance voor de Klant bouwt."),
  B("**Met onderhoud:** de Oplossing draait op een server van Insightance en Insightance beheert haar doorlopend tegen een maandbedrag."),
  B("**Overdracht:** Insightance bouwt de Oplossing en draagt haar volledig over aan de Klant (op een eigen server of eigen computer van de Klant); daarna heeft Insightance geen toegang en geen onderhoudsplicht meer."),
  B("**Verwerkersovereenkomst:** de verwerkersovereenkomst tussen Klant en Insightance over persoonsgegevens."),
  B("**Schriftelijk:** op papier of per e-mail."),

  H1("Artikel 2. Wanneer gelden deze voorwaarden"),
  L("2.1", "Deze voorwaarden gelden voor elk Voorstel van Insightance en voor elke Opdracht. Insightance stuurt ze mee met het Voorstel."),
  L("2.2", "Algemene voorwaarden van de Klant gelden niet, tenzij Insightance daar Schriftelijk mee instemt."),
  L("2.3", "Afwijkingen van deze voorwaarden gelden alleen als ze Schriftelijk zijn afgesproken, bijvoorbeeld in het Voorstel. Wat in het Voorstel staat, gaat voor op deze voorwaarden."),
  L("2.4", "Voor alles wat met persoonsgegevens te maken heeft, geldt de Verwerkersovereenkomst. Staat daarin iets anders dan in deze voorwaarden, dan gaat de Verwerkersovereenkomst voor."),
  L("2.5", "Is een bepaling uit deze voorwaarden ongeldig, dan blijven de andere bepalingen gewoon gelden. Partijen vervangen de ongeldige bepaling dan door een bepaling die zo dicht mogelijk bij de bedoeling ligt."),

  H1("Artikel 3. Voorstel en start van de Opdracht"),
  L("3.1", "Een Voorstel is 30 dagen geldig, tenzij er een andere termijn in staat."),
  L("3.2", "De Opdracht komt tot stand zodra de Klant het Voorstel Schriftelijk accepteert (bijvoorbeeld door te tekenen of per e-mail “akkoord” te sturen). Typt de Klant in het Voorstel of in een ander document van Insightance zijn naam, “akkoord” en de datum en stuurt hij dat per e-mail terug naar info@insightance.ai, dan geldt dat als ondertekening."),
  L("3.3", "Een kennelijke fout of vergissing in een Voorstel (zoals een tikfout in een bedrag) bindt Insightance niet."),

  H1("Artikel 4. De twee vormen van samenwerking"),
  L("4.1", "In het Voorstel staat of de Opdracht **Met onderhoud** of als **Overdracht** wordt uitgevoerd."),
  L("4.2", "**Met onderhoud:** de Oplossing draait op een server van Insightance bij Hetzner in Duitsland. Insightance beheert haar doorlopend volgens artikel 9 tegen het maandbedrag uit het Voorstel."),
  L("4.3", "**Overdracht:** Insightance bouwt de Oplossing en draagt haar over volgens artikel 10. Daarna heeft Insightance geen toegang meer en geen onderhoudsplicht."),

  H1("Artikel 5. Uitvoering"),
  L("5.1", "Insightance voert de Opdracht zorgvuldig en naar beste kunnen uit. Insightance belooft zich in te spannen voor een goed resultaat, maar kan geen garantie geven op een bepaalde uitkomst, zoals een precieze tijdsbesparing."),
  L("5.2", "Insightance bouwt de Oplossing met eigen code. Insightance bepaalt zelf welke techniek en hulpmiddelen zij daarvoor gebruikt, zolang het resultaat doet wat in het Voorstel is afgesproken."),
  L("5.3", "Genoemde termijnen en data in de planning zijn richtdata, geen fatale termijnen. Dreigt Insightance een termijn niet te halen, dan meldt zij dat zo snel mogelijk en spreken partijen een nieuwe planning af."),
  L("5.4", "Onderdelen waarbij de Oplossing namens de Klant iets verstuurt (zoals mails of WhatsApp-berichten aan klanten van de Klant) stelt Insightance in overleg met de Klant in. De Klant kan ervoor kiezen dat de Oplossing alleen concepten klaarzet die een mens eerst controleert."),

  H1("Artikel 6. Medewerking van de Klant"),
  L("6.1", "De Klant zorgt op tijd voor alles wat Insightance nodig heeft om de Opdracht uit te voeren, zoals de toegang, gegevens en informatie uit de intakelijst, en een vast aanspreekpunt."),
  L("6.2", "De Klant staat ervoor in dat die gegevens en informatie juist en volledig zijn, en dat hij Insightance toegang mag geven tot de systemen die hij aanlevert."),
  L("6.3", "Levert de Klant iets niet, niet op tijd of niet volledig aan, dan schuift de planning op. Insightance is niet verantwoordelijk voor vertraging die daardoor ontstaat. Extra werk dat daardoor nodig is, mag Insightance als meerwerk rekenen (artikel 8)."),

  H1("Artikel 7. Oplevering en acceptatie"),
  L("7.1", "Als de Oplossing klaar is, meldt Insightance dat aan de Klant en laat zij zien hoe de Oplossing werkt."),
  L("7.2", "De Klant heeft daarna **7 werkdagen** om de Oplossing te testen en eventuele fouten Schriftelijk en zo concreet mogelijk te melden. Een fout is iets wat niet werkt zoals in het Voorstel is afgesproken."),
  L("7.3", "Gemelde fouten lost Insightance kosteloos en binnen redelijke tijd op. Daarna heeft de Klant 5 werkdagen om alleen die oplossingen te controleren."),
  L("7.4", "De Oplossing geldt als geaccepteerd zodra: de Klant haar Schriftelijk goedkeurt, of de testtermijn voorbij is zonder dat er fouten zijn gemeld, of de Klant de Oplossing in gebruik neemt voor zijn gewone werk. Kleine fouten die het gebruik niet echt hinderen, houden de acceptatie niet tegen; die lost Insightance daarna op."),
  L("7.5", "Wensen die niet in het Voorstel stonden, zijn geen fouten. Die kunnen als meerwerk worden uitgevoerd."),

  H1("Artikel 8. Meerwerk"),
  L("8.1", "Werk dat niet in het Voorstel staat (zoals extra functies, extra koppelingen of aanpassingen na acceptatie) is meerwerk."),
  L("8.2", "Insightance voert meerwerk alleen uit na Schriftelijk akkoord van de Klant. Insightance vertelt vooraf wat het meerwerk ongeveer kost en wat het betekent voor de planning."),
  L("8.3", "Meerwerk wordt gerekend tegen het uurtarief uit het Voorstel, of tegen een vaste prijs als die vooraf is afgesproken."),

  H1("Artikel 9. Onderhoud en maandbedrag (alleen Met onderhoud)"),
  L("9.1", "**Proefmaand:** de eerste maand onderhoud na de oplevering is gratis. Het maandbedrag is verschuldigd vanaf de tweede maand. De vergoeding voor het bouwen (artikel 11.1) blijft altijd verschuldigd, ook als de Klant in de proefmaand stopt."),
  L("9.2", "**Opzeggen:** het onderhoud is maandelijks opzegbaar met een opzegtermijn van één maand, Schriftelijk. Zegt de Klant in de proefmaand op, dan betaalt hij geen maandbedrag."),
  L("9.3", "**Wat valt onder onderhoud:**"),
  B("de Oplossing draaiend houden op de server van Insightance;"),
  B("beveiligingsupdates en technische updates van de server en de Oplossing;"),
  B("storingen in de Oplossing onderzoeken en verhelpen;"),
  B("bijhouden dat koppelingen blijven werken, voor zover dat binnen de macht van Insightance ligt;"),
  B("kleine aanpassingen tot maximaal **1 uur per maand** (bijvoorbeeld een tekst in een herinneringsmail wijzigen). Niet gebruikte uren schuiven niet door naar een volgende maand."),
  L("9.4", "**Wat valt niet onder onderhoud:** nieuwe functies, nieuwe koppelingen, grotere aanpassingen, het herstellen van problemen die de Klant of een derde heeft veroorzaakt, en werk dat nodig is doordat een externe partij iets verandert (artikel 12). Dat is meerwerk."),
  L("9.5", "**Storingen:** de Klant meldt een storing per e-mail of telefoon. Insightance pakt een storing **binnen één werkdag** op (werkdagen zijn maandag tot en met vrijdag, behalve feestdagen). Insightance geeft geen garantie op hoe snel een storing is opgelost, maar spant zich in om dat zo snel mogelijk te doen."),
  L("9.6", "Insightance mag het maandbedrag eens per jaar aanpassen. Een verhoging meldt zij minstens 2 maanden vooraf; de Klant mag dan opzeggen per de datum waarop de verhoging ingaat."),

  H1("Artikel 10. Overdracht"),
  L("10.1", "Bij Overdracht installeert Insightance de Oplossing op een server of computer van de Klant, of levert zij de code en een korte handleiding aan zodat de Klant dat zelf kan doen."),
  L("10.2", "Na de overdracht trekt Insightance haar toegang tot de systemen van de Klant in en verwijdert zij de gegevens van de Klant volgens de Verwerkersovereenkomst."),
  L("10.3", "Vanaf de overdracht is de Klant zelf verantwoordelijk voor de Oplossing, de server of computer waarop zij draait, updates, beveiliging en back-ups. Insightance heeft dan geen onderhoudsplicht meer."),
  L("10.4", "Aanpassingen of hulp na de overdracht doet Insightance alleen op verzoek en tegen het uurtarief uit het Voorstel."),

  H1("Artikel 11. Prijzen en betaling"),
  L("11.1", "**Bouwen:** de Klant betaalt **50%** van de prijs voor het bouwen bij akkoord op het Voorstel en **50%** na acceptatie van de Oplossing (artikel 7.4)."),
  L("11.2", "**Maandbedrag:** Insightance factureert het maandbedrag maandelijks vooraf, vanaf de tweede maand (artikel 9.1)."),
  L("11.3", "**Meerwerk** factureert Insightance na afloop van het werk of maandelijks achteraf."),
  L("11.4", "De **betaaltermijn** is 14 dagen na de factuurdatum."),
  L("11.5", "**Btw:** Insightance maakt vanaf 1 januari 2027 gebruik van de kleineondernemersregeling (KOR) en rekent dan geen btw. Op de factuur staat dan: “Vrijgesteld van btw op grond van de kleineondernemersregeling.” Valt Insightance later niet meer onder de KOR, dan komt er btw bovenop de genoemde prijzen."),
  L("11.6", "Betaalt de Klant niet op tijd, dan stuurt Insightance eerst een herinnering met een nieuwe termijn van 14 dagen. Betaalt de Klant dan nog niet, dan is hij de wettelijke handelsrente verschuldigd en mag Insightance redelijke incassokosten rekenen volgens de wettelijke staffel. Insightance mag het onderhoud of de Oplossing dan ook tijdelijk stilzetten, na een Schriftelijke aankondiging."),
  L("11.7", "Bezwaar tegen een factuur meldt de Klant binnen 14 dagen Schriftelijk. Het deel van de factuur waar geen bezwaar tegen is, betaalt de Klant gewoon."),

  H1("Artikel 12. Afhankelijkheid van externe partijen"),
  L("12.1", "De Oplossing werkt samen met diensten van externe partijen, zoals het boekhoudpakket van de Klant (bijvoorbeeld Exact Online), Google, Microsoft, Meta (WhatsApp) en Anthropic (AI). Insightance heeft geen invloed op die diensten."),
  L("12.2", "Insightance is niet aansprakelijk als zo'n externe partij iets verandert, haar voorwaarden of prijzen aanpast, een functie stopzet, of storing heeft, en de Oplossing daardoor (tijdelijk) niet of anders werkt."),
  L("12.3", "Bij Met onderhoud zoekt Insightance in zo'n geval wel naar een oplossing. Is daarvoor meer dan een kleine aanpassing nodig, dan doet zij een voorstel; dat werk is meerwerk."),
  L("12.4", "Kosten van externe diensten die de Klant zelf afneemt (zoals zijn boekhoudpakket of WhatsApp Business-account) zijn voor de Klant. Wat bij Met onderhoud in het maandbedrag zit (bijvoorbeeld hosting en AI-gebruik tot een bepaald niveau), staat in het Voorstel."),

  H1("Artikel 13. Eigendom van de code en gebruiksrecht"),
  L("13.1", "**Met onderhoud:** de code en alles wat Insightance maakt, blijven eigendom van Insightance. De Klant krijgt zolang het onderhoud loopt en hij betaalt een recht om de Oplossing voor zijn eigen bedrijf te gebruiken. Dat recht is niet overdraagbaar."),
  L("13.2", "**Overdracht:** het eigendom van de voor de Klant gemaakte code gaat over op de Klant zodra hij alle bedragen voor de Opdracht volledig heeft betaald. Tot dat moment krijgt de Klant een tijdelijk gebruiksrecht."),
  L("13.3", "Insightance mag in beide gevallen haar algemene kennis, werkwijzen en herbruikbare bouwstenen (code die niet specifiek voor de Klant is gemaakt en geen gegevens of bedrijfsinformatie van de Klant bevat) blijven gebruiken voor andere klanten."),
  L("13.4", "Gegevens van de Klant blijven altijd van de Klant."),

  H1("Artikel 14. Geheimhouding, privacy en referentie"),
  L("14.1", "Beide partijen houden vertrouwelijke informatie van de ander geheim, ook na afloop van de Opdracht."),
  L("14.2", "Voor persoonsgegevens geldt de Verwerkersovereenkomst."),
  L("14.3", "Insightance mag de Oplossing zonder gegevens van de Klant of zijn klanten als voorbeeld of referentie gebruiken (bijvoorbeeld een beschrijving of een geanonimiseerde demo), en de naam van de Klant noemen, tenzij de Klant daar Schriftelijk bezwaar tegen maakt."),

  H1("Artikel 15. Aansprakelijkheid"),
  L("15.1", "Is Insightance aansprakelijk voor schade, dan is die aansprakelijkheid, voor zover de wet dat toestaat, beperkt tot het totaalbedrag dat de Klant in de **12 maanden vóór de gebeurtenis die de schade veroorzaakte** aan Insightance heeft betaald voor de Opdracht (zonder btw)."),
  L("15.2", "Insightance is niet aansprakelijk voor **indirecte schade**, zoals gederfde winst, gemiste besparingen, schade door bedrijfsstilstand, verlies van gegevens die de Klant zelf had moeten bewaren, of reputatieschade."),
  L("15.3", "De beperkingen in 15.1 en 15.2 gelden niet als de schade het gevolg is van opzet of bewuste roekeloosheid van Insightance."),
  L("15.4", "Aansprakelijkheid ontstaat alleen als de Klant Insightance eerst Schriftelijk in gebreke stelt en een redelijke termijn geeft om het probleem op te lossen, tenzij oplossen niet meer mogelijk is."),
  L("15.5", "De Klant meldt schade zo snel mogelijk, en uiterlijk binnen 12 maanden nadat hij de schade heeft ontdekt, Schriftelijk aan Insightance. Daarna vervalt het recht op schadevergoeding."),
  L("15.6", "De Klant blijft zelf verantwoordelijk voor de controle van belangrijke uitkomsten van de Oplossing (zoals berichten aan zijn klanten of financiële koppelingen) en voor eigen back-ups van zijn gegevens."),

  H1("Artikel 16. Overmacht"),
  L("16.1", "Insightance is niet aansprakelijk als zij haar afspraken niet kan nakomen door overmacht. Onder overmacht vallen onder meer: storingen of uitval bij externe partijen (artikel 12), storingen in internet of stroom, cyberaanvallen ondanks redelijke beveiliging, en ziekte van de eigenaar."),
  L("16.2", "Duurt de overmacht langer dan 60 dagen, dan mogen beide partijen de Opdracht Schriftelijk beëindigen. Wat al geleverd is, wordt naar verhouding betaald."),

  H1("Artikel 17. Einde van de samenwerking"),
  L("17.1", "Met onderhoud: de Klant kan opzeggen volgens artikel 9.2. Insightance kan het onderhoud opzeggen met een opzegtermijn van 2 maanden, en biedt de Klant dan de mogelijkheid om de Oplossing tegen een redelijke vergoeding over te nemen."),
  L("17.2", "Elke partij mag de Opdracht direct Schriftelijk beëindigen als de andere partij failliet gaat, surseance van betaling krijgt, of een belangrijke afspraak niet nakomt en dat na een Schriftelijke ingebrekestelling met een redelijke termijn nog steeds niet doet."),
  L("17.3", "Na het einde geeft of verwijdert Insightance de gegevens van de Klant volgens de Verwerkersovereenkomst. Bedragen voor werk dat al is gedaan, blijven verschuldigd."),

  H1("Artikel 18. Toepasselijk recht"),
  L("18.1", "Op deze voorwaarden en alle Opdrachten is Nederlands recht van toepassing."),
  L("18.2", "Partijen proberen een geschil eerst samen op te lossen. Lukt dat niet, dan wordt het voorgelegd aan de bevoegde rechter in het arrondissement Amsterdam."),
  L("18.3", "Insightance mag deze voorwaarden wijzigen. Voor lopende Opdrachten gelden de nieuwe voorwaarden pas nadat Insightance ze minstens 30 dagen vooraf Schriftelijk heeft gestuurd; de Klant mag bij een wijziging in zijn nadeel het onderhoud dan opzeggen per de ingangsdatum."),
];
const avDoc = new Document({
  creator: "Insightance", title: "Algemene voorwaarden Insightance", styles, numbering,
  sections: [{ properties: { page: { margin: { top: 1300, bottom: 1300, left: 1440, right: 1440 } } },
    headers: { default: kop("Algemene voorwaarden") },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [
      new TextRun({ text: "Algemene voorwaarden Insightance, versie december 2026  |  pagina ", size: 16, color: "6B7280" }),
      new TextRun({ children: [PageNumber.CURRENT], size: 16, color: "6B7280" })] })] }) },
    children: av }],
});

// ================= UITLEG =================
const uitleg = [
  new Paragraph({ style: "Title", children: [new TextRun("Voorstel, voorwaarden en verwerkersovereenkomst: zo gebruik je ze")] }),
  P("Korte handleiding voor Oussama. Niet meesturen naar de klant.", { spacing: { after: 240 } }),
  KADER("**Geen juridisch advies.** Laat beide documenten één keer checken door je vriendin en, zodra er echte klanten zijn, door een jurist."),
  H1("0. Wat stuur je mee met elk voorstel?"),
  B("**Algemene voorwaarden Insightance:** altijd, bij elk voorstel. Ongewijzigd, je vult er niets in."),
  B("**Verwerkersovereenkomst:** alleen als er echte persoonsgegevens langskomen (zie punt 1), met het voorblad en Bijlage 1 ingevuld."),
  B("Zet in het voorstel (bij de ondertekening) altijd deze zin: “Op dit voorstel en de opdracht zijn de algemene voorwaarden van Insightance van toepassing. Die zijn bij dit voorstel gevoegd.” Zonder die zin en zonder meesturen kan de klant bijvoorbeeld je aansprakelijkheidsbeperking laten vernietigen."),
  B("Zet in het voorstel ook: de gekozen vorm (Met onderhoud of Overdracht), de prijs voor het bouwen (50% bij akkoord, 50% na acceptatie), het maandbedrag (eerste maand gratis), je uurtarief voor meerwerk, en wat er in het maandbedrag zit (hosting, AI-gebruik)."),
  B("Facturen vanaf 1-1-2027 zonder btw, met de KOR-zin (zie je administratiepagina)."),
  H1("1. Is er een verwerkersovereenkomst nodig?"),
  B("**Ja**, zodra jij (of je server, of Claude via de API) bij echte persoonsgegevens van de klant of van zijn klanten komt: mailbox, boekhouding, WhatsApp, documenten, ID-bewijzen. Ook als dat alleen tijdens bouwen of testen is."),
  B("**Nee**, als je alleen met nep- of testgegevens bouwt en de klant het daarna zelf op echte gegevens aanzet, zonder dat jij toegang hebt."),
  B("Eén overeenkomst per klant. Tweede klus bij dezelfde klant: alleen Bijlage 1 aanvullen."),
  H1("2. Wat vul je per klant in?"),
  B("**Voorblad (Partijen):** bedrijfsnaam, KvK, adres, wie tekent, e-mail."),
  B("**Bijlage 1:** naam en doel van de oplossing, de variant (Onderhoud of Overdracht), start- en overdrachtsdatum, en welke gegevens en van wie (aankruisen). Claude vult dit zoveel mogelijk voor je in."),
  B("Artikel 1 tot en met 16 en Bijlage 2 (subverwerkers) laat je staan."),
  B("Sla per klant een eigen kopie op, bijvoorbeeld “Verwerkersovereenkomst Insightance - [klantnaam] - [datum].docx”. Deze ingevulde versies NIET in de openbare GitHub-map zetten."),
  H1("3. Ondertekenen"),
  B("Stuur hem mee met je voorstel of offerte, of als bijlage bij de opdrachtbevestiging."),
  B("Ondertekenen kan op papier, met een gescande handtekening, digitaal (bijvoorbeeld met een gratis e-sign tool), of door in het tekenvak naam, “akkoord” en datum te typen en het document per e-mail terug te sturen. Dat laatste is net zo geldig: het staat in de documenten zelf (AV artikel 3.2 en onder het tekenvak)."),
  B("Bewijs: laat de klant terugmailen vanaf zijn eigen zakelijke mailadres. Bewaar het document én die mail samen in de klantmap, in 01 Voorstel en contracten."),
  H1("4. Eenmalig voor jezelf regelen"),
  B("**Hetzner:** verwerkersovereenkomst (AV-Vertrag) afsluiten in je Hetzner-account (staat op 8 december in je agenda)."),
  B("**Anthropic:** zit automatisch in de zakelijke voorwaarden van de API. Niets te doen, maar weet dat het zo is."),
  B("**Verzekering:** beroepsaansprakelijkheidsverzekering regelen rond je eerste opdracht."),
  H1("5. Bij een datalek (stappenplan)"),
  B("Stop het lek zo snel mogelijk (wachtwoorden wijzigen, toegang blokkeren, oplossing uitzetten)."),
  B("Meld het **binnen 24 uur** aan de klant (de persoon en het e-mailadres op het voorblad): wat, wanneer, welke gegevens, hoeveel mensen, wat je al gedaan hebt."),
  B("De klant beslist of hij het binnen 72 uur meldt bij de Autoriteit Persoonsgegevens. Jij helpt met informatie."),
  B("Schrijf voor jezelf op wat er gebeurde en wat je hebt gedaan (je datalekkenlogboek)."),
  H1("6. Na afloop"),
  B("Binnen 30 dagen (bij Overdracht: direct) gegevens teruggeven of verwijderen, ook back-ups en logbestanden, en de klant per mail laten weten dat het gebeurd is."),
];
const _ = 0;
const uitlegDoc = new Document({
  creator: "Insightance", title: "Uitleg verwerkersovereenkomst", styles, numbering,
  sections: [{ properties: { page: { margin: { top: 1300, bottom: 1300, left: 1440, right: 1440 } } }, children: uitleg }],
});

(async () => {
  fs.mkdirSync(UIT, { recursive: true });
  fs.writeFileSync(path.join(UIT, "Verwerkersovereenkomst Insightance (model).docx"), await Packer.toBuffer(contractDoc));
  fs.writeFileSync(path.join(UIT, "Algemene voorwaarden Insightance.docx"), await Packer.toBuffer(avDoc));
  fs.writeFileSync(path.join(UIT, "Uitleg - zo gebruik je voorstel, voorwaarden en verwerkersovereenkomst.docx"), await Packer.toBuffer(uitlegDoc));
  console.log("klaar");
})();
