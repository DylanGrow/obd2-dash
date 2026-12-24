# OBD2 Dash — Performance Diagnostics

A dark, performance-inspired OBD-II dashboard built with Vite and Capacitor. It uses Bluetooth Low Energy ELM327-style adapters and standard SAE J1979 / OBD-II services.

## Current capabilities

- Bluetooth LE adapter discovery and connection through Capacitor Community Bluetooth LE.
- ELM327 initialization and automatic protocol selection.
- Supported Mode 01 PID discovery across supported PID ranges.
- Live telemetry for recognized standard PIDs, including RPM, speed, coolant temperature, engine load, throttle, fuel trims, pressure, airflow, voltage, temperatures and other common values.
- Mode 03 confirmed, Mode 07 pending and Mode 0A permanent DTC reads.
- Mode 01 PID 01 emissions readiness monitor reporting.
- Mode 04 clear-codes command with an explicit warning and confirmation.
- Mode 09 VIN, calibration ID and ECU name retrieval attempts where supported.
- Local session history, latest telemetry snapshots, diagnostic code counts and JSON export.
- Responsive desktop, tablet and mobile interface. Native iOS uses Capacitor CoreBluetooth; supported desktop/Android browsers may use Web Bluetooth through the plugin implementation.

## Platform notes

**iOS:** Bluetooth access requires the native Capacitor app and a Mac with Xcode to build/sign it. iOS Safari does not expose Web Bluetooth.

**Android:** Use a BLE-capable ELM327 adapter. Native builds require Android Studio and device Bluetooth permissions.

**Desktop:** Chrome or Edge may support Web Bluetooth on secure origins (HTTPS or localhost). Browser support and adapter GATT services vary. Bluetooth Classic adapters are not supported by this BLE implementation.

## Development

```bash
npm install
npm run dev
npm run build
```

For native builds:

```bash
npx cap add android
npx cap add ios
npm run android
npm run ios
```

## Important limitations

- Only standard OBD-II data exposed by the vehicle ECU can be read. Manufacturer-specific enhanced diagnostics, ABS, airbag, body modules, service resets and bi-directional controls are not implied.
- Supported PID discovery is limited to the standard PID ranges queried by this implementation and the parameter definitions decoded by the app. A PID is shown only when recognized and reported by the ECU.
- VIN, calibration data and ECU name are optional and may not be returned by some vehicles/adapters.
- Make, model and model year are not inferred from an incomplete VIN response.
- A DTC description may be generic. Always verify with manufacturer service information before repair decisions.
- Clearing codes does not repair a fault and may reset readiness monitors or erase freeze-frame data.
- Session history is stored locally in the browser/app device storage. It is not synced or backed up to a server.
- Session logging records periodic latest-value snapshots and counters, not a high-frequency waveform recorder.

## Compatibility

The app currently targets BLE UART-style ELM327 adapters using common FFE0/FFE1 or Nordic UART Service UUIDs. Some adapters use proprietary GATT services, Bluetooth Classic, or nonstandard command behavior and may not connect.

## Project structure

- `index.html` — responsive app shell and navigation.
- `src/main.js` — BLE transport, ELM327 commands, OBD-II decoding, diagnostics and local history.
- `src/style.css` — responsive performance dashboard theme.
- `capacitor.config.json` — native Capacitor configuration.
