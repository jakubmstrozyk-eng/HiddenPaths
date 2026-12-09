# Księga stylu grafik wektorowych

Krótki zbiór zasad dla wszystkich obrazków SVG w grze (bohaterowie, wrogowie, przedmioty, karty, świat, miasta). Zasady spisane z istniejącego kodu, żeby nowe grafiki pasowały do starych.

## Wspólne kolory
Trzy stałe w `apps/web/src/art.ts`, używane przez HeroArt, FoeArt i ItemIcon:

| Stała | Wartość | Do czego |
| --- | --- | --- |
| `INK` | `#17141d` | kontur wszystkiego, nigdy czysta czerń |
| `GOLD` | `#e2b23a` | złoto, korony, okucia, ważne elementy |
| `WOOD` | `#8a5a2c` | drewno, skóra, rączki |

Zmiana koloru w jednym miejscu zmienia całą grę, więc nie wpisuj tych wartości ręcznie w nowych obrazkach. Obrazki świata, terenu i miast mają własne, ciemniejsze tło i kontur (`#1a1424`, `#2a1a0c`), bo leżą na planszy, nie na kartach.

## Kontur
- Postacie i wrogowie: kontur `INK`, grubość 1,1 do 1,3 w układzie współrzędnych obrazka, końce i łączenia zaokrąglone (`round`).
- Ikony przedmiotów: ta sama zasada, grubość 1,2 (drobne detale 0,6 do 0,9).
- Ikony interfejsu (`Icons.tsx`): grubsza kreska 1,4 do 1,8, bo są małe (14 do 30 px).
- Karty umiejętności (`CardArtV2`): 2 do 2,4, bo są duże i oglądane z bliska.

## Światło i cień
- Jedno światło z góry po lewej. Jaśniejszy odcień na górnej lewej krawędzi, ciemniejszy na dolnej prawej.
- Cień to płaska, półprzezroczysta plama pod postacią, bez rozmycia i gradientów (lekkość na telefonie).
- Efekty (błysk, aura) tylko jednorazowe albo wolne i wyłączane przy `prefers-reduced-motion`. Żadnych stale biegnących animacji.

## Paleta znaczeń
- Czerwień (`#c0392b`, `#d8344a`): krew, ogień, zagrożenie.
- Fiolet (`#b080ff`, `#c9b8ff`): magia i Kamień.
- Złoto: wartość, nagroda.
- Cyjan (`#7af0ff`): woda, lód, Rozłam.
- Zieleń: zioła i natura. Szarości i brązy: reszta świata.

## Zasady dla nowego obrazka
1. Najpierw kształt w jednym kolorze z konturem `INK`, potem jeden odcień światła i jeden cienia.
2. Kolory z `art.ts` dla złota, drewna i konturu.
3. Dodaj wpis w odpowiednim pliku (każdy wróg ma własny portret w `FoeArt`, każda rzecz ikonę w `ItemIcon`), inaczej gra pokaże zastępczy znak.
4. Sprawdź na 24 px (ikona) albo 120 px (portret): ma być czytelny bez opisu.
5. Czcionki w obrazkach nie są osadzone, więc nie wstawiaj tekstu do SVG, który ma trafić do zapisanego obrazu.
