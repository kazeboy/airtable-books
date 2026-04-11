# context/product.md

## What This Project Is

**Name:** airtable-books
**One-liner:** Automatically fills in book metadata in an Airtable base using ISBN lookup via Google Books API.
**Status:** MVP / Active use

---

## The Problem It Solves

Manually entering book metadata (title, author, publisher, cover, description) is tedious and error-prone. This script takes an ISBN already in Airtable and populates all the fields automatically in one run, turning a manual data-entry task into a single command.

---

## Target Users

**Primary user:** Kazeboy — personal book library manager who wants a clean, enriched Airtable base without manual data entry.

---

## Core Features (MVP)

1. **ISBN → Metadata** — looks up any record in the "Books Update" view by ISBN against Google Books and patches all fields
2. **Raw + Clean field writes** — writes raw API values to `(Raw)` fields and computed/typed values to the clean fields in one PATCH
3. **Auto Status update** — sets `Status: Synced` after each successful update so the record leaves the view automatically

---

## Out of Scope (for now)

- UI or web interface
- CLI arguments / single-record mode (run always processes the whole view)
- Multi-user or shared library support
- Open Library fallback (planned future improvement)
- Scheduling / automated triggers (Sync table button integration is a separate concern)

---

## Success Metrics

Running `npm start` enriches all pending books in one go with zero manual field entry needed.

---

## Product Decisions & Rationale

| Decision | Rationale | Date |
|---|---|---|
| Two-layer Raw/Clean field design | Keeps raw API data for debugging; clean fields are typed correctly for Airtable views and filters | Pre-existing |
| First author only for `Author` singleSelect | singleSelect can't hold multiple values; primary author is most useful | 2026-04-11 |
| `typecast: true` on all PATCHes | Prevents errors when new author/publisher values aren't yet in the select options | 2026-04-11 |
| Status writeback to "Synced" | Self-clearing view — no manual cleanup needed after a run | 2026-04-11 |
| Native fetch, no Airtable SDK | Reduces dependencies; Node 18+ has built-in fetch | 2026-04-11 |

---

*Last updated: 2026-04-11*
