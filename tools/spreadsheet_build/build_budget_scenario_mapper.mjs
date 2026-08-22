import fs from "node:fs/promises";
import { SpreadsheetFile, Workbook } from "@oai/artifact-tool";

const outputPath = "/Users/cedricdeschaut/code/wedding/outputs/budget_mapper/wedding_budget_scenario_mapper.xlsx";
const renderDir = "/Users/cedricdeschaut/code/wedding/outputs/budget_mapper/rendered";

const scenarios = [
  { label: "Official Silver 100", guests: 100, pkg: "Silver", fx: 18.5, hours: 0, friday: 70, cenote: 30, video: 1, bags: 1, contingency: 0.05, deposit: 5000, cap: 650000, attire: 1, booth: 0 },
  { label: "Actual Gold Quote 100", guests: 100, pkg: "Gold", fx: 18.5, hours: 0, friday: 85, cenote: 30, video: 1, bags: 1, contingency: 0.05, deposit: 5000, cap: 650000, attire: 1, booth: 0 },
  { label: "Platinum Package 100", guests: 100, pkg: "Platinum", fx: 18.5, hours: 0, friday: 85, cenote: 30, video: 1, bags: 1, contingency: 0.05, deposit: 5000, cap: 670000, attire: 1, booth: 0 },
  { label: "Likely Silver 132", guests: 132, pkg: "Silver", fx: 18.5, hours: 0, friday: 100, cenote: 40, video: 1, bags: 1, contingency: 0.075, deposit: 5000, cap: 710000, attire: 1, booth: 1 },
  { label: "Likely Gold 132", guests: 132, pkg: "Gold", fx: 18.5, hours: 0, friday: 100, cenote: 40, video: 1, bags: 1, contingency: 0.075, deposit: 5000, cap: 740000, attire: 1, booth: 1 },
  { label: "Likely Platinum 132", guests: 132, pkg: "Platinum", fx: 18.5, hours: 0, friday: 100, cenote: 40, video: 1, bags: 1, contingency: 0.075, deposit: 5000, cap: 760000, attire: 1, booth: 1 },
  { label: "Stress Silver 189", guests: 189, pkg: "Silver", fx: 18.5, hours: 1, friday: 140, cenote: 50, video: 1, bags: 1, contingency: 0.1, deposit: 5000, cap: 930000, attire: 1, booth: 1 },
  { label: "Stress Gold 189", guests: 189, pkg: "Gold", fx: 18.5, hours: 1, friday: 140, cenote: 50, video: 1, bags: 1, contingency: 0.1, deposit: 5000, cap: 980000, attire: 1, booth: 1 },
  { label: "Stress Platinum 189", guests: 189, pkg: "Platinum", fx: 18.5, hours: 1, friday: 140, cenote: 50, video: 1, bags: 1, contingency: 0.1, deposit: 5000, cap: 1030000, attire: 1, booth: 1 },
];

const scenarioCols = ["B", "C", "D", "E", "F", "G", "H", "I", "J"];
const scenarioRange = "B:J";
const fullWidth = "A:K";
const noteCol = "K";

const money = '"$"#,##0;[Red]("$"#,##0);-';
const usd = '"$"#,##0;[Red]("$"#,##0);-';
const pct = "0.0%";
const count = "#,##0";
const blueInput = "#0000FF";
const dark = "#1F2933";
const teal = "#0F766E";
const gold = "#FDE68A";
const softBlue = "#E0F2FE";
const softGreen = "#DCFCE7";
const softRed = "#FEE2E2";
const softGrey = "#F8FAFC";
const border = "#D8DEE4";

const workbook = Workbook.create();
const mapper = workbook.worksheets.add("Scenario Mapper");
const mapperUsd = workbook.worksheets.add("Scenario Mapper USD");
const assumptions = workbook.worksheets.add("Sources & Assumptions");
const guest = workbook.worksheets.add("Guest List Summary");
const checks = workbook.worksheets.add("Checks");

function setValues(sheet, range, values) {
  sheet.getRange(range).values = values;
}

function setFormulas(sheet, range, formulas) {
  sheet.getRange(range).formulas = formulas;
}

function style(range, format) {
  range.format = format;
}

function row(values, note = "") {
  return [values[0], ...values.slice(1), note];
}

function scenarioValues(key) {
  return scenarios.map((scenario) => scenario[key]);
}

function scenarioFormulas(factory) {
  return scenarioCols.map((col) => factory(col));
}

function section(sheet, rowNumber, label) {
  const range = `A${rowNumber}:K${rowNumber}`;
  setValues(sheet, range, [[label, "", "", "", "", "", "", "", "", "", ""]]);
  style(sheet.getRange(range), {
    fill: dark,
    font: { bold: true, color: "#FFFFFF", size: 11 },
    horizontalAlignment: "left",
    verticalAlignment: "center",
  });
}

function packageRate(col) {
  return `INDEX('Sources & Assumptions'!$B$5:$B$7,MATCH(${col}$5,{"Silver","Gold","Platinum"},0))`;
}

