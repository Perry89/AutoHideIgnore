# Opera desktop

Branch: `codex/opera-store`, based on `chrome-store` 4c30b29.
Version: 2.4.12. Manifest V3 with the Chromium service worker and `chrome` API.
No additional permissions relative to Chrome. Firefox-specific manifest fields are absent.

## Build and installation

Run `python3 scripts/build.py --browser opera`. The ignored local translation configuration is used in the same way as the Chrome/Firefox builds; production configuration must not be committed.

Outputs: `dist/opera/` and `dist/la-rambla-cleaner-opera-2.4.12.zip`.
Open `opera://extensions`, enable Developer mode, choose Load unpacked, and select `dist/opera/`.

Official testing workflow: https://help.opera.com/en/extensions/testing/

## Verification — 3 December 2026

- Opera 141.0.6089.33, macOS ARM64, official download with verified SHA-256.
- Unpacked extension loaded successfully; background service worker is listed.
- Popup opens through Opera's Extensions menu with Polish labels and expected defaults.
- Legacy Mode can be toggled; the value survives reopening the popup and reloading its page.
- Restored the default Legacy Mode setting after this test.
- `npm test`: 33/33; `npm run check`: passed.
- Additional Chromium worker integration test loads both imported scripts without a `browser` global and checks asynchronous dictionary/translation responses.
- Opera ZIP integrity and required manifest/resources checked.

Live FCBarca checks completed after the Cloudflare gate cleared:
- Category labels appeared on the live feed. Toggling categories off/on works.
- X and Football filters removed matching whole posts; disabling them restored X embeds, Ilka's post and football posts.
- Legacy Mode toggles immediately and restores the new site UI when disabled.
- Found and fixed a Chromium-specific asset issue: manifest-injected CSS resolved relative font/background paths against fcbarca.com. Font faces and stadium URLs now use runtime.getURL().
- DevTools confirmed both local LRC fonts loaded; the computed stadium URL points to chrome-extension://…/src/images/legacy-stadium.png. The stadium and cards were also visually checked in day/night modes.
- Discussion 17557169: nested replies display with small indents; Borneo correction returned Przetłumaczono through the real service.
- Temporarily blocked Borneo via his profile: his nested reply and translator disappeared while unrelated replies and mentions remained (mention filtering was off). Unblocked him afterwards; profile showed Zablokuj and the reply/translator returned.
- Final settings restored: Legacy off, categories/Borneo on, X/mentions off, no category filters. No test block remains.
- Existing regression tests cover mention filtering and hot discussion cards; these two cases were not separately exercised manually in Opera.


This branch is not an Opera Add-ons store submission and makes no claim about Opera mobile support.


## Automatic processing fix — 2026-12-04

The mutation observer now preserves the first scheduled processing deadline rather than resetting it on every mutation. It also watches text changes and the document root, so replacing page content cannot leave it attached to a detached body.

Validation: 34 tests pass on the Opera branch, including a regression that simulates continuous mutations and edits a comment into and out of a filtered category without popup messages. Manually verified in Opera after Cloudflare clearance: category labels and Legacy Mode applied with the popup closed; newly expanded replies received labels automatically; light/night switching updated the cards; navigation from the feed to a discussion preserved styling and categorized newly loaded replies. No extension popup was opened during these checks. The correction is local and has not been submitted to stores.
