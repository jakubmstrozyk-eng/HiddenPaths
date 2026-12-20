# Jak uruchomić multiplayer: instrukcja krok po kroku (dla osoby nietechnicznej)

Stan na 2026-12-19. Sprawdzone w repo: `render.yaml`, `apps/server/src/index.ts`, README, `docs/multiplayer-plan.md`. Ceny i limity usług zmieniają się, więc przed płatnością rzuć okiem na ich strony cennika.

## Najważniejsze w trzech zdaniach

1. Gra i serwer to **jedna aplikacja** pod jednym adresem. Gracze wchodzą na adres serwera i tam grają. Nie trzeba nigdzie „wpisywać adresu serwera w grze”, bo gra sama pyta serwer o `/api` na tym samym adresie.
2. Do startu **nie musisz kupować domeny**. Dostaniesz darmowy adres typu `https://hidden-paths.onrender.com`.
3. Domena (ok. 40-60 zł/rok) jest potrzebna dopiero, żeby **maile z linkiem do logowania szły do wszystkich znajomych**. Bez własnej domeny usługa maili wysyła tylko na Twój własny adres (patrz krok 4).

## Co jest potrzebne (4 konta, 3 darmowe na start)

| Do czego | Usługa | Koszt |
| --- | --- | --- |
| Kod gry | GitHub (już masz) | 0 |
| Serwer (gra + API) | Render | 0 zł (usypia po 15 min), 7 USD/mies. bez usypiania |
| Baza danych (zapisy gier, konta) | Neon | 0 zł (1 GB wystarczy na długo) |
| Maile z logowaniem i powiadomieniem o turze | Resend | 0 zł (3000 maili/mies.) |
| Własny adres www i adres nadawcy maili (opcjonalnie, polecane) | Cloudflare Registrar lub OVH | ok. 40-60 zł/rok |

Uwaga: **nie używaj darmowej bazy Rendera** (kasuje się po 30 dniach). Używamy Neon.

## Kolejność klików

### Krok 1. Baza danych w Neon (ok. 5 minut)
1. Wejdź na neon.com, załóż konto (przycisk „Sign up”, najprościej przez GitHub).
2. „Create project”. Nazwa: `hidden-paths`. Region: **Europe (Frankfurt)**. Reszta domyślnie.
3. Na stronie projektu kliknij **Connect** i skopiuj **Connection string** (zaczyna się od `postgresql://`). Zaznacz opcję „Pooled connection”. Na końcu musi być `?sslmode=require`.
4. Wklej go na razie do notatnika. To tajne hasło do bazy, nikomu go nie wysyłaj ani nie wklejaj na czacie.

Tabele w bazie tworzą się same przy pierwszym starcie serwera. Nic więcej nie robisz.

### Krok 2. Maile w Resend (ok. 5 minut)
1. Wejdź na resend.com, załóż konto **na ten e-mail, na który chcesz testować**.
2. Zakładka „API Keys” → „Create API Key” (uprawnienie „Sending access”). Skopiuj klucz (zaczyna się od `re_`) do notatnika. Pokazuje się tylko raz.
3. Na tym etapie nadawcą jest `Hidden Paths <onboarding@resend.dev>`. **Ograniczenie:** z tym nadawcą Resend wysyła maile wyłącznie na adres, którym założyłeś konto. Do własnego testu wystarczy, dla znajomych potrzebna jest domena (krok 7).

### Krok 3. Serwer w Render (ok. 10 minut)
1. Wejdź na render.com, załóż konto przez GitHub i zezwól na dostęp do repozytorium `hiddenpaths`.
2. **New → Blueprint**, wybierz repozytorium `jakubmstrozyk-eng/hiddenpaths`. Render sam wczyta plik `render.yaml` (region Frankfurt, plan Free).
3. Render poprosi o pięć wartości (zmienne środowiskowe). Wpisz:

| Nazwa | Co wpisać |
| --- | --- |
| `DATABASE_URL` | Connection string z Neon (krok 1) |
| `RESEND_API_KEY` | Klucz z Resend (krok 2) |
| `MAIL_FROM` | `Hidden Paths <onboarding@resend.dev>` |
| `APP_URL` | Na razie wpisz `https://hidden-paths.onrender.com`. Jeśli Render nada inną nazwę, popraw to po pierwszym wdrożeniu (krok 3.5) |
| `CRON_SECRET` | Wymyśl długie hasło (min. 30 znaków, litery i cyfry). Zapisz je, przyda się w kroku 6 |

4. Kliknij **Apply** i poczekaj 5-10 minut na budowanie. Gdy status zmieni się na „Live”, u góry strony usługi zobaczysz jej adres (np. `https://hidden-paths-xxxx.onrender.com`).
5. Jeśli adres różni się od wpisanego w `APP_URL`: **Environment** → popraw `APP_URL` na prawdziwy adres → Save (serwer sam się zrestartuje). `APP_URL` trafia do linków w mailach, więc musi być dokładny, bez ukośnika na końcu.

### Krok 4. Pierwszy test (sam, ok. 5 minut)
1. Otwórz w przeglądarce `https://TWÓJ-ADRES/api/health`. Ma pokazać `{"ok":true}`. (Pierwsze wejście po przerwie trwa do minuty, bo darmowy serwer się budzi.)
2. Otwórz sam adres główny, bez `/api/health`. Powinna się załadować gra.
3. Wejdź w multiplayer / zaloguj się, podaj **ten sam e-mail, na który założyłeś Resend**. Kliknij link z maila. Jesteś zalogowany.
4. Jeśli mail nie przychodzi: sprawdź spam, potem w Render zakładka **Logs** (szukaj słowa „resend” lub błędu) i w Resend zakładka **Logs**.

