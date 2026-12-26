<div align="center">

<img src="assets/magpie-logo.gif" alt="Magpie animated bird logo" width="150">

# Magpie

### Spot it. Save it. Keep it.

A lightweight Chrome extension with a local Python helper for saving video and audio from supported social-media links to your laptop.

<p>
  <img src="https://img.shields.io/badge/Chrome-Manifest%20V3-4285F4?logo=googlechrome&logoColor=white" alt="Chrome Manifest V3">
  <img src="https://img.shields.io/badge/Python-3.12%2B-3776AB?logo=python&logoColor=white" alt="Python">
  <img src="https://img.shields.io/badge/Powered%20by-yt--dlp-222222" alt="yt-dlp">
  <img src="https://img.shields.io/badge/Platform-Windows%20%7C%20macOS-informational" alt="Platform">
</p>

**Magpie** brings a simple link-based download workflow to your browser. Paste a supported post or video URL, preview available media, choose a format or quality, and save it locally.

**Designed and developed by [Preetham Jain M](https://github.com/preethamjain275)**

</div>

---

## ✨ Features

- **Link-based workflow** — paste a supported media URL into the extension.
- **Video and audio options** — choose an available video quality or extract audio as MP3.
- **Preview before downloading** — inspect the media details before saving.
- **Local downloads** — files are saved to your laptop's Downloads folder.
- **Download history** — keep track of recent downloads.
- **Light and dark themes** — choose the appearance you prefer.
- **Local helper** — a small Python service handles media processing using `yt-dlp`.
- **Auto-start helper** — after a one-time setup, Chrome launches the helper automatically. No command window needs to stay open.

## 🌐 Supported platforms

The project is designed to work with links from:

- YouTube
- Instagram
- Facebook
- LinkedIn

Support depends on the platform, media type, access permissions and changes made by the platform. Private or login-restricted posts may require browser cookies and may not work in every situation. Photo-only posts are not supported by the current version.

## 📥 Download Magpie

### Option 1 — Download from GitHub

1. Open this repository's GitHub page.
2. Click the green **Code** button.
3. Select **Download ZIP**.
4. Extract the ZIP file to a folder on your laptop.
5. Keep the extracted folder somewhere convenient. Do not move or delete it while using the unpacked extension.

### Option 2 — Clone with Git

If Git is installed, open a terminal and run:

```bash
git clone https://github.com/preethamjain275/Magpie.git
cd Magpie
```


## ⚙️ Installation and setup

Magpie uses two parts:

1. The **Chrome extension** — the browser interface.
2. The **Python helper** — the local service that processes download requests.

### 1. Install the required tools (Windows)

Open PowerShell and run:

```powershell
winget install Python.Python.3.12
winget install Gyan.FFmpeg
winget install DenoLand.Deno
```

If these tools are already installed, you do not need to install them again. Open a new terminal after installation so the updated PATH is available.

### 2. One-time helper setup (auto-start)

Magpie uses Chrome Native Messaging: after this one-time setup, Chrome
starts the helper automatically whenever Magpie needs it. You do **not**
need to keep a command window open.

**Windows:** open the `helper` folder and double-click `install.bat` once.
It creates the Python environment, installs `yt-dlp`, and registers the
helper with Chrome for your user account. To undo it, run
`helper/uninstall.bat`.

**macOS / Linux:** run `helper/install.sh` once in a terminal.

If Chrome was already open during setup, restart Chrome once.

### 3. Load the extension in Chrome

1. Open Google Chrome.
2. Enter `chrome://extensions` in the address bar.
3. Turn on **Developer mode**.
4. Click **Load unpacked**.
5. Select the project's **`extension` folder** (not the project root).
6. Magpie should now appear in your Chrome extensions list.

The extension ID is pinned in `extension/manifest.json` (`key` field) to
`heffdgmdkkgclkdlijfafolegpcmcjoa`, so the helper registration keeps
working when you reload or move the project folder (re-run the installer
after moving it, so the registered path stays correct).

### 4. Start downloading

1. Open YouTube, Instagram, Facebook or LinkedIn.
2. Open Magpie from the Chrome toolbar. If it is hidden, use the puzzle-piece menu to pin it.
3. Paste the URL of a supported video or post, or use the current-tab button.
4. Preview the available media.
5. Choose a video quality or the audio/MP3 option.
6. Start the download. The helper starts by itself in the background.
7. Find the saved file in your laptop's **Downloads** folder.

> **Manual fallback:** if auto-start does not work on your machine, you can
> still run `helper/start.bat` (Windows) or `helper/start.sh`
> (macOS/Linux) and keep that window open while using Magpie.

## 🔄 Updating Magpie

If you are using **Load unpacked**, changes to the extension files do not require a fresh installation:

1. Back up any files you have customized.
2. Replace the old `extension` folder contents with the updated files.
3. Open `chrome://extensions`.
4. Click the **Reload** icon on the Magpie extension.
5. Close and reopen the extension popup.

If you change the Python helper, restart Chrome (or reload the extension) so Chrome relaunches the helper with the new code. Re-run `helper/install.bat` if you moved the project folder.

## 🧩 Project structure

```text
magpie/
├── extension/          # Chrome extension (Manifest V3)
├── helper/             # Local Python helper
│   ├── install.bat     # One-time auto-start setup (Windows)
│   ├── install.sh      # One-time auto-start setup (macOS/Linux)
│   ├── native_host.py  # Chrome launches this automatically
│   ├── server.py       # Local download service (yt-dlp)
│   └── start.bat       # Manual fallback starter (Windows)
├── assets/
│   ├── magpie-logo.svg # Animated vector logo
│   └── magpie-logo.gif # Animated logo for this README
└── README.md
```

The exact files in your downloaded project may vary by version.

## 🛠️ Troubleshooting

| Problem | What to try |
|---|---|
| Magpie cannot connect to the helper | Run `helper/install.bat` once (Windows) or `helper/install.sh` (macOS/Linux), restart Chrome, and reload Magpie at `chrome://extensions`. Check the extension ID is `heffdgmdkkgclkdlijfafolegpcmcjoa`. As a fallback, run `helper/start.bat` and keep it open. |
| A download does not start | Check the URL, network connection and whether the post is accessible. |
| YouTube extraction fails | Confirm that Deno is installed and available in PATH; then restart the helper. |
| A private post cannot be downloaded | Some login-restricted content may require cookies; follow the project's documented cookie instructions and only use accounts/content you are authorized to access. |
| Chrome does not show your code changes | Reload Magpie at `chrome://extensions`, then reopen its popup. |

## 🔐 Privacy, permissions and responsible use

- The helper runs locally on your laptop.
- Only use Magpie for content you created, content you have permission to save, or content that is openly licensed for downloading.
- Respect copyright, privacy, platform terms and applicable laws.
- Do not use it to bypass access controls, download private content without permission, or redistribute someone else's work.
- Review the source code before running it, especially the local helper and any cookie-related options.

Platform terms may restrict downloading, and availability can change without notice. This project is provided as-is; successful downloads are not guaranteed for every link.

## 🧑‍💻 Development

You can open the extracted project folder in your preferred code editor, including Google Antigravity or Visual Studio Code.

For extension UI changes, edit the files inside `extension/`, then reload the extension in Chrome. For helper changes, restart the local helper.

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
