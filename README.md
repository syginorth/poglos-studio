# Pogłos · strona studia nagrań

![Podgląd strony](assets/og-image.png)

Demonstracyjny landing page dla **Pogłosu**, fikcyjnego studia nagrań podcastów i lektorów w Łodzi (JDG). Ciemny interfejs w stylu odtwarzacza muzyki, zbudowany na podstawie `DESIGN.md` (design system inspirowany Spotify, **ze zmienionymi kolorami**: liliowy akcent zamiast zielonego, atramentowa czerń z nutą fioletu zamiast neutralnych szarości).

> ⚠️ Firma, adres, email, NIP, opinie, ceny i referencje są **zmyślone**. Przed użyciem dla prawdziwej firmy podmień je na prawdziwe dane.

## Co jest w środku

| Plik | Co to |
|---|---|
| `index.html` | Strona główna: hero z odtwarzaczem, korzyści, hasło, 3 kroki, cennik, opinie, FAQ, rezerwacja |
| `css/styles.css` | Wszystkie style i tokeny kolorów (`:root`) |
| `js/main.js` | Menu mobilne, odtwarzacz, hasło odsłaniane słowo po słowie, wolne terminy, walidacja formularza |
| `polityka-prywatnosci.html`, `regulamin.html` | Wzory podstron prawnych |
| `404.html` | Własna strona błędu |
| `DESIGN.md` | Design system po zmianie kolorów |
| `assets/` | Favicon i obrazek do udostępniania w social media |

Bez budowania i bez zależności: czysty HTML, CSS i JS. Ikony: [Phosphor](https://phosphoricons.com) (MIT), wbudowane jako sprite SVG. Font: Manrope z Google Fonts.

## Uruchomienie lokalnie

```bash
python3 -m http.server 8000
```

Potem otwórz http://localhost:8000.

## Publikacja (GitHub Pages)

Settings → Pages → Source: *Deploy from a branch* → `main` / root. Strona będzie pod adresem `https://<login>.github.io/poglos-studio/`. Jeśli repozytorium ma inną nazwę, zmień adres w tagach `og:*` i `canonical` w `index.html` oraz `<base href>` w `404.html`.

## Formularz rezerwacji

Formularz sprawdza pola w przeglądarce i pokazuje potwierdzenie, ale **niczego nie wysyła**. Żeby odbierać rezerwacje, podłącz w `js/main.js` (miejsce oznaczone komentarzem `Wersja demonstracyjna`) np. Formspree, Basin albo własny endpoint.

## Zmiana kolorów

Wszystkie kolory są w `:root` na początku `css/styles.css`. Akcent to `--accent` (+ `--accent-hover`, `--accent-press`), powierzchnie to `--bg` i `--surface-1` do `--surface-4`. Logo i favicon mają kolor `#b69bff` wpisany w SVG.

## Dla jakich firm jeszcze pasuje ten szablon

Ten sam układ (odtwarzacz w hero, siatka „albumów”, tracklista, przyciski w kształcie pigułek) sprawdzi się też dla:

1. **Rotacja**: sklep z płytami winylowymi i serwis gramofonów, Wrocław (mała sp. z o.o.). Okładki to płyty, tracklista to proces „jak sprzedać kolekcję”.
2. **Metrum**: prywatna szkoła gry na instrumentach dla dorosłych, Gdańsk (JDG). Kursy jako karty, lekcja próbna jako gwarancja.
3. **Basowa**: wynajem nagłośnienia i DJ na wesela i imprezy firmowe, Poznań (JDG). Pakiety na wydarzenie, kalendarz wolnych terminów.
4. **Pedał**: studio indoor cycling z treningami do playlist, Kraków (mała sp. z o.o.). Zajęcia jako playlisty, karnet zamiast ceny za godzinę.
5. **Nocny Seans**: kino studyjne z kawiarnią, Lublin (mała firma). Repertuar jako tracklista, rezerwacja miejsc.

## Podziękowania

- Proces i reguły wizualne: [elayadesign/ai-design-skills](https://github.com/elayadesign/ai-design-skills), skill `landing-page-design` (MIT)
- Ikony: Phosphor Icons (MIT)
