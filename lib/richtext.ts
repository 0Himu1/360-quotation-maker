/**
 * Turns editor HTML into safe pieces for the printed quotation.
 * Paragraphs become free text; each list item becomes a table row.
 * A list item that starts with bold text uses that text as the row label.
 * Browser only (uses DOMParser).
 */

const ALLOWED = new Set(["P", "BR", "STRONG", "B", "EM", "I", "S", "U", "UL", "OL", "LI"]);

function sanitizeNode(node: Node, doc: Document): Node | null {
  if (node.nodeType === Node.TEXT_NODE) return doc.createTextNode(node.textContent ?? "");
  if (!(node instanceof Element)) return null;
  if (["SCRIPT", "STYLE", "IFRAME", "OBJECT"].includes(node.tagName)) return null;
  const children = [...node.childNodes].map(c => sanitizeNode(c, doc)).filter((c): c is Node => !!c);
  if (!ALLOWED.has(node.tagName)) {
    const frag = doc.createDocumentFragment();
    children.forEach(c => frag.append(c));
    return frag;
  }
  const el = doc.createElement(node.tagName.toLowerCase());
  children.forEach(c => el.append(c));
  return el;
}

export function sanitizeHtml(html: string): string {
  if (!html || typeof window === "undefined") return "";
  const src = new DOMParser().parseFromString(html, "text/html");
  const out = document.createElement("div");
  [...src.body.childNodes].forEach(n => {
    const clean = sanitizeNode(n, document);
    if (clean) out.append(clean);
  });
  return out.innerHTML;
}

export interface RichRow {
  label: string;
  valueHtml: string;
}

export interface RichParts {
  /** Paragraphs before the first list. */
  leadHtml: string[];
  rows: RichRow[];
}

const isBlank = (html: string) => !html.replace(/<br\s*\/?>/g, "").replace(/&nbsp;/g, " ").trim();

/** Split one list item into label (leading bold text) and value. */
function rowFromListItem(li: Element): RichRow {
  const holder = li.cloneNode(true) as Element;
  // nested lists stay inside the value
  const first = holder.firstElementChild?.tagName === "P" ? holder.firstElementChild : holder;
  const lead = first.firstChild;
  let label = "";
  if (lead instanceof Element && (lead.tagName === "STRONG" || lead.tagName === "B")) {
    label = (lead.textContent ?? "").trim().replace(/[:\-–]\s*$/, "");
    lead.remove();
    const next = first.firstChild;
    if (next?.nodeType === Node.TEXT_NODE) next.textContent = (next.textContent ?? "").replace(/^\s*[:\-–]?\s*/, "");
  }
  // unwrap the single <p> so the cell does not get paragraph spacing
  if (holder.children.length === 1 && holder.firstElementChild?.tagName === "P") {
    return { label, valueHtml: holder.firstElementChild.innerHTML.trim() };
  }
  return { label, valueHtml: holder.innerHTML.trim() };
}

export function parseRich(html: string): RichParts {
  const parts: RichParts = { leadHtml: [], rows: [] };
  const clean = sanitizeHtml(html);
  if (!clean) return parts;
  const root = document.createElement("div");
  root.innerHTML = clean;
  let seenList = false;
  for (const node of [...root.childNodes]) {
    if (node instanceof Element && (node.tagName === "UL" || node.tagName === "OL")) {
      seenList = true;
      for (const li of [...node.children]) if (li.tagName === "LI") parts.rows.push(rowFromListItem(li));
      continue;
    }
    const htmlPiece = node instanceof Element ? node.innerHTML : (node.textContent ?? "");
    if (isBlank(htmlPiece)) continue;
    if (!seenList) parts.leadHtml.push(htmlPiece);
    else parts.rows.push({ label: "", valueHtml: htmlPiece });
  }
  return parts;
}