function styleScenarioSheet(sheet, currencyFormat) {
  style(sheet.getRange("A3:K3"), {
    fill: teal,
    font: { bold: true, color: "#FFFFFF" },
    horizontalAlignment: "center",
    verticalAlignment: "center",
    wrapText: true,
  });
  style(sheet.getRange("A4:K16"), {
    borders: { preset: "all", style: "thin", color: border },
    verticalAlignment: "center",
    wrapText: true,
  });
  style(sheet.getRange("B4:J16"), {
    fill: gold,
    font: { color: blueInput },
    borders: { preset: "all", style: "thin", color: border },
    horizontalAlignment: "center",
  });
  for (const range of ["A19:K40", "A43:K56", "A59:K67", "A70:C79"]) {
    style(sheet.getRange(range), {
      borders: { preset: "all", style: "thin", color: border },
      verticalAlignment: "center",
      wrapText: true,
    });
  }
  for (const range of ["A19:K19", "A43:K43", "A59:K59", "A70:C70"]) {
    style(sheet.getRange(range), {
      fill: softBlue,
      font: { bold: true, color: "#102A43" },
      horizontalAlignment: "center",
      verticalAlignment: "center",
      wrapText: true,
    });
  }
  style(sheet.getRange("A21:K28"), {
    fill: softGrey,
    font: { color: "#52616B", italic: true },
    borders: { preset: "all", style: "thin", color: border },
    verticalAlignment: "center",
    wrapText: true,
  });
  style(sheet.getRange("A29:K30"), {
    fill: "#FFF7CC",
    font: { bold: true },
    borders: { preset: "all", style: "thin", color: border },
    verticalAlignment: "center",
    wrapText: true,
  });
  style(sheet.getRange("A40:K40"), {
    fill: softGreen,
    font: { bold: true },
    borders: { preset: "all", style: "thin", color: border },
  });
  style(sheet.getRange("A62:K62"), {
    fill: "#DBEAFE",
    font: { bold: true, size: 12 },
    borders: { preset: "all", style: "thin", color: border },
  });
  sheet.getRange("B4:J4").format.numberFormat = count;
  sheet.getRange("B6:J6").format.numberFormat = "0.00";
  sheet.getRange("B7:J11").format.numberFormat = count;
  sheet.getRange("B12:J12").format.numberFormat = pct;
  sheet.getRange("B13:J14").format.numberFormat = currencyFormat;
  sheet.getRange("B15:J16").format.numberFormat = count;
  sheet.getRange("B20:J67").format.numberFormat = currencyFormat;
  sheet.getRange("B70:C79").format.numberFormat = currencyFormat;
  sheet.getRange("K4:K67").format.font = { color: "#52616B", italic: true };
  sheet.getRange("B67:J67").conditionalFormats.addCellIs({
    operator: "lessThan",
    formula: 0,
    format: { fill: softRed, font: { color: "#991B1B", bold: true } },
  });
  sheet.getRange("B67:J67").conditionalFormats.addCellIs({
    operator: "greaterThanOrEqual",
    formula: 0,
    format: { fill: softGreen, font: { color: "#166534", bold: true } },
  });
}

function buildAssumptions() {
  setValues(assumptions, "A1:F1", [["Wedding Budget Scenario Mapper - Source Assumptions", "", "", "", "", ""]]);
  style(assumptions.getRange("A1:F1"), {
    fill: dark,
    font: { bold: true, color: "#FFFFFF", size: 16 },
    horizontalAlignment: "left",
  });
  setValues(assumptions, "A3:F3", [["Driver", "Value", "Unit", "Source", "Source detail", "Model note"]]);
  setValues(assumptions, "A4:F24", [
    ["Contract base guests", 100, "guests", "wedding_budget_tracker.xlsx", "Guest Summary and package comparison", "Base package is modeled as a 100-guest minimum."],
    ["Silver per-person rate", 1794.315, "MXN/person", "Platinum_paquete.jpeg", "Silver package image: 96.99 USD p/p before taxes, modeled at 18.5 FX.", "Used for a clean official-package comparison."],
    ["Gold per-person rate", 2238.315, "MXN/person", "Gold package PDF + Platinum_paquete.jpeg", "Gold image: 120.99 USD p/p before taxes; Gold PDF base for 100 pax = 223,831.50 MXN.", "Ties to the actual Gold PDF."],
    ["Platinum per-person rate", 2349.315, "MXN/person", "Platinum_paquete.jpeg", "Platinum image: 126.99 USD p/p before taxes; base for 100 pax = 234,931.50 MXN.", "Adds cake, more seating/decor, runners, tablecloths, table numbers, market lights, centerpieces, and lounge."],
    ["DJ 7 hours", 30000, "MXN", "wedding_budget_tracker.xlsx", "Bilingual, full sound and lighting.", "Venue-provided add-on."],
    ["Ceremony and cocktail sound", 4000, "MXN", "wedding_budget_tracker.xlsx", "2 hours: speaker, mixer, microphone.", "Modeled for all scenarios."],
    ["Cortina de luces", 11100, "MXN", "wedding_budget_tracker.xlsx", "Full reception light curtain.", "Modeled separately from Platinum market lights until Blue Venado confirms they are the same item."],
    ["Manual package adjustment", 0, "MXN", "Scenario mapper", "Optional override line reserved for quote cleanups.", "Keep at zero unless a vendor amendment changes one package only."],
    ["Service setup rate", 0.15, "% of base package", "PDF quote and tracker", "Servicio montaje y desmontaje 15%.", "Applied only to the 100-person package base."],
    ["IVA rate", 0.16, "%", "PDF quote and tracker", "IVA 16%.", "Applied to venue subtotal and extra guests."],
    ["Fallback extra guest rate before IVA", 2238.32, "MXN/person", "wedding_budget_tracker.xlsx", "Gold extra guest cost: 2,238.32 MXN + IVA/pp.", "Used as a reference; scenario formulas now follow the selected package rate."],
    ["Extra reception hour", 10000, "MXN/hour", "wedding_budget_tracker.xlsx", "Extra hour cost: 10,000 MXN/hr from 2AM-3AM.", "Optional input at the top of the model."],
    ["Friday welcome cost per guest", 0, "MXN/person", "Wedding planning update", "Guests will pay the Friday welcome / boat event themselves.", "Kept in the mapper for headcount planning, excluded from couple-paid budget."],
    ["Cenote ritual base", 1600, "USD", "Wedding 2 day Plan.docx", "Maya ritual: only 30 people inside (1,600 USD).", "Converted at scenario FX rate."],
    ["Cenote included guests", 30, "guests", "Wedding 2 day Plan.docx", "Only 30 people inside.", "Extra guests are charged below."],
    ["Cenote extra guest rate", 100, "MXN/person", "Wedding 2 day Plan.docx", "100 MXN extra per person.", "Only applies above 30 ceremony guests."],
    ["Deposit paid", 5000, "USD", "wedding_budget_tracker.xlsx", "Deposit paid via Wise, May 25, 2026.", "Converted at scenario FX rate."],
    ["Current signed quote total", 247760.96, "MXN", "PDF package quote", "Eco Charming Silver total dated 2026-05-05, valid to 2026-05-30.", "Separate from tracker's Silver comparison quote."],
    ["Gold venue quote total", 345535.27, "MXN", "Gold package PDF", "Gold quote total: 345,535.27 MXN.", "Used as a check on the formula model."],
    ["Total names across guest lists", 189, "people", "wedding_budget_tracker.xlsx", "Guest Summary warns about approximately 189 names.", "Upper stress case."],
    ["Likely decline rate", 0.3, "%", "wedding_budget_tracker.xlsx", "Tracker note: approximately 30% decline for destination weddings.", "Used to show expected attendance pressure."],
  ]);
  style(assumptions.getRange("A3:F3"), { fill: teal, font: { bold: true, color: "#FFFFFF" }, horizontalAlignment: "center", verticalAlignment: "center", wrapText: true });
  style(assumptions.getRange("A4:F24"), { borders: { preset: "all", style: "thin", color: border }, verticalAlignment: "top", wrapText: true });
  assumptions.getRange("B4:B4").format.numberFormat = count;
  assumptions.getRange("B5:B7").format.numberFormat = '"$"#,##0.000';
  assumptions.getRange("B8:B11").format.numberFormat = money;
  assumptions.getRange("B12:B13").format.numberFormat = pct;
  assumptions.getRange("B14:B16").format.numberFormat = money;
  assumptions.getRange("B17:B17").format.numberFormat = usd;
  assumptions.getRange("B18:B18").format.numberFormat = count;
  assumptions.getRange("B19:B19").format.numberFormat = money;
  assumptions.getRange("B20:B20").format.numberFormat = usd;
  assumptions.getRange("B21:B22").format.numberFormat = money;
  assumptions.getRange("B23:B23").format.numberFormat = count;
  assumptions.getRange("B24:B24").format.numberFormat = pct;
  assumptions.getRange("B5:B24").format.font = { color: blueInput };
}

