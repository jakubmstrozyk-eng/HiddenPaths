# Multiplayer: plan niezależny od hosta

Stan na 2026-12-11. Dokument do decyzji: co mamy, w którą stronę iść, co da się zrobić bez wybranego hostingu.

## 1. Co multiplayer już ma (sprawdzone w kodzie)

Multiplayer **już działa** jako gra asynchroniczna na turach. Serwerowe testy (16) przechodzą lokalnie na bazie w pamięci.

| Element | Gdzie | Jak działa |
| --- | --- | --- |
| Lobby i zaproszenia | `apps/server/src/games.ts` | 2-4 graczy, kod 6 znaków lub link `/?join=KOD`, ważny 7 dni; gospodarz startuje grę |
| Tury | `games.ts`, silnik `game.ts` | wszyscy na jednej mapie, gracze ruszają się po kolei; tylko gracz, którego jest kolej, może grać |
| Limit czasu | `sweepDeadlines()` | tura trwa 12 h, potem kończy się sama; po 3 przegapionych turach gracz jest pomijany po 1 minucie |
| Powiadomienia | `app.ts` (`TurnNotifier`) | e-mail „Twoja kolej” (Resend albo log w konsoli) |
| Nagroda za szybki ruch | `QUICK_REWARDS` | +3 PD za ruch w 1 h, +1 PD w 3 h, raz na rundę |
| Zgodność stanu | `act()` | numer wersji przy każdej akcji: podwójne albo spóźnione kliknięcie jest odrzucane |
| Historia | tabela `actions` | każda akcja z logiem, więc grę da się odtworzyć |
| Bohaterowie | `heroes.ts` | trzymani na serwerze; kariera, dziennik, odznaki i świat zapisują się po każdej akcji; max 3 otwarte gry |
| Klient | `apps/web/src/screens/Online.tsx` | logowanie linkiem z e-maila, lista gier, lobby, odświeżanie co 8 s, gdy karta jest widoczna |

Ograniczenia, które widać dziś:

- Jest tylko **wyścig**: wygrywa pierwszy, który spełni cel, reszta dostaje miejsce 2. Nie widzę w kodzie wspólnych walk, handlu ani pomocy między graczami.
- Bohater jest albo „solo”, albo „multi” (`heroFits`), nigdy oba naraz.
- Gra dnia jest tylko dla jednego gracza i nie ma porównania wyników z innymi.
- Odliczanie tur działa w procesie serwera (`setInterval` co minutę). Na hostingu, który usypia serwer, tura przeterminowana w nocy zamknie się dopiero przy pierwszej wizycie.
- Brak powiadomień push; jest tylko e-mail i odświeżanie co 8 s.

## 2. Tryby multi, które mają sens w tej grze

Gra jest na telefon, tury są długie, a bohater to trwała postać RPG. Dlatego pasują tryby **asynchroniczne**, a nie gra na żywo.

1. **Wyścig (jest)**: dopracować, np. podsumowanie dla przegranych z ich postępem, czytelny znak „Twoja kolej” na liście gier.
2. **Wspólna Gra dnia z rankingiem**: wszyscy grają tę samą mapę z tego samego ziarna, każdy osobno (nadal jedna gra dziennie na bohatera). Po skończeniu widać tabelę: ile rund, ile PD, czy przeżył. Najtańsze do zbudowania: silnik już jest deterministyczny, potrzebny tylko wynik i jedna tabela w bazie. Zero czekania na innych.
3. **Współpraca (co-op)**: 2-3 bohaterów na jednej mapie ze wspólnym celem, wszyscy wygrywają albo przegrywają razem. Najbardziej „RPG”, ale wymaga zmian w silniku: wspólne zwycięstwo, walka obok siebie na jednym fragmencie (mamy już sojuszników NPC w walce, więc jest od czego zacząć), przekazywanie przedmiotów.
4. **Rankingi i sezony**: tabela poziomów, odznak, serii Gry dnia. Wynika z danych, które już zbieramy; to dodatek do 2. i 3.
5. **Gra na żywo (WebSocket)**: nie polecam na teraz. Cięższa dla telefonu, droższa w utrzymaniu i wymaga, żeby gracze byli jednocześnie.

## 3. Architektura niezależna od hosta

Zasada: cała logika gry i serwera nie wie, gdzie działa. Host podłączamy przez małe interfejsy.

