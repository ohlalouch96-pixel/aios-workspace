// Maakt de verwerkersovereenkomst (met bijlagen) en de invul-uitleg voor Insightance.
const fs = require("fs");
const path = require("path");
const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Table, TableRow, TableCell,
  WidthType, ShadingType, BorderStyle, LevelFormat, PageBreak, Footer, PageNumber, Header,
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
const IN = "........................................................";
const voet = () => new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [
  new TextRun({ text: "Verwerkersovereenkomst Insightance, model december 2026  |  pagina ", size: 16, color: "6B7280" }),
  new TextRun({ children: [PageNumber.CURRENT], size: 16, color: "6B7280" }),
] })] });

// ================= DEEL A: CONTRACT =================
const contract = [
  new Paragraph({ style: "Title", children: [new TextRun("Verwerkersovereenkomst")] }),
  P("Model van Insightance, versie december 2026", { spacing: { after: 240 } }),
  KADER(["**Let op: dit is geen juridisch advies.** Dit model is zorgvuldig opgesteld op basis van artikel 28 van de AVG, de richtlijnen van de Autoriteit Persoonsgegevens en gangbare Nederlandse modellen (zoals de Data Pro Code van NLdigital). Laat het controleren door een deskundige voordat je het gebruikt.",
    "Hoe gebruik je dit document: artikel 1 tot en met 16 zijn voor elke klant hetzelfde. Per klant vul je alleen het voorblad hieronder en Bijlage 1 in. Bijlage 2 (beveiliging) en Bijlage 3 (subverwerkers) houd je actueel."]),
  H1("Partijen"),
  P("**1. De verwerkingsverantwoordelijke**, hierna: “de Klant”"),
  TABEL(["Gegeven", "In te vullen"], [
    ["Bedrijfsnaam", IN], ["KvK-nummer", IN], ["Adres", IN], ["Vertegenwoordigd door (naam en functie)", IN], ["E-mail", IN],
  ], [3200, 5826]),
  P(""),
  P("**2. De verwerker**, hierna: “Insightance”"),
  TABEL(["Gegeven", "Waarde"], [
    ["Bedrijfsnaam", "Insightance (eenmanszaak)"], ["KvK-nummer", "42220238"], ["Vertegenwoordigd door", "Oussama Hlalouch, eigenaar"], ["E-mail", "oussama@insightance.ai"], ["Website", "insightance.ai"],
  ], [3200, 5826]),
  P(""),
  P("Partijen hebben een afspraak gemaakt over het bouwen en eventueel beheren van een automatisering (hierna: “de Opdracht”). Bij die Opdracht verwerkt Insightance persoonsgegevens voor de Klant. Partijen leggen in deze overeenkomst vast hoe dat gebeurt, zoals artikel 28 lid 3 van de Algemene verordening gegevensbescherming (AVG) vereist."),

  H1("Artikel 1. Begrippen"),
  P("Woorden als persoonsgegevens, verwerken, betrokkene, verwerkingsverantwoordelijke, verwerker, subverwerker en inbreuk in verband met persoonsgegevens (datalek) hebben in deze overeenkomst dezelfde betekenis als in de AVG. Verder betekent:"),
  B("**Oplossing:** de automatisering die Insightance voor de Klant bouwt en eventueel beheert, zoals beschreven in Bijlage 1."),
  B("**Variant Onderhoud:** de Oplossing draait op een server van Insightance en Insightance beheert haar doorlopend."),
  B("**Variant Overdracht:** Insightance bouwt de Oplossing en draagt haar volledig over aan de Klant, waarna Insightance geen toegang meer heeft."),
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
  L("4.3", "**Variant Overdracht:** de overeenkomst geldt voor de bouw- en testperiode. Zij eindigt op het moment dat Insightance de Oplossing heeft overgedragen, alle toegang van Insightance tot de systemen van de Klant is ingetrokken en artikel 12 is uitgevoerd. Vanaf de overdracht is de Klant zelf verantwoordelijk voor de Oplossing, de hosting en de afspraken met de leveranciers die hij daarbij gebruikt."),
  L("4.4", "Verplichtingen die naar hun aard doorlopen, zoals geheimhouding (artikel 5) en aansprakelijkheid (artikel 13), blijven ook na het einde gelden."),

  H1("Artikel 5. Geheimhouding"),
  L("5.1", "Insightance houdt de persoonsgegevens en alle andere vertrouwelijke informatie van de Klant geheim."),
  L("5.2", "Alleen Insightance zelf (de eigenaar) heeft toegang tot de persoonsgegevens. Schakelt Insightance ooit een medewerker of freelancer in die toegang krijgt, dan legt zij die persoon dezelfde geheimhoudingsplicht op."),
  L("5.3", "De geheimhouding geldt niet als de wet of een rechterlijke uitspraak Insightance verplicht om gegevens te verstrekken. Insightance meldt dat dan vooraf aan de Klant, tenzij dat niet mag."),

  H1("Artikel 6. Beveiliging"),
  L("6.1", "Insightance neemt passende technische en organisatorische maatregelen om de persoonsgegevens te beveiligen tegen verlies en onrechtmatige verwerking, zoals artikel 32 AVG vraagt. Die maatregelen staan in gewone taal in Bijlage 2."),
  L("6.2", "Insightance mag de maatregelen aanpassen, zolang het beveiligingsniveau daardoor niet lager wordt."),
  L("6.3", "De Klant beoordeelt zelf of de maatregelen passen bij de gegevens die hij laat verwerken, en meldt het Schriftelijk als hij aanvullende maatregelen nodig vindt. Extra maatregelen op verzoek van de Klant kunnen kosten met zich meebrengen; Insightance overlegt daar vooraf over."),

  H1("Artikel 7. Subverwerkers"),
  L("7.1", "De Klant geeft Insightance algemene toestemming om de subverwerkers uit Bijlage 3 in te schakelen."),
  L("7.2", "Wil Insightance een nieuwe subverwerker inschakelen of een bestaande vervangen, dan meldt zij dat minstens 14 dagen vooraf Schriftelijk aan de Klant. De Klant kan binnen die 14 dagen met redenen bezwaar maken. Komen partijen er dan samen niet uit, dan mag de Klant de Opdracht beëindigen voor het deel waarvoor de nieuwe subverwerker nodig is."),
  L("7.3", "Insightance legt elke subverwerker minstens dezelfde privacyverplichtingen op als in deze overeenkomst staan. Insightance blijft tegenover de Klant verantwoordelijk voor wat haar subverwerkers doen."),
  L("7.4", "Systemen die de Klant zelf afneemt, zoals zijn eigen e-mailaccount (Google of Microsoft), boekhoudpakket (bijvoorbeeld Exact Online) of WhatsApp Business-account (Meta), zijn geen subverwerkers van Insightance. De Klant heeft daarvoor een eigen overeenkomst met die leverancier. Insightance sluit er alleen op aan, met de toegang die de Klant haar geeft. Deze systemen staan ter informatie in Bijlage 1."),

  H1("Artikel 8. Doorgifte buiten de Europese Economische Ruimte"),
  L("8.1", "Insightance verwerkt persoonsgegevens zoveel mogelijk binnen de Europese Economische Ruimte (EER). De server van Insightance staat in Duitsland."),
  L("8.2", "Voor AI-verwerking gebruikt Insightance de Claude API van Anthropic, waarbij gegevens naar de Verenigde Staten kunnen gaan. Deze doorgifte gebeurt op basis van de standaardcontractbepalingen (Standard Contractual Clauses) van de Europese Commissie uit 2021, die onderdeel zijn van de verwerkersovereenkomst die Insightance met Anthropic heeft. Volgens de zakelijke voorwaarden van Anthropic worden gegevens die via de API worden verwerkt niet gebruikt om AI-modellen te trainen."),
  L("8.3", "Insightance geeft geen persoonsgegevens door naar andere landen buiten de EER zonder voorafgaande Schriftelijke toestemming van de Klant en zonder passende waarborgen zoals de AVG die vraagt."),

  H1("Artikel 9. Hulp aan de Klant"),
  L("9.1", "Wil een betrokkene zijn rechten uitoefenen, zoals inzage, correctie of verwijdering, dan helpt Insightance de Klant daarbij voor zover dat redelijk is. Komt zo'n verzoek bij Insightance binnen, dan stuurt zij het binnen 2 werkdagen door naar de Klant en beantwoordt het niet zelf."),
  L("9.2", "Insightance helpt de Klant ook, voor zover redelijk, bij een gegevensbeschermingseffectbeoordeling (DPIA), een voorafgaande raadpleging van de Autoriteit Persoonsgegevens en het nakomen van de beveiligingsplicht."),
  L("9.3", "Kost deze hulp meer dan een uur per verzoek, dan mag Insightance de extra tijd tegen haar gebruikelijke uurtarief rekenen, na overleg vooraf."),

  H1("Artikel 10. Datalekken"),
  L("10.1", "Ontdekt Insightance een datalek, of heeft zij een redelijk vermoeden daarvan, dan meldt zij dat **binnen 24 uur** na ontdekking aan de contactpersoon van de Klant uit Bijlage 1."),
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
  L("13.2", "De aansprakelijkheid van Insightance tegenover de Klant is, voor zover de wet dat toestaat, per jaar beperkt tot:"),
  B("bij de **Variant Onderhoud**: het totaalbedrag dat de Klant in de 12 maanden vóór de schadeveroorzakende gebeurtenis aan Insightance heeft betaald voor de Opdracht;"),
  B("bij de **Variant Overdracht**: het bedrag van de Opdracht (exclusief eventuele btw)."),
  L("13.3", "Insightance is niet aansprakelijk voor indirecte schade, zoals gederfde winst, gemiste besparingen of schade door bedrijfsstilstand."),
  L("13.4", "De beperkingen in 13.2 en 13.3 gelden niet als de schade het gevolg is van opzet of bewuste roekeloosheid van Insightance. De rechten die betrokkenen op grond van de AVG (artikel 82) zelf hebben, worden door deze overeenkomst niet beperkt."),
  L("13.5", "Een boete die de Autoriteit Persoonsgegevens aan een partij oplegt, blijft voor rekening van die partij, tenzij de boete aantoonbaar het gevolg is van een tekortkoming van de andere partij; dan geldt artikel 13.2."),
  L("13.6", "De Klant meldt schade zo snel mogelijk, en uiterlijk binnen 12 maanden nadat hij de schade heeft ontdekt, Schriftelijk aan Insightance."),

  H1("Artikel 14. Wijzigingen"),
  L("14.1", "Wijzigingen in deze overeenkomst gelden alleen als beide partijen ze Schriftelijk hebben afgesproken."),
  L("14.2", "Bijlage 1 kan per nieuwe Opdracht worden aangevuld. Bijlage 2 en 3 kan Insightance actualiseren volgens artikel 6.2 en 7.2."),
  L("14.3", "Verandert de wet zodanig dat deze overeenkomst moet worden aangepast, dan passen partijen haar in goed overleg aan."),

  H1("Artikel 15. Rangorde"),
  L("15.1", "Gaat deze overeenkomst over persoonsgegevens en staat er in een andere afspraak tussen partijen (zoals een offerte of algemene voorwaarden) iets anders, dan gaat deze overeenkomst voor."),

  H1("Artikel 16. Toepasselijk recht en geschillen"),
  L("16.1", "Op deze overeenkomst is Nederlands recht van toepassing."),
  L("16.2", "Partijen proberen een geschil eerst samen op te lossen. Lukt dat niet, dan wordt het voorgelegd aan de bevoegde rechter in het arrondissement Amsterdam."),

  PB(),
  H1("Ondertekening"),
  P("Aldus overeengekomen en ondertekend:"),
  TABEL(["Namens de Klant", "Namens Insightance"], [
    ["Naam: " + "....................................", "Naam: Oussama Hlalouch"],
    ["Functie: " + "....................................", "Functie: eigenaar"],
    ["Plaats: " + "....................................", "Plaats: Amsterdam"],
    ["Datum: " + "....................................", "Datum: ...................................."],
    ["Handtekening:||||", "Handtekening:||||"],
  ], [4513, 4513]),
];

