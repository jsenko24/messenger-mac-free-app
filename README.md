<p align="center"><img src="docs/banner-pl.webp" width="100%" alt="Messenger Mac Free App. Twoje czaty we własnym oknie. Za darmo. Z otwartym kodem."></p>

<p align="center">
  <img src="https://img.shields.io/badge/macOS-13%2B-0f4f48?style=for-the-badge&logo=apple&logoColor=white" alt="macOS 13 lub nowszy">
  <img src="https://img.shields.io/badge/Apple%20silicon%20%2B%20Intel-universal-0f4f48?style=for-the-badge" alt="Apple silicon i Intel">
  <a href="https://github.com/jsenko24/messenger-mac-free-app/actions/workflows/release.yml"><img src="https://img.shields.io/badge/Instalator-buduje%20GitHub-0f4f48?style=for-the-badge&logo=githubactions&logoColor=white" alt="Instalator buduje GitHub"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/Licencja-MIT-ffb454?style=for-the-badge" alt="Licencja MIT"></a>
</p>

<p align="center"><a href="https://github.com/jsenko24/messenger-mac-free-app/releases/latest/download/Messenger-Mac-Free-App.dmg"><img src="docs/button-pl.webp" width="320" alt="Pobierz na Maca"></a></p>

<p align="center"><b>🇵🇱 Polski</b> · <a href="README.en.md">🇬🇧 English</a></p>

<p align="center"><a href="#funkcje">Funkcje</a> · <a href="#instalacja">Instalacja</a> · <a href="#bezpieczenstwo">Czy to bezpieczne?</a> · <a href="#skroty">Skróty</a> · <a href="#budowanie">Zbuduj samodzielnie</a></p>

<p align="center"><img src="docs/demo.webp" width="100%" alt="Animacja: przychodzi nowa wiadomość, wysyłam odpowiedź, przypinam czat, otwieram i chowam panel informacji"></p>

<p align="center"><sub>Obrazki to ilustracje. Osoby i wiadomości są wymyślone.</sub></p>

> [!IMPORTANT]
> **Nieoficjalny projekt.** Nie jest związany z firmą Meta ani przez nią wspierany. „Messenger” i „Facebook” to znaki towarowe firmy Meta. Aplikacja pokazuje stronę facebook.com/messages, a Ty logujesz się własnym kontem.

<h2 id="funkcje">✨ Funkcje</h2>

<table>
  <tr>
    <td width="50%" valign="top"><img src="docs/notes.webp" alt="Dwa powiadomienia i ikona aplikacji z liczbą nieprzeczytanych"><h3>🔔 Powiadomienia na Macu</h3><p>Sam wybierasz dźwięk. Ikona pokazuje, ile czatów czeka na przeczytanie.</p></td>
    <td width="50%" valign="top"><img src="docs/pins.webp" alt="Menu czatu z opcją przypięcia"><h3>📌 Przypinanie czatów</h3><p>Ważne czaty są zawsze na górze. Przypięcia widać tylko na tym Macu.</p></td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="docs/call.webp" alt="Okno rozmowy wideo"><h3>📞 Rozmowy głosowe i wideo</h3><p>Rozmowa otwiera się w osobnym oknie, więc możesz dalej pisać.</p></td>
    <td width="50%" valign="top"><img src="docs/lock.webp" alt="Ekran blokady z przyciskiem Touch ID"><h3>🔒 Blokada Touch ID</h3><p>Włącz ją w ustawieniach, a potem zablokujesz czaty skrótem ⌘⇧L.</p></td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="docs/themes.webp" alt="To samo okno w ciemnym i jasnym wyglądzie"><h3>🌗 Ciemny i jasny wygląd</h3><p>Wybierz jeden na stałe albo ustaw tak jak w systemie.</p></td>
    <td width="50%" valign="top"><img src="docs/panel.webp" alt="Panel informacji o czacie i skrót Command I"><h3>🧹 Chowany panel informacji</h3><p>Kliknij „i” albo naciśnij ⌘I, żeby go pokazać. Drugi raz go chowa.</p></td>
  </tr>
</table>

<details>
<summary><b>📸 Prawdziwe zrzuty ekranu</b></summary>
<br>
<p align="center"><img src="docs/welcome.png" width="49%" alt="Ekran powitalny"> <img src="docs/settings.png" width="49%" alt="Ustawienia aplikacji"></p>
</details>

<h2 id="instalacja">📦 Instalacja</h2>

<p align="center"><img src="docs/install-pl.webp" width="100%" alt="Trzy kroki: przeciągnij do Programów, kliknij Gotowe, kliknij Otwórz mimo to"></p>

