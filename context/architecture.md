# context/architecture.md

## Stack

| Layer | Technology | Notes |
|---|---|---|
| Runtime | Node.js 18+ (ESM) | Native fetch, no SDK |
| Config | dotenv | `.env` file, never committed |
| Airtable | REST API v0 | Personal Access Token auth |
| Primary data source | Google Books API v1 | ISBN query, API key auth |
| Fallback data source | Open Library API | Free, no key required, wider coverage |
| Package manager | npm | |

---

## How Data Flows

1. Script reads all records from the **"Books Update"** view (`Books` table)
2. For each record, reads the `ISBN` field
3. Calls **Google Books** first: `GET /v1/volumes?q=isbn:{isbn}&key={key}`
4. If no result (or error), falls back to **Open Library**: `GET /api/books?bibkeys=ISBN:{isbn}&format=json&jscmd=data`
5. Transforms the response (see Field Mapping below)
6. PATCHes the Airtable record with `typecast: true` and all fields in one call
7. Sets `Status: "Synced"` — record drops out of the view on next refresh

---

## Field Mapping

| Airtable Field | Type | Source field | Transformation |
|---|---|---|---|
| `Title` | singleLineText | `volumeInfo.title` / `title` | Direct |
| `Author` | multipleSelects | `volumeInfo.authors` / `authors[].name` | Full authors array |
| `Publisher` | multipleSelects | `volumeInfo.publisher` / `publishers[0].name` | Wrapped as single-item array |
| `Description` | richText | `volumeInfo.description` / `notes` or `subtitle` | Direct |
| `Published Date` | date | `volumeInfo.publishedDate` / `publish_date` | Normalised to `YYYY-MM-DD` |
| `Page Count` | number | `volumeInfo.pageCount` / `number_of_pages` | Direct |
| `Rating` | rating (1–5) | `volumeInfo.averageRating` | `Math.round()`, clamped 1–5. `null` for Open Library (no rating data) |
| `Maturity` | checkbox | `volumeInfo.maturityRating` | `true` if `"MATURE"`, `false` otherwise. `null` for Open Library |
| `Covers` | multipleAttachments | `volumeInfo.imageLinks.thumbnail` / `cover.large` | Wrapped as `[{ url }]` |
| `Status` | singleSelect | — | Always set to `"Synced"` after a successful update |

For full schema with field IDs → `airtable/schema.md`

---

## Key Patterns

### typecast: true
Every PATCH payload includes `"typecast": true`. This allows singleSelect fields
(`Author`, `Publisher`, `Status`) to accept new option values automatically.
Without it, a new author/publisher name causes a 422 error.

### Date Normalisation
Google Books returns dates in three formats: `"2023"`, `"2023-05"`, `"2023-05-15"`.
Open Library uses natural language: `"March 2001"`, `"2001"`, `"March 15, 2001"`.
The `formatDate()` helper normalises all formats to `YYYY-MM-DD`.

### Error Handling
Errors on a single record are caught, logged, and the loop continues.
A failure on one book never aborts the rest of the run.

### Source Fallback Order
Google Books is tried first. If it returns no result or throws, Open Library is
tried. If both fail, the record is skipped and an error is logged.

---

## External Services

| Service | Purpose | Auth | Docs |
|---|---|---|---|
| Airtable REST API | Read view records, PATCH book fields | Personal Access Token | https://airtable.com/developers/web/api/introduction |
| Google Books API v1 | ISBN metadata lookup (primary) | API key | https://developers.google.com/books/docs/v1/using |
| Open Library API | ISBN metadata lookup (fallback) | None | https://openlibrary.org/developers/api |

---

## Off-Limits

- `.env` — never read or modify in application code; loaded only by dotenv at startup
- `Sync` table — separate concern, not touched by this script
- `ISBN` and `Created` fields — input/system fields, never overwrite them

---

*Last updated: 2026-04-11*
