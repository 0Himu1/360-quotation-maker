import type { Variant } from "./index";

/**
 * Detailed specification rows for each catalog variant.
 *
 * Facts come only from 360's own material: the "Materials" column of the 360 price tab,
 * the 360 draft series quotations (08_quotations/.../Final) and 360's older quotations.
 * Extra details that need the manager's confirmation are listed in
 * 08_quotations/spec-text-review_2026-12-11.md. Add them here once confirmed.
 */

export interface SpecRow {
  label: string;
  value: string;
}

const CABINET_SCOPE: Record<string, string> = {
  "Kitchen Cabinet Lower Part": "kitchen lower cabinet",
  "Kitchen Cabinet Middle Part": "kitchen middle cabinet",
  "Kitchen Cabinet Upper Part": "kitchen upper cabinet",
  "Modular Cabinet": "modular cabinet",
  "Full Height Cabinet": "full height cabinet",
  "Dinner Wagon": "dinner wagon",
  "TV Cabinet": "TV cabinet",
  "Open Shelf": "open shelf unit",
  "Dressing Unit": "dressing unit",
  "Study Unit": "study unit",
};

function thickness(materials: string): string {
  const match = materials.match(/(\d+)\s*mm/i);
  return match ? `${match[1]} mm` : "";
}

/** Board description from the sheet's material words. */
function board(materials: string): string {
  const t = thickness(materials);
  const m = materials.toLowerCase();
  if (m.includes("marine")) return `${t} Marine plywood with high-gloss HPL laminate`;
  if (m.includes("gorjon") && m.includes("hpl")) return `${t} Garjan plywood with high-gloss HPL laminate`;
  if (m.includes("gorjon")) return `${t} Garjan plywood`;
  if (m.includes("woodchips")) return `${t} particle board (woodchips) with laminated finish`;
  if (m.includes("segun")) return `${t} Segun board`;
  if (m.includes("pvc")) return `${t} uPVC board`;
  return materials;
}

function hardware(materials: string, touchLatch: boolean): string {
  const imported = /h-imported/i.test(materials);
  const base = imported
    ? "Imported hardware, hinges, screws and fittings."
    : "Standard hardware, hinges, screws and fittings.";
  return touchLatch ? `${base} Push-touch latch for touch opening.` : base;
}

function cabinetRows(v: Variant): SpecRow[] {
  const m = v.materials;
  const hasHpl = /hpl/i.test(m);
  const hasShutter = /palla/i.test(m);
  const rows: SpecRow[] = [];
  rows.push({ label: "Body", value: `${board(m)}. Structural body, partitions, shelves and frame.` });
  // The sheet gives one board for the whole carcass; back panel material awaits manager confirmation.
  rows.push({ label: "Back", value: `Back panel in ${board(m)}.` });
  if (hasShutter) rows.push({ label: hasHpl ? "Front panel" : "Front shutters", value: `${board(m)}.` });
  if (hasHpl) rows.push({ label: "Edge finish", value: "1.0 mm PVC edge banding with matching moldings." });
  if (/crystal mirror/i.test(m)) rows.push({ label: "Mirror", value: "Crystal mirror." });
  else if (/mirror/i.test(m)) rows.push({ label: "Mirror", value: "Dual mirror." });
  rows.push({ label: "Hardware", value: hardware(m, hasShutter) });
  return rows;
}

function ceilingRows(v: Variant): SpecRow[] {
  const material: Record<string, string> = {
    Gypsum: "Gypsum board.",
    Woodtex: "12 mm Woodtex board.",
    Jutex: "12 mm Jutex board.",
    "Seasoned Jutex": "Seasoned Jutex board.",
  };
  return [
    { label: "Material", value: material[v.subSeries] ?? v.materials },
    { label: "Lighting provision", value: "Provision for profile lights and spotlights." },
  ];
}

function panellingRows(v: Variant): SpecRow[] {
  const material: Record<string, string> = {
    Louver: "Louver bit or wallpaper finish.",
    WPVC: "WPVC panelling.",
    "WPVC Charcoal": "WPVC charcoal panel.",
    "Imported Charcoal": "Imported charcoal panel.",
  };
  return [
    { label: "Material", value: material[v.subSeries] ?? v.materials },
    { label: "Fitting and fixing", value: "Supply, fitting and fixing on the wall at site." },
  ];
}

function topRows(v: Variant): SpecRow[] {
  return [
    { label: "Material", value: `${v.subSeries} countertop.` },
    { label: "Fitting and finishing", value: "Cut, fitted and finished at site as per the approved design." },
  ];
}

function lightRows(): SpecRow[] {
  return [
    { label: "Materials", value: "Light point." },
    { label: "Fitting and installation", value: "Supply, fitting and installation at the project site." },
  ];
}

export function specRows(v: Variant): SpecRow[] {
  if (CABINET_SCOPE[v.product]) return cabinetRows(v);
  if (v.product === "Ceiling") return ceilingRows(v);
  if (v.product === "Wall Panelling") return panellingRows(v);
  if (v.product.endsWith(" Top")) return topRows(v);
  if (v.product === "Light Point") return lightRows();
  return v.materials ? [{ label: "Materials", value: v.materials }] : [];
}

export function scopeLine(v: Variant): string {
  const name = CABINET_SCOPE[v.product] ?? v.product.toLowerCase();
  if (CABINET_SCOPE[v.product]) {
    return `Supply of materials, making, fitting and fixing of the ${name}, as per the approved design.`;
  }
  return `Supply, fitting and finishing of ${name} work, as per the approved design.`;
}

const escapeHtml = (text: string) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

/** Default rich-text description: one scope paragraph, then a list of "Label value" rows. */
export function defaultDescription(v: Variant): string {
  const rows = specRows(v)
    .map(r => `<li><p><strong>${escapeHtml(r.label)}</strong> ${escapeHtml(r.value)}</p></li>`)
    .join("");
  return `<p>${escapeHtml(scopeLine(v))}</p>${rows ? `<ul>${rows}</ul>` : ""}`;
}
