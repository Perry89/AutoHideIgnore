# Release 2.4.21

Redesign the shared options popup for Chrome, Firefox, Opera and Edge.

- Fixed 400 px width with readable 16 px option labels and larger switches.
- Navy and burgundy palette with automatic light/dark themes.
- Grouped appearance, filtering and category options; Polish category names.
- Existing preferences and category identifiers preserved.
- Explicit body font prevents Chromium from shrinking popup typography.
- Keyboard focus, reduced-motion and forced-colour support.
- Hide complete Hot discussion cards containing X and restore their original content when filtering is disabled.
- Keep site-redacted blocked-user cards hidden independently of the X preference.

Validation: 45 tests and syntax checks passed on merged main; all four browser builds and shared popup assets verified. Actual toolbar checks in Firefox and Chrome, including light/dark styling and saved settings. Edge and Opera package checks only: browsers not installed locally. See popup-redesign-verification.md.

## Store release notes (English)

Redesigned options menu with larger, easier-to-read text, larger switches, clearer sections and automatic light/dark colours. The popup now opens at 400 px wide. Category names are clearer and your existing settings are preserved. X filtering now hides the complete Hot discussion card and restores the original post when disabled. Blocked-user placeholders stay hidden independently.

## Informacje o aktualizacji (Polski)

Odświeżone menu ustawień: większy i czytelniejszy tekst, wygodniejsze przełączniki, uporządkowane sekcje oraz automatyczny tryb jasny i ciemny. Okno ma teraz 400 px szerokości. Czytelniejsze nazwy kategorii; dotychczasowe ustawienia zostają zachowane. Ukrywanie X usuwa całą kartę z Gorących, a wyłączenie filtra przywraca oryginalną treść. Puste karty zablokowanych użytkowników pozostają ukryte.
