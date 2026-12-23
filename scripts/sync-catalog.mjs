// Builds lib/catalog/catalog.json from a CSV export of the "360" tab of the price sheet.
// Usage: npm run sync-catalog -- [path/to/360-tab.csv]
// Default input: scripts/360-tab.csv (snapshot taken 2026-12-11).
// Download a fresh CSV from Google Sheets (File > Download > CSV, on the 360 tab), then run this.

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const input = resolve(process.argv[2] ?? resolve(root, "scripts/360-tab.csv"));
const output = resolve(root, "lib/catalog/catalog.json");

function parseCsv(text) {
  const rows = [];
  let row = [], field = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field); field = "";
      if (row.some(cell => cell.trim())) rows.push(row);
      row = [];
    } else field += c;
  }
  row.push(field);
  if (row.some(cell => cell.trim())) rows.push(row);
  return rows;
}

const clean = value => (value ?? "").replace(/\s+/g, " ").trim();

const PRODUCT_NAMES = {
  "Kitchen Lower": "Kitchen Cabinet Lower Part",
  "Kitchen Middle Part": "Kitchen Cabinet Middle Part",
  "Kitchen Upper": "Kitchen Cabinet Upper Part",
  "Moduler Cabinet": "Modular Cabinet",
  "Open Self": "Open Shelf",
  "Wall Paneling": "Wall Panelling",
  "Marvel Top": "Marble Top",
  "Light point": "Light Point",
};

const SERIES_NAMES = {
  "Reguler Segment": "Regular",
  "Economic Segment": "Economy",
  "Standard Segment": "Standard",
  "Premium Segment": "Premium",
  "Special Segment": "Special",
};

const OPTION_NAMES = { Gorjon: "Garjan", Partex: "Particle", Lubber: "Louver" };

// Rows where the sheet's Option column does not describe the material: derive it from Materials.
function subSeriesFor(product, option, materials) {
  if (product === "Ceiling") {
    if (/seasoned/i.test(materials)) return "Seasoned Jutex";
    if (/jutex/i.test(materials)) return "Jutex";
    if (/woodtex/i.test(materials)) return "Woodtex";
    if (/gypsum/i.test(materials)) return "Gypsum";
  }
  if (product === "Wall Panelling" && !option) {
    if (/imported/i.test(materials)) return "Imported Charcoal";
    if (/charcole|charcoal/i.test(materials)) return "WPVC Charcoal";
  }
  if (product.endsWith(" Top") && !option) return product.replace(/ Top$/, "");
  return OPTION_NAMES[option] ?? (option || "Standard");
}

// Split the warranty bracket "(2y g, 5y w)", "(lifetime warenty, parts gurentee)" etc. from materials.
function splitWarranty(materials) {
  const match = materials.match(/\(([^)]*(?:warent|warrant|guarant|gurent|\dy [gw])[^)]*)\)/i);
  if (!match) return { materials, warrantyNote: "" };
  const note = match[1];
  let warrantyNote = note;
  if (/2y g, 5y w/i.test(note)) warrantyNote = "2-year parts guarantee and 5-year warranty.";
  else if (/10 year/i.test(note)) warrantyNote = "10-year guarantee and lifetime warranty.";
  else if (/lifetime/i.test(note)) warrantyNote = "Lifetime warranty and parts guarantee.";
  const rest = clean(materials.replace(match[0], "").replace(/,\s*,/g, ",").replace(/,\s*$/, ""));
  return { materials: rest, warrantyNote };
}

const slug = value => value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const [header, ...data] = parseCsv(readFileSync(input, "utf8"));
const col = name => header.findIndex(h => clean(h).toLowerCase() === name);
const [iName, iSeries, iOption, iMaterials, iPrice] = ["name", "series", "option", "materials", "price"].map(col);
if ([iName, iSeries, iOption, iMaterials, iPrice].some(i => i < 0)) {
  throw new Error("CSV needs columns: Name, Series, Option, Materials, Price");
}

const seen = new Set();
const catalog = [];
for (const row of data) {
  const rawName = clean(row[iName]);
  if (!rawName) continue;
  const product = PRODUCT_NAMES[rawName] ?? rawName;
  const series = SERIES_NAMES[clean(row[iSeries])] ?? (clean(row[iSeries]) || "Standard");
  const rawMaterials = clean(row[iMaterials]);
  const unit = /^nos$/i.test(rawMaterials) ? "NOS" : "SQFT";
  const { materials, warrantyNote } = splitWarranty(unit === "NOS" ? "" : rawMaterials);
  const subSeries = subSeriesFor(product, clean(row[iOption]), rawMaterials);
  const rate = Number(clean(row[iPrice]).replace(/,/g, ""));
  if (!Number.isFinite(rate) || rate <= 0) throw new Error(`Bad price for ${rawName}: ${row[iPrice]}`);
  let id = slug(`${product}-${series}-${subSeries}`);
  while (seen.has(id)) id += "-x";
  seen.add(id);
  catalog.push({ id, product, series, subSeries, materials, warrantyNote, rate, unit });
}

// Keep general cabinets in sync with full-height cabinets on every sheet refresh.
for (const source of catalog.filter(v => v.product === "Full Height Cabinet")) {
  const id = slug(`Cabinet-${source.series}-${source.subSeries}`);
  if (!seen.has(id)) catalog.push({ ...source, id, product: "Cabinet" });
}

const displayId = "dinner-wagon-premium-illuminated-glass";
if (!seen.has(displayId)) {
  catalog.push({
    id: displayId, product: "Dinner Wagon", series: "Premium", subSeries: "Illuminated Glass",
    materials: "Body and shelves, 18mm Gorjon, HPL, glass doors, integrated lighting, H-Imported",
    warrantyNote: "", rate: 3500, unit: "SQFT",
  });
}

if (!seen.has("bed-premium-standard")) {
  catalog.push({
    id: "bed-premium-standard", product: "Bed", series: "Premium", subSeries: "Standard",
    materials: "Garjan plywood, imported upholstery fabric, foam padding", warrantyNote: "", rate: 40000, unit: "NOS",
  });
}

// Telescopic sliding door (owner, 2026-12-21): replaces the folding door. Rates are per sq ft.
const telescopic = [
  ["Standard", 1800, "Aluminium frame, 6mm tempered glass, aluminium track, nylon rollers, H-Standard"],
  ["Premium", 2600, "Aluminium frame, 8mm tempered glass, aluminium track, ball-bearing rollers, soft-close, H-Imported"],
];
for (const [series, rate, materials] of telescopic) {
  const id = slug(`Telescopic Sliding Door-${series}-Glass`);
  if (!seen.has(id)) {
    catalog.push({ id, product: "Telescopic Sliding Door", series, subSeries: "Glass", materials, warrantyNote: "", rate, unit: "SQFT" });
  }
}

writeFileSync(output, JSON.stringify(catalog, null, 2) + "\n");
console.log(`Wrote ${catalog.length} variants to ${output}`);
