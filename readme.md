# PGNtree

PGNtree to prosta i intuicyjna aplikacja webowa, która pozwala na wizualizację partii szachowych z plików PGN, a także na budowanie i edycję drzewa wariantów. Zamiast przeglądać ruchy jeden po drugim, aplikacja renderuje całą partię jako siatkę plansz szachowych, gdzie każda plansza przedstawia pozycję po kolejnym posunięciu.

Jest to idealne narzędzie dla analityków, trenerów i miłośników szachów, którzy chcą szybko przeanalizować kluczowe momenty partii, wzorce pozycyjne lub błędy taktyczne.

Aplikację można przetestować pod adresem: **[https://fikasp.github.io/pgngrid](https://fikasp.github.io/pgngrid)**

## 🔗 Główne funkcje

* **Edytor drzewa wariantów:** Po uruchomieniu aplikacja pokazuje dużą szachownicę i puste drzewo. Każdy wykonany ruch trafia do drzewa (powtórzenie istniejącego ruchu nie tworzy duplikatu, a ruch z wcześniejszej pozycji tworzy nowy wariant). Gałęzie można usuwać z możliwością cofania i ponawiania, a całość zapisać do nowego pliku PGN.
* **Wczytywanie plików PGN:** Przeciągnij plik w dowolne miejsce okna, wklej tekst (`Ctrl+V`) albo wybierz plik z komputera. Aplikacja obsługuje pliki z wieloma partiami, umożliwiając łatwe przełączanie się między nimi.
* **Wizualizacja:** Każdy ruch w partii jest renderowany na osobnej planszy, co tworzy widok "siatki" postępu gry.
* **Widok drzewa wariantów:** Plik PGN (także z wariantami, komentarzami i NAG-ami) jest wyświetlany jako drzewo, w którym każdy węzeł to miniplansza. Wiele partii można scalić w jedno drzewo debiutowe (liczba partii przechodzących przez węzeł jest widoczna na planszy), a nawigacja przypomina program CAD: przesuwanie, zoom względem kursora i „dopasuj do całości".
* **Interaktywna analiza:** Możliwość powiększenia wybranej planszy w celu lepszego widoku. W trybie powiększenia, możesz przewijać kolejne ruchy za pomocą strzałek na klawiaturze lub kółka myszy.
* **Konfigurowalne ustawienia:**
    * **Orientacja:** Wybór, czy plansze mają być oglądane z perspektywy białych, czy czarnych.
    * **Rozmiar planszy:** Możliwość dostosowania wielkości planszy poprzez zmianę ilości kolumn.
    * **Kolory:** Dostosowywanie kolorów ciemnych pól oraz koloru podświetlenia ostatniego ruchu.
* **Intuicyjna nawigacja:** Łatwe przełączanie się między partiami za pomocą listy rozwijanej lub przewijania kółkiem myszy.
* **Wydruk do PDF:** Opcja wydruku siatki plansz, idealna do tworzenia materiałów treningowych lub analiz offline.

## 📄 Wskazówki użytkowania

1.  **Wczytaj plik PGN:** Przeciągnij plik `.pgn` w dowolne miejsce okna, kliknij ikonę folderu lub wklej tekst (`Ctrl+V`). Możesz też od razu zacząć grać ruchy na pustej planszy.
2.  **Przeglądaj partie:** Jeśli plik zawiera wiele partii, wybierz interesującą Cię grę z listy rozwijanej w nagłówku. Możesz również użyć kółka myszy na liście, aby szybko przechodzić do kolejnych partii.
3.  **Powiększ widok:** Kliknij na dowolną planszę, aby ją powiększyć i przełączyć się w tryb interaktywnej analizy.
4.  **Przewiń ruchy:** Gdy plansza jest powiększona, przewijaj ruchy za pomocą strzałek na klawiaturze (w lewo/w prawo) lub kółka myszy. Aby wrócić do widoku siatki, kliknij w dowolnym miejscu poza planszą lub naciśnij Esc.
5.  **Dostosuj widok:** Kliknij ikonę odwróconych strzałek, aby zmienić orientację planszy, oraz ikonę koła zębatego, aby otworzyć ustawienia i spersonalizować wygląd plansz.
6.  **Drukuj:** Użyj ikony drukarki, aby wydrukować siatkę plansz wybranej partii do pliku PDF lub bezpośrednio na papier. Dostosuj układ plansz za pomocą skali i marginesów wydruku.

## 🌳 Widok drzewa

Przełącznik „Siatka / Drzewo" znajduje się w nagłówku (ikona obok obrotu planszy). Linia główna biegnie prosto, a każdy wariant jest rozgałęzieniem w osobnym wierszu. Na liście partii pojawia się pozycja **„Wszystkie partie (jedno drzewo)”**, która scala partie o tej samej pozycji startowej (np. cały plik z debiutami).

| Akcja | Sterowanie |
| --- | --- |
| Przesuwanie widoku | przeciągnięcie myszą lub palcem (także środkowy przycisk myszy) |
| Zoom | kółko myszy względem kursora, szczypanie palcami, przyciski `+` / `−` |
| Dopasuj do całego drzewa | klawisz `F`, przycisk ⤢ lub dwuklik środkowym przyciskiem myszy |
| Wróć do pozycji startowej | klawisz `Home` lub przycisk ⌂ |
| Zaznacz węzeł | kliknięcie (podświetla ścieżkę od pozycji startowej) |
| Otwórz powiększoną planszę | dwuklik lub `Enter` (modal z listą ruchów, linia jest kontynuowana pierwszymi wariantami) |
| Poruszanie się po drzewie | strzałki (w układzie poziomym: ← rodzic, → następny ruch, ↑/↓ warianty) |
| Odznacz | `Esc` |
| Zapis widoku | ikona drukarki zapisuje bieżący widok jako PNG |

### Edycja drzewa

| Akcja | Sterowanie |
| --- | --- |
| Dodaj ruch | przeciągnij bierkę na planszy (po lewej) albo kliknij bierkę (pokażą się jej dostępne pola) i kliknij pole docelowe; ruch trafia do drzewa jako potomek zaznaczonego węzła, a przy promocji pojawia się wybór figury |
| Utwórz wariant | zaznacz wcześniejszy węzeł (klik w drzewie lub strzałki pod planszą) i zagraj inny ruch |
| Usuń gałąź | prawy przycisk myszy na węźle → „Usuń gałąź” (na dotyku: przytrzymanie palca), a także `Delete` lub przycisk na pasku; usuwa ruch wraz ze wszystkimi ruchami po nim |
| Zmień kolejność wariantów | prawy przycisk myszy na węźle → „Przenieś w górę” / „Przenieś w dół”; przeniesienie pierwszego wariantu w dół zmienia linię główną |
| Cofnij / ponów | `Ctrl+Z` / `Ctrl+Y` (lub `Ctrl+Shift+Z`) albo przyciski na pasku |
| Nowe drzewo | przycisk „Nowe” (opcjonalnie z własnej pozycji FEN) |
| Zapisz do PGN | przycisk „Zapisz PGN”: całe drzewo lub zaznaczona gałąź, jako jedna partia z wariantami albo osobna partia dla każdej linii |
| Pokaż w siatce | `G` lub przycisk „Do siatki”: siatka pokazuje jedną linię (od pozycji startowej przez zaznaczony węzeł, dalej pierwszymi wariantami) |

Na wąskich ekranach plansza i drzewo przełączają się zakładkami. Przy niezapisanych zmianach aplikacja pyta o potwierdzenie przed ich zastąpieniem nowym plikiem.

W ustawieniach można wybrać **układ drzewa** (poziomy lub pionowy). Miniplansze są rysowane bezpośrednio na elemencie `<canvas>` z poziomami szczegółowości (przy oddaleniu zostają same kolorowe pola, figury pojawiają się po przybliżeniu) i tylko dla widocznych węzłów, dzięki czemu drzewa z tysiącami pozycji pozostają płynne.

## ⚙️ Zastosowane technologie 

* **HTML5:** Struktura.
* **CSS3:** Stylizacja interfejsu.
* **JavaScript (ES6+):** Logika aplikacji.
* **`chess.js`:** Biblioteka do obsługi logiki szachowej (walidacja ruchów i generowanie pozycji).
* **Własny parser PGN:** Obsługa wariantów (także zagnieżdżonych), komentarzy, NAG-ów i scalania partii w drzewo.
* **Canvas API:** Rysowanie drzewa z miniplanszami, kamera (pan/zoom) i obsługa gestów (Pointer Events).
* **`chessboard.js`:** Biblioteka do renderowania interaktywnych plansz szachowych.
* **`Font Awesome`:** Biblioteka ikon.

## ⏱️ Historia wersji 

* **v2.2 (2026-12-18):** 
    * Ruchy na planszy edytora także przez dwa kliknięcia (zaznaczenie bierki z podświetleniem dostępnych pól, potem pole docelowe).
    * Menu pod prawym przyciskiem myszy na węźle drzewa: usuń gałąź, przenieś w górę, przenieś w dół (z cofaniem i ponawianiem).

* **v2.1 (2026-12-17):** 
    * Edytor: duża plansza obok drzewa, ruchy zapisują się w drzewie (z wyborem figury przy promocji).
    * Usuwanie gałęzi z cofaniem i ponawianiem.
    * Zapis drzewa do PGN (całe drzewo lub gałąź; jedna partia z wariantami lub osobna partia dla każdej linii).
    * Wybrana linia z drzewa w widoku siatki.
    * Aplikacja startuje z pustą planszą; pliki wczytuje się przeciągnięciem w dowolne miejsce okna lub wklejeniem.

* **v2.0 (2026-12-16):** 
    * Nowy widok drzewa wariantów z miniplanszami (canvas, pan/zoom, dopasowanie widoku).
    * Własny parser PGN z wariantami, komentarzami i NAG-ami (pliki z wariantami wczytują się teraz w całości).
    * Scalanie wielu partii w jedno drzewo debiutowe.
    * Partie z błędnymi ruchami nie są już odrzucane w całości: poprawny początek zostaje, a ostrzeżenie trafia do konsoli.
    * Zapis widoku drzewa do PNG.

* **v1.6 (2026-09-03):** 
    * Przebudowa systemu logów konsolowych.
    * Poprawa zachowania przy zmianie rozmiaru okna.
    * Aktualizacja komentarzy dokumentacyjnych.

* **v1.5 (2025-10-03):** 
    * Przebudowa systemu logów konsolowych.
    * Poprawa zachowania przy zmianie rozmiaru okna.
    * Aktualizacja komentarzy dokumentacyjnych.

* **v1.4 (2025-09-26):** 
    * Wprowadzenie metodologii BEM.
    * Gruntowna przebudowa i refaktoryzacja skryptów.
    * Blokada przewijania tła przy otwartym modalu.

* **v1.3 (2025-09-24):** 
    * Zastosowanie czcionki Play.
    * Wprowadzenie systemu logów konsoli.
    * Usprawnienie zapisu do local storage.

* **v1.2 (2025-09-23):** 
    * Usunięcie poziomego suwaka przy liście ruchów.
    * Zmiana sposobu podświetlania aktywnych pól.
    * Możliwość przesuwanie ruchów palcem.

* **v1.1 (2025-09-20):** Aktualizacja interfejsu.
    * Możliwość przeciągania pliku na ikonkę folderu.
    * Wyświetlanie listy ruchów nad powiększoną planszą.
    * Zdefiniowanie loga i domyślnej kolorystyki.

* **v1.0 (2025-09-18):** Pierwsza publiczna wersja aplikacji.
    * Wczytywanie i wizualizacja partii z plików PGN.
    * Tryb interaktywnej analizy z powiększaniem plansz.
    * Konfigurowalne ustawienia wyglądu.
    * Wydruk do PDF.

## ✉️ Kontakt 

Jeśli masz pytania lub sugestie skontaktuj się ze mną pod adresem [fikasp@gmail.com](mailto:fikasp@gmail.com).

Dziękuję za korzystanie z mojej interaktywnej aplikacji!
