# NOOMA Estates – www.noomaestates.pl

Strona działa w **Cloudflare** (Worker + pliki statyczne). Każda zmiana zapisana w gałęzi `main` tego repozytorium **publikuje się automatycznie w ciągu 1–2 minut**.

## Co gdzie jest

| Ścieżka | Zawartość |
|---|---|
| `public/index.html` | cała strona – teksty, oferty, realizacje |
| `public/assets/img/` | zdjęcia |
| `public/assets/video/` | filmy do ofert |
| `src/worker.js` | wysyłka formularza kontaktowego (nie trzeba ruszać) |
| `wrangler.jsonc` | konfiguracja Cloudflare (nie trzeba ruszać) |

## Jak dodać lub zmienić ofertę

1. Zdjęcia i filmy wgraj jako **osobne pliki** do `public/assets/img/` (filmy do `public/assets/video/`) – przycisk *Add file → Upload files*. Nazwy bez polskich znaków i spacji, np. `oferta-dom-zgierz-01.jpg`.
2. W `public/index.html` dodaj ofertę na liście ofert i wskaż zdjęcia ścieżką, np. `"img": "assets/img/oferta-dom-zgierz-01.jpg"`, a film: `"video": "assets/video/dom-zgierz.mp4"`.
3. Zatwierdź zmiany (*Commit changes*) – strona odświeży się sama.

**Nie wklejaj zdjęć do `index.html` w formie tekstu (`data:image/...;base64`)** – plik robi się wtedy ogromny, strona ładuje się wolno, a każda drobna zmiana tekstu oznacza ponowne wysyłanie wszystkich zdjęć. Pojedynczy plik nie może przekraczać 25 MB.

Prosząc czat AI o zmianę, dołącz `index.html` i napisz np.: *„dodaj nową ofertę, zdjęcia będą w `assets/img/oferta-dom-zgierz-01.jpg` … `-05.jpg`”*.

**Pełna instrukcja krok po kroku, z gotowym promptem dla czatu AI: [INSTRUKCJA.md](INSTRUKCJA.md)**
