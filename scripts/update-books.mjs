// update-books.mjs
// Fetches records from the "Books Update" Airtable view, looks up each ISBN
// against Google Books (with Open Library as fallback), and patches the record.

import 'dotenv/config';

const AIRTABLE_API_KEY = process.env.AIRTABLE_API_KEY;
const BASE_ID = process.env.AIRTABLE_BASE_ID;
const GOOGLE_BOOKS_API_KEY = process.env.GOOGLE_BOOKS_API_KEY;

const TABLE_NAME = 'Books';
const VIEW_NAME = 'Books Update';
const STATUS_SYNCED = 'Synced';

const AIRTABLE_URL = `https://api.airtable.com/v0/${BASE_ID}/${encodeURIComponent(TABLE_NAME)}`;
const AIRTABLE_HEADERS = {
  Authorization: `Bearer ${AIRTABLE_API_KEY}`,
  'Content-Type': 'application/json',
};

// ─── Airtable ────────────────────────────────────────────────────────────────

async function fetchAirtableRecords() {
  const url = `${AIRTABLE_URL}?view=${encodeURIComponent(VIEW_NAME)}`;
  const response = await fetch(url, { headers: AIRTABLE_HEADERS });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error?.message || 'Failed to fetch Airtable records');
  return data.records;
}

async function updateAirtableRecord(recordId, fields) {
  const url = `${AIRTABLE_URL}/${recordId}`;
  const response = await fetch(url, {
    method: 'PATCH',
    headers: AIRTABLE_HEADERS,
    // typecast: true coerces values into singleSelect/rating field types automatically
    body: JSON.stringify({ typecast: true, fields }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error?.message || 'Failed to update Airtable record');
  return data;
}

// ─── Google Books ─────────────────────────────────────────────────────────────

async function fetchFromGoogleBooks(isbn) {
  const url = `https://www.googleapis.com/books/v1/volumes?q=isbn:${isbn}&key=${GOOGLE_BOOKS_API_KEY}`;
  const response = await fetch(url);
  const data = await response.json();

  if (!data.items?.length) return null;

  const info = data.items[0].volumeInfo;
  return {
    title: info.title ?? null,
    authors: info.authors ?? [],
    description: info.description ?? null,
    publisher: info.publisher ?? null,
    publishedDate: info.publishedDate ?? null,
    pageCount: info.pageCount ?? null,
    rating: info.averageRating ?? null,
    maturity: info.maturityRating ?? null,
    coverUrl: info.imageLinks?.thumbnail ?? null,
    source: 'Google Books',
  };
}

// ─── Open Library (fallback) ──────────────────────────────────────────────────

async function fetchFromOpenLibrary(isbn) {
  const url = `https://openlibrary.org/api/books?bibkeys=ISBN:${isbn}&format=json&jscmd=data`;
  const response = await fetch(url);
  const data = await response.json();

  const book = data[`ISBN:${isbn}`];
  if (!book) return null;

  const authors = book.authors?.map(a => a.name) ?? [];
  const publishers = book.publishers?.map(p => p.name) ?? [];
  const coverUrl = book.cover?.large ?? book.cover?.medium ?? book.cover?.small ?? null;

  // Open Library publish_date can be "2001", "March 2001", "March 15, 2001", etc.
  // Extract a parseable date string where possible
  const rawDate = book.publish_date ?? null;

  return {
    title: book.title ?? null,
    authors,
    description: book.notes ?? book.subtitle ?? null,
    publisher: publishers[0] ?? null,
    publishedDate: rawDate,
    pageCount: book.number_of_pages ?? null,
    rating: null,          // Open Library has no rating data
    maturity: null,        // Open Library has no maturity data
    coverUrl,
    source: 'Open Library',
  };
}

// ─── Transformers ─────────────────────────────────────────────────────────────

// Normalise dates to YYYY-MM-DD for Airtable's date field.
// Google Books: "2023", "2023-05", "2023-05-15"
// Open Library: "2001", "March 2001", "March 15, 2001", etc.
function formatDate(dateStr) {
  if (!dateStr) return null;

  // Already YYYY or YYYY-MM or YYYY-MM-DD
  if (/^\d{4}$/.test(dateStr)) return `${dateStr}-01-01`;
  if (/^\d{4}-\d{2}$/.test(dateStr)) return `${dateStr}-01`;
  if (/^\d{4}-\d{2}-\d{2}/.test(dateStr)) return dateStr.substring(0, 10);

  // Try parsing natural language dates (Open Library)
  const parsed = new Date(dateStr);
  if (!isNaN(parsed.getTime())) {
    return parsed.toISOString().substring(0, 10);
  }

  return null;
}

// Google Books rating is a float 1–5. Airtable rating field is integer 1–5.
function formatRating(rating) {
  if (typeof rating !== 'number' || isNaN(rating)) return null;
  return Math.min(5, Math.max(1, Math.round(rating)));
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function fetchBookInfo(isbn) {
  // Try Google Books first
  try {
    const result = await fetchFromGoogleBooks(isbn);
    if (result) return result;
    console.log(`  ↩  Google Books: no result — trying Open Library`);
  } catch (err) {
    console.warn(`  ⚠  Google Books error: ${err.message} — trying Open Library`);
  }

  // Fall back to Open Library
  try {
    const result = await fetchFromOpenLibrary(isbn);
    if (result) return result;
    console.warn(`  ⚠  Open Library: no result either`);
  } catch (err) {
    console.warn(`  ⚠  Open Library error: ${err.message}`);
  }

  return null;
}

async function processRecords() {
  console.log(`Fetching records from view: "${VIEW_NAME}"\n`);
  const records = await fetchAirtableRecords();
  console.log(`Found ${records.length} record(s) to process.\n`);

  for (const record of records) {
    const isbn = record.fields['ISBN'];
    if (!isbn) {
      console.warn(`  ⚠  Record ${record.id} has no ISBN — skipping`);
      continue;
    }

    console.log(`Processing ISBN: ${isbn}`);

    let bookInfo;
    try {
      bookInfo = await fetchBookInfo(isbn);
    } catch (err) {
      console.error(`  ✗  Lookup failed for ISBN ${isbn}:`, err.message);
      continue;
    }

    if (!bookInfo) {
      console.error(`  ✗  No data found for ISBN ${isbn} from any source`);
      continue;
    }

    console.log(`  ↳  Source: ${bookInfo.source}`);

    const fields = {
      'Title': bookInfo.title,
      // multipleSelects — pass full authors array; typecast handles new options
      'Author': bookInfo.authors.length ? bookInfo.authors : null,
      // multipleSelects — wrap single string in array
      'Publisher': bookInfo.publisher ? [bookInfo.publisher] : null,
      'Description': bookInfo.description,
      'Published Date': formatDate(bookInfo.publishedDate),
      'Page Count': bookInfo.pageCount,
      'Rating': formatRating(bookInfo.rating),
      'Maturity': bookInfo.maturity === 'MATURE',
      'Covers': bookInfo.coverUrl ? [{ url: bookInfo.coverUrl }] : [],
      'Status': STATUS_SYNCED,
    };

    try {
      await updateAirtableRecord(record.id, fields);
      console.log(`  ✓  ISBN ${isbn} updated successfully\n`);
    } catch (err) {
      console.error(`  ✗  Failed to update ISBN ${isbn}:`, err.message, '\n');
    }
  }

  console.log('Done.');
}

processRecords();
