# Propozycja: uniwersalne karty umiejętności („Dary”)

Status: **zatwierdzone przez Jacoba (2026-12-10), budowane etapami.** Etap 1 (zdobywanie, zapis, Oddech Świata, Cień Ścieżki, Dar Obfitości) i etap 2 (Oko Kamienia, Szept Starych, Błogosławieństwo Dnia) gotowe; 4 karty walki w etapie 3 (do tego czasu nie da się ich zdobyć).

## Założenia

- Karty są dla **każdego bohatera, bez względu na profesję**. Wyglądają jak „nowa magia, której nauczył się gracz”.
- **Bardzo rzadkie**: jedna karta za jedno wyjątkowe osiągnięcie, zdobywana raz na bohatera na zawsze (jak relikty: pamiętane w `seen`, nie wypadają drugi raz).
- Dostają ją tylko za rzeczy trudne: ukończona duża mapa, seria Gier dnia, wygrana bez śmierci itp. Zwykła gra ich nie da.
- Dary to **kolejne karty w kolekcji bohatera**: leżą razem z kartami profesji i **nie mają osobnego slotu**. Obowiązuje je ten sam **limit 5 kart umiejętności na grę** (przed grą gracz wybiera, które karty bierze, Dar konkuruje więc o miejsce z kartami profesji). Ramka zależy od rodzaju (bierna szara, walka czerwona, mapa), a Dar ma dodatkowo złotą obwódkę; kolejność w ręce bez zmian: bierne → walka → mapa.
- **Dary są ukryte do zdobycia**: w zakładce Bohaterowie → bohater → Karty nie ma żadnej sekcji „Dary”, pustych miejsc ani wzmianki, że takie karty istnieją. Po zdobyciu karta pojawia się zwyczajnie na liście kart bohatera, razem z kartami profesji, a „za co” widać dopiero na jej szczegółach.
- Limity jak dotychczas: efekty walki „raz na walkę”, bufy i przywołania odnawiają się przy obozie, brak nowych debuffów od Kamienia. Każda karta ma dodatkowo **limit „raz na grę”** (karta mapy) lub **raz na walkę** (karta walki), żeby nie psuć równowagi.
- Karty nie dają XP (nie ruszają limitów XP), tylko pomagają w grze.

## 10 pomysłów

| # | Nazwa | Efekt | Za co (osiągnięcie) | Rodzaj | Limit |
|---|-------|-------|---------------------|--------|-------|
| 1 | **Oddech Świata** | Przywraca 4 życia i zdejmuje jeden zły stan trwający kilka rund | Ukończona gra na mapie „long” lub „epic” | mapa | odnawia się po obozowisku |
| 2 | **Cień Ścieżki** | Następny krok na mapie kosztuje 0 Prędkości, nawet z trudnego fragmentu | 7 Gier dnia ukończonych | mapa | odnawia się po obozowisku |
| 3 | **Oko Kamienia** | Pokazuje 3 sąsiednie, jeszcze nieodkryte fragmenty (jak podgląd, XP dopiero po wejściu) | Wygrana w trybie Kamienia bez śmierci | mapa | odnawia się po obozowisku |
| 4 | **Gniew Burzy** | Zadaje 8 obrażeń wybranemu wrogowi i ogłusza go na 1 rundę | Pokonanie 25 wrogów w jednej grze | walka | odnawia się po obozowisku |
| 5 | **Tarcza Wspomnień** | Pochłania następne 6 obrażeń (jak bufor) | Dokończona gra bez żadnego ciężkiego zranienia (Wt nigdy poniżej 30%) | walka | odnawia się po obozowisku |
| 6 | **Szept Starych** | Pierwszy nieudany test cechy w grze liczy się jako udany (automatycznie, jak Moneta Szczęśliwego Trafu; nie krytyczny) | Znalezione wszystkie 12 reliktów ze skarbców lochów | bierna (aktywowana w teście) | raz na grę |
| 7 | **Dar Obfitości** | Zamienia 1 rację żywności w 3 racje | Przetrwanie 20 rund bez głodu w jednej grze | mapa | odnawia się po obozowisku |
| 8 | **Echo Mistrza** | Powtarza ostatnio zagraną kartę profesji za darmo | Ukończona gra z 3 zakończonymi zadaniami z tablicy i bez ucieczki z walki | walka | odnawia się po obozowisku |
| 9 | **Zew Dzikiej Gwiazdy** | Przywołuje na jedną walkę cień zwierzęcia: atakuje wroga za 3 obrażenia co rundę | 5 oswojonych towarzyszy w karierze | walka | odnawia się po obozowisku (raz między obozami) |
| 10 | **Błogosławieństwo Dnia** | +10 do wszystkich testów na 6 rund | Passa 7 dni z rzędu w Grze dnia | bierna (bufor z widocznym czasem) | raz na grę |

## Jak to wpisze się w grę

- Zdobycie karty: pełnoekranowe odsłonięcie jak przy odznakach (niespodzianka), opis „za co” widoczny dopiero po zdobyciu (kryteria ukryte, jak w odznakach).
- Zapis: lista Darów na bohaterze (`hero.gifts`), niezależna od gier i od profesji; jeden Dar jednego rodzaju raz na bohatera.
- Rysunek i animacja: nowe wpisy w `ART_V2` i `OVERRIDE` w CardFx, jak dla kart profesji.
- Test: PL/EN spójne (jak dla reszty treści) + test, że karta zdobyta raz nie wypada drugi raz.

## Pytania do Ciebie

1. Które z 10 kart budujemy? (Proponuję pierwsze 4: 1, 3, 4, 5 — po jednej z każdego rodzaju i różnym trudnym osiągnięciu.)
2. Czy Dar ma być zawsze „raz na grę”, czy niektóre mogą odnawiać się przy obozie?
