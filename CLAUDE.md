# CLAUDE.md
> Keep this file under 200 lines. Loaded on every message — essentials only.

---

## Core Identity

**Project:** airtable-books — ISBN-based book metadata syncer
**Stack:** Node.js ESM · Airtable REST API · Google Books API · Open Library API · dotenv
**Owner:** Kazeboy

---

## Imported Context

@context/architecture.md
@context/conventions.md
@context/product.md

---

## Non-Negotiables

- Never read or modify `.env` — secrets live there
- Always read `airtable/schema.md` before touching any field names or types
- Always read `context/conventions.md` before creating new files or functions
- Plan first on any task involving more than one file

---

## Quick Reference

### Data Flow
1. Script reads the **"Books Update"** view from the `Books` table
2. For each record with an ISBN, tries **Google Books** first, then **Open Library** as fallback
3. PATCHes Airtable with all fields in one call using `typecast: true`
4. Sets `Status` to `"Synced"` so the record leaves the view

### Field Reference

| Airtable Field | Type | Notes |
|---|---|---|
| `Title` | singleLineText | Primary field |
| `Author` | multipleSelects | All authors from API as array |
| `Publisher` | multipleSelects | Wrapped as single-item array |
| `Rating` | rating (1–5) | `Math.round(averageRating)`, clamped 1–5 |
| `Maturity` | checkbox | `true` if API returns `"MATURE"` |
| `Description` | richText | |
| `Published Date` | date | Normalised to `YYYY-MM-DD` |
| `Page Count` | number | |
| `Covers` | multipleAttachments | Thumbnail URL |
| `Status` | singleSelect | Set to `"Synced"` after update |

For full schema with field IDs → `airtable/schema.md`

### typecast
All Airtable PATCHes include `"typecast": true` — required for singleSelect fields to accept new option values without erroring.

### Running the script
```
npm start
# or
node scripts/update-books.mjs
```

---

## When You Need More

- Full Airtable schema with field IDs → `airtable/schema.md`
- Architecture & data flow → `context/architecture.md`
- Naming & code style → `context/conventions.md`
- Product goals → `context/product.md`
- Add a new metadata field → `/add-field`
- Add a new data source → `prompts/backend/add-data-source.md`

---

## Hard Rules

1. One responsibility per function — fetch, transform, and write are always separate
2. `typecast: true` on every Airtable PATCH — non-negotiable
3. Never throw on a single record failure — log and continue
4. If unsure about Airtable field types, check `airtable/schema.md` first

---

## Off-Limits

- `.env` — never read or modify in code
- `Sync` table — managed separately, do not touch from this script
- `ISBN` and `Created` fields — input/system fields, never overwrite them

---

## Available Skills

Invoke with `/skill-name` or describe the task and Claude will load the right one:

- `/add-field` — add a new metadata field to the sync pipeline
- `/debug-issue` — diagnose and fix a bug in the sync script systematically

---

*Last updated: 2026-04-13*
