# Airtable Schema Reference

**Base:** Book Library Rooz
**Base ID:** `appYfAdfayFp1NQmd`
**Tables:** 2

This document is the human-readable reference for all Airtable tables and fields. Keep it in sync with the actual base whenever fields are added or changed.

---

## Table Index

| # | Table | ID | Purpose |
|---|-------|----|---------|
| 1 | [Books](#1-books) | `tblk9Oj6KaAtfF92G` | One record per book — ISBN input, metadata output |
| 2 | [Sync](#2-sync) | `tblviG3EsJXcJmxMH` | Sync trigger table (button automation) |

---

## 1. Books

One record per book. The script reads records from the **"Books Update"** view (filtered by `Status`), enriches them via Google Books / Open Library, and writes all fields back in a single PATCH.

| Field | ID | Type | Written by | Notes |
|-------|----|------|------------|-------|
| Title | `fldipZoRu8DOquDY3` | singleLineText | script | **Primary field** |
| ISBN | `fldL6SfbbEpNUhSvv` | singleLineText | user | Input — never overwritten by script |
| Author | `fldt3KD2pnCiAStPt` | multipleSelects | script | All authors from API as array |
| Description | `fldZR45LnXDX7vaHK` | richText | script | Plain text from API |
| Publisher | `fld9937QBPMGJyYAY` | multipleSelects | script | Wrapped as single-item array |
| Published Date | `fldMoEd0ErJhVm1YG` | date | script | Normalised to `YYYY-MM-DD` |
| Page Count | `fldafLo5klX0fdOgn` | number | script | |
| Rating | `fld7s5n2kzx5B41rW` | rating (1–5) | script | `Math.round(averageRating)`, clamped 1–5 |
| Maturity | `fldDM8icNmRih2wr1` | checkbox | script | `true` if API returns `"MATURE"` |
| Covers | `fld6uiqPAKinDgKnG` | multipleAttachments | script | Thumbnail URL from API |
| Created | `fldawnRsigOq7AZFF` | createdTime | Airtable | Auto — never write to this |
| Status | `fldDUGF0XKizLKHSz` | singleSelect | script | Set to `"Synced"` after successful update |

### Status field values

| Value | Meaning |
|-------|---------|
| *(empty)* | Newly added, not yet synced |
| `Synced` | Metadata fetched and written successfully |

### "Books Update" view

The script only processes records visible in this view. Configure the view in Airtable to filter for records where `Status` is empty (or any value you want to re-sync).

---

## 2. Sync

Trigger table for manual sync runs. Contains a button field that can invoke an automation or webhook. **Not touched by the script.**

| Field | ID | Type | Notes |
|-------|----|------|-------|
| Sync Type | `fldAcbDA2MgzdEkvW` | singleLineText | **Primary field** |
| Buttons | `fldk0hqwY8XTJtpex` | button | Airtable automation trigger |

---

*Last updated: 2026-04-11*
