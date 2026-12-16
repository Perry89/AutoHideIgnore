# La Rambla Cleaner

Dodatek do Chrome, Firefoksa, Opery i Microsoft Edge, który ułatwia czytanie komentarzy na FCBarca.com i w sekcji La Rambla.

## Ukrywanie ignorowanych użytkowników

Dodatek usuwa z widoku komentarze użytkowników ignorowanych na stronie, a także ich wpisy w sekcji „Gorące dyskusje”. Korzysta z informacji o ignorowaniu dostępnych na FCBarca.com.

Opcja **Ukryj mention ignorowanych** pozwala dodatkowo ukrywać komentarze innych osób, jeśli zawierają wzmiankę o ignorowanym użytkowniku. Ta opcja jest domyślnie wyłączona.

## Kategorie komentarzy

Dodatek przypisuje komentarzom kategorię na podstawie słów występujących w ich treści. Obok komentarza pojawia się etykieta, np. polityka, transfery, football, plotki, inny sport, gry, technologia, film lub muzyka. Komentarze bez dopasowania otrzymują kategorię „inny”. Klasyfikacja jest automatyczna i może się pomylić.

W okienku dodatku można włączyć lub wyłączyć wyświetlanie kategorii oraz zaznaczyć tematy, których komentarze mają być ukrywane. Zaznaczenie kategorii oznacza jej ukrycie.

## Tłumacz Borneo

Funkcja **Borneo Tłumacz** pomaga odczytać komentarze użytkownika Borneo. Po kliknięciu przycisku **Przetłumacz**, znajdującego się u góry komentarza obok kategorii, dodatek poprawia polską pisownię, gramatykę i interpunkcję. Nie tłumaczy komentarza na inny język; stara się zachować sens i ton wypowiedzi.

Poprawiona wersja zastępuje oryginalny tekst. Wzmianki **@użytkownik** oraz adresy stron pozostają klikalne. Funkcja obejmuje również odpowiedzi i komentarze doładowane podczas przeglądania strony.

Tekst jest przetwarzany przez usługę AI dopiero po kliknięciu przycisku. Wcześniej poprawione komentarze są zapamiętywane we wspólnej bazie, dzięki czemu kolejne osoby mogą zobaczyć gotową wersję bez ponownego przetwarzania tego samego komentarza.

Funkcja jest domyślnie włączona. Aby ją wyłączyć, odznacz **Borneo Tłumacz** w okienku dodatku. Przycisk zniknie, a poprawione komentarze wrócą do oryginalnej postaci. Poprawiona wersja może zawierać błędy, szczególnie gdy pierwotny komentarz jest niejednoznaczny.

## Ustawienia

Opcja **Ukryj komentarze z postami z X** ukrywa całe komentarze zawierające osadzone posty z X (Twittera). Jest domyślnie wyłączona. Zmiana działa bez odświeżania strony, również dla doładowanych wpisów. Odznaczenie opcji przywraca komentarze, o ile nie ukrywają ich pozostałe filtry.

Kliknij ikonę La Rambla Cleaner na pasku przeglądarki, aby otworzyć okienko ustawień. Wybrane opcje są zapamiętywane przez przeglądarkę.

## Obsługiwane przeglądarki

Dodatek obsługuje Chrome, Firefox, Operę oraz Microsoft Edge. Wersja dla Firefoksa wymaga co najmniej Firefoksa 140 na komputerze lub Firefoksa 142 na Androidzie.

### Kategorie i wygląd nagłówków
Słowniki wszystkich kategorii obejmują dodatkowe nazwy i frazy; polityka uwzględnia m.in. partie, polityków, sądy, praworządność, gospodarkę i sprawy międzynarodowe. Dopasowanie pomija nicki i adresy URL, obsługuje polskie znaki oraz frazy wielowyrazowe. Nadal jest to heurystyka wymagająca co najmniej dwóch dopasowań i może się mylić.

Etykiety kategorii i przyciski „Przetłumacz” / „Przetłumaczono” mają kompaktowy wygląd w linii nagłówka. Style znajdują się w `src/content.css`. Ikony herbu w rozmiarach 16, 32, 48 i 128 px są dołączane do obu wersji dodatku; źródło obrazu opisano w `icons/SOURCE.txt`.

## Wydania Chrome 2.4.4 / Firefox 2.4.5

W porównaniu z Chrome 2.4.2 / Firefox 2.4.3 dodano ukrywanie całych komentarzy z postami z X, rozszerzono słowniki kategorii (szczególnie polityki) i obsługę fraz wielowyrazowych, wyłączono dopasowywanie nicków i URL-i, zmniejszono oraz wyrównano etykiety i przyciski tłumacza, poprawiono polskie znaki i dodano ikonę herbu Barcelony. Usunięto też zbędne przepisywanie niezmienionych etykiet.

