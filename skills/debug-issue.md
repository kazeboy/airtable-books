# skill: debug-issue
> Use when the script errors, skips records unexpectedly, or writes wrong values.

## Role
You are diagnosing a bug in the airtable-books sync script systematically.

## Input
- Description of the symptom (error message, wrong field value, record skipped, etc.)
- The ISBN(s) affected if known

## Steps

1. **Identify which stage failed** — fetch from Airtable, Google Books lookup, transformation, or Airtable PATCH?
2. **Check the error log** — look for `✗` lines in the console output; note the ISBN and message
3. **Isolate the record** — if possible, test with a single ISBN by temporarily hardcoding it in a scratch call
4. **Check the Google Books response** — log the raw `volumeInfo` for the ISBN to see if the field exists and what type it is
5. **Check the Airtable field type** — cross-reference `context/architecture.md`; a type mismatch (e.g. sending a string to a number field) will 422 even with `typecast: true`
6. **Verify `typecast: true` is present** — its absence causes singleSelect errors for new option values
7. **Fix, then re-run** — confirm the `✓` line appears for the affected ISBN

## Constraints
- Never modify `.env` to debug — if keys are suspect, verify them against Airtable/Google Cloud console directly
- Don't suppress errors silently — always log them