function buildScenarioMapper() {
  setValues(mapper, "A1:K1", [["Wedding Budget Scenario Mapper", "", "", "", "", "", "", "", "", "", ""]]);
  style(mapper.getRange("A1:K1"), { fill: dark, font: { bold: true, color: "#FFFFFF", size: 16 }, horizontalAlignment: "left" });
  setValues(mapper, "A2:K2", [["Edit the yellow cells in rows 4-16 to remap guest count, package, FX, optional items, and contingency. Friday welcome stays self-paid by guests.", "", "", "", "", "", "", "", "", "", ""]]);
  style(mapper.getRange("A2:K2"), { fill: softGrey, font: { italic: true, color: "#52616B" } });

  setValues(mapper, "A3:K3", [["Input Driver", ...scenarioValues("label"), "Notes"]]);
  setValues(mapper, "A4:K16", [
    row(["Guest count", ...scenarioValues("guests")], "Venue package is modeled as a 100-person minimum."),
    row(["Package option", ...scenarioValues("pkg")], "Silver 96.99, Gold 120.99, Platinum 126.99 USD p/p before taxes."),
    row(["FX rate (MXN/USD)", ...scenarioValues("fx")], "Used for USD conversion and deposit."),
    row(["Extra reception hours", ...scenarioValues("hours")], "Venue note: 10,000 MXN/hr from 2AM to 3AM."),
    row(["Friday welcome guests", ...scenarioValues("friday")], "Self-paid by guests; kept for headcount planning only."),
    row(["Cenote ceremony guests", ...scenarioValues("cenote")], "30 included in the 1,600 USD ritual note; 100 MXN/person after that."),
    row(["Include video? (1/0)", ...scenarioValues("video")], "Videographer line from tracker: 25,000 MXN."),
    row(["Include welcome bags? (1/0)", ...scenarioValues("bags")], "Welcome bags scale at 50 MXN/person."),
    row(["Contingency %", ...scenarioValues("contingency")], "Emergency fund / contingency."),
    row(["Deposit paid (USD)", ...scenarioValues("deposit")], "Deposit paid via Wise."),
    row(["Budget cap (MXN)", ...scenarioValues("cap")], "Editable planning ceiling for each scenario."),
    row(["Include personal attire? (1/0)", ...scenarioValues("attire")], "Gown, groom attire, hair and makeup."),
    row(["Include photobooth? (1/0)", ...scenarioValues("booth")], "Optional tracker line: 5,000 MXN."),
  ]);

  section(mapper, 18, "Venue Package");
  setValues(mapper, "A19:K40", [
    ["Cost line", ...scenarioValues("label"), "Formula note"],
    row(["Base package for 100 guests", ...Array(scenarios.length).fill(null)], "Contains the core package inclusions listed below."),
    row(["Included: 3-course dinner", ...Array(scenarios.length).fill(null)], "Informational row; cost is inside the package base."),
    row(["Included: 9h basic international open bar", ...Array(scenarios.length).fill(null)], "Informational row; cost is inside the package base."),
    row(["Included: venue rental / private event", ...Array(scenarios.length).fill(null)], "Informational row; exact event hours differ by quote/package."),
    row(["Included: captain, day coordinator, waiters, cleaning, security", ...Array(scenarios.length).fill(null)], "All packages note core event staffing."),
    row(["Included: reception fabric decor", ...Array(scenarios.length).fill(null)], "Quoted as telas en forma de octopus."),
    row(["Included: furniture, seating, lounge/periqueras", ...Array(scenarios.length).fill(null)], "Gold/Platinum improve furniture and seating mix versus Silver."),
    row(["Included/package dependent: linens, centerpieces, table numbers", ...Array(scenarios.length).fill(null)], "Gold includes basic centerpieces; Platinum adds more table styling items."),
    row(["Included/promo: mariachi 45 min", ...Array(scenarios.length).fill(null)], "Pronto pago promo in Silver/Gold quotes; verify availability in final contract."),
    row(["Silver must add: round tables + crossback chair/furniture upgrade", ...Array(scenarios.length).fill(null)], "Gold/Platinum include round tables and crossback-style seating; source note estimates 12,950 MXN vs Silver."),
    row(["Silver must add: basic centerpieces", ...Array(scenarios.length).fill(null)], "Gold/Platinum include basic national-flower centerpieces; tracker estimate is 15,000 MXN if sourced for Silver."),
    row(["Extra guests above 100 incl. IVA", ...Array(scenarios.length).fill(null)], "MAX(guest count - 100, 0) x selected package rate x 1.16."),
    row(["DJ 7 hours", ...Array(scenarios.length).fill(null)], "Venue add-on from tracker."),
    row(["Ceremony and cocktail sound", ...Array(scenarios.length).fill(null)], "Venue add-on from tracker."),
    row(["Cortina de luces", ...Array(scenarios.length).fill(null)], "Venue add-on from tracker; separate from market lights unless Blue Venado confirms otherwise."),
    row(["Manual package adjustment", ...Array(scenarios.length).fill(null)], "Reserved override line; currently zero for official package comparison."),
    row(["Extra reception hours", ...Array(scenarios.length).fill(null)], "10,000 MXN per hour."),
    row(["Venue subtotal before service/IVA", ...Array(scenarios.length).fill(null)], "Package/add-on subtotal before service and tax."),
    row(["Service setup 15%", ...Array(scenarios.length).fill(null)], "15% on the 100-person package base."),
    row(["IVA 16% on venue subtotal", ...Array(scenarios.length).fill(null)], "IVA applied to the subtotal before service."),
    row(["Venue total", ...Array(scenarios.length).fill(null)], "Subtotal + service + IVA."),
  ]);
  setFormulas(mapper, "B20:J40", [
    scenarioFormulas((col) => `=${packageRate(col)}*'Sources & Assumptions'!$B$4`),
    ...Array.from({ length: 8 }, () => scenarioFormulas(() => "=0")),
    scenarioFormulas((col) => `=IF(${col}$5="Silver",12950,0)`),
    scenarioFormulas((col) => `=IF(${col}$5="Silver",15000,0)`),
    scenarioFormulas((col) => `=MAX(0,${col}$4-'Sources & Assumptions'!$B$4)*${packageRate(col)}*(1+'Sources & Assumptions'!$B$13)`),
    scenarioFormulas(() => "='Sources & Assumptions'!$B$8"),
    scenarioFormulas(() => "='Sources & Assumptions'!$B$9"),
    scenarioFormulas(() => "='Sources & Assumptions'!$B$10"),
    scenarioFormulas(() => "='Sources & Assumptions'!$B$11"),
    scenarioFormulas((col) => `=${col}$7*'Sources & Assumptions'!$B$15`),
    scenarioFormulas((col) => `=SUM(${col}20:${col}36)`),
    scenarioFormulas((col) => `=${col}20*'Sources & Assumptions'!$B$12`),
    scenarioFormulas((col) => `=${col}37*'Sources & Assumptions'!$B$13`),
    scenarioFormulas((col) => `=SUM(${col}37:${col}39)`),
  ]);

  section(mapper, 42, "External and Weekend Costs");
  setValues(mapper, "A43:K56", [
    ["Cost line", ...scenarioValues("label"), "Formula note"],
    row(["Friday welcome / boat event", ...Array(scenarios.length).fill(null)], "Self-paid by guests; excluded from couple-paid budget."),
    row(["Cenote Maya ritual", ...Array(scenarios.length).fill(null)], "1,600 USD base converted to MXN plus 100 MXN/person over 30."),
    row(["Officiant and legal paperwork", ...Array(scenarios.length).fill(null)], "5,000 MXN officiant + 5,000 MXN legal/paperwork."),
    row(["Ceremony arch / altar decor", ...Array(scenarios.length).fill(null)], "Tracker estimate."),
    row(["Photography", ...Array(scenarios.length).fill(null)], "Full-day photographer."),
    row(["Videography", ...Array(scenarios.length).fill(null)], "Controlled by include video input."),
    row(["Other flowers and table styling", ...Array(scenarios.length).fill(null)], "Bouquet, ceremony flowers, and extra table styling only; basic centerpieces are handled in Venue Package above."),
    row(["Cake and midnight snack", ...Array(scenarios.length).fill(null)], "Cake + late-night food."),
    row(["Personal attire and beauty", ...Array(scenarios.length).fill(null)], "Controlled by personal attire input."),
    row(["Guest transportation", ...Array(scenarios.length).fill(null)], "Base 15,000 MXN plus 100 MXN/person over 100."),
    row(["Welcome bags", ...Array(scenarios.length).fill(null)], "Controlled by welcome bags input; 50 MXN/person."),
    row(["Stationery and signage", ...Array(scenarios.length).fill(null)], "Save-the-dates, invites, signage, menus, programs."),
    row(["Photobooth / polaroid station", ...Array(scenarios.length).fill(null)], "Controlled by photobooth input."),
  ]);
  setFormulas(mapper, "B44:J56", [
    scenarioFormulas((col) => `=${col}$8*'Sources & Assumptions'!$B$16`),
    scenarioFormulas((col) => `='Sources & Assumptions'!$B$17*${col}$6+MAX(0,${col}$9-'Sources & Assumptions'!$B$18)*'Sources & Assumptions'!$B$19`),
    scenarioFormulas(() => "=5000+5000"),
    scenarioFormulas(() => "=8000"),
    scenarioFormulas(() => "=35000"),
    scenarioFormulas((col) => `=${col}$10*25000`),
    scenarioFormulas(() => "=5000+8000+5000"),
    scenarioFormulas(() => "=8000+10000"),
    scenarioFormulas((col) => `=${col}$15*(40000+15000+8000)`),
    scenarioFormulas((col) => `=15000+MAX(0,${col}$4-'Sources & Assumptions'!$B$4)*100`),
    scenarioFormulas((col) => `=${col}$11*${col}$4*50`),
    scenarioFormulas(() => "=3000+5000+3000"),
    scenarioFormulas((col) => `=${col}$16*5000`),
  ]);

  section(mapper, 58, "Scenario Outputs");
  setValues(mapper, "A59:K67", [
    ["Output", ...scenarioValues("label"), "Formula note"],
    row(["Subtotal before contingency", ...Array(scenarios.length).fill(null)], "Venue total + external/weekend costs."),
    row(["Contingency", ...Array(scenarios.length).fill(null)], "Subtotal x editable contingency percentage."),
    row(["Grand total (MXN)", ...Array(scenarios.length).fill(null)], "Primary planning number."),
    row(["Approx. total (USD)", ...Array(scenarios.length).fill(null)], "Grand total / scenario FX."),
    row(["Deposit credit (MXN)", ...Array(scenarios.length).fill(null)], "Deposit USD x FX."),
    row(["Remaining to pay (MXN)", ...Array(scenarios.length).fill(null)], "Grand total less deposit credit."),
    row(["Cost per guest (MXN)", ...Array(scenarios.length).fill(null)], "Grand total / guest count."),
    row(["Budget headroom / (overrun)", ...Array(scenarios.length).fill(null)], "Budget cap less grand total."),
  ]);
  setFormulas(mapper, "B60:J67", [
    scenarioFormulas((col) => `=${col}40+SUM(${col}44:${col}56)`),
    scenarioFormulas((col) => `=${col}60*${col}$12`),
    scenarioFormulas((col) => `=${col}60+${col}61`),
    scenarioFormulas((col) => `=${col}62/${col}$6`),
    scenarioFormulas((col) => `=${col}$13*${col}$6`),
    scenarioFormulas((col) => `=${col}62-${col}64`),
    scenarioFormulas((col) => `=${col}62/${col}$4`),
    scenarioFormulas((col) => `=${col}$14-${col}62`),
  ]);

  setValues(mapper, "A70:C79", [["Chart Source", "Grand total MXN", "Remaining MXN"], ...scenarios.map((scenario) => [scenario.label, null, null])]);
  setFormulas(mapper, "B71:C79", scenarioCols.map((col) => [`=${col}62`, `=${col}65`]));
  const chart = mapper.charts.add("ColumnClustered", mapper.getRange("A70:C79"), "Auto");
  chart.title.text = "Scenario Total and Remaining Budget";
  chart.setPosition(mapper.getRange("A81:K100"));
  chart.width = 960;
  chart.height = 360;

  styleScenarioSheet(mapper, money);
  mapper.getRange("B13:J13").format.numberFormat = usd;
  mapper.getRange("B63:J63").format.numberFormat = usd;
}