- **Silnik deterministyczny**: `applyAction(stan, gracz, akcja)` zwraca nowy stan, losowość jest w stanie (`state.rng`), w silniku nie ma `Math.random` ani zegara (sprawdzone). Dodać test-strażnika: gra odtworzona z ziarna i listy akcji daje identyczny stan.
- **Serwer jako autorytet**: klient wysyła tylko akcje, serwer liczy wynik. Klient nie może sobie „dorzucić” rzutu. To już tak działa.
- **Magazyn za interfejsem**: `Db` ma dziś dwa sterowniki: Postgres (produkcja) i PGlite (testy i lokalnie). Każdy hosting z Postgresem pasuje bez zmian w kodzie.
- **Poczta za interfejsem**: `Mailer` (Resend albo konsola). Tak samo można dodać push.
- **Zegar tur za interfejsem (nowe)**: obok `setInterval` dodać chroniony endpoint `POST /api/cron/sweep`, który może wywołać dowolny zewnętrzny cron. Wtedy uśpiony serwer nie spóźnia tur.
- **Transport za interfejsem (nowe, po stronie klienta)**: `GameChannel` z metodą „daj znać, gdy gra się zmieni”. Dziś implementacja = odpytywanie co 8 s. Później można podmienić na SSE albo WebSocket bez ruszania ekranów.

## 4. Co zbudujemy i sprawdzimy lokalnie, bez hosta

- `pnpm dev:server` uruchamia serwer z bazą w pamięci; linki logowania pojawiają się w konsoli. Dwa okna przeglądarki (zwykłe i prywatne) = dwóch graczy.
- Testy serwera na PGlite (już są, 16 testów).
- Nowy skrypt `pnpm multi:local`: dwa boty grają całą grę multi przez prawdziwe API (zaproszenie, tury, limit czasu ze sztucznym zegarem). Wyłapie błędy, zanim zobaczą je ludzie.
- Test odtworzenia gry z ziarna i akcji.
- Wszystkie nowe tryby (ranking Gry dnia, co-op) da się w całości zbudować i przetestować w ten sam sposób.

## 5. Opcje hostingu (ceny sprawdzone 2026-12-11)

| Opcja | Koszt | Plusy | Minusy |
| --- | --- | --- | --- |
| **A. Render + Neon + Resend** (repo ma już `render.yaml`) | 0 zł na start; bez usypiania: Render 7 USD/mies. | gotowe, jedno kliknięcie „Blueprint”; Neon za darmo: 1 GB, 100 h obliczeń/mies., dane nie wygasają | darmowy Render usypia się po 15 min, budzi ok. 1 min; nie używać darmowej bazy Render (wygasa po 30 dniach) |
| **B. Własny serwer VPS (Hetzner)** | ok. 6 EUR/mies. netto (CX23: 2 vCPU, 4 GB) | zawsze włączony, Node i Postgres na jednej maszynie, najtańszy stały koszt | sami dbamy o aktualizacje, kopie zapasowe i HTTPS; najtańsze plany bywają chwilowo niedostępne |
| **C. Cloudflare Workers + Durable Objects** | 0 USD w darmowym planie, płatny od 5 USD/mies. | jedna „szuflada” na grę, tanie WebSockety, szybko na całym świecie | trzeba przepisać warstwę serwera (Fastify i Postgres na Workers i SQLite); silnik zostaje bez zmian; mocniej wiąże z jednym dostawcą |

Rekomendacja: **A** na start (zero kosztów, już przygotowane), z zegarem tur wołanym z zewnątrz. Dzięki interfejsom przejście na **B** to zmiana konfiguracji, nie kodu. **C** ma sens dopiero, gdy zechcemy gry na żywo.