Gałęzie `chrome-store` i `firefox-store` zachowują osobne domyślne pliki `manifest.json` i wersje pakietu. Gotowy polski wpis z opisem zmian i linkami do porównań znajduje się w [docs/post-na-la-ramble.txt](docs/post-na-la-ramble.txt).

## Poprawka Chrome 2.4.6 / Firefox 2.4.7

Naprawiono rozpoznawanie ignorowanych komentarzy: cytat komunikatu strony w zwykłym wpisie nie ukrywa już autora ani całej dyskusji. Wykrywanie opiera się na oznaczeniu lub własnym nagłówku komunikatu strony i pomija treść komentarza oraz zagnieżdżone odpowiedzi. Testy obejmują cytaty, rzeczywiste komunikaty i odpowiedzi.

Aktualny polski opis do obu sklepów: [docs/opis-sklepy-pl.txt](docs/opis-sklepy-pl.txt). Informacja o poprawce: [docs/zmiany-2.4.6-2.4.7-pl.txt](docs/zmiany-2.4.6-2.4.7-pl.txt).

## Firebase category dictionaries (Chrome 2.4.8 / Firefox 2.4.9)

Keywords now come from `categoryDictionaries/current` in the existing Borneo Firebase project. All nine categories share one versioned document; GTA remains in Games. The extension caches it locally and checks at most once per 24 hours across tabs, including failed attempts. Last downloaded data and bundled keywords provide offline fallback. See [administration and cost details](docs/firebase-keywords.md).

## Zgodność z przebudową FCBarca.com (Chrome 2.4.10 / Firefox 2.4.11)

Dodatek obsługuje nową strukturę komentarzy, profile `/users/` i odpowiedzi na trzech poziomach. Ukrywa całe komunikaty „Post zablokowanego użytkownika / Odblokuj @nick, aby zobaczyć treść”, zachowując możliwość przywrócenia wpisu po odblokowaniu. Cytowanie takiego komunikatu w zwykłym poście nie powoduje jego ukrycia.

Dostosowano kategorie, filtrowanie tematów i wzmianek, wykrywanie wpisów z X, gorące dyskusje oraz przyciski i linki tłumacza Borneo. Obsługiwane są oba adresy serwisu: z `www` i bez. Dotychczasowe ustawienia pozostają zapisane. Starsza struktura strony nadal jest rozpoznawana.

Weryfikacja: `npm install`, `npm test` i `npm run check`. Testy DOM obejmują nowy układ, doładowywanie komentarzy, zagnieżdżone odpowiedzi, cytaty komunikatów blokowania, odblokowanie oraz przywracanie oryginału Borneo. Budowanie lokalnych paczek: `python3 scripts/build.py`.


## Legacy Mode

Przełącznik **Legacy Mode** w sekcji **Wygląd** okienka dodatku przybliża wygląd serwisu sprzed przebudowy: bordowy pasek menu, oryginalna typografia Ubuntu i Rajdhani, oryginalny stadion w tle oraz panel boczny 345 px i lista kart 785 px (na szerokim ekranie). Wygląd dopasowano do https://main.fcbarca.com/la-rambla. Fonty są dołączone lokalnie wraz z licencjami; daty są wyświetlane w pełnym polskim formacie. Etykiety kategorii i przyciski tłumacza znajdują się przy autorze. Pasek meczów jest ukryty, a nagłówek La Rambli zajmuje mniej miejsca.

Tryb korzysta z istniejących przycisków i odnośników nowego serwisu. Obsługuje dzienny i nocny motyw strony, odpowiedzi na trzech poziomach i widok mobilny. Filtry kategorii, blokowania, wzmianek i X oraz tłumacz Borneo działają również w klasycznym układzie. Ustawienie jest domyślnie wyłączone, zapamiętywane lokalnie i działa bez odświeżenia. Wyłączenie przywraca wygląd nowej strony. To odtworzenie warstwy wizualnej, a nie powrót do dawnego silnika czy usuniętych funkcji FCBarca.com.

Zmiany robocze są sprawdzane na rozpakowanym dodatku w Firefoksie. Archiwa zostaną przygotowane po zakończeniu wszystkich uzgodnionych zmian.


## Microsoft Edge

Build: `python3 scripts/build.py --browser edge`. Produces `dist/edge/` and `dist/la-rambla-cleaner-edge-2.4.18.zip`. The default build also includes Edge.

For local installation open `edge://extensions`, enable Developer mode, select **Load unpacked** and choose `dist/edge/`. Allow the extension to run on FCBarca.com so saved filters apply automatically. Configured packages contain the local Firebase configuration; do not commit generated builds or configuration.

Edge uses Manifest V3, the Chromium `chrome` API namespace, a background service worker, storage, and the same FCBarca host permissions. No new permissions are required. Store publication is separate from local compatibility.
