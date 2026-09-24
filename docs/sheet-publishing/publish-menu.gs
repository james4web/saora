/**
 * Saora — "Publish site" button for an artist's Google Sheet.
 *
 * Setup (once per artist, ~2 minutes):
 *   1. In the artist's Google Sheet: Extensions → Apps Script. Delete what's there, paste this file.
 *   2. Replace BUILD_HOOK below with the artist's Netlify build hook URL. Save.
 *   3. Reload the sheet. A "Saora" menu appears next to Help.
 *   4. Click Saora → Publish site once yourself and approve the permission prompt, so the artist
 *      never sees it first. (Google may say the app isn't verified: Advanced → Go to Saora.)
 *   5. Optional: on the "Start here" tab, Insert → Drawing → a "Publish site" button,
 *      then ⋮ on the drawing → Assign script → publishSite
 *
 * @OnlyCurrentDoc
 */
const BUILD_HOOK = 'https://api.netlify.com/build_hooks/PASTE_HOOK_ID_HERE';

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Saora')
    .addItem('Publish site', 'publishSite')
    .addToUi();
}

function publishSite() {
  const ui = SpreadsheetApp.getUi();
  const ok = ui.alert(
    'Publish your site?',
    'Your site will update with everything in this sheet. It takes about two minutes.',
    ui.ButtonSet.OK_CANCEL
  );
  if (ok !== ui.Button.OK) return;

  SpreadsheetApp.flush(); // make sure the last edit is saved before the site reads the sheet
  const res = UrlFetchApp.fetch(BUILD_HOOK + '?trigger_title=' + encodeURIComponent('Publish from sheet'), {
    method: 'post',
    muteHttpExceptions: true,
  });

  if (res.getResponseCode() >= 200 && res.getResponseCode() < 300) {
    SpreadsheetApp.getActive().toast('Publishing now. Your site will be updated in about two minutes.', 'Saora', 8);
  } else {
    ui.alert('That didn’t go through', 'Your site wasn’t changed. Please try again in a minute, or email James.', ui.ButtonSet.OK);
  }
}
