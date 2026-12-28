# 2.4.19 — Legacy Mode compatibility

Restores the desktop navigation below the logo/account row, scopes its styles to the main menu, centers the full article reading column, and gives article previews in La Rambla solid cards with theme-aware author text. Existing React nodes and actions are preserved; disabling Legacy restores the site layout. The Chromium runtime asset URL fix is shared across builds.

Validation: 37 Node tests passed and npm run check passed. The new regression exercises feed article day/night changes, unchanged action nodes, full article layout detection and disabling Legacy. Manually verified the two-row header in Firefox 162 and Edge 159; Firefox full article centering and feed article author contrast in day/night. Shared code is packaged for Chrome, Firefox, Opera and Edge. No claim of separate Chrome/Opera manual testing in this release.

Build: python3 scripts/build.py. Configured ZIP/XPI packages are local artifacts, never committed. Browser branches: chrome-store, firefox-store, codex/opera-store, codex/edge-store. Version 2.4.19 in each browser manifest.
