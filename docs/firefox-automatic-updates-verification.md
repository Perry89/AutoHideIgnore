# Firefox automatic updates — 2026-12-04

Applied src/content.js to the already-loaded temporary Firefox extension at dist/firefox and reloaded it through about:debugging in the user’s existing Firefox 161.

Observed the reported browser-specific cause: the pinned extension said “Permission needed”; its access menu offered “Only When Clicked” and “Always Allow on fcbarca.com”. Selected persistent access for fcbarca.com.

With the extension popup unopened, reloaded La Rambla twice and verified automatic category labels and filtering. Expanded a reply and observed its category label appear automatically. Inspected the visible feed while scrolling. The site access warning did not return after reload.

The mutation-observer fix remains applied, but the direct cause of click-to-run behavior in this Firefox profile was withheld host permission, not the observer scheduler. No store release was changed.
