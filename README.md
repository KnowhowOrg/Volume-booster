<p align="center">
  <img src="volume-booster/assets/banner.svg" width="100%" alt="Knowhow Volume Booster banner"/>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Manifest-V3-7c5cff?style=for-the-badge" alt="Manifest V3"/>
  <img src="https://img.shields.io/badge/Chrome%20%7C%20Edge%20%7C%20Opera%20%7C%20Firefox-ff5ca8?style=for-the-badge" alt="Browsers"/>
  <img src="https://img.shields.io/badge/Version-1.0.1-34e0c2?style=for-the-badge" alt="Version 1.0.1"/>
</p>

<p align="center">
  Boost the volume of any tab up to <b>600%</b> with a smart limiter, a live output meter, and a popup that actually feels good to use.
</p>

<p align="center">
  <a href="#-install">Install</a> ·
  <a href="#-features">Features</a> ·
  <a href="#-how-it-works">How it works</a> ·
  <a href="#-development">Development</a> ·
  <a href="#-license">License</a>
</p>

---

## ✨ Features

- 🔊 **0% to 600%** volume on every `<audio>` and `<video>` element on the page
- 🛡️ **Smart limiter** keeps big boosts from harsh clipping
- 📊 **Live meter** driven by the real output signal, not a fake animation
- 🎛️ **Preset chips** (100, 200, 300, 450, 600) with a burst animation
- 🔁 **Synced settings** across every open tab
- 🌙 **Animated popup** with gradient glow, pulsing logo, and reduced-motion support
- 🧩 **One codebase** for Chromium browsers and Firefox

## 📦 Install

| Browser | Steps |
|---|---|
| **Chrome, Edge, Brave, Vivaldi** | Open `chrome://extensions` (or `edge://extensions`), turn on **Developer mode**, click **Load unpacked**, and pick this folder. |
| **Opera** | Open `opera://extensions`, turn on **Developer mode**, click **Load unpacked**, and pick this folder. |
| **Firefox** | Rename `manifest.firefox.json` to `manifest.json` (keep the original elsewhere), open `about:debugging#/runtime/this-firefox`, then click **Load Temporary Add-on**. |
| **Safari** | Run `xcrun safari-web-extension-converter ./knowhow-volume-booster` on a Mac, then open the generated Xcode project. |

Or grab a ready-made zip from the [Releases](../../releases) page.

## 🧠 How it works

```
 <video> / <audio>
        │
        ▼
 MediaElementSource  ──►  GainNode (0–6x)  ──►  Limiter  ──►  Speakers
                                                  │
                                                  ▼
                                             Analyser ──► popup meter
```

- `content.js` attaches to every media element (including ones added later and inside iframes).
- The popup writes your settings to `chrome.storage.local`, and every tab picks them up instantly.
- The meter reads the post-limiter signal from the active tab over a short-lived port.

## 🔐 Permissions and privacy

- Only the `storage` permission is requested.
- No data leaves your browser. There are no analytics, no network calls, and no accounts.

## ⚠️ Known limits

- Audio served from another domain without CORS headers can't be boosted. This is a Web Audio restriction.
- Audio from pure Web Audio games, or inside shadow DOM, may not be caught.
- Digital audio has a hard ceiling. Already-loud tracks gain less than quiet ones.

## 🛠️ Development

```bash
git clone https://github.com/KnowhowOrg/knowhow-volume-booster.git
```

Load the repo folder as an unpacked extension (see [Install](#-install)). After changing code, click the reload button on the extension card.

Releases are built automatically: pushing a tag like `v1.0.2` runs `.github/workflows/release.yml`, which zips a Chromium build and a Firefox build and attaches both to a GitHub Release.

See [CONTRIBUTING.md](CONTRIBUTING.md) and [CHANGELOG.md](CHANGELOG.md).

## 🗺️ Roadmap

- [ ] Per-site volume memory
- [ ] Keyboard shortcuts
- [ ] Tab capture for non-media audio (Chromium)
- [ ] Icons redesign pass

## 📄 License

<p>
  <img src="volume-booster/assets/license-badge.svg" alt="MIT License badge"/>
</p>

Released under the [MIT License](LICENSE).

## 🔗 Links

- Website: https://kn0whow.netlify.app/
- GitHub: https://github.com/KnowhowOrg
- g.dev: https://g.dev/knowhow

<p align="center">
  <sub>Made with 💜 by Knowhow</sub>
</p>
