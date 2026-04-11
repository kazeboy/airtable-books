# prompt: plan-feature
> Use before building or changing anything non-trivial. Get the plan approved before writing code.

## Instructions

Before implementing [FEATURE], produce a plan covering:

1. **What changes** — which files and functions are affected
2. **New fields or API calls** — any Airtable schema changes or new external calls needed
3. **Data flow** — how data moves from source → transformation → Airtable write
4. **Edge cases** — what happens if the API returns null, a partial result, or an unexpected type
5. **Rollback** — is there anything that can't easily be undone (e.g. overwriting existing field data)?

Present the plan as a numbered list. Wait for approval before writing any code.

## Constraints
- No premature abstraction — only extract shared helpers if the pattern appears in 2+ places
- Respect the Raw/Clean field design — don't collapse them into a single field
- Check `context/architecture.md` to confirm Airtable field types before proposing transformations
