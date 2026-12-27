# OBD2 Dash — Performance Diagnostics

A local-first, motorsport-inspired OBD-II dashboard built with Vite, TypeScript utilities and Capacitor. It communicates with standard OBD-II / SAE J1979 services through compatible ELM327-style adapters.

## Current implementation

- Bluetooth Low Energy transport through Capacitor Community Bluetooth LE.
- ELM327 initialization and automatic OBD protocol selection.
- Supported Mode 01 PID bitmap discovery.
- Live telemetry for recognized standard PIDs.
- Mode 03 confirmed, Mode 07 pending and Mode 0A permanent DTC reads.
- Mode 01 PID 01 emissions readiness reporting.
- Mode 04 clear-codes command with explicit confirmation.
- Mode 09 VIN, calibration ID and ECU name retrieval attempts.
- Local session history and JSON export.
- Responsive dashboard, installable web app metadata and an offline application shell.
- A platform compatibility panel that reports actual connection limitations.

## Adapter compatibility — read before buying

**BLE:** The implemented connection path supports BLE UART-style adapters using common ELM327 GATT layouts (FFE0/FFE1 or Nordic UART Service). Adapter firmware and vehicle support vary.

**Bluetooth Classic SPP:** This repository does not yet include an Android RFCOMM native bridge. Web browsers do not expose Bluetooth Classic SPP. Generic Classic ELM327 adapters are not directly accessible to iOS apps; iOS generally requires BLE or supported MFi hardware. The interface explicitly reports this limitation rather than showing a false connected state.

To add Classic SPP, a native Android transport must be implemented and tested using RFCOMM, runtime Bluetooth permissions, pairing, socket lifecycle handling and a Capacitor plugin bridge. It cannot be added to GitHub Pages browser code alone.

## Platform notes

- **Android:** Native Capacitor build supports BLE. Classic SPP requires the additional native Android bridge described above.
- **iOS:** Native Capacitor build uses CoreBluetooth for BLE. Generic Classic SPP is not supported.
- **Desktop:** Use HTTPS in a supported Chromium browser for Web Bluetooth. Browser/adapter GATT compatibility varies.
- **GitHub Pages:** Static hosting only. No server secrets or backend are required for local diagnostics and local session history.

## Development

```bash
npm install
npm run dev
npm run typecheck
npm run build
```

Native builds require Android Studio or Xcode and the relevant Capacitor platform project. The repository currently contains the Capacitor configuration and BLE plugin dependency; add native platform projects with the Capacitor CLI before building those apps.

## Privacy and limitations

- No analytics, tracking, third-party embeds or cloud sync.
- Session history is stored in this browser/app on this device.
- Only standard OBD-II data exposed by the ECU is available. Manufacturer-specific enhanced diagnostics, ABS, airbag, body modules, service resets and bi-directional controls are not implied.
- VIN, calibration data and ECU name may not be returned.
- Make/model/year are not guessed from incomplete identification data.
- DTC descriptions may be generic. Verify with manufacturer service information before making repairs.
- Clearing codes does not repair a fault and may erase freeze-frame data or reset readiness monitors.

## Project structure

- `index.html` — application shell and metadata.
- `src/main.js` — BLE transport, ELM327 commands, OBD-II decoding, diagnostics and local history.
- `src/platform.ts` — typed platform capability reporting and service-worker registration.
- `src/style.css` — responsive performance dashboard theme.
- `public/manifest.webmanifest` — PWA metadata.
- `public/sw.js` — same-origin offline shell cache.
- `capacitor.config.json` — native Capacitor configuration.

## Deployment

Deploy the repository root with GitHub Pages using the Vite build output. Configure the workflow to publish `dist/`. Set the canonical URL, sitemap and robots.txt to the verified public Pages URL once GitHub Pages is enabled for this repository.

See [VERIFICATION.md](./VERIFICATION.md) for the test checklist.