function buildScenarioMapperUsd() {
  setValues(mapperUsd, "A1:K1", [["Wedding Budget Scenario Mapper - USD", "", "", "", "", "", "", "", "", "", ""]]);
  style(mapperUsd.getRange("A1:K1"), { fill: dark, font: { bold: true, color: "#FFFFFF", size: 16 }, horizontalAlignment: "left" });
  setValues(mapperUsd, "A2:K2", [["USD view of the MXN scenario mapper. Edit assumptions in the MXN tab; this tab converts each scenario using its FX rate.", "", "", "", "", "", "", "", "", "", ""]]);
  style(mapperUsd.getRange("A2:K2"), { fill: softGrey, font: { italic: true, color: "#52616B" } });

  setValues(mapperUsd, "A3:K3", [["Input Driver", ...scenarioValues("label"), "Notes"]]);
  setValues(mapperUsd, "A4:A16", [
    ["Guest count"],
    ["Package option"],
    ["FX rate (MXN/USD)"],
    ["Extra reception hours"],
    ["Friday welcome guests"],
    ["Cenote ceremony guests"],
    ["Include video? (1/0)"],
    ["Include welcome bags? (1/0)"],
    ["Contingency %"],
    ["Deposit paid (USD)"],
    ["Budget cap (USD)"],
    ["Include personal attire? (1/0)"],
    ["Include photobooth? (1/0)"],
  ]);
  setFormulas(mapperUsd, "B4:J16", [
    scenarioFormulas((col) => `='Scenario Mapper'!${col}4`),
    scenarioFormulas((col) => `='Scenario Mapper'!${col}5`),
    scenarioFormulas((col) => `='Scenario Mapper'!${col}6`),
    scenarioFormulas((col) => `='Scenario Mapper'!${col}7`),
    scenarioFormulas((col) => `='Scenario Mapper'!${col}8`),
    scenarioFormulas((col) => `='Scenario Mapper'!${col}9`),
    scenarioFormulas((col) => `='Scenario Mapper'!${col}10`),
    scenarioFormulas((col) => `='Scenario Mapper'!${col}11`),
    scenarioFormulas((col) => `='Scenario Mapper'!${col}12`),
    scenarioFormulas((col) => `='Scenario Mapper'!${col}13`),
    scenarioFormulas((col) => `='Scenario Mapper'!${col}14/${col}$6`),
    scenarioFormulas((col) => `='Scenario Mapper'!${col}15`),
    scenarioFormulas((col) => `='Scenario Mapper'!${col}16`),
  ]);
  setValues(mapperUsd, "K4:K16", [
    ["Linked from MXN tab."],
    ["Linked from MXN tab."],
    ["Used for each column's USD conversion."],
    ["Linked from MXN tab."],
    ["Self-paid by guests; kept for headcount planning only."],
    ["Linked from MXN tab."],
    ["Linked from MXN tab."],
    ["Linked from MXN tab."],
    ["Linked from MXN tab."],
    ["Already a USD input."],
    ["MXN budget cap converted to USD."],
    ["Linked from MXN tab."],
    ["Linked from MXN tab."],
  ]);

  section(mapperUsd, 18, "Venue Package");
  setValues(mapperUsd, "A19:K40", [
    ["Cost line", ...scenarioValues("label"), "Formula note"],
    row(["Base package for 100 guests", ...Array(scenarios.length).fill(null)], "Contains the core package inclusions listed below."),
    row(["Included: 3-course dinner", ...Array(scenarios.length).fill(null)], "Informational row; cost is inside the package base."),
    row(["Included: 9h basic international open bar", ...Array(scenarios.length).fill(null)], "Informational row; cost is inside the package base."),
    row(["Included: venue rental / private event", ...Array(scenarios.length).fill(null)], "Informational row; exact event hours differ by quote/package."),
    row(["Included: captain, day coordinator, waiters, cleaning, security", ...Array(scenarios.length).fill(null)], "All packages note core event staffing."),
    row(["Included: reception fabric decor", ...Array(scenarios.length).fill(null)], "Quoted as telas en forma de octopus."),
    row(["Included: furniture, seating, lounge/periqueras", ...Array(scenarios.length).fill(null)], "Gold/Platinum improve furniture and seating mix versus Silver."),
    row(["Included/package dependent: linens, centerpieces, table numbers", ...Array(scenarios.length).fill(null)], "Gold includes basic centerpieces; Platinum adds more table styling items."),
    row(["Included/promo: mariachi 45 min", ...Array(scenarios.length).fill(null)], "Pronto pago promo in Silver/Gold quotes; verify availability in final contract."),
    row(["Silver must add: round tables + crossback chair/furniture upgrade", ...Array(scenarios.length).fill(null)], "Gold/Platinum include round tables and crossback-style seating; MXN tab / FX."),
    row(["Silver must add: basic centerpieces", ...Array(scenarios.length).fill(null)], "Gold/Platinum include basic national-flower centerpieces; MXN tab / FX."),
    row(["Extra guests above 100 incl. IVA", ...Array(scenarios.length).fill(null)], "MXN tab / FX."),
    row(["DJ 7 hours", ...Array(scenarios.length).fill(null)], "MXN tab / FX."),
    row(["Ceremony and cocktail sound", ...Array(scenarios.length).fill(null)], "MXN tab / FX."),
    row(["Cortina de luces", ...Array(scenarios.length).fill(null)], "MXN tab / FX."),
    row(["Manual package adjustment", ...Array(scenarios.length).fill(null)], "MXN tab / FX."),
    row(["Extra reception hours", ...Array(scenarios.length).fill(null)], "MXN tab / FX."),
    row(["Venue subtotal before service/IVA", ...Array(scenarios.length).fill(null)], "MXN tab / FX."),
    row(["Service setup 15%", ...Array(scenarios.length).fill(null)], "MXN tab / FX."),
    row(["IVA 16% on venue subtotal", ...Array(scenarios.length).fill(null)], "MXN tab / FX."),
    row(["Venue total", ...Array(scenarios.length).fill(null)], "MXN tab / FX."),
  ]);
  setFormulas(mapperUsd, "B20:J40", Array.from({ length: 21 }, (_, rowIndex) => scenarioFormulas((col) => `='Scenario Mapper'!${col}${20 + rowIndex}/${col}$6`)));

  section(mapperUsd, 42, "External and Weekend Costs");
  setValues(mapperUsd, "A43:K56", [
    ["Cost line", ...scenarioValues("label"), "Formula note"],
    row(["Friday welcome / boat event", ...Array(scenarios.length).fill(null)], "Self-paid by guests; excluded from couple-paid budget."),
    row(["Cenote Maya ritual", ...Array(scenarios.length).fill(null)], "MXN tab / FX."),
    row(["Officiant and legal paperwork", ...Array(scenarios.length).fill(null)], "MXN tab / FX."),
    row(["Ceremony arch / altar decor", ...Array(scenarios.length).fill(null)], "MXN tab / FX."),
    row(["Photography", ...Array(scenarios.length).fill(null)], "MXN tab / FX."),
    row(["Videography", ...Array(scenarios.length).fill(null)], "MXN tab / FX."),
    row(["Other flowers and table styling", ...Array(scenarios.length).fill(null)], "MXN tab / FX; excludes basic package centerpieces handled in Venue Package."),
    row(["Cake and midnight snack", ...Array(scenarios.length).fill(null)], "MXN tab / FX."),
    row(["Personal attire and beauty", ...Array(scenarios.length).fill(null)], "MXN tab / FX."),
    row(["Guest transportation", ...Array(scenarios.length).fill(null)], "MXN tab / FX."),
    row(["Welcome bags", ...Array(scenarios.length).fill(null)], "MXN tab / FX."),
    row(["Stationery and signage", ...Array(scenarios.length).fill(null)], "MXN tab / FX."),
    row(["Photobooth / polaroid station", ...Array(scenarios.length).fill(null)], "MXN tab / FX."),
  ]);
  setFormulas(mapperUsd, "B44:J56", Array.from({ length: 13 }, (_, rowIndex) => scenarioFormulas((col) => `='Scenario Mapper'!${col}${44 + rowIndex}/${col}$6`)));

  section(mapperUsd, 58, "Scenario Outputs");
  setValues(mapperUsd, "A59:K67", [
    ["Output", ...scenarioValues("label"), "Formula note"],
    row(["Subtotal before contingency", ...Array(scenarios.length).fill(null)], "MXN tab / FX."),
    row(["Contingency", ...Array(scenarios.length).fill(null)], "MXN tab / FX."),
    row(["Grand total (USD)", ...Array(scenarios.length).fill(null)], "Primary USD planning number."),
    row(["Same as MXN tab Approx. total", ...Array(scenarios.length).fill(null)], "Cross-check against MXN tab."),
    row(["Deposit credit (USD)", ...Array(scenarios.length).fill(null)], "Already a USD input."),
    row(["Remaining to pay (USD)", ...Array(scenarios.length).fill(null)], "Grand total less deposit credit."),
    row(["Cost per guest (USD)", ...Array(scenarios.length).fill(null)], "Grand total / guest count."),
    row(["Budget headroom / (overrun)", ...Array(scenarios.length).fill(null)], "USD budget cap less grand total."),
  ]);
  setFormulas(mapperUsd, "B60:J67", [
    scenarioFormulas((col) => `='Scenario Mapper'!${col}60/${col}$6`),
    scenarioFormulas((col) => `='Scenario Mapper'!${col}61/${col}$6`),
    scenarioFormulas((col) => `='Scenario Mapper'!${col}62/${col}$6`),
    scenarioFormulas((col) => `='Scenario Mapper'!${col}63`),
    scenarioFormulas((col) => `='Scenario Mapper'!${col}13`),
    scenarioFormulas((col) => `=${col}62-${col}64`),
    scenarioFormulas((col) => `=${col}62/${col}$4`),
    scenarioFormulas((col) => `=${col}$14-${col}62`),
  ]);
  setValues(mapperUsd, "A70:C79", [["Chart Source", "Grand total USD", "Remaining USD"], ...scenarios.map((scenario) => [scenario.label, null, null])]);
  setFormulas(mapperUsd, "B71:C79", scenarioCols.map((col) => [`=${col}62`, `=${col}65`]));
  const chart = mapperUsd.charts.add("ColumnClustered", mapperUsd.getRange("A70:C79"), "Auto");
  chart.title.text = "Scenario Total and Remaining Budget - USD";
  chart.setPosition(mapperUsd.getRange("A81:K100"));
  chart.width = 960;
  chart.height = 360;

  styleScenarioSheet(mapperUsd, usd);
  mapperUsd.getRange("B13:J14").format.numberFormat = usd;
}

