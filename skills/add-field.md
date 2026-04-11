# skill: add-field
> Use when adding a new metadata field to the book sync pipeline.

## Role
You are extending the airtable-books sync script to capture and write a new piece of book metadata.

## Input
- Name of the new field (as it appears in Airtable)
- The corresponding key in the Google Books API `volumeInfo` response
- Whether it needs a Raw companion field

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
