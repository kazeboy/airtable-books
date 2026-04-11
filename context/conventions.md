# context/conventions.md

## File & Folder Naming

| Type | Convention | Example |
|---|---|---|
| Script files | kebab-case `.mjs` | `update-books.mjs` |
| Helper modules (future) | kebab-case `.mjs` | `google-books.mjs` |
| Constants | UPPER_SNAKE_CASE | `STATUS_SYNCED` |
| Functions | camelCase | `fetchBookInfo`, `formatDate` |

---

## Module System

- ESM only (`"type": "module"` in package.json)
- Use `import` / `export` — never `require()`
- File extensions must be explicit in imports: `import { x } from './utils.mjs'`

---

## Code Style

### Functions
- Named functions only at the top level — no anonymous arrow function exports
- Keep functions under ~40 lines; split if larger
- One responsibility per function: **fetch**, **transform**, and **write** are always separate functions

```js
// ✅ Good — single responsibility
async function fetchBookInfo(isbn) { ... }
function formatDate(dateStr) { ... }
async function updateAirtableRecord(recordId, fields) { ... }

// ❌ Bad — mixing concerns
async function fetchAndUpdate(record) { ... }
```

### Error Handling
- Wrap each record's processing in try/catch — never let one failure abort the loop
- Log errors with `console.error` including the ISBN for traceability
- Use `console.warn` for soft issues (no result found, missing field)
- Use `console.log` with `✓` / `✗` / `⚠` prefixes for run output

### Environment Variables
- All config via `process.env.*` — no hardcoded values anywhere
- Load dotenv once at the top of the entry script: `import 'dotenv/config'`
- Never access `.env` programmatically; never `fs.readFile('.env', ...)`

---

## Airtable Conventions

- Always include `typecast: true` in every PATCH body
- Always write `(Raw)` fields alongside their computed counterparts
- Never write to `ISBN`, `Created`, or any field not owned by the script (see `context/architecture.md`)

---

## Git & Commits

Conventional commits:
- `feat:` new capability (e.g. new API source, new field)
- `fix:` bug fix
- `chore:` dependency updates, config changes
- `docs:` documentation only
- `refactor:` restructuring without behaviour change

---

*Last updated: 2026-04-11*
