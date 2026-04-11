# prompt: add-data-source
> Use when adding a second metadata API as a fallback or enrichment source.

## Context
The script currently uses Google Books as its only data source. Some ISBNs return no results
(obscure titles, non-English books, older publications). Adding a fallback improves coverage.

## Task
Add [DATA SOURCE NAME] as a [fallback / primary / enrichment] source to `scripts/update-books.mjs`.

## Requirements
- Fallback: only call the new source if Google Books returns null
- Enrichment: call both and merge fields (prefer Google Books for overlapping fields, or specify priority)
- Add a new `fetchXInfo(isbn)` function following the same pattern as `fetchBookInfo`
- Map the new source's response fields to the same return shape as `fetchBookInfo` so `processRecords` doesn't need to change
- Log which source was used per record: `console.log('  source: Google Books')` / `console.log('  source: Open Library')`
- Document the new service in `context/architecture.md` External Services table
- Add the new API key (if needed) to `.env` and `.env.example`

## Suggested first candidate
Open Library: `https://openlibrary.org/api/books?bibkeys=ISBN:{isbn}&format=json&jscmd=data`
Free, no API key required, strong coverage for older and non-English titles.
