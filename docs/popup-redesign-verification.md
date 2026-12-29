# Options popup redesign

Implemented the approved navy/burgundy design in the shared popup used by Chrome, Firefox, Opera and Edge.

- Fixed 400 CSS px width on both html and body; maximum 600 CSS px height with vertical scrolling when necessary.
- 16 px option labels, 14 px category labels and help text, 22 px title; explicit inherited body font overrides Chromium's injected 75% font size.
- Bundled Ubuntu font, 42 × 24 px switches, grouped cards, translated category names and selected category styling.
- Automatic light/dark colour scheme, keyboard focus rings, reduced-motion and forced-colour support.
- Existing storage keys and category identifiers preserved. Category help text collapses with category controls.

## Verification

- Actual Firefox 162.0.2 toolbar popup loaded temporarily over the existing installation. Checked width, readability, all five switches, category selection, collapse/expand, persistence after reopening, and restored original preferences. Final layout includes all categories and footer.
- Actual Chrome toolbar popup loaded unpacked. Checked all switches and category selection, collapse/expand, final font override and full layout. Checked both dark and light palettes; light was emulated through DevTools for the popup, without changing system appearance. Reload reset the emulation.
- Disabled the additional unpacked Chrome test extension afterwards to avoid duplicate filtering alongside the installed store extension. Firefox temporary build remains available until restart.
- Edge and Opera are not installed on this machine; no direct UI test claimed for them.
- All four browser builds succeeded. Archive contents verified against the shared popup HTML, CSS, JS and bundled font; action.default_popup points to the shared menu in every manifest.
- 41 tests passed on the merged main source, including Firefox Promise and Chromium callback popup API tests. JavaScript syntax checks and git diff --check passed.

Release packages use version 2.4.21 in every browser manifest. Store submission status is recorded separately.
