<div align="center">
  <img src="assets/icon/icon.png" alt="Catify Music logo" width="88">
  <h1>Catify Music</h1>
  <p><strong>Native YouTube Music desktop player built in Rust.</strong></p>

  <p>
    <a href="https://catify-music-two.vercel.app"><img src="https://img.shields.io/badge/Website-catify--music--two.vercel.app-09090c?style=flat-square" alt="Website"></a>
    <a href="https://github.com/StylixXD/Catify-Music/releases"><img src="https://img.shields.io/badge/Version-1.0.0-ffffff?style=flat-square&labelColor=18181c" alt="Version 1.0.0"></a>
    <a href="LICENSE"><img src="https://img.shields.io/badge/License-GPL--3.0-18181c?style=flat-square" alt="License: GPL-3.0"></a>
    <a href="https://t.me/StylixXD"><img src="https://img.shields.io/badge/Telegram-%40StylixXD-26A5E4?style=flat-square&logo=telegram&logoColor=white" alt="Telegram"></a>
  </p>

  <p>
    <img src="site/og.png" alt="Catify Music banner" width="100%">
  </p>
</div>

## Overview

**Catify Music** is a fast, lightweight desktop client for YouTube Music built with Rust, `egui`, and `rodio`. It renders natively with no embedded browser, launches with the **Apple TV** theme by default, fetches synced lyrics directly from open providers, and supports Discord Rich Presence out of the box.

## Highlights

- **Native desktop engine:** Draws directly with `egui` and plays audio through `rodio` + Symphonia (no Electron).
- **Direct synced lyrics:** Works out of the box using LRCLIB and open providers — no proprietary lyrics proxy required.
- **6 preinstalled themes:** Ready offline on first launch, with **Apple TV** set as the default:
  - **Apple Tv** *(default)* — by `huancaromeronillsbrayan12-art`
  - **Frost Glass Dynamic Background** — by `Hkcodes999`
  - **Frost Glass Dynamic Background remix** — by `Vixium9424`
  - **Carnaval** — by `DaR3kDev`
  - **Catify Music** — by `Stylix`
  - **Classic**
- **Offline downloads:** Save tagged `.m4a`, `.opus`, or MP3 files with cover art and embedded LRC lyrics.
- **Playback & audio controls:** 10-band equalizer, normalization, gapless playback, crossfade, playback speed, AirPlay & Chromecast output.
- **Discord Rich Presence:** Built-in local IPC presence with customizable lines, artwork, and timestamps.
- **Full YouTube Music integration:** Home feed, search, library, playlists, uploads, history, listening stats, and Spotify playlist transfer.

## Installation

### Ubuntu / Debian (`.deb`)

```bash
sudo apt install ./catify-music_1.0.0_amd64.deb
```

### Build from source

On Ubuntu/Debian, install the build dependencies first:

```bash
sudo apt-get update
sudo apt-get install -y libasound2-dev libgtk-3-dev libwebkit2gtk-4.1-dev libxdo-dev libdbus-1-dev dpkg-dev nasm
```

Then build the release binary and optional `.deb` package:

```bash
git clone https://github.com/StylixXD/Catify-Music.git
cd Catify-Music
cargo build --release --locked
./linux/deb.sh target/release/catify-music 1.0.0 dist/
```

## Self-Hosting the Jam Relay (Free)

The Listen Together relay in [`server/`](server/) is a Rust Cloudflare Worker using SQLite-backed Durable Objects (compatible with the **Cloudflare Workers Free plan**):

```bash
rustup target add wasm32-unknown-unknown
cd server
npx wrangler login
npx wrangler deploy
```

After deploying, update `SERVER` in [`src/jam.rs`](src/jam.rs) and the stats endpoint in [`site/jam/stats/index.html`](site/jam/stats/index.html) to your deployed `wss://<name>.<subdomain>.workers.dev` URL.

## Developer

- **Maintainer:** Stylix (Ashu · [@StylixXD](https://github.com/StylixXD))
- **Portfolio:** [stylixdev.vercel.app](https://stylixdev.vercel.app)
- **Telegram:** [@StylixXD](https://t.me/StylixXD)
- **Discord:** `not.just.ashh`
- **Email:** [stylixXD@gmail.com](mailto:stylixXD@gmail.com)

## License & Credits

Catify Music is free and open-source software licensed under the [GNU General Public License v3.0](LICENSE).

- Forked from [Aeri](https://github.com/grapedjuice/aeri) (GPL-3.0) and customized for Catify Music.
- Built with [egui](https://github.com/emilk/egui), [rodio](https://github.com/RustAudio/rodio), Symphonia, [workers-rs](https://github.com/cloudflare/workers-rs), [SongRec](https://github.com/marin-m/SongRec) (GPL-3.0), [Lindera](https://github.com/lindera/lindera), and [UniDic](https://clrd.ninjal.ac.jp/unidic/).
- Animated background adapted from Kawarp ([Better Lyrics](https://github.com/better-lyrics), MIT).
- Fonts: Inter, DM Sans, Google Sans Flex, Figtree, Instrument Sans (SIL OFL 1.1). Icons: Lucide (ISC).
