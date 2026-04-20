# Ops Feedback Setup

Operators can flag data-quality issues and suggest edits directly from the
research app. Submissions are forwarded to a Google Sheet via a Google Apps
Script web app.

This guide walks through the one-time setup.

## 1. Prepare the Google Sheet

Your sheet is:

https://docs.google.com/spreadsheets/d/12pSXVtNjnoEHf8vF37wu1kTbEot4QoZAwBINGCLPiEk/edit

Rename the first tab to `Feedback`, then paste this header row into row 1
(A1:N1):

```
submitted_at	submitted_by	entity_type	entity_slug	entity_label	field_path	field_label	issue_type	current_value	suggested_value	comment	source_url	status	review_note
```

Recommended tweaks once the header is in place:

- **Freeze row 1:** View → Freeze → 1 row
- **Data validation on `issue_type`** (column H): `wrong`, `missing`,
  `outdated`, `scraped_noise`, `broken_link`, `formatting`, `other`
- **Data validation on `status`** (column M): `open`, `approved`, `rejected`,
  `duplicate`, `applied` (default to `open` via a conditional-format or just
  leave blank until triaged)
- **Conditional formatting** on `status`: yellow for `open`, green for
  `approved`, gray for `rejected`, blue for `applied`
- **Filter view** you can share with reviewers

## 2. Deploy the Apps Script web app

1. In the sheet, go to **Extensions → Apps Script**.
2. Replace the default `Code.gs` with the script below.
3. Click **Deploy → New deployment**.
4. Choose type **Web app**.
5. Configure:
   - **Description:** `SAUL-Manac feedback webhook`
   - **Execute as:** `Me`
   - **Who has access:** `Anyone` (required for a server-to-server webhook;
     the URL itself is the shared secret)
6. Click **Deploy**, authorize, and copy the **Web app URL**.

### `Code.gs`

```javascript
const SHEET_NAME = 'Feedback';

// Columns, in order. Must match the header row in the sheet.
const COLUMNS = [
  'submitted_at',
  'submitted_by',
  'entity_type',
  'entity_slug',
  'entity_label',
  'field_path',
  'field_label',
  'issue_type',
  'current_value',
  'suggested_value',
  'comment',
  'source_url',
  'status',
  'review_note',
];

function doPost(e) {
  try {
    const payload = JSON.parse(e.postData.contents);
    const sheet = SpreadsheetApp.getActive().getSheetByName(SHEET_NAME);
    if (!sheet) {
      return jsonResponse({ ok: false, error: 'Sheet not found' }, 500);
    }

    const row = COLUMNS.map(function (col) {
      if (col === 'status') return 'open';
      if (col === 'review_note') return '';
      const value = payload[col];
      if (value == null) return '';
      return String(value);
    });

    sheet.appendRow(row);
    return jsonResponse({ ok: true });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) }, 500);
  }
}

function doGet() {
  return jsonResponse({ ok: true, message: 'Feedback webhook is alive' });
}

function jsonResponse(obj, status) {
  const out = ContentService.createTextOutput(JSON.stringify(obj));
  out.setMimeType(ContentService.MimeType.JSON);
  return out;
}
```

## 3. Point the app at the webhook

Add the Apps Script Web app URL to the Vercel project as an environment
variable:

- **Key:** `GOOGLE_SHEETS_WEBHOOK_URL`
- **Value:** the deployment URL from step 2 (looks like
  `https://script.google.com/macros/s/AKfycb.../exec`)

Redeploy the app (or restart the dev server) so the new env var is picked up.

## 4. Verify

1. Open the research app.
2. Click a flag icon on any card or field.
3. Submit a test report.
4. Confirm a new row appears in the `Feedback` tab of the sheet.

## 5. Triage workflow

The sheet is the single source of truth for the ops team:

1. **Open** — newly submitted, not yet reviewed.
2. **Approved** — change will be applied to the JSON.
3. **Rejected** — no action needed. Put the reason in `review_note`.
4. **Duplicate** — another row already covers this. Link to it in
   `review_note`.
5. **Applied** — engineer has merged the edit into `swiftprobate_full.json` or
   `swiftprobate_institutions.json`.

When an engineer is ready to apply a batch, filter `status = approved` and
export that slice to CSV, apply the edits to the JSON, then mark those rows
`applied` with the date.

## Rotating the webhook URL

If the Apps Script URL needs to change (e.g., the deployment is revoked):

1. Deploy a new version of the Apps Script and copy the new URL.
2. Update `GOOGLE_SHEETS_WEBHOOK_URL` in Vercel.
3. Redeploy.

The old URL will stop working on its own because each deployment gets a unique
path.
