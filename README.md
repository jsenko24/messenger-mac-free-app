<p align="center"><img src="assets/icon.png" width="150" alt="Dwa dymki czatu na zielonym tle"></p>
<h1 align="center">Messenger Mac Free App</h1>
<p align="center">Czaty z Messengera we własnym oknie na Macu. Za darmo, z otwartym kodem.<br><i>Facebook Messenger chats in their own Mac window. Free and open source.</i></p>
<p align="center"><b><a href="https://github.com/jsenko24/messenger-mac-free-app/releases/latest/download/Messenger-Mac-Free-App.dmg">⬇️ Pobierz na Maca / Download for Mac (.dmg)</a></b></p>
<p align="center"><a href="#polski">🇵🇱 Polski</a> · <a href="#english">🇬🇧 English</a></p>

> [!IMPORTANT]
> **Nieoficjalny projekt.** Nie jest związany z firmą Meta ani przez nią wspierany. „Messenger” i „Facebook” to znaki towarowe firmy Meta. Aplikacja pokazuje stronę facebook.com/messages, a Ty logujesz się własnym kontem.
>
> **Unofficial project.** Not affiliated with or endorsed by Meta. "Messenger" and "Facebook" are trademarks of Meta. The app displays facebook.com/messages and you sign in with your own account.

<h2 id="polski">🇵🇱 Polski</h2>

<p align="center"><img src="docs/welcome.png" width="49%" alt="Ekran powitalny"> <img src="docs/settings.png" width="49%" alt="Ustawienia aplikacji"></p>

### Co umie

- **Same czaty**, bez paska i tablicy Facebooka.
- **Powiadomienia macOS** z wyborem dźwięku i liczbą nieprzeczytanych na ikonie.
- **Rozmowy głosowe i wideo** w osobnym oknie.
- **Przypinanie czatów**: menu „⋯” przy czacie, prawy przycisk albo ⌘⇧P. Facebook nie ma tej funkcji, więc przypięcia widać tylko na tym Macu.
- **Chowany panel informacji** o czacie: przycisk „i” albo ⌘I.
- **Blokada Touch ID**, ciemny i jasny wygląd, skróty (⌘K szukaj, ⌘N nowa wiadomość, ⌘1–9 czaty).

Aplikacja jest po polsku. Wymaga macOS 13 lub nowszego, działa na Apple silicon i Intel.

### Instalacja

1. Otwórz pobrany plik i przeciągnij aplikację do **Programów** (Applications).
2. Uruchom ją. macOS ją zatrzyma, bo nie ma płatnego certyfikatu Apple. Kliknij **Gotowe**.
3. Wejdź w **Ustawienia systemowe → Prywatność i ochrona**, zjedź na dół i kliknij **Otwórz mimo to**.

### Czy to bezpieczne?

Nie musisz wierzyć na słowo, wszystko da się sprawdzić:

- **Hasło wpisujesz na stronie Facebooka.** Aplikacja go nie odczytuje i nie zapisuje.
- **Nie ma własnego serwera, statystyk ani reklam.** Łączy się ze stroną Facebooka i adresami, z których ta strona korzysta. Facebook zbiera to samo, co w przeglądarce.
- **Co czyta ze strony:** listę czatów (nazwy, początek ostatniej wiadomości) i informację, że ktoś dzwoni. Służy to do powiadomień i zostaje na Macu. Kod: [`src/page.js`](src/page.js).
- **Co zapisuje na Macu:** sesję logowania (jak przeglądarka), ustawienia oraz nazwy i zdjęcia przypiętych czatów, w `~/Library/Application Support/Messenger Mac Free App`.
- **Kamera, mikrofon i powiadomienia** są dostępne tylko dla stron Facebooka i Messengera, po Twojej zgodzie w macOS. Kod: [`src/main.js`](src/main.js).
- **Instalator buduje GitHub, nie mój komputer.** Robi to z kodu w tym repozytorium według [`release.yml`](.github/workflows/release.yml) i dołącza podpisane potwierdzenie pochodzenia. Sprawdzisz je narzędziem [GitHub CLI](https://cli.github.com):

```sh
gh attestation verify Messenger-Mac-Free-App.dmg --repo jsenko24/messenger-mac-free-app
```

Warto wiedzieć: aplikacja przedstawia się Facebookowi jako zwykła przeglądarka Chrome, żeby strona działała w całości. Gdy Facebook zmieni swoją stronę, część funkcji może przestać działać do czasu poprawki. Aplikacja nie aktualizuje się sama, nowe wersje są w [Releases](../../releases).

### Zbuduj samodzielnie

Potrzebujesz [Node.js](https://nodejs.org) 22.12 lub nowszego.

```sh
git clone https://github.com/jsenko24/messenger-mac-free-app.git
cd messenger-mac-free-app
npm ci
npm test
npm run build
```

Gotowa aplikacja będzie w folderze `dist`.

<h2 id="english">🇬🇧 English</h2>

A small Mac app that shows only your Messenger chats, with macOS notifications, an unread badge, calls in their own window, pinned chats (stored on this Mac only), a collapsible info panel, Touch ID lock, and dark and light themes. The interface is in Polish. Requires macOS 13 or later, Apple silicon or Intel.

**Install:** open the .dmg and drag the app to Applications. macOS blocks the first launch because the app has no paid Apple certificate. Click **Done**, then go to **System Settings → Privacy & Security** and click **Open Anyway**.

**Is it safe?**

- You type your password on Facebook's own page. The app does not read or store it.
- It has no server, analytics or ads of its own. Facebook collects what it would in a browser.
- It reads the chat list (names and message previews) and incoming call prompts to show notifications. That stays on your Mac.
- It stores your login session, settings, and the names and photos of pinned chats locally.
- It identifies itself to Facebook as regular Chrome so the site works in full.
- GitHub builds the installer from this source and signs a provenance record. Check it with the `gh attestation verify` command above.

**Build it yourself:** `npm ci && npm test && npm run build` (Node.js 22.12 or later).

## Licencja / License

[MIT](LICENSE)