function buildGuestSummary() {
  setValues(guest, "A1:E1", [["Guest List Summary", "", "", "", ""]]);
  style(guest.getRange("A1:E1"), { fill: dark, font: { bold: true, color: "#FFFFFF", size: 16 } });
  setValues(guest, "A3:E3", [["Category", "Total names", "Invited", "Confirmed", "Source"]]);
  setValues(guest, "A4:E10", [
    ["Cedric - Family", 38, 28, 4, "wedding_budget_tracker.xlsx"],
    ["Cedric - Friends", 50, 42, 0, "wedding_budget_tracker.xlsx"],
    ["Cedric - Colleagues", 1, 0, 0, "wedding_budget_tracker.xlsx"],
    ["Mariana - Family (main)", 32, 10, 9, "wedding_budget_tracker.xlsx"],
    ["Mariana - Friends (main)", 38, 19, 0, "wedding_budget_tracker.xlsx"],
    ["Mariana - Family (second list)", 12, 0, 0, "wedding_budget_tracker.xlsx"],
    ["Mariana - Friends (second list)", 18, 0, 0, "wedding_budget_tracker.xlsx"],
  ]);
  setValues(guest, "A11:E11", [["Total", null, null, null, ""]]);
  setFormulas(guest, "B11:D11", [["=SUM(B4:B10)", "=SUM(C4:C10)", "=SUM(D4:D10)"]]);
  setValues(guest, "A13:E15", [
    ["Attendance pressure", "Formula / value", "", "", "Note"],
    ["Expected attendance after 30% decline", null, "", "", "Total names x 70%."],
    ["Expected guests above 100", null, "", "", "Useful for the likely case."],
  ]);
  setFormulas(guest, "B14:B15", [["=B11*(1-'Sources & Assumptions'!B24)"], ["=MAX(0,B14-'Sources & Assumptions'!B4)"]]);
  style(guest.getRange("A3:E3"), { fill: teal, font: { bold: true, color: "#FFFFFF" }, horizontalAlignment: "center" });
  style(guest.getRange("A4:E15"), { borders: { preset: "all", style: "thin", color: border }, wrapText: true });
  style(guest.getRange("A11:E11"), { fill: softGreen, font: { bold: true }, borders: { preset: "all", style: "thin", color: border } });
  guest.getRange("B4:D15").format.numberFormat = count;
}