// ================= BIJLAGE 1 =================
const bijlage1 = [
  PB(),
  H1("Bijlage 1. Gegevens van deze opdracht (per klant invullen)"),
  P("Vul dit blad per klant in. Krijgt dezelfde klant later een nieuwe oplossing, vul dan een nieuwe Bijlage 1 in of vul deze aan, met datum."),
  H2("1. De oplossing"),
  TABEL(["Onderdeel", "In te vullen"], [
    ["Naam van de oplossing", IN],
    ["Wat doet de oplossing? (in 2 tot 3 zinnen)", "Bijvoorbeeld: ontbrekende stukken per klant opvragen en herinneringen sturen; concept-antwoorden op klantmails klaarzetten; betalingen koppelen aan facturen; binnengekomen documenten sorteren.|" + IN],
    ["Gekozen variant (aankruisen)", "☐ Variant Onderhoud (draait op server van Insightance, doorlopend beheer)|☐ Variant Overdracht (bouwen en overdragen, daarna geen toegang)"],
    ["Startdatum", IN],
    ["Verwachte datum overdracht (alleen Variant Overdracht)", IN],
  ], [3200, 5826]),
  H2("2. Welke persoonsgegevens (aankruisen)"),
  TABEL(["Soort gegevens", "Ja", "Toelichting"], [
    ["Naam, adres, e-mail, telefoonnummer", "☐", ""],
    ["Inhoud van e-mails en berichten (ook WhatsApp)", "☐", ""],
    ["Financiële gegevens (facturen, betalingen, banktransacties, IBAN)", "☐", ""],
    ["Documenten van klanten (loonstroken, jaaropgaven, contracten)", "☐", ""],
    ["Kopie identiteitsbewijs en/of BSN (alleen bij wettelijke plicht, zoals de Wwft)", "☐", "Grondslag: " + "...................."],
    ["Gegevens van medewerkers van de Klant (naam, e-mail, inloggegevens)", "☐", ""],
    ["Overig", "☐", IN],
  ], [5000, 700, 3326]),
  P("Bijzondere persoonsgegevens (zoals gezondheid, religie, strafrechtelijke gegevens) worden **niet** verwerkt, tenzij hier uitdrukkelijk anders staat: " + "...................................."),
  H2("3. Van wie (betrokkenen)"),
  TABEL(["Betrokkenen", "Ja"], [
    ["Klanten van de Klant (en hun contactpersonen)", "☐"],
    ["Medewerkers van de Klant", "☐"],
    ["Leveranciers of andere relaties van de Klant", "☐"],
    ["Overig: " + "....................................", "☐"],
  ], [8000, 1026]),
  H2("4. Doel en bewaartermijnen"),
  TABEL(["Onderdeel", "In te vullen"], [
    ["Doel van de verwerking", "Uitvoeren van de Opdracht zoals beschreven onder 1. " + "...................................."],
    ["Hoe lang bewaart de oplossing gegevens?", "Bijvoorbeeld: berichten en documenten maximaal 90 dagen; logbestanden maximaal 30 dagen; daarna automatisch verwijderd.|" + IN],
    ["Na afloop van de overeenkomst", "Teruggeven en verwijderen binnen 30 dagen (artikel 12); bij Variant Overdracht direct na de overdracht."],
  ], [3200, 5826]),
  H2("5. Systemen van de Klant waar de oplossing op aansluit"),
  P("Deze systemen neemt de Klant zelf af; het zijn geen subverwerkers van Insightance (artikel 7.4)."),
  TABEL(["Systeem", "Ja", "Account van de Klant"], [
    ["E-mail: Google Workspace / Gmail", "☐", IN],
    ["E-mail: Microsoft 365 / Outlook", "☐", IN],
    ["Boekhoudpakket (bijv. Exact Online)", "☐", IN],
    ["WhatsApp Business (Meta)", "☐", IN],
    ["Overig", "☐", IN],
  ], [4000, 700, 4326]),
  H2("6. Subverwerkers van Insightance voor deze opdracht"),
  TABEL(["Subverwerker", "Gebruikt", "Opmerking"], [
    ["Hetzner Online GmbH (hosting, Duitsland)", "☐", "Alleen bij Variant Onderhoud, of tijdelijk tijdens bouw/test"],
    ["Anthropic (Claude API, AI-verwerking, VS)", "☐", "Standaardcontractbepalingen (artikel 8)"],
    ["Overig", "☐", IN],
  ], [4000, 1026, 4000]),
  H2("7. Contactpersonen"),
  TABEL(["Rol", "Naam", "E-mail en telefoon"], [
    ["Contactpersoon Klant voor datalekken", "....................", "...................................."],
    ["Contactpersoon Klant voor privacy (indien anders)", "....................", "...................................."],
    ["Contactpersoon Insightance", "Oussama Hlalouch", "oussama@insightance.ai"],
  ], [3200, 2400, 3426]),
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
  H1("Bijlage 3. Subverwerkers"),
  P("Dit zijn de partijen die Insightance kan inschakelen bij het verwerken van persoonsgegevens voor de Klant. In Bijlage 1 staat welke voor een bepaalde opdracht worden gebruikt."),
  TABEL(["Subverwerker", "Wat doet deze partij", "Waar", "Waarborg"], [
    ["Hetzner Online GmbH, Gunzenhausen (Duitsland)", "Hosting van de server waarop de oplossing draait", "Duitsland (EU)", "Verwerkersovereenkomst (AV-Vertrag) met Insightance"],
    ["Anthropic PBC, San Francisco (Verenigde Staten)", "AI-verwerking via de Claude API (bijvoorbeeld tekst lezen, samenvatten, concept-antwoord maken)", "Verenigde Staten", "Data Processing Addendum met EU-standaardcontractbepalingen (2021); API-gegevens worden niet gebruikt voor training"],
  ], [2300, 2700, 1500, 2526]),
  P(""),
  P("Systemen die de Klant zelf afneemt (zoals Google, Microsoft, Exact Online of Meta/WhatsApp) zijn geen subverwerkers van Insightance; zie artikel 7.4 en Bijlage 1 onderdeel 5."),
  P("Laatst bijgewerkt: december 2026."),
];

