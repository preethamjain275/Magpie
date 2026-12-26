<div align="center">

<img src="assets/magpie-showcase.png" alt="Magpie — Spot it. Save it. Keep it." width="100%">

<br><br>

<img src="extension/logo.svg" alt="Magpie logo" width="68">

# Magpie

### Spot it. Save it. Keep it.

**A sleek Chrome extension with an auto-starting Python helper for saving video and audio from any public social media link — straight to your Downloads folder with zero command windows.**

<p>
  <img src="https://img.shields.io/badge/Chrome-Manifest%20V3-5b3fd9?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Chrome Manifest V3">
  <img src="https://img.shields.io/badge/Python-3.12%2B-3655e8?style=for-the-badge&logo=python&logoColor=white" alt="Python 3.12+">
  <img src="https://img.shields.io/badge/Powered%20by-yt--dlp-0d9488?style=for-the-badge" alt="yt-dlp">
  <img src="https://img.shields.io/badge/Sites-1%2C700%2B-121735?style=for-the-badge" alt="1,700+ Sites">
  <img src="https://img.shields.io/badge/Auto--Start-Native%20Messaging-22c993?style=for-the-badge" alt="Auto-Start Helper">
</p>

**Designed and developed by [Preetham Jain M](https://github.com/preethamjain275)**

</div>

---

## ✨ Inside Magpie

<p align="center">
  <img src="assets/magpie-features.png" alt="Magpie UI preview and quality selector" width="100%">
</p>

- **Automatic background helper** — no `start.bat` or CMD window to keep open. After a **one-time** native messaging setup, Chrome automatically launches the helper silently whenever Chrome starts.
- **Works across 1,700+ public sites** — no longer limited to just 4 platforms. Paste links from YouTube, Instagram, Facebook, LinkedIn, X/Twitter, TikTok, Reddit, Threads, Pinterest, Vimeo, Dailymotion, Twitch, SoundCloud, Telegram, and more (powered by `yt-dlp`).
- **Live progress percentage (`X% / 100%`)** — track every download in real time with an animated progress bar, elapsed timer, and quality badge. The **`100% / 100%` completion card stays visible** after saving so you always know it finished.
- **Flexible quality & audio formats** — pick **Best quality**, choose resolutions like `1080p`, `720p`, `540p`, `360p`, or extract **original audio / MP3** via FFmpeg.
- **Refined Light & Dark themes** — modern card-based popup with **Paste** and **Clear** buttons, **Enter-to-check** shortcut, compact **Use this page** button, and saved theme preference.
- **Upgraded History** — shows a live download count badge, quality chips, timestamps, **click-to-reload** on saved links, and a **Clear history** button.
- **Safe by design** — runs strictly on `127.0.0.1` on your laptop, validates extension origins, and blocks `localhost` and private/local network URLs.

---

## 🌐 Supported Platforms

Magpie supports **any public video or audio URL** handled by `yt-dlp`, including:

| Category | Examples |
|---|---|
| **Social & Reels** | Instagram, Facebook (`fb.watch`), LinkedIn (`lnkd.in`), Threads, TikTok, X / Twitter, Reddit, Pinterest (`pin.it`) |
| **Video** | YouTube (`youtu.be`), Vimeo, Dailymotion, Twitch, Rumble |
| **Audio & Messaging** | SoundCloud, Telegram (`t.me`), and 1,700+ other extractors |

> Availability depends on each platform, media type, and access permissions. Private or login-restricted posts may require authorized browser cookies (`COOKIES_BROWSER`), and photo-only posts are not supported.

---

## 📥 Download Magpie

### Option 1 — Download ZIP from GitHub

1. Open this repository's GitHub page.
2. Click the green **Code** button → **Download ZIP**.
3. Extract the ZIP to a permanent folder (do not move or delete it while using the unpacked extension).

### Option 2 — Clone with Git

```bash
git clone https://github.com/preethamjain275/Magpie.git
cd Magpie
```

---

## ⚙️ Quick Setup

Magpie has two parts:
1. **Chrome extension** (`extension/`) — the popup interface in your toolbar.
2. **Local Python helper** (`helper/`) — silently started and managed by Chrome via Native Messaging.

### 1. Install prerequisites (Windows)

```powershell
winget install Python.Python.3.12
winget install Gyan.FFmpeg
winget install DenoLand.Deno
```

Skip any tool that is already installed. Open a new terminal afterward so `PATH` refreshes.

### 2. One-time auto-start registration

Once registered, **you never need to manually open CMD or run `start.bat`** — Chrome starts the helper automatically in the background every time you open Chrome or use Magpie.

- **Windows:** open `helper/` and double-click **`install.bat`** once. It sets up `.venv`, installs `yt-dlp`, and registers the Chrome Native Messaging host. To undo it later, run `helper/uninstall.bat`.
- **macOS / Linux:** run `helper/install.sh` once in a terminal.

If Chrome was already open during setup, restart Chrome once.

### 3. Load the extension in Chrome

1. Open `chrome://extensions` in Google Chrome.
2. Enable **Developer mode**.
3. Click **Load unpacked** and select the **`extension` folder** (not the project root).
4. Pin **Magpie** to your toolbar from the puzzle-piece menu.

The extension ID is pinned in `extension/manifest.json` (`key` field) to `heffdgmdkkgclkdlijfafolegpcmcjoa`, so native messaging stays connected across reloads. Re-run `install.bat` / `install.sh` only if you move the project folder.

### 4. Start saving

1. Open Magpie from the Chrome toolbar.
2. Paste any public video or social link (or click **Paste** / **Use this page**), then click **Check link** (or press **Enter**).
3. Preview the thumbnail, title, and caption.
4. Pick a video quality or **Audio / MP3**.
5. Click **Download** and watch the live **`X% / 100%`** progress bar.
6. The completed **`100% / 100%`** card stays visible when saved — find your file in your laptop's **Downloads** folder.

> **Manual fallback:** if Chrome Native Messaging is disabled by policy on your machine, you can still run `helper/start.bat` (Windows) or `helper/start.sh` (macOS/Linux).

---

## 🔄 Updating Magpie

1. Replace the updated files in `extension/` and/or `helper/`.
2. Open `chrome://extensions` and click **Reload (↻)** on **Magpie**.
3. Reloading Magpie automatically restarts the background helper with the new code.
4. Only re-run `helper/install.bat` (or `install.sh`) if you moved the project folder.

---

## 🧩 Project Structure

```text
Magpie/
├── assets/
│   ├── magpie-showcase.png   # Hero showcase banner
│   └── magpie-features.png   # Feature & UI highlights graphic
├── extension/                # Chrome extension (Manifest V3)
│   ├── background.js         # Native messaging auto-start & reconnect
│   ├── manifest.json         # Pinned extension ID & permissions
│   ├── popup.html            # Premium light/dark UI & progress card
│   ├── popup.js              # Link check, live % tracking & history
│   ├── logo.svg              # Animated vector logo
│   └── icon*.png             # Toolbar icons
├── helper/                   # Local background service (yt-dlp)
│   ├── install.bat           # One-time auto-start setup (Windows)
│   ├── install.sh            # One-time auto-start setup (macOS/Linux)
│   ├── uninstall.bat         # Remove auto-start registration
│   ├── magpie-host.bat       # Windowless launcher (pythonw.exe)
│   ├── magpie-host.sh        # Launcher (macOS/Linux)
│   ├── native_host.py        # Chrome Native Messaging bridge
│   ├── server.py             # Local HTTP API (127.0.0.1:8765)
│   ├── start.bat             # Manual fallback starter (Windows)
│   └── start.sh              # Manual fallback starter (macOS/Linux)
└── README.md
```

---

## 🛠️ Troubleshooting

| Problem | What to try |
|---|---|
| Magpie says helper is not set up | Run `helper/install.bat` once (Windows) or `helper/install.sh` (macOS/Linux), restart Chrome, and reload Magpie at `chrome://extensions`. As a fallback, run `helper/start.bat`. |
| `getaddrinfo failed` error | Check your laptop's internet/DNS connection and click **Check link** again. |
| YouTube extraction fails | Confirm **Deno** is installed and on `PATH`, then reload Magpie so the helper restarts. |
| Private or login-gated post fails | Some platforms require cookies for private posts; configure `COOKIES_BROWSER` only for accounts you are authorized to access. |
| UI changes don't appear | Click **Reload (↻)** on Magpie at `chrome://extensions`, then reopen the popup. |

---

## 🔐 Privacy & Responsible Use

- The helper runs **100% locally** on your laptop (`127.0.0.1:8765`).
- Only download content you created, have permission to save, or that is openly licensed for downloading.
- Respect copyright, privacy, platform terms, and applicable laws.
- Local and private network URLs (`localhost`, `127.0.0.1`, `192.168.*`, `10.*`, etc.) are blocked automatically.

---

## 👨‍💻 Developer Credit

**Designed, developed, and maintained by [Preetham Jain M](https://github.com/preethamjain275).**

If you find a bug or have an idea to improve Magpie, feel free to open an issue in this repository.

## 📄 License

Add your chosen open-source license before publishing or accepting contributions. Until a license is included in this repository, all rights remain with the copyright holder and reuse is not automatically permitted.

---

<div align="center">

### Made to collect the moments you are allowed to keep. 🐦

**Magpie — Spot it. Save it. Keep it.**

</div>
