# Release 2.4.22 — mobile Legacy layout

- Restore visible burgundy navigation below the logo on narrow screens, using a three-column, two-row menu with touch targets.
- Remove desktop header spacing on mobile and retain logo/account controls.
- Keep the stadium on a viewport-sized background rather than stretching it across the full mobile feed.
- Single-column, readable day/night cards with smaller avatars, wrapped headers/actions and compact nested replies.
- Detect La Rambla on compact mobile pages without requiring a linked h1. Never mark the feed or document as the hero/title area; correctly identify sidebars when columns are reordered.
- Let the options menu fit Firefox Android viewports below 400 px. Desktop retains its 400 px width; mobile categories use two columns.
- Preserve the 2.4.21 Hot X filtering/restoration and independent blocked-card fixes.

## Validation

Added regression coverage for compact mobile headings, reordered sidebars, retained post text/navigation nodes, Firefox browser API and Chromium API, and standalone discussion routes. Both stylesheets parse successfully. Live responsive/mobile visual testing is pending: browser automation was blocked by an automatic approval review account usage-limit failure. Do not claim physical-device or responsive-view testing for this release.

## Store notes (English)

Improved mobile Legacy Mode with visible burgundy navigation, a stadium backdrop, readable single-column cards and mobile-friendly replies and controls. The options menu now fits narrow Firefox Android screens. Includes the redesigned desktop menu and Hot X filtering fixes from 2.4.21.

## Informacje dla użytkowników (Polski)

Poprawiony Legacy Mode na telefonach: widoczne bordowe menu, stadion w tle, czytelne karty wpisów oraz wygodniejsze odpowiedzi i przyciski. Menu dodatku mieści się teraz na wąskich ekranach Firefoksa na Androidzie. Wersja zawiera również nowe menu i poprawki filtrowania X w Gorących z 2.4.21.
