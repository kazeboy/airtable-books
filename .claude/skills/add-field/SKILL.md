---
name: add-field
description: Adds a new metadata field to the book sync pipeline. Use when extending the script to capture a new piece of book data from Google Books or Open Library and write it to Airtable.
disable-model-invocation: true
argument-hint: <Airtable field name> <API key in volumeInfo> [needs-raw-companion: yes/no]
---

You are extending the airtable-books sync script to capture and write a new piece of book metadata.
Before writing any code, read `context/architecture.md` and `airtable/schema.md`.

## Input

$ARGUMENTS

## Steps

1. **Add to `fetchBookInfo`** — extract the new key from `volumeInfo` and include it in the returned object
2. **Add transformer if needed** — if the raw value needs conversion (e.g. array → string, float → int, string → boolean), add a named `formatX()` function following the existing pattern
3. **Add to the `fields` object in `processRecords`** — write both the Raw value (if applicable) and the computed value
4. **Update `context/architecture.md`** — add a row to the schema table documenting the new field, its type, who writes it, and any notes
5. **Update `CLAUDE.md` Quick Reference table** if the field follows the Raw/Clean pattern

## Constraints

- Never skip the Raw field if Google Books returns a value worth preserving for debugging
- Always use `typecast: true` (already in place — don't remove it)
- Don't add fields that Airtable manages itself (e.g. `Created`)
- One function, one responsibility — fetch, transform, and write stay separate
