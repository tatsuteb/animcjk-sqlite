# animcjk-sqlite · Japanese data v1.0.0

[日本語](README.md) · [Changes](CHANGELOG.md)

Use `animcjk.sqlite3` for stroke animation and tracing. The database preserves the original Japanese animCJK stroke order. Of 7,368 entries, U+3000 is a space with zero strokes. The other 7,367 entries include components and basic strokes, with 87,562 strokes in total. Coverage in individual apps may differ.

## Verify the download

In the directory containing the ZIP and its .sha256 file, run:

```sh
shasum -a 256 -c animcjk-ja-v1.0.0.zip.sha256
unzip animcjk-ja-v1.0.0.zip -d animcjk-ja
cd animcjk-ja
shasum -a 256 -c SHA256SUMS
```

## Read the database

Open the database read-only. Schema version 1 uses three tables.

- `glyphs(codepoint, literal, stroke_count)` uses the integer Unicode scalar as its primary key. Do not normalize compatibility ideographs.
- `strokes(codepoint, stroke_no, outline, median, length)` is keyed by codepoint and one-based source order. Fill the closed SVG outline (M/C/Z, possibly multiple subpaths). The median (M/L) runs from start to finish. Length is the median polyline length.
- `attribution(notice, source_url, source_sha256, license, copying)` records the conversion, input, license and upstream notice.

```sql
SELECT stroke_no, outline, median, length
FROM strokes WHERE codepoint = unicode('獲') ORDER BY stroke_no;
```

Coordinates use a 1024 × 1024 box with the origin at the top left. The conversion already applied y′ = 900 − y. Preserve negative coordinates and use the same transform for both paths.

## Optional display rules

Use `corrections.json` only if its databaseSHA256 matches the DB. Keys are single Unicode scalars. All indices are one-based.

1. For the nine distinctCounts entries, check both counts against the standard reference and this DB. Keep every source stroke in its original order. The two styles do not have a one-to-one mapping.
2. Otherwise, sourceOrders maps each display position to a source stroke for 48 characters. For 獲, display positions 11–13 use source strokes 13, 11, 12. Move each whole row, then assign display numbers. Keep source order for unlisted characters.
3. differences lists 273 display positions across 218 characters where the comparison with the standard reference allows shape, direction or position differences. These entries do not change geometry or order. 篋, 簓 and 謔 also have order changes.

These are display decisions, not a guarantee of textbook stroke order. The archive includes no standard reference paths.

## Rebuild from the source project

Use Node.js 24.22.1, npm, Info-ZIP zip and unzip. The data ZIP does not include the build tools.

```sh
npm ci
npm run fetch
npm run package
```

The fetch step checks the pinned input hash. Packaging runs type checks, tests, generation and read-only verification, then extracts and compares the files. After setup and fetch, it runs offline. Output is in dist/. Run `npm run check` to rebuild and check the database, or `npm run verify` to verify an existing build.

## Licenses and attribution

- **MIT** — Original TypeScript code in `src/` and `test/` for conversion, validation, packaging and testing. See `LICENSE` at the root of the source repository.
- **Arphic Public License (APL, Arphic-1999)** — Japanese glyph data, the generated `animcjk.sqlite3` database and `corrections.json`. The license (`ARPHICPL.TXT`) and upstream notice (`COPYING.txt`) are in `licenses/` in the repository and at the root of the data ZIP.

AnimCJK © 2016–2026 FM&SH. Derived from Arphic PL KaitiM GB / Big5 and Make Me a Hanzi. See the [upstream revision](https://github.com/parsimonhi/animCJK/tree/5bcfadee2ecdea8f87bea22fef6985017b116191), [license](https://github.com/parsimonhi/animCJK/blob/5bcfadee2ecdea8f87bea22fef6985017b116191/licenses/APL/english/ARPHICPL.TXT) and [notice](https://github.com/parsimonhi/animCJK/blob/5bcfadee2ecdea8f87bea22fef6985017b116191/licenses/COPYING.txt).

You may copy, modify and redistribute the data under the terms of the APL. Keep ARPHICPL.TXT unchanged, retain COPYING.txt and document the date and nature of changes in each modified file. Make modifications available in full under the same terms. The data comes without warranty to the extent permitted by law. See the bundled originals and CHANGELOG.md for details.
