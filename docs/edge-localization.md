# Edge 2.4.20: Polish and English store listings

The Edge manifest now uses __MSG_extensionName__ and __MSG_extensionDescription__, with default_locale set to pl. The archive contains _locales/pl/messages.json and _locales/en_US/messages.json. These declare Polish and English (United States) store metadata; existing Polish extension controls and FCBarca content are unchanged.

Build: python3 scripts/build.py --browser edge
Upload: dist/la-rambla-cleaner-edge-2.4.20.zip

In Partner Center, upload this package to the existing extension, then complete both language rows under Store listings. Each row still needs its store description and required images; metadata localization does not automatically translate those dashboard fields. Do not create a second extension.

Microsoft documents this requirement at:
https://learn.microsoft.com/en-us/microsoft-edge/extensions/publish/publish-extension#if-a-single-locale-appears-but-the-package-includes-multiple-languages

Suggested English store description:
La Rambla Cleaner helps you customize discussions on FCBarca.com. Hide blocked-user placeholders, optionally hide mentions of blocked users, filter comments by topic, and hide comments containing X/Twitter posts. Legacy Mode restores a classic navigation layout, stadium background and separate comment cards, with day and night themes. Settings also apply to dynamically loaded comments.

The optional Borneo correction button improves Polish spelling, grammar and punctuation using an AI service. Comment text is sent only after you click the button. This corrects Polish text; it does not translate comments into English. Corrections can contain mistakes. Category dictionaries are periodically downloaded and filtering runs locally. The extension interface and the FCBarca community content are in Polish.

Suggested Polish store description:
La Rambla Cleaner pozwala dostosować dyskusje na FCBarca.com. Ukrywa komunikaty o wpisach zablokowanych osób, opcjonalnie ukrywa wzmianki o nich, filtruje komentarze według tematów i ukrywa wpisy zawierające posty X/Twittera. Legacy Mode przywraca klasyczne menu, stadion w tle i osobne karty wpisów, z obsługą trybu dziennego i nocnego. Ustawienia działają również na doładowywanych komentarzach.

Opcjonalny przycisk korekty Borneo poprawia polską pisownię, gramatykę i interpunkcję za pomocą AI. Treść komentarza jest wysyłana dopiero po kliknięciu przycisku. To korekta polskiego tekstu, a nie tłumaczenie na angielski. Korekty mogą zawierać błędy. Słowniki kategorii są okresowo pobierane, a filtrowanie działa lokalnie. Interfejs dodatku i treści społeczności FCBarca są po polsku.