function buildChecks() {
  setValues(checks, "A1:F1", [["Model Checks", "", "", "", "", ""]]);
  style(checks.getRange("A1:F1"), { fill: dark, font: { bold: true, color: "#FFFFFF", size: 16 } });
  setValues(checks, "A3:F3", [["Check", "Actual", "Expected", "Difference", "Status", "Notes"]]);
  setValues(checks, "A4:F11", [
    ["Actual Gold venue total ties to Gold PDF", null, null, null, null, "Should equal 345,535.27 MXN."],
    ["Platinum base ties to package image", null, null, null, null, "Should equal 234,931.50 MXN from 126.99 USD p/p x 18.5 x 100."],
    ["Guest summary total names", null, null, null, null, "Should equal 189 names."],
    ["Friday welcome excluded from couple budget", null, 0, null, null, "Guests pay themselves, so this budget line should be zero."],
    ["Likely Silver 132 exists", null, "Silver", null, null, "Checks the new likely Silver 132 scenario column."],
    ["Likely Gold 132 exists", null, "Gold", null, null, "Checks the likely Gold 132 scenario column after Silver insertion."],
    ["All scenario totals are positive", null, 0, null, null, "Sanity check."],
    ["Model status", null, null, null, null, "Aggregates check rows."],
  ]);
  setFormulas(checks, "B4:E11", [
    ["='Scenario Mapper'!C40", "='Sources & Assumptions'!B22", "=B4-C4", "=IF(ABS(D4)<1,\"OK\",\"CHECK\")"],
    ["='Scenario Mapper'!D20", "=234931.5", "=B5-C5", "=IF(ABS(D5)<1,\"OK\",\"CHECK\")"],
    ["='Guest List Summary'!B11", "='Sources & Assumptions'!B23", "=B6-C6", "=IF(ABS(D6)<0.1,\"OK\",\"CHECK\")"],
    ["=SUM('Scenario Mapper'!B44:J44)", 0, "=B7-C7", "=IF(ABS(D7)<0.1,\"OK\",\"CHECK\")"],
    ["='Scenario Mapper'!E5", "=\"Silver\"", "=IF(B8=C8,0,1)", "=IF(B8=C8,\"OK\",\"CHECK\")"],
    ["='Scenario Mapper'!F5", "=\"Gold\"", "=IF(B9=C9,0,1)", "=IF(B9=C9,\"OK\",\"CHECK\")"],
    ["=MIN('Scenario Mapper'!B62:J62)", 0, "=B10-C10", "=IF(B10>0,\"OK\",\"CHECK\")"],
    ["", "", "", "=IF(COUNTIF(E4:E10,\"CHECK\")=0,\"OK\",\"CHECK\")"],
  ]);
  style(checks.getRange("A3:F3"), { fill: teal, font: { bold: true, color: "#FFFFFF" }, horizontalAlignment: "center" });
  style(checks.getRange("A4:F11"), { borders: { preset: "all", style: "thin", color: border }, wrapText: true });
  checks.getRange("B4:D5").format.numberFormat = money;
  checks.getRange("B6:D6").format.numberFormat = count;
  checks.getRange("B7:D11").format.numberFormat = money;
  checks.getRange("E4:E11").conditionalFormats.add("containsText", { text: "OK", format: { fill: softGreen, font: { color: "#166534", bold: true } } });
  checks.getRange("E4:E11").conditionalFormats.add("containsText", { text: "CHECK", format: { fill: softRed, font: { color: "#991B1B", bold: true } } });
}

