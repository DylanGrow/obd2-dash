# OBD2 Dash

A live car-diagnostics dashboard that talks to a cheap Bluetooth LE ELM327-clone
OBD2 scanner. Shows RPM, speed, and coolant temperature, reads and clears
stored check-engine codes, and includes a raw command log for debugging the
Bluetooth connection against a new adapter.

Built with [Capacitor](https://capacitorjs.com/) so the same web UI ships as a
real app on both Android and iOS, using
[`@capacitor-community/bluetooth-le`](https://github.com/capacitor-community/bluetooth-le)
to talk BLE.

## Why native apps and not just a website

Android Chrome supports Bluetooth from a web page directly (Web Bluetooth).
**iOS Safari does not** — Apple blocks that API entirely, with no workaround.
The only way to reach Bluetooth from iOS at all is a native app using Apple's
CoreBluetooth framework, which is what this plugin wraps. Capacitor lets one
JS codebase produce both native apps.

## Requirements

- Node.js 18+
- Android Studio, for the Android build
- A Mac with Xcode, for the iOS build (Apple requires this — there is no way
  around it, even for installing on your own phone)

## Setup

```bash
npm install
npx cap add android
npx cap add ios      # only works on a Mac
```

## Develop in a browser first (Android/desktop Chrome only)

```bash
npm run dev
```

Opens a normal Vite dev server. Bluetooth will only work here if your browser
supports Web Bluetooth (Chrome/Edge on desktop or Android) — this is the
fastest way to iterate on the UI and command logic before touching native
builds. It will not run on Safari.

## Build and run on a device

```bash
npm run android   # builds the web assets, syncs, opens/runs the Android app
npm run ios       # same, for iOS — requires a Mac with Xcode
```

`cap run` will prompt you to pick a connected device or emulator. For
Bluetooth you'll want a real phone, not a simulator/emulator, since most
don't support BLE.

## Adapter compatibility

This expects a **BLE** (Bluetooth Low Energy) adapter, not "Classic"
Bluetooth — Web Bluetooth and this plugin can only use BLE. The app tries two
common UART service UUIDs that cheap ELM327 clones use
(`src/main.js`, `UART_UUIDS`). If your adapter uses a different one:

1. Watch the on-screen log when you tap **Connect to adapter**.
2. If it connects but no known service matches, you'll need to find your
   adapter's actual service/characteristic UUIDs (a BLE scanner app like
   nRF Connect, run against the adapter, will show them) and add them to the
   `UART_UUIDS` array.

## Protocol notes

Commands are standard [ELM327 AT commands](https://www.elmelectronics.com/) and
[SAE J1979 OBD-II PIDs](https://en.wikipedia.org/wiki/OBD-II_PIDs) — a public,
long-documented standard, not anything specific to this adapter:

- `010C` — engine RPM
- `010D` — vehicle speed
- `0105` — coolant temperature
- `03` — read stored diagnostic trouble codes
- `04` — clear stored codes

## Project structure

```
index.html        Vite entry point / app shell
src/main.js        BLE connection + OBD2 command logic
src/style.css       Dashboard styling
capacitor.config.json  Capacitor app config (appId, webDir)
```
