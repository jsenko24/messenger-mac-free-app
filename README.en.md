<p align="center"><img src="docs/banner-en.webp" width="100%" alt="Messenger Mac Free App. Your chats in their own window. Free and open source."></p>

<p align="center">
  <img src="https://img.shields.io/badge/macOS-13%2B-0f4f48?style=for-the-badge&logo=apple&logoColor=white" alt="macOS 13 or later">
  <img src="https://img.shields.io/badge/Apple%20silicon%20%2B%20Intel-universal-0f4f48?style=for-the-badge" alt="Apple silicon and Intel">
  <a href="https://github.com/jsenko24/messenger-mac-free-app/actions/workflows/release.yml"><img src="https://img.shields.io/badge/Installer-built%20by%20GitHub-0f4f48?style=for-the-badge&logo=githubactions&logoColor=white" alt="Installer built by GitHub"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-ffb454?style=for-the-badge" alt="MIT license"></a>
</p>

<p align="center"><a href="https://github.com/jsenko24/messenger-mac-free-app/releases/latest/download/Messenger-Mac-Free-App.dmg"><img src="docs/button-en.webp" width="320" alt="Download for Mac"></a></p>

<p align="center"><a href="README.md">🇵🇱 Polski</a> · <b>🇬🇧 English</b></p>

<p align="center"><a href="#features">Features</a> · <a href="#install">Install</a> · <a href="#safety">Is it safe?</a> · <a href="#shortcuts">Shortcuts</a> · <a href="#build">Build it</a></p>

<p align="center"><img src="docs/demo.webp" width="100%" alt="Animation: a new message arrives, a reply is sent, a chat is pinned, and the info panel opens and closes"></p>

<p align="center"><sub>Illustrations with made-up people and messages. The app interface is in Polish.</sub></p>

> [!IMPORTANT]
> **Unofficial project.** Not affiliated with or endorsed by Meta. "Messenger" and "Facebook" are trademarks of Meta. The app displays facebook.com/messages and you sign in with your own account.

<h2 id="features">✨ Features</h2>

<table>
  <tr>
    <td width="50%" valign="top"><img src="docs/notes.webp" alt="Two notifications and an app icon with an unread badge"><h3>🔔 Mac notifications</h3><p>Pick the sound. The app icon shows how many chats are unread.</p></td>
    <td width="50%" valign="top"><img src="docs/pins.webp" alt="Chat menu with the pin option"><h3>📌 Pinned chats</h3><p>Keep important chats on top. Pins are stored on this Mac only.</p></td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="docs/call.webp" alt="Video call window"><h3>📞 Voice and video calls</h3><p>Each call opens in its own window, so you can keep chatting.</p></td>
    <td width="50%" valign="top"><img src="docs/lock.webp" alt="Lock screen with a Touch ID button"><h3>🔒 Touch ID lock</h3><p>Turn it on in settings, then lock your chats any time with ⌘⇧L.</p></td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="docs/themes.webp" alt="The same window in dark and light themes"><h3>🌗 Dark and light themes</h3><p>Pick one, or follow the system setting.</p></td>
    <td width="50%" valign="top"><img src="docs/panel.webp" alt="Chat info panel and the Command I shortcut"><h3>🧹 Hideable info panel</h3><p>Click “i” or press ⌘I to show it, and again to hide it.</p></td>
  </tr>
</table>

<details>
<summary><b>📸 Real screenshots</b></summary>
<br>
<p align="center"><img src="docs/welcome.png" width="49%" alt="Welcome screen"> <img src="docs/settings.png" width="49%" alt="App settings"></p>
</details>

<h2 id="install">📦 Install</h2>

<p align="center"><img src="docs/install-en.webp" width="100%" alt="Three steps: drag to Applications, click Done, click Open Anyway"></p>

1. [Download the installer](https://github.com/jsenko24/messenger-mac-free-app/releases/latest/download/Messenger-Mac-Free-App.dmg), open it and drag the app to **Applications**.
2. Open the app. macOS blocks it because it has no paid Apple certificate. Click **Done**.
3. Go to **System Settings → Privacy & Security**, scroll down and click **Open Anyway**.

<h2 id="safety">🛡️ Is it safe?</h2>

<p align="center"><img src="docs/trust-en.webp" width="100%" alt="Source, then a GitHub build, then an attestation, then your Mac"></p>

You don't have to take my word for it. The source is public and you can check where the installer came from.

| Question | Answer |
|:--|:--|
| **Does the app see my password?** | You type it on Facebook's own page. The app does not read or store it. |
| **Does it send data to the author?** | No. It has no server, analytics or ads of its own. Facebook collects what it would in a browser. |
| **What does it read?** | The chat list (names and message previews) and incoming call prompts, to show notifications. That stays on your Mac. See [`src/page.js`](src/page.js). |
| **What does it store?** | Your login session, settings, and the names and photos of pinned chats, in `~/Library/Application Support/Messenger Mac Free App`. |
| **Who can use the camera and microphone?** | Only Facebook and Messenger pages, after you allow it in macOS. See [`src/main.js`](src/main.js). |
| **Who built the installer?** | GitHub, from this source, following [`release.yml`](.github/workflows/release.yml). |

Check the downloaded file with the [GitHub CLI](https://cli.github.com):

```sh
gh attestation verify Messenger-Mac-Free-App.dmg --repo jsenko24/messenger-mac-free-app
```

<h2 id="shortcuts">⌨️ Shortcuts</h2>

| Keys | Action | Keys | Action |
|:--|:--|:--|:--|
| <kbd>⌘</kbd> <kbd>K</kbd> | Search | <kbd>⌘</kbd> <kbd>I</kbd> | Show or hide the info panel |
| <kbd>⌘</kbd> <kbd>N</kbd> | New message | <kbd>⌘</kbd> <kbd>⇧</kbd> <kbd>L</kbd> | Lock now |
| <kbd>⌘</kbd> <kbd>1</kbd> to <kbd>9</kbd> | Go to a chat in the list | <kbd>⌘</kbd> <kbd>⇧</kbd> <kbd>M</kbd> | Show the app |
| <kbd>⌃</kbd> <kbd>Tab</kbd> | Next chat | <kbd>⌘</kbd> <kbd>+</kbd> / <kbd>−</kbd> | Text size |
| <kbd>⌘</kbd> <kbd>⇧</kbd> <kbd>P</kbd> | Pin the chat | <kbd>⌘</kbd> <kbd>,</kbd> | Settings |

<h2 id="build">🛠️ Build it yourself</h2>

You need [Node.js](https://nodejs.org) 22.12 or later.

```sh
git clone https://github.com/jsenko24/messenger-mac-free-app.git
cd messenger-mac-free-app
npm ci
npm test
npm run build
```

The finished app will be in the `dist` folder.

<details>
<summary><b>⚠️ Good to know</b></summary>
<br>

- When Facebook changes its site, some features may stop working until they are fixed here.
- The app does not update itself. New versions appear in [Releases](../../releases).
- It identifies itself to Facebook as regular Chrome so the site works in full.

</details>

Found a bug? [Report it](../../issues/new). Please leave out private messages and other people's names.

<p align="center"><sub><a href="LICENSE">MIT license</a></sub></p>