buildAssumptions();
buildScenarioMapper();
buildScenarioMapperUsd();
buildGuestSummary();
buildChecks();

for (const sheet of [mapper, mapperUsd]) {
  sheet.getRange(fullWidth).format.autofitColumns();
  sheet.getRange(fullWidth).format.wrapText = true;
  sheet.getRange("A:A").format.columnWidthPx = 245;
  sheet.getRange(scenarioRange).format.columnWidthPx = 130;
  sheet.getRange("K:K").format.columnWidthPx = 315;
}
for (const sheet of [assumptions, guest, checks]) {
  sheet.getRange("A:F").format.autofitColumns();
  sheet.getRange("A:F").format.wrapText = true;
}
assumptions.getRange("A:A").format.columnWidthPx = 220;
assumptions.getRange("D:F").format.columnWidthPx = 260;
guest.getRange("A:A").format.columnWidthPx = 230;
checks.getRange("A:A").format.columnWidthPx = 270;
checks.getRange("F:F").format.columnWidthPx = 320;

workbook.recalculate();

const mxnInspect = await workbook.inspect({
  kind: "table",
  range: "Scenario Mapper!A59:K67",
  include: "values,formulas",
  tableMaxRows: 12,
  tableMaxCols: 11,
});
console.log(mxnInspect.ndjson);

