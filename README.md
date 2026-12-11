# 360 Quotation Maker

Next.js app for 360 Engineering & Consultancy quotations. Form on the left, live A4 quotation on the right, print or save as PDF from the browser. No server or login: data stays in the browser (localStorage, via Redux Persist).

Stack: Next.js 16, React 19, Tailwind CSS 4, Redux Toolkit + Redux Persist, TipTap rich text, dnd-kit. Font: Hind Siliguri (OFL).

## Run

Needs Node.js 20.9 or newer.

```sh
npm install
npm run dev          # http://localhost:3000
npm run build        # production check
npm run typecheck
```

## Use

1. **New quotation**: client name, phone, address, project location.
2. **Add item**: pick Product, Series, Sub series. Rate and unit come from the catalog and cannot be changed. Enter application name, area and quantity.
   - "Global series" sets one series on every item that offers it.
   - "Edit" opens the description. Each bullet is one row in the printed spec table; **bold** words at the start of a bullet are the row label.
   - Drag the handle to reorder; copy or delete with the buttons.
3. **Summary**: transport cost, discount (tick "Apply discount"), guarantee/warranty rows (off by default), title, intro letter, terms.
4. **Print**: the Print button prints only the quotation pages (A4, no margins set by the browser needed). In the print dialog choose "Save as PDF" to make a file. Turn on "Background graphics" if colours are missing.

The first page is the summary: client, project, area-wise totals (items grouped by application area), transport, discount, final payable in figures and words, terms, signatures. Item pages follow, at most 3 items per page, with a page total.

**Settings** holds defaults for new quotations: title, intro, terms, signatory.

Data is per browser and per computer. Clearing browser data deletes quotations.

## Catalog

- `scripts/360-tab.csv`: snapshot of the **360** tab of the price sheet (taken 2026-12-11).
- `npm run sync-catalog -- path/to/new.csv` rebuilds `lib/catalog/catalog.json`. Download the CSV from Google Sheets (360 tab, File > Download > CSV).
- The script fixes spelling (Reguler → Regular, Gorjon → Garjan, Open Self → Open Shelf, Marvel → Marble), splits warranty notes out of the materials, and names ceiling and panelling sub series by their board.
- Spec text per item is in `lib/catalog/specs.ts`. Details awaiting manager confirmation: `08_quotations/spec-text-review_2026-12-11.md`.
- Saved quotations keep the rate they were made with. A catalog change affects new items only.

## Files

```
app/                 pages: list, catalog, quotation/new, quotation/[id], settings
components/editor/   client info, item cards, summary, rich text editor
components/preview/  A4 page frame, summary and item blocks, pagination
lib/                 catalog, spec text, totals, formatting, rich-text parser, company contacts
store/               Redux slices and persistence
```

Company contacts printed on every page are in `lib/company.ts` (final set: 01410-360247, 01335-224360, group360bd@gmail.com, 360group.com.bd).