### Krok 5. Test w dwie osoby (ok. 15 minut)
Resend (bez własnej domeny) wysyła maile tylko na adres konta, więc drugiego gracza **nie da się** dodać przez „drugi adres w Resend”. Są dwa wyjścia:
- **Test bez domeny:** w Render → Environment tymczasowo **usuń** `RESEND_API_KEY` (serwer wystartuje ponownie). Wtedy linki logowania nie idą mailem, tylko pojawiają się w Render → **Logs** (szukaj linii zaczynającej się od `[mail] to ...`). Zaloguj się adresem `a@test.pl` w zwykłej karcie i `b@test.pl` w oknie incognito, kopiując linki z logów. Po teście przywróć klucz.
- **Test z prawdziwym znajomym:** najpierw krok 7 (domena).

Co sprawdzić w teście: założenie poczekalni, dołączenie drugiego gracza, oba „Gotowy”, start (od 2 graczy), przechodzenie tury, powiadomienie, po 12 h bez ruchu tura sama się kończy (przy darmowym planie patrz krok 6).

Są też testy automatyczne: `pnpm multi:local` odgrywa całe gry botów przez prawdziwe API. To zrobi Claude na prośbę.

### Krok 6. Zegar tur, żeby serwer nie „przespał” terminów
Darmowy Render usypia, a termin tury (12 h) sprawdza serwer co minutę, więc w czasie snu spóźnione tury zamykają się dopiero po obudzeniu. Dwa rozwiązania:
- **A (darmowe):** na cron-job.org (darmowe konto) dodaj zadanie co 15 minut: adres `https://TWÓJ-ADRES/api/cron/sweep`, metoda **POST**, nagłówek `x-cron-secret` z hasłem z `CRON_SECRET`. To też budzi serwer.
- **B (7 USD/mies.):** Render → usługa → Settings → Instance Type → „Starter”. Serwer nie śpi i krok A jest zbędny.

### Krok 7. Własna domena i maile do wszystkich (kiedy zaprosisz znajomych)
1. Kup domenę. Polecam **Cloudflare Registrar** (cena hurtowa, ok. 10 USD/rok za `.com`) albo **OVH** (polskie `.pl` ok. 30-50 zł/rok). Nazwa dowolna, np. `hiddenpaths.pl`.
2. **Resend → Domains → Add Domain**, wpisz domenę. Resend pokaże 3-4 rekordy DNS (typ, nazwa, wartość). Wpisz je u rejestratora w zakładce DNS. **Pole Host musi być wypełnione** (np. `resend._domainkey`), puste oznacza główną domenę i rekord nie zadziała. W home.pl: Domeny → domena → Hosting DNS → DZIAŁANIA → Zarządzaj rekordami DNS (Cloudflare: DNS → Add record; OVH: Strefa DNS). Wróć do Resend i kliknij **Verify** (do godziny, zwykle minuty).
3. W Render zmień `MAIL_FROM` na samo `gra@twojadomena.pl` (bez nazwy i bez nawiasów ostrych: skopiowane z czatu nawiasy `< >` potrafią zniknąć, a wtedy Resend zwraca błąd 422 „Invalid from field”). Od teraz maile idą do każdego.
4. (Opcjonalnie) Żeby gra miała adres `https://gra.twojadomena.pl`: Render → usługa → Settings → **Custom Domains** → Add. Render poda jeden rekord CNAME do wpisania u rejestratora. HTTPS Render włącza sam. Potem zmień `APP_URL` na nowy adres i zapisz.

### Krok 8. Zaproszenie znajomych
Wyślij im adres gry. Wchodzą, logują się mailem, dołączają do Twojej poczekalni z listy serwerów lub przez kod zaproszenia.

## Zmienne środowiskowe w skrócie
- `DATABASE_URL`: baza Neon. Bez niej serwer używa bazy w pamięci i **po każdym restarcie wszystko znika**.
- `APP_URL`: publiczny adres gry (do linków w mailach).
- `RESEND_API_KEY`, `MAIL_FROM`: wysyłka maili. Bez klucza linki logowania lądują tylko w logach serwera.
- `CRON_SECRET`: opcjonalne hasło do zewnętrznego zegara tur.
- `PORT`: ustawia Render, nie dotykaj.

## Czego NIE trzeba
- Nie trzeba stawiać własnej maszyny ani wynajmować VPS na start.
- Nie trzeba nigdzie wpisywać adresu serwera w samej grze: gra z tego samego adresu dogaduje się z serwerem.
- Uwaga: wersja gry w jednym pliku (artefakt claude.ai) **nie połączy się** z serwerem. Do multiplayera zawsze graj z adresu Rendera.

## Kiedy przejść na własny serwer (Hetzner, ok. 6 EUR/mies.)
Gdy darmowe limity zaczną ciasnić (dużo graczy, chcesz stałej szybkości). To zmiana konfiguracji, nie kodu. Wtedy Claude przygotuje osobną instrukcję.

## Czego nie mogę sprawdzić z tego miejsca
Nie zakładałem kont ani nie uruchamiałem wdrożenia, więc nazwy przycisków mogą się nieco różnić od opisu. Jeśli coś wygląda inaczej, wyślij zrzut ekranu, poprowadzę dalej. Nie zmieniałem kodu: wszystkie pliki konfiguracyjne (`render.yaml`, zmienne) już są w repo.