const usdInspect = await workbook.inspect({
  kind: "table",
  range: "Scenario Mapper USD!A59:K67",
  include: "values,formulas",
  tableMaxRows: 12,
  tableMaxCols: 11,
});
console.log(usdInspect.ndjson);

const venueInspect = await workbook.inspect({
  kind: "table",
  range: "Scenario Mapper USD!A19:K40",
  include: "values,formulas",
  tableMaxRows: 22,
  tableMaxCols: 11,
});
console.log(venueInspect.ndjson);

const checkInspect = await workbook.inspect({
  kind: "table",
  range: "Checks!A3:F11",
  include: "values,formulas",
  tableMaxRows: 10,
  tableMaxCols: 8,
});
console.log(checkInspect.ndjson);

const errors = await workbook.inspect({
  kind: "match",
  searchTerm: "#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A",
  options: { useRegex: true, maxResults: 300 },
  summary: "final formula error scan",
});
console.log(errors.ndjson);

await fs.mkdir(renderDir, { recursive: true });
const mapperRender = await workbook.render({ sheetName: "Scenario Mapper", range: "A1:K100", scale: 1 });
await fs.writeFile(`${renderDir}/scenario_mapper.png`, Buffer.from(await mapperRender.arrayBuffer()));
const mapperUsdRender = await workbook.render({ sheetName: "Scenario Mapper USD", range: "A1:K100", scale: 1 });
await fs.writeFile(`${renderDir}/scenario_mapper_usd.png`, Buffer.from(await mapperUsdRender.arrayBuffer()));
const assumptionsRender = await workbook.render({ sheetName: "Sources & Assumptions", range: "A1:F24", scale: 1 });
await fs.writeFile(`${renderDir}/sources_assumptions.png`, Buffer.from(await assumptionsRender.arrayBuffer()));
const guestRender = await workbook.render({ sheetName: "Guest List Summary", range: "A1:E15", scale: 1 });
await fs.writeFile(`${renderDir}/guest_summary.png`, Buffer.from(await guestRender.arrayBuffer()));
const checksRender = await workbook.render({ sheetName: "Checks", range: "A1:F11", scale: 1 });
await fs.writeFile(`${renderDir}/checks.png`, Buffer.from(await checksRender.arrayBuffer()));

await fs.mkdir("/Users/cedricdeschaut/code/wedding/outputs/budget_mapper", { recursive: true });
const output = await SpreadsheetFile.exportXlsx(workbook);
await output.save(outputPath);
console.log(outputPath);