1. [Pobierz instalator](https://github.com/jsenko24/messenger-mac-free-app/releases/latest/download/Messenger-Mac-Free-App.dmg), otwórz go i przeciągnij aplikację do **Programów** (Applications).
2. Uruchom ją. macOS ją zatrzyma, bo nie ma płatnego certyfikatu Apple. Kliknij **Gotowe**.
3. Wejdź w **Ustawienia systemowe → Prywatność i ochrona**, zjedź na dół i kliknij **Otwórz mimo to**.

<h2 id="bezpieczenstwo">🛡️ Czy to bezpieczne?</h2>

<p align="center"><img src="docs/trust-pl.webp" width="100%" alt="Kod, potem budowanie na GitHubie, potem potwierdzenie, potem Twój Mac"></p>

Nie musisz wierzyć na słowo. Kod jest publiczny, a pochodzenie instalatora możesz sprawdzić.

| Pytanie | Odpowiedź |
|:--|:--|
| **Czy aplikacja widzi moje hasło?** | Wpisujesz je na stronie Facebooka. Aplikacja go nie odczytuje i nie zapisuje. |
| **Czy wysyła coś autorowi?** | Nie. Nie ma własnego serwera, statystyk ani reklam. Facebook zbiera to samo, co w przeglądarce. |
| **Co czyta?** | Listę czatów (nazwy i początek ostatniej wiadomości) oraz informację, że ktoś dzwoni. Służy to do powiadomień i zostaje na Macu. Kod: [`src/page.js`](src/page.js). |
| **Co zapisuje?** | Sesję logowania, ustawienia oraz nazwy i zdjęcia przypiętych czatów, w `~/Library/Application Support/Messenger Mac Free App`. |
| **Kto ma dostęp do kamery i mikrofonu?** | Tylko strony Facebooka i Messengera, po Twojej zgodzie w macOS. Kod: [`src/main.js`](src/main.js). |
| **Kto zbudował instalator?** | GitHub, z kodu w tym repozytorium, według [`release.yml`](.github/workflows/release.yml). |

Pobrany plik sprawdzisz narzędziem [GitHub CLI](https://cli.github.com):

```sh
gh attestation verify Messenger-Mac-Free-App.dmg --repo jsenko24/messenger-mac-free-app
```

<h2 id="skroty">⌨️ Skróty</h2>

| Klawisze | Co robią | Klawisze | Co robią |
|:--|:--|:--|:--|
| <kbd>⌘</kbd> <kbd>K</kbd> | Szukaj | <kbd>⌘</kbd> <kbd>I</kbd> | Pokaż lub schowaj panel informacji |
| <kbd>⌘</kbd> <kbd>N</kbd> | Nowa wiadomość | <kbd>⌘</kbd> <kbd>⇧</kbd> <kbd>L</kbd> | Zablokuj teraz |
| <kbd>⌘</kbd> <kbd>1</kbd> do <kbd>9</kbd> | Przejdź do czatu z listy | <kbd>⌘</kbd> <kbd>⇧</kbd> <kbd>M</kbd> | Pokaż aplikację |
| <kbd>⌃</kbd> <kbd>Tab</kbd> | Następny czat | <kbd>⌘</kbd> <kbd>+</kbd> / <kbd>−</kbd> | Rozmiar tekstu |
| <kbd>⌘</kbd> <kbd>⇧</kbd> <kbd>P</kbd> | Przypnij czat | <kbd>⌘</kbd> <kbd>,</kbd> | Ustawienia |

<h2 id="budowanie">🛠️ Zbuduj samodzielnie</h2>

Potrzebujesz [Node.js](https://nodejs.org) 22.12 lub nowszego.

```sh
git clone https://github.com/jsenko24/messenger-mac-free-app.git
cd messenger-mac-free-app
npm ci
npm test
npm run build
```

Gotowa aplikacja będzie w folderze `dist`.

<details>
<summary><b>⚠️ Warto wiedzieć</b></summary>
<br>

- Gdy Facebook zmieni swoją stronę, część funkcji może przestać działać do czasu poprawki.
- Aplikacja nie aktualizuje się sama. Nowe wersje są w [Releases](../../releases).
- Przedstawia się Facebookowi jako zwykła przeglądarka Chrome, żeby strona działała w całości.

</details>

Coś nie działa? [Zgłoś błąd](../../issues/new). Nie wklejaj prywatnych wiadomości ani nazwisk innych osób.

<p align="center"><sub><a href="LICENSE">Licencja MIT</a></sub></p>
