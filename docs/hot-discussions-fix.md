# Hot discussions filtering and restoration

The user paused all further pushes and store submissions after menu-only 2.4.21 reached GitHub. No 2.4.21 store package was uploaded or submitted.

## Final behavior

- X filtering changes only the complete Hot card's visibility. Original text, links and embed nodes remain intact; disabling the option restores the real post content.
- Recognize X embeds, permalinks in preview markup/text and matching source comments. Keep parent discussions visible when only a nested reply contains X. Ignore feed permalinks when collecting sidebar cards.
- Treat blocked users separately from X. FCBarca's initial Inertia data-page props.hot_discussions explicitly identifies blocked entries with is_blocked: true. For these entries the site sends an empty body and a blank author, producing @: in the sidebar. Such redacted cards stay hidden regardless of the X preference.
- A bare @: is no longer treated as proof of X content. Metadata is parsed only when the page payload changes. Meaningful replacement previews and refreshed metadata allow restoration after unblocking.
- Preserve original inline display and React nodes. No extra content requests, X service requests, account changes or tracking permissions added.

## Live Firefox verification

- Identified discussion 17621898 in the site's supplied hot_discussions payload: is_blocked true, body empty, blank user, blocked_username macio_944. The earlier test incorrectly classified this blocked placeholder as an X preview.
- Reloaded the fixed temporary extension and La Rambla. Toggled the actual X setting using keyboard focus and Space. The blocked card remained absent with X filtering both off and on; the two ordinary discussions remained visible.
- With X filtering off, real unblocked feed posts returned with their text and original X nodes/permalinks. Firefox's own tracker placeholders remain unchanged; no tracking protection was relaxed.
- For a direct sidebar test, temporarily placed a real unblocked post's text and its existing X node (discussion 17622271) into a Hot-style card. Turning X filtering on hid the complete card; turning it off restored display:block, the original text and the X node. Confirmed the real blocked card still had display:none. Restored the moved node to its original position, removed the temporary test card and deleted temporary test state.
- Closed developer tools and restored X hiding to enabled, matching the original preference.

## Automated verification

45 tests and syntax checks pass on the merged-main source. Regression coverage checks content/node preservation on X restoration, complete-card hiding, ordinary content and non-X media, source matching and nested replies, dynamic card reuse, blocked metadata independent of X, and unblocking. No direct Edge or Opera UI test claimed.

## Release hold

The user subsequently authorized pushing the complete fixes and submitting all four store updates. The corrected release is 2.4.21. Menu-only 2.4.21 archives are under dist/hold-2.4.21-menu-only; rebuild all four archives before a future upload. Unpacked test directories include the latest fix.
