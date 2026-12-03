# Instrukcja aktualizacji strony noomaestates.pl

## Co się zmieniło (grudzień 2026)

- Strona znowu działa w **Cloudflare**, dzięki temu **formularz kontaktowy wysyła maile** (na GitHub Pages formularz nie działał).
- Każda zmiana zapisana na GitHubie w gałęzi `main` **publikuje się sama w ciągu 1–2 minut**. Nic więcej nie trzeba klikać.
- Pliki strony są teraz w folderze **`public/`**:
  - `public/index.html` – cała strona,
  - `public/assets/img/` – zdjęcia,
  - `public/assets/video/` – filmy.
- Zdjęcia ofert są teraz **osobnymi plikami**, a nie tekstem wklejonym do `index.html`. Plik strony zmalał z 9,8 MB do ok. 120 KB, a strona ładuje się dużo szybciej.

---

## Krok 1: na teraz – odśwież swoją kopię na komputerze

Stare pliki na Twoim komputerze (zwłaszcza duży `index.html`) są już **nieaktualne**. Gdybyś wgrała je ponownie, cofnęłabyś zmiany i zepsuła formularz.

1. Folder ze starymi plikami strony przenieś do archiwum albo zmień mu nazwę, np. na `strona-STARA-nie-uzywac`.
2. Wejdź na https://github.com/NOOMAestates/noomaestates
3. Kliknij zielony przycisk **Code → Download ZIP** i rozpakuj plik. To jest Twoja nowa, aktualna kopia.

> Zasada na przyszłość: **zawsze zaczynaj od aktualnej wersji z GitHuba**, a nie od pliku, który leży u Ciebie od miesiąca. Najprościej pobrać sam `index.html`: wejdź w `public/index.html` na GitHubie i kliknij ikonę pobierania (**Download raw file**) w prawym górnym rogu podglądu pliku.

---

## Krok 2: jak dodać nową ofertę

### a) Przygotuj zdjęcia

- Format **JPG**, szerokość ok. **1600–2000 px**, najlepiej **poniżej 500 KB** na zdjęcie. Za darmo zmniejszysz je np. na https://squoosh.app
- Nazwy **bez polskich znaków, spacji i wielkich liter**, z numerem. Na przykład dla domu w Zgierzu:
  `oferta-dom-zgierz-01.jpg`, `oferta-dom-zgierz-02.jpg`, … Zdjęcie `01` to zdjęcie główne (okładka).
- Film: format **MP4**, maksymalnie **25 MB** (najlepiej poniżej 10 MB), np. `dom-zgierz.mp4`.

### b) Wgraj zdjęcia na GitHuba

1. Na GitHubie wejdź kolejno w folder `public` → `assets` → `img`.
2. **Add file → Upload files**, przeciągnij zdjęcia i kliknij **Commit changes**.
3. Film wgraj tak samo, tylko do folderu `public/assets/video`.

> GitHub wgrywa pliki do **folderu, w którym akurat jesteś**. Zanim klikniesz „Upload files”, sprawdź ścieżkę nad listą plików, np. `noomaestates / public / assets / img`.

### c) Zmień `index.html` z pomocą czatu AI

1. Pobierz aktualny `public/index.html` z GitHuba (jak w Kroku 1).
2. Otwórz Claude albo ChatGPT, dołącz plik `index.html` i wklej **gotowy prompt z sekcji niżej**. Na końcu promptu opisz, co chcesz zmienić.
3. Pobierz poprawiony plik. **Nie wklejaj do czatu samych zdjęć do „wstawienia w kod”**. Czat ma znać tylko ich nazwy.

### d) Wgraj `index.html`

1. Na GitHubie wejdź w folder **`public`** (to ważne: nie w główny katalog!).
2. **Add file → Upload files**, przeciągnij `index.html` i kliknij **Commit changes**. W opisie zmian możesz wpisać np. „Nowa oferta – dom Zgierz”.
3. Po 1–2 minutach otwórz https://www.noomaestates.pl i odśwież stronę klawiszami **Ctrl+F5** (na Macu: **Cmd+Shift+R**).

### Drobne poprawki tekstu (cena, literówka)

Nie trzeba niczego pobierać. Na GitHubie otwórz `public/index.html`, kliknij **ołówek** (Edit), znajdź tekst skrótem Ctrl+F (Cmd+F), popraw go i kliknij **Commit changes**.