Źródła: [Render cennik](https://render.com/pricing), [Render darmowy plan](https://render.com/docs/free), [Neon darmowy plan](https://neon.com/docs/introduction/free-plan), [Hetzner](https://www.hetzner.com/cloud/cost-optimized), [Cloudflare Durable Objects](https://developers.cloudflare.com/durable-objects/platform/pricing).

## 6. Wymagania Jacoba (2026-12-11)

Wybrany pierwszy tryb: **współpraca (co-op)**.

1. **Ruch na zmianę, 12 h na turę** liczone od chwili, gdy poprzedni gracz zakończył turę. Zgodne z repo: `save()` ustawia termin na 12 h od zakończenia tury poprzednika. Nic do zmiany.
2. **Spotkanie na tym samym fragmencie**:
   - czat między graczami,
   - wymiana przedmiotów (i złota),
   - wspólna podróż: widzę, gdzie przeszedł mój towarzysz.
3. **Nakama** (zaprzyjaźnieni gracze), osobna kategoria w menu, poza zakładką multiplayer:
   - dodanie gracza jako Nakama,
   - wiadomości do Nakama,
   - czy jest aktywny (ostatnio widziany),
   - podstawowe dane: imię, bohaterowie i ich poziomy, w ilu grach teraz uczestniczy,
   - propozycja wspólnej nowej gry (zaproszenie bez przepisywania kodu).

## 7. Etapy

Każdy etap to osobny PR, budowany i testowany lokalnie (serwer z bazą w pamięci, dwa okna przeglądarki, boty).

| Etap | Co | Silnik | Serwer | Klient |
| --- | --- | --- | --- | --- |
| **1. Gotowość na host** | test odtworzenia gry, `POST /api/cron/sweep`, `GameChannel`, `pnpm multi:local` | test | endpoint | interfejs |
| **2. Nakama** | zaproszenie do Nakama i akceptacja, lista z aktywnością, poziomami i liczbą gier, wiadomości, „zaproponuj wspólną grę” (tworzy lobby i wysyła zaproszenie w aplikacji + e-mail) | bez zmian | tabele `nakama`, `messages`, `last_seen` | nowa zakładka Nakama w menu |
| **3. Spotkanie: czat i wymiana** | czat w grze między graczami na jednym fragmencie, oferta wymiany przedmiotów i złota, przyjęcie oferty przez drugiego gracza | akcje `offer` / `acceptOffer` | wiadomości w grze | panel „Na tym fragmencie” |
| **4. Wspólna podróż** | dołączenie do towarzysza na fragmencie, na mapie widać jego trasę i ostatni ruch | stan „drużyna” | bez zmian | trasa towarzysza na mapie |
| **5. Tryb co-op** | wspólny cel i wspólne zwycięstwo, walka obok siebie na jednym fragmencie | cel drużyny, walka kilku bohaterów | bez zmian | ekran walki z sojusznikiem |

Etap 2 nie dotyka silnika, więc może iść zaraz po etapie 1. Etapy 3-5 zmieniają zasady, dlatego najpierw potrzebne są odpowiedzi na pytania niżej.

## 8. Zasady ustalone z Jacobem (2026-12-11)

1. **Wymiana**: tylko gdy oboje stoją na tym samym fragmencie. Wiadomość albo propozycję wymiany drugi gracz widzi od razu, bez czekania na swoją turę, ale odpowiada (przyjmuje, odrzuca, wykonuje ruch) dopiero w swojej turze. Jeśli ktoś zejdzie z fragmentu, oferta przepada.
2. **Czat w grze**: tylko gdy gracze stoją na tym samym fragmencie. Poza grą pisze się tylko z Nakama.
3. **Wspólna podróż**: ruszamy razem z jednego fragmentu, potem każdy idzie sam, ale widzi trasę swojego Nakama.
4. **Widoczność**: innych graczy nie widać na mapie, dopóki nie spotkamy się na tym samym fragmencie. Dziś klient pokazuje wszystkich, więc to do zmiany w etapie 3.
5. **Nakama**: dodanie wymaga zgody drugiej osoby.
6. **Co-op**: nagroda PD za wspólne zwycięstwo jest dzielona między graczy.
7. **Zużycie zasobów jest wspólne**: udane polowanie gracza 1 w lesie blokuje polowanie tam wszystkim na 3 rundy. Sprawdzone: silnik już tak działa (`state.depleted` jest jedno na całą grę, po fragmencie i akcji).

## 9. Stan etapu 1 (zrobione)

- `packages/engine/test/replay.test.ts`: gra dwóch botów odtworzona z ziarna i akcji jest identyczna.
- `apps/server/src/replay.ts`: odtworzenie zapisanej gry z bazy; nagrody za szybki ruch zapisują się teraz jako kroki w tabeli `actions`, więc odtworzenie jest dokładne.
- `POST /api/cron/sweep` z nagłówkiem `x-cron-secret` (zmienna `CRON_SECRET`); bez sekretu endpoint jest wyłączony.
- `apps/web/src/gameChannel.ts`: ekrany tylko „obserwują” grę; dziś odpytywanie co 8 s i od razu po powrocie do karty.
- `pnpm multi:local [gry] [--players=N]`: boty grają pełne gry multi przez prawdziwe API na serwerze w pamięci (zaproszenie, tury, limit czasu przez cron) i sprawdzają odtworzenie.

## 10. Stan etapu 2: Nakama (zrobione)

- Serwer `apps/server/src/nakama.ts`: każdy gracz ma kod Nakama (6 znaków, bez mylących 0/O i 1/I). Prośba po kodzie albo jednym dotknięciem gracza spotkanego w grze. Druga osoba musi się zgodzić; prośba w drugą stronę od razu łączy. Lista pokazuje, czy Nakama jest aktywny (ostatnie 10 min) albo kiedy był, bohaterów z poziomem, rasą i profesją, liczbę gier w toku i nieprzeczytane wiadomości.
- Wiadomości tylko między Nakama, do 500 znaków. Odczytanie czyści licznik.
- „Zaproponuj wspólną grę”: z czatu przechodzi przez zwykłe tworzenie gry wieloosobowej. Po utworzeniu poczekalni Nakama dostaje zaproszenie w czacie z przyciskiem „Dołącz” oraz e-mail z linkiem.
- Aplikacja: kafelek „Nakama” w menu głównym (poza grą wieloosobową), ekran listy i ekran czatu. Odświeżanie co 10 s, gdy strona jest widoczna, przez ten sam `gameChannel`.
- Tabele: `nakama`, `messages`; kolumny `users.nakama_code`, `users.last_seen_at`.

## 11. Stan etapu 3: spotkanie na fragmencie (zrobione)

- Widoczność (Jacob, 2026-12-11): innego bohatera widać na mapie tylko, gdy stoi z Tobą na fragmencie, albo zawsze, jeśli jest Twoim Nakama. `state.met` dodatkowo zapamiętuje, kto się już spotkał.
- Wymiana: akcja `offer` (w swojej turze, na wspólnym fragmencie: złoto, jedzenie, przedmioty, surowce, zioła w obie strony) i `answerOffer` (druga osoba w swojej turze przyjmuje albo odrzuca). Oferta jest widoczna od razu, wygasa, gdy ktoś zejdzie z fragmentu, nowsza zastępuje starszą, a przy przyjęciu obie strony muszą nadal mieć towar.
- Czat w grze: `POST /api/games/:id/chat` działa tylko, gdy ktoś stoi z Tobą na fragmencie, i słyszą go tylko ci, którzy tam są. Działa też poza Twoją turą; w Twojej turze aplikacja dociąga sam czat co 8 s.
- Aplikacja: panel „Na tym fragmencie” nad akcjami: kto tu jest, oferty z przyciskami, czat i formularz wymiany.

## 12. Stan etapu 4: wspólna podróż (zrobione)

- „Ruszamy wspólnie, potem każdy idzie sam, ale widzimy trasę Nakama”: każdy bohater w grze wieloosobowej ma `trail`, czyli ostatnie 12 fragmentów trasy. Na mapie Nakama w tej samej grze jest zawsze widoczny, a jego trasa to cienka zielona przerywana linia. Ruch dalej jest osobny w swojej turze.
- Serwer dodaje do widoku gry listę `nakama`: graczy tej gry, którzy są Twoimi Nakama.

## 13. Odpowiedź Jacoba na zasady co-op (2026-12-12)

- Odkrywanie fragmentów nie pasuje jako cel gry wieloosobowej: tryby multi trzeba ułożyć od nowa.
- Główny tryb co-op: **zbieranie kluczy**. W każdej grze jest kilka kluczy (przedmiot albo sytuacja, np. spotkanie satyra), czyli najważniejsze momenty tej rozgrywki. Grupa Nakama ma np. zebrać 10 kluczy w tydzień, a z kluczy składa się historia. Liczba kluczy w grze zależy od wielkości mapy. Wariant rywalizacji: każdy zbiera dla siebie, jest tabela wyników.
- Współpraca: OK.
- **Wspólna walka toczy się naprawdę razem**: każdy gracz rzuca swoimi kośćmi, tury w walce według inicjatywy. Komputer nie gra za drugiego gracza.
- Sprytne powiadomienia: „Twoja tura”, „spotkałeś kogoś”, „zaczyna się wspólna walka”.
- PD z walki dzielone między walczących: tak.
- Śmierć jak dotąd. W trybach rywalizacji jest akcja „Zaatakuj gracza”, która zaczyna walkę.

## 14. Propozycja trybów multiplayer (do akceptacji)

| Tryb | Typ | Cel | Koniec gry |
| --- | --- | --- | --- |
| **Klucze Nakama** | współpraca | drużyna zbiera klucze ukryte w grze; każdy klucz to kawałek historii; liczy się do tygodniowej wyprawy grupy | gdy drużyna zbierze wszystkie klucze z mapy albo minie limit rund |
| **Łowcy Kluczy** | rywalizacja | te same klucze, ale każdy zbiera dla siebie; tabela wyników gry i tygodnia; wolno zaatakować gracza | jak wyżej; wygrywa ten z największą liczbą kluczy |
| **Wyścig** | rywalizacja | jak dziś, ale tylko cele, które pasują do multi: Kamień, ucieczka, eskorta (bez odkrywania mapy) | pierwszy, kto spełni cel |
| **Wspólna Gra dnia** | ranking | każdy osobno ta sama mapa dnia, tabela wyników | jak Gra dnia |
| **Bestia tygodnia** (pomysł na później) | współpraca wszystkich | jeden potężny przeciwnik, któremu każda wygrana walka w dowolnej grze zabiera część życia | gdy padnie albo minie tydzień |

### Klucze

- Liczba kluczy w grze według wielkości mapy: krótka 2, średnia 3, długa 4, epicka 5.
- Klucz to najmocniejszy moment rozgrywki: unikatowy przedmiot (np. relikt ze skarbca), rzadkie spotkanie (satyr, wędrowny prorok), pokonany pan lochu albo wyjątkowa karta wydarzenia. Pojawia się na losowym, ukrytym fragmencie i zdobywa się go testem albo walką.
- Każdy klucz ma krótki tekst historii. Tydzień tworzy rozdział: 10 kluczy = 10 fragmentów jednej opowieści, odsłanianych w kolejności zdobycia.
- **Wyprawa tygodniowa** (grupa Nakama): cel np. 10 kluczy w 7 dni, w dowolnej liczbie gier. Postęp widać w zakładce Nakama. Sukces daje PD dla wszystkich (dzielone) i odznakę wyprawy.

### Wspólna walka (prawdziwa)

- Walka zaczyna się na fragmencie, na którym stoi kilku bohaterów z drużyny. Wszyscy walczą, kolejność według inicjatywy (jak dziś między bohaterem a wrogami).
- Na swój ruch w walce gracz dostaje powiadomienie i ma krótszy limit czasu niż zwykła tura (propozycja: 2 godziny); po nim jego bohater broni się sam (Postawa Obronna albo zwykły atak).
- Na czas walki zwykła tura stoi; po walce wraca do gracza, który ją zaczął.

### Sprytne powiadomienia

- Zdarzenia: Twoja tura, Twój ruch we wspólnej walce, ktoś stanął na Twoim fragmencie, oferta wymiany, klucz zdobyty przez drużynę, wiadomość od Nakama.
- Bez spamu: nie wysyłamy e-maila, jeśli gracz był w aplikacji w ostatnich 2 minutach; wiadomości od Nakama zbierane w jeden e-mail najwyżej co godzinę; „Twoja tura” i „Twój ruch w walce” zawsze od razu.
- Powiadomienia push na telefonie wymagają PWA (sekcja 5 propozycji usprawnień, odłożona). Bez tego zostaje e-mail.

### Nowy podział etapów

- **5a**: tryby w ustawieniach gry multi (bez odkrywania mapy), klucze w silniku (rozmieszczenie, zdobywanie, historia, koniec gry), tabela wyników gry.
- **5b**: prawdziwa wspólna walka z inicjatywą i limitem czasu ruchu.
- **5c**: wyprawa tygodniowa grupy Nakama i rozdział historii.
- **5d**: „Zaatakuj gracza” w trybach rywalizacji.
- **5e**: sprytne powiadomienia (e-mail; push po decyzji o PWA).

## 15. Stan 2026-12-12: etap 5a (Klucze) i 5e (powiadomienia w grze)

Odpowiedzi Jacoba 2026-12-12: limit ruchu we wspólnej walce 2 h, potem bohater sam się broni. W PvP zwycięzca bierze Klucz przegranego, zawsze całe jego złoto i jeden wybrany przedmiot. Cel tygodniowy Kluczy zależy od kontekstu (ile Kluczy na grę itd.), nie jest stały. Powiadomienia są tylko w grze (bez PWA) i tylko wtedy, gdy gra jest w tle albo nieaktywna. Kto patrzy na grę na bieżąco, nie dostaje nic dodatkowego.

**5a, zrobione:**
- `packages/content/src/keys.ts`: 20 kart Kluczy (id 650-669) z opowieścią „Siedem Pieczęci Podziemia”, outcome `{ do: 'key' }`. Teksty do korekty: `docs/klucze-teksty.md`.
- Tryby `keys` (Klucze Nakama, co-op) i `keyHunt` (Łowcy Kluczy, rywalizacja) w `MULTI_ONLY_MODES`. `WIN_MODES` bez zmian, więc Gra dnia losuje tak jak przedtem. W multi nie ma Eksploracji (`modeAllowed`, serwer zwraca 422).
- Liczba Kluczy zależy od mapy: 2 (krótka), 3 (średnia), 4 (długa), 5 (epicka). Leżą w dziczy, z dala od siebie. Karta Klucza otwiera się po wejściu na fragment, raz na rundę, dopóki Klucz nie zostanie zdobyty. Zwykłe wydarzenie na tym fragmencie nie losuje się.
- Co-op: wszystkie Klucze zebrane, więc wygrywa cała drużyna (`teamWin`). Nagroda WIN_XP dzielona po równo (zaokrąglona w górę), na serwerze każdy ma placement 1.
- Rywalizacja: po ostatnim Kluczu wygrywa ten, kto ma ich najwięcej. Przy remisie wygrywa ten, kto pierwszy doszedł do tej liczby.
- Ekran: znacznik Klucza na widzianym fragmencie (w co-op widać też Klucze dostrzeżone przez drużynę), linia celu, Kronika Kluczy (opowieść w kolejności znalezienia), ekran wygranej drużyny.
- `pnpm multi:local` gra teraz w Klucze (5 gier, każda wygrana, replay OK).

**5e, zrobione:** `apps/web/src/notices.ts` (czysta funkcja: co się zmieniło dla gracza) i `notify.ts`:
- gdy gra jest w tle: wibracja (wzór zależy od rodzaju wiadomości), krótki dźwięk, miganie tytułu karty („● Twój ruch!”), a po powrocie baner „Gdy Cię nie było” (znika po 10 s albo po dotknięciu);
- wiadomości: Twój ruch, spotkanie, propozycja wymiany, Klucz zdobyty przez innego gracza, koniec gry, nowa wiadomość na czacie;
- w tle gra pyta serwer mniej więcej raz na minutę;
- przełącznik „Powiadomienia w grze” w Ustawieniach.
- Ograniczenie przeglądarek: telefon nie wibruje dla ukrytej karty (specyfikacja Vibration API), a przeglądarka na telefonie po kilku minutach w tle usypia stronę. Dlatego wibracja działa, gdy gra jest otwarta, ale nieaktywna, a po powrocie przychodzi drugi raz razem z banerem. Pewne powiadomienia przy zamkniętej grze dałby dopiero Web Push (service worker), a tego na razie nie robimy, zgodnie z decyzją „bez PWA”. Do tego czasu zostaje e-mail „Twój ruch”.

**Dalej:** 5b prawdziwa wspólna walka (inicjatywa, własne kości, 2 h na ruch), 5c cel tygodniowy i ranking, 5d „Zaatakuj gracza”.

### Poprawka Jacoba 2026-12-12 wieczorem: Klucze ukryte
- Klucze nie są nazywane wprost. Karta Klucza wygląda jak zwykłe wydarzenie (bez znacznika na mapie i bez etykiety „Klucz”), wypada po pierwszej akcji na fragmencie, a dopiero po sukcesie gra mówi „To był Klucz!”. To zagadka: gracz nigdy nie wie, które wydarzenie da Klucz.
- Klucz nie musi być przedmiotem. Może to być spotkanie albo chwila: taniec z kobietą w opuszczonej wsi albo nocna warta z nieznajomym.
- Nieudana próba albo odejście: chwila mija, a Klucz przenosi się na fragment, którego nikt jeszcze nie odkrył (potem taki, którego nie odkrył choć jeden gracz). Dzięki temu gra zawsze da się ukończyć.

## 16. Etap 5b: prawdziwa wspólna walka (2026-12-14)

- Gdy w trybie drużynowym (Klucze Nakama) zaczyna się walka na fragmencie, na którym stoją też inni bohaterowie z drużyny, wszyscy do niej dołączają (`packages/engine/src/joint.ts`, `state.joint`). W lochu bohaterowie walczą sami, jak dotąd.
- Kolejność ruchów zależy od inicjatywy (Zręczność, remis rozstrzyga kolejność tur). Każdy gracz robi swój ruch na swoim urządzeniu i własnymi kośćmi, z pełnym ekranem walki (karty, mikstury, ucieczka).
- W każdej rundzie każdy wróg atakuje jednego bohatera, a cele się zmieniają z rundy na rundę. Krwawienie, ogień i trucizna wrogów liczą się raz na rundę.
- Zwykła tura czeka na koniec walki (`currentPlayer` zwraca bohatera, który ma ruch w walce), a potem wraca do bohatera, którego to była walka.
- Na ruch w walce jest 2 h (`JOINT_MOVE_HOURS`). Po tym czasie bohater broni się sam zwykłym ciosem w pierwszego wroga. Walka trwa dalej, a gracz nie traci przez to tury.
- Wygrana: PD z walki dzielone po równo między walczących, zaokrąglone w górę. Nagroda z karty (zadanie, Klucz) trafia do bohatera, którego to była walka.
- Bohater, który ucieknie albo padnie, wypada z walki, a reszta walczy dalej.
- Powiadomienia w grze: „Zaczyna się wspólna walka!” i „Twój ruch w walce!”. E-mail „Twój ruch” przychodzi też przy każdym ruchu w walce.
- Ekran: pasek „Wspólna walka” pokazuje bohaterów w kolejności ruchów i kto rusza teraz. Kto czeka, widzi komunikat „Czekasz na ruch: …”.
- Do zrobienia później: walka wręcz między graczami (5d) i ewentualnie wspólne walki z Nakama w innych trybach.

### Poprawka Jacoba 2026-12-14: Klucz to chwila jednorazowa
- Przegapiony Klucz przepada na zawsze: nie wraca i nie przenosi się na inny fragment. Zastępuje to zasadę z 12.12, według której Klucz się przenosił.
- Co-op (wybór Jacoba z karty): gra kończy się, gdy rozegrano wszystkie chwile Kluczy. Drużyna wygrywa, jeśli zdobyła co najmniej połowę Kluczy, zaokrąglając w górę (`keysNeeded`). W przeciwnym razie gra kończy się bez wygranej (`state.ended`, ekran „Koniec wyprawy”).
- Rywalizacja: po ostatniej chwili Klucza wygrywa ten, kto ma najwięcej Kluczy. Jeśli nikt nie zdobył żadnego, gra kończy się bez zwycięzcy.

## 17. Etapy 5d i 5c: „Zaatakuj gracza” i wyprawa tygodnia Nakama (2026-12-14)
### 5d: Zaatakuj gracza
- Działa we wszystkich grach multiplayer, także w co-op i w Kamieniu (Jacob 2026-12-15: „atak ma działać wszędzie w grze multiplayer”). Można zaatakować bohatera, który stoi na tym samym fragmencie, w swojej turze, gdy żaden z was nie walczy ani nie ma otwartego wydarzenia. Przycisk „⚔ Zaatakuj” jest w panelu „Na tym fragmencie”. Atak trzeba potwierdzić, bo nie da się go cofnąć.
- Pojedynek jest prawdziwy: ruchy na zmianę, każdy gracz rzuca własnymi kośćmi, ma pełny ekran walki i 2 h na ruch. Gracz, który nie ruszy się w czasie, broni się sam zwykłym ciosem. Pierwszy rusza szybszy (Zręczność).
- W silniku każdy bohater walczy z „odbiciem” drugiego (`packages/engine/src/pvp.ts`). Odbicie ma atrybuty, Żywotność, broń i pancerz tamtego bohatera. Samo nie atakuje: rany zadane odbiciu są ranami prawdziwego bohatera.
- Wygrana: zwycięzca dostaje PD (5 + poziom pokonanego), ostatni zdobyty Klucz pokonanego (w grach o Klucze), Kamień Początku, jeśli pokonany go niósł, zawsze całe jego złoto i jedną wybraną rzecz z plecaka albo założonego pancerza czy biżuterii. Broń zostaje u pokonanego. Jeśli zwycięzca nie wybierze rzeczy w ciągu 2 h, dostaje pierwszą z listy.
- Pokonany ginie jak dotąd: budzi się w najbliższym znanym bezpiecznym miejscu z połową Żywotności. Ucieczka kończy pojedynek dla obu.
- Powiadomienia w grze: „X Cię atakuje!”, „Wygrywasz pojedynek!”, „X pokonuje Cię i zabiera złoto oraz Klucz”.
- Boty w `pnpm multi:local --mode=keyHunt` też atakują. 24 gry z bardzo agresywnymi botami przeszły, a odtworzenie każdej gry dało ten sam stan.

### 5c: wyprawa tygodnia
- W zakładce Nakama jest karta „Wyprawa tygodnia” (od poniedziałku do niedzieli, liczone w UTC). Obejmuje Ciebie i Twoich Nakama.
- Cel nie jest stały: to połowa wszystkich chwil Kluczy (zaokrąglona w górę) z gier o Klucze, w które ktoś z was grał w tym tygodniu. Minimum to 3. Więcej gier albo większe mapy dają wyższy cel.
- Postęp liczy Klucze zdobyte przez was w tym tygodniu. Klucz odebrany w pojedynku komuś spoza grupy też się liczy. Klucz odebrany komuś z grupy nie liczy się drugi raz.
- Ranking pokazuje Ciebie i Twoich Nakama według liczby Kluczy, a przy remisie według wygranych pojedynków.
- „Rozdział tygodnia” to historie zdobytych Kluczy w kolejności zdobycia. Klucz zdobyty ponownie w innej grze nie powtarza historii.
- Endpoint: `GET /api/nakama/week`.

## 18. Wspólna podróż grupy (Jacob 2026-12-21)

Silnik: `packages/engine/src/party.ts`. Panel: `apps/web/src/PartyPanel.tsx`. Testy: `packages/engine/test/party.test.ts`.

- **Grupa**: gdy gracze stoją na jednym fragmencie, ten, kto zaprasza, zostaje przywódcą. Zaproszenie widać od razu, odpowiada się w swojej turze (12 h); brak odpowiedzi = nie.
- **Kierunek**: tylko przywódca proponuje pierwszy kierunek (dotyka sąsiedniego fragmentu na mapie). Każdy inny odpowiada w swojej turze: Tak, albo Nie z własnym kierunkiem (wtedy wszyscy pozostali, także przywódca, głosują nad nowym; do 3 kontrpropozycji). Brak odpowiedzi w 12 h = Tak. Gdy wszyscy się zgodzą, cała grupa wchodzi na fragment naraz. Każdy płaci, ile ma, Szybkości i Wytrzymałości (nikt nie zostaje z tyłu). Nikt nie chodzi sam, dopóki jest w grupie (przycisk „Opuść grupę”).
- **Karta wydarzenia**: losowana od razu, jedna dla grupy. Dostaje ją bohater, którego jest tura; wybór i test robi za wszystkich. Nietknięta karta może zostać oddana następnemu („partyPass”). Żyw, efekty i stany spadają na każdego jak na jednego; złoto, jedzenie i PD dostaje każdy tyle samo (czyli złoto razy liczba graczy); przedmioty i surowce zostają przy tym, kto wybierał. Koszt wyboru płaci tylko wybierający.
- **Po karcie**: akcje na fragmencie (polowanie, wydobycie…) każdy robi osobno, według własnej Wytrzymałości; zasoby fragmentu nie rosną przez grupę.
- **Obóz i zadania**: tylko przez głosowanie grupy (każdy może zaproponować, reszta Tak/Nie, 12 h, brak odpowiedzi = Tak). Obóz leczy wszystkich; zadanie z tablicy dostają wszyscy, którzy mają miejsce.
- **Walka**: w wydarzeniu lub na trasie walczy cała grupa (wspólna walka z #197), kolejność po inicjatywie, 12 h na ruch grupy (zespół Kluczy bez grupy zostaje przy 2 h). Złoto, jedzenie i Żyw z nagrody karty dostają wszyscy, rzeczy tylko właściciel walki.
- **Wspólna podróż jako start gry**: pole `config.journey` (tylko multiplayer). Gra startuje od razu jako grupa, przywódca = założyciel; pierwszy kierunek to strona mapy, z której wchodzimy (pozostali głosują). Dołączyć mogą tylko Nakama gospodarza, serwer nie jest na publicznej liście.
- Powiadomienia w grze: zaproszenie, propozycja kierunku/obozu/zadania, „Grupa rusza w drogę”.
