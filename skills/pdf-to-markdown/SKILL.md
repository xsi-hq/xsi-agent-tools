---
name: pdf-to-markdown
description: "Converts PDF URLs to clean Markdown for LLMs and RAG: headings, lists, tables, 2-column papers in reading order, running headers/footers removed, page-cited chunks, metadata and links. Direct PDFs, Google Drive/Dropbox share links, GitHub file pages, arXiv abstract pages and landing pages with citation_pdf_url. OCR for image-only scanned pages in 7 languages. $0.002 per converted PDF (first 100 pages included) on the FREE plan, $0.005 per OCR page; failures, non-PDFs, password-protected, corrupt and empty PDFs are free."
license: MIT
compatibility: Needs the Apify MCP server (https://mcp.apify.com) or the Apify API, and an Apify account (runs are paid per event).
metadata:
  publisher: xsi
  actor: xsi/pdf-to-markdown
  store-url: https://apify.com/xsi/pdf-to-markdown
  pricing-checked: "2026-12-12 Europe/Brussels"
---

# PDF to Markdown for AI & RAG: Tables, OCR, Chunks

Apify Actor `xsi/pdf-to-markdown` by xsi. Store page: https://apify.com/xsi/pdf-to-markdown

Give it PDF links and get one row per PDF: full `markdown` with headings, paragraphs, lists and Markdown tables rebuilt from layout, 2-column papers read column by column, running headers, footers and page numbers removed, plus RAG-ready `chunks` (about 800 tokens by default, a new chunk at each heading, tables never split) that carry their section `heading`, `pages` and `tokens` so an agent can cite the page. Rows also carry `title`, `pageCount`, `pagesConverted`, `language`, `wordCount`, `tokensEstimate`, per-page Markdown, `links`, document `metadata`, `ocrPages` and a `sha256` of the file. Image-only scanned pages are read with OCR (Tesseract) in English, French, German, Spanish, Italian, Dutch or Portuguese; pages with a text layer are never OCRed. $0.002 per converted PDF with the first 100 pages included on the FREE plan (prices read 2026-12-12). Store stats read 2026-12-12: 1 user, 0 reviews.

## When to use it

- An agent found a paper, report, contract, manual or tender PDF and needs quotable Markdown with page numbers, not a wall of text.
- Building a RAG index: chunks with heading and page citations, ready to embed, from a batch of up to 1,000 PDF links per run.
- Scanned documents: OCR only the image-only pages, in the document's language, and pay per OCR page actually read.

## When not to use it

- The PDF is behind a login or paywall you cannot share as a public link: the Actor downloads only the links you give (public Drive/Dropbox share links work, private ones do not).
- You need pixel-perfect layout, form fields, signatures or images extracted: structure is rebuilt with layout heuristics, and complex tables (merged cells, multi-line cells, rotated headers) and math formulas can come out simplified.
- Handwriting: OCR does not support it, and OCR quality depends on the scan.

## How to call it over MCP

Pin the Actor on Apify's MCP server with `https://mcp.apify.com?tools=xsi/pdf-to-markdown`. Per the Apify MCP documentation, the `tools` parameter replaces the default selection, so `call-actor` is not loaded; the Actor is exposed as the tool `xsi--pdf-to-markdown`, and the server also adds `get-actor-run`, `get-dataset-items`, `get-key-value-store-record` and `abort-actor-run`. Authenticate with `Authorization: Bearer <your Apify token>`.

Call `xsi--pdf-to-markdown` with the Actor's input (fields from the input schema, read 2026-12-12):

```json
{
  "urls": ["https://arxiv.org/pdf/1706.03762"]
}
```

A scanned French document, pages 1-20 only, with plain text too:

```json
{
  "urls": ["https://example.org/scan.pdf"],
  "ocrLanguages": ["fra"],
  "pages": "1-20",
  "includeText": true
}
```

Other fields: `pages` (range such as `1-5, 8, 10-`; empty = all), `ocr` (`auto` default = image-only pages only, `off`, `always` for a broken text layer), `ocrLanguages` (up to 3 of `eng`, `fra`, `deu`, `spa`, `ita`, `nld`, `por`), `chunkSizeTokens` / `chunkOverlapTokens` (defaults 800 / 100; `0` = no chunks), `includePages` / `includeText` / `includeLinks` (defaults true / false / true), `maxPagesPerPdf` (default 500), `maxOcrPagesPerPdf` (default 50), `password` (for password-protected PDFs you are allowed to open), `maxFileSizeMb` (default 50), `maxConcurrency` (default 2), `requestTimeoutSecs` (default 120) and `maxSecondsPerPdf` (default 600). A `body` JSON string with the same fields is also accepted.

The Actor tool starts a run and returns the dataset ID, not the rows. Read them with `get-dataset-items`: one row per PDF, `charged: true` only for converted PDFs; failures carry a typed `errorType` (for example `access_denied`, `not_found`, `not_a_pdf`, `password_protected`, `corrupt_pdf`, `no_text`, `max_cost_reached`) and are free. The dataset also has a Chunks view with one row per chunk, ready to embed.

Plain HTTP alternative: `POST https://api.apify.com/v2/acts/xsi~pdf-to-markdown/run-sync-get-dataset-items` with the same input as JSON and `Authorization: Bearer <APIFY_TOKEN>`.

## Price (pay per event)

Read from the Actor's `pricingInfos` on 2026-12-12 (current pricing since 2026-12-07). Three events: `pdf-converted`, one PDF converted with the first 100 pages included (FREE $0.002, BRONZE $0.0018, SILVER $0.0016, GOLD/PLATINUM/DIAMOND $0.0015); `pages-100`, each started block of 100 pages beyond the first 100, $0.002 on every tier (a 250-page PDF = 2 blocks; pages excluded with `pages` or `maxPagesPerPdf` are not counted); `ocr-page`, one image-only page read by OCR (FREE $0.005, BRONZE $0.0045, SILVER $0.004, GOLD/PLATINUM/DIAMOND $0.0035; pages where OCR finds no text are free). No start fee. Failed downloads, non-PDF links, password-protected, corrupt and empty PDFs are free. Minimum `maxTotalChargeUsd` is $0.01, and the Maximum cost per run is respected: the Actor reserves the cost before working and explains any partial conversion in `notes`. No scheduled price rise was listed on 2026-12-12. Prices can change with Apify's notice period: check the Store page before a large run.

## Limits

- Structure is rebuilt with layout heuristics: complex tables and math formulas can come out simplified; superscripts are written inline.
- OCR (Tesseract) covers the 7 languages listed; handwriting is not supported, and quality depends on the scan. OCR is slow: give scanned batches more memory and time.
- Password-protected PDFs need the `password` input; protections are never broken.
- Files over `maxFileSizeMb` (default 50 MB) are skipped for free; larger files need 2-4 GB of run memory.
- Default run options are 1024 MB and a 3600-second timeout; each parallel PDF needs about 300 MB, so raise memory before raising `maxConcurrency`.