### Oferta sprzedana

Poproś czat: *„oznacz ofertę «…» jako sprzedaną”*. W kodzie oznacza to `sold: true` i cenę `"Sprzedane"`.

---

## Gotowy prompt dla czatu AI

Skopiuj całość, dołącz plik `index.html` i na końcu opisz zmianę.

```
Załączam plik index.html strony mojego biura nieruchomości NOOMA Estates.
Wprowadź w nim zmianę opisaną na końcu, przestrzegając tych zasad:

1. Zmień TYLKO to, o co proszę. Nie poprawiaj, nie porządkuj i nie przeformatowuj
   reszty pliku, nie zmieniaj stylów, tekstów ani kolejności innych elementów.
2. Zdjęć NIGDY nie wstawiaj do kodu jako tekst (data:image/...;base64). Zdjęcia są
   osobnymi plikami. Odwołuj się do nich ścieżką, np. "assets/img/oferta-dom-zgierz-01.jpg",
   a do filmów np. "assets/video/dom-zgierz.mp4". Podam Ci nazwy plików.
3. Nie dodawaj do kodu żadnych komentarzy ani notatek (np. "dodano", "zmieniono",
   "TODO", "klucz testowy", "podmień przed produkcją"). Wyjaśnienia napisz mi w czacie,
   nie w pliku.
4. Nie ruszaj formularza kontaktowego ani skryptów: fetch('/api/contact'),
   TURNSTILE_SITE_KEY, Turnstile, honeypot. Tego nie zmieniaj, nawet jeśli wydaje się,
   że to błąd.
5. Oferty są na liście "const props=[ ... ]". Nową ofertę dodaj w tym samym formacie
   co istniejące, na początku listy (albo tam, gdzie wskażę). Dostępne pola:
   - cat: "mieszkania" | "domy" | "lokale" | "inwestycje"
   - sold: true/false (sprzedana: sold:true i price:"Sprzedane")
   - loc (np. "Łódź · Rogi"), title, area (np. "98,2 m²"), rooms, price (np. "1 390 000 zł")
   - extra (opcjonalnie, krótka cecha, np. "Stan deweloperski")
   - img: zdjęcie główne (okładka)
   - gallery: lista POZOSTAŁYCH zdjęć (bez okładki)
   - galleryLabels (opcjonalnie): podpisy dla [okładka + gallery], czyli o 1 więcej niż gallery
   - video (opcjonalnie): ścieżka do filmu
   - descriptionHTML: opis w prostym HTML (<p>, <h4>, <ul><li>, <strong>, <br>)
6. Zachowaj polskie znaki i kodowanie UTF-8.
7. Oddaj mi CAŁY plik index.html do pobrania, a w czacie wypisz krótką listę zmian.

Zmiana do wprowadzenia:
[np. Dodaj nową ofertę: dom, Zgierz, 140 m², 5 pokoi, 890 000 zł. Okładka:
assets/img/oferta-dom-zgierz-01.jpg, galeria: assets/img/oferta-dom-zgierz-02.jpg
do -06.jpg. Opis: ...]
```

**Po otrzymaniu pliku szybko sprawdź:**
- czy plik ma **ok. 100–200 KB**, a nie kilka MB (jeśli kilka MB, to czat wkleił zdjęcia do kodu i trzeba go poprosić o poprawkę),
- czy po wgraniu na stronie wszystko się wyświetla, a nowa oferta otwiera się po kliknięciu.

---

## Czego nie ruszać

- Plików `src/worker.js` i `wrangler.jsonc` – obsługują formularz i publikację.
- **Nie dodawaj pliku `CNAME`** i nie włączaj **Settings → Pages** w repozytorium. To ustawienia GitHub Pages, które przejęłyby stronę i wyłączyły formularz.
- Ustawień DNS domeny w Cloudflare.
- Nie wgrywaj plików do głównego katalogu repozytorium. Wszystko, co ma być na stronie, idzie do `public/`.

## Gdy coś pójdzie nie tak

- **Strona wygląda źle po zmianie:** na GitHubie otwórz `public/index.html` → **History**, znajdź poprzednią dobrą wersję i przywróć jej treść (albo napisz do Szymona, bo cofnięcie zmiany to minuta).
- **Formularz nie wysyła wiadomości:** daj znać Szymonowi.
- Stan publikacji widać w Cloudflare: **Workers & Pages → nooma → Deployments**.
