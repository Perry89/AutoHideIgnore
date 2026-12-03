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

Live FCBarca content/visual tests are pending: the fresh Opera profile encounters a Cloudflare human-verification checkbox before loading La Rambla. Approval to complete that CAPTCHA was requested. Popup/worker checks are not a substitute for that remaining live-page check. Existing DOM regression tests cover filters, blocked notices, nested replies, X embeds, Borneo and Legacy Mode, but these have not yet all been manually verified on the live site in Opera.

This branch is not an Opera Add-ons store submission and makes no claim about Opera mobile support.
