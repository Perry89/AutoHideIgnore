# Edge compatibility

Edge Manifest V3 build: 2.4.18. Build with `python3 scripts/build.py --browser edge`; default builds include Edge too. Load `dist/edge` through edge://extensions → Developer mode → Load unpacked.

Uses chrome.runtime, chrome.storage and the Chromium background service worker without extra permissions. Legacy fonts and stadium use chrome.runtime.getURL, carrying over the asset fix from the Opera release.

Validation: syntax checks and 36 automated tests passed; the generated ZIP was inspected for manifest version, worker, scripts, popup and local assets. Regression tests cover automatic blocked-card startup/style recovery, categories, nested replies, X detection, dictionaries and translation. Edge-specific checks exercise Chromium asset resolution and the manifest.

Manual verification completed in Microsoft Edge 159.0.4402.55 on macOS, using the real FCBarca page and the unpacked 2.4.18 build. The official Microsoft download was SHA-256 verified. The user authorized first-run terms; when testing resumed Edge was already on the site.

- Installed through edge://extensions; the extension was enabled and allowed on fcbarca.com.
- Category labels appeared on initial page load before opening the popup.
- X and politics filters removed matching posts immediately; switching them off restored the posts.
- Reloading with the popup closed preserved filtering and Legacy Mode.
- Temporarily blocked one account through the site's comment menu. After reload, its posts and blocked placeholders were absent without opening the extension. Unblocked it through its profile, confirmed the button returned to Zablokuj, and verified its posts returned on La Rambla.
- Visually checked stadium background, bundled fonts, multiple post cards and expanded replies in Legacy Mode. Switched between day and night themes; light cards and dark cards rendered correctly.
- Restored the initial night theme, Legacy off and test filters off. No test account remains blocked.

Limits: the Borneo translation service and filtering mentions of blocked users were covered by automated checks, but were not exercised against live matching posts in this Edge session. No Microsoft store submission was performed.