const contractDoc = new Document({
  creator: "Insightance", title: "Verwerkersovereenkomst Insightance", styles, numbering,
  sections: [{ properties: { page: { margin: { top: 1300, bottom: 1300, left: 1440, right: 1440 } } }, footers: { default: voet() },
    children: [...contract, ...bijlage1, ...bijlage2, ...bijlage3] }],
});

// ================= UITLEG =================
const uitleg = [
  new Paragraph({ style: "Title", children: [new TextRun("Verwerkersovereenkomst: zo vul je hem in")] }),
  P("Korte handleiding voor Oussama. Niet meesturen naar de klant.", { spacing: { after: 240 } }),
  KADER("**Geen juridisch advies.** Laat het model één keer checken door je vriendin en, zodra er echte klanten zijn, door een jurist."),
  H1("1. Is er een verwerkersovereenkomst nodig?"),
  B("**Ja**, zodra jij (of je server, of Claude via de API) bij echte persoonsgegevens van de klant of van zijn klanten komt: mailbox, boekhouding, WhatsApp, documenten, ID-bewijzen. Ook als dat alleen tijdens bouwen of testen is."),
  B("**Nee**, als je alleen met nep- of testgegevens bouwt en de klant het daarna zelf op echte gegevens aanzet, zonder dat jij toegang hebt."),
  B("Eén overeenkomst per klant. Tweede klus bij dezelfde klant: alleen Bijlage 1 aanvullen."),
  H1("2. Wat vul je per klant in?"),
  B("**Voorblad (Partijen):** bedrijfsnaam, KvK, adres, wie tekent, e-mail."),
  B("**Bijlage 1:** de oplossing en de variant (Onderhoud of Overdracht), welke gegevens, van wie, bewaartermijnen, welke systemen van de klant, welke subverwerkers, en de contactpersoon voor datalekken."),
  B("Artikel 1 tot en met 16, Bijlage 2 en Bijlage 3 laat je staan."),
  B("Sla per klant een eigen kopie op, bijvoorbeeld “Verwerkersovereenkomst Insightance - [klantnaam] - [datum].docx”. Deze ingevulde versies NIET in de openbare GitHub-map zetten."),
  H1("3. Ondertekenen"),
  B("Stuur hem mee met je voorstel of offerte, of als bijlage bij de opdrachtbevestiging."),
  B("Ondertekenen kan op papier, met een gescande handtekening, of digitaal (bijvoorbeeld met een gratis e-sign tool). Bewaar de getekende versie bij de klantgegevens."),
  H1("4. Eenmalig voor jezelf regelen"),
  B("**Hetzner:** verwerkersovereenkomst (AV-Vertrag) afsluiten in je Hetzner-account (staat op 8 december in je agenda)."),
  B("**Anthropic:** zit automatisch in de zakelijke voorwaarden van de API. Niets te doen, maar weet dat het zo is."),
  B("**Verzekering:** beroepsaansprakelijkheidsverzekering regelen rond je eerste opdracht."),
  H1("5. Bij een datalek (stappenplan)"),
  B("Stop het lek zo snel mogelijk (wachtwoorden wijzigen, toegang blokkeren, oplossing uitzetten)."),
  B("Meld het **binnen 24 uur** aan de contactpersoon uit Bijlage 1: wat, wanneer, welke gegevens, hoeveel mensen, wat je al gedaan hebt."),
  B("De klant beslist of hij het binnen 72 uur meldt bij de Autoriteit Persoonsgegevens. Jij helpt met informatie."),
  B("Schrijf voor jezelf op wat er gebeurde en wat je hebt gedaan (je datalekkenlogboek)."),
  H1("6. Na afloop"),
  B("Binnen 30 dagen (bij Overdracht: direct) gegevens teruggeven of verwijderen, ook back-ups en logbestanden, en de klant per mail laten weten dat het gebeurd is."),
];
const uitlegDoc = new Document({
  creator: "Insightance", title: "Uitleg verwerkersovereenkomst", styles, numbering,
  sections: [{ properties: { page: { margin: { top: 1300, bottom: 1300, left: 1440, right: 1440 } } }, children: uitleg }],
});

(async () => {
  fs.mkdirSync(UIT, { recursive: true });
  fs.writeFileSync(path.join(UIT, "Verwerkersovereenkomst Insightance (model).docx"), await Packer.toBuffer(contractDoc));
  fs.writeFileSync(path.join(UIT, "Uitleg - zo vul je de verwerkersovereenkomst in.docx"), await Packer.toBuffer(uitlegDoc));
  console.log("klaar");
})();
