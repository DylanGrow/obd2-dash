# OBD2 Dash verification checklist

## Functional
- [ ] Connect to a BLE ELM327 adapter on a supported Android/iOS native build.
- [ ] Confirm the adapter advertises a supported GATT UART service (FFE0/FFE1 or Nordic UART).
- [ ] Confirm ELM327 initialization completes and the ECU protocol is detected.
- [ ] Confirm supported PID bitmaps are parsed and unsupported PIDs are not displayed as readings.
- [ ] Compare RPM, speed, coolant temperature and voltage against a known-good scan tool.
- [ ] Read confirmed, pending and permanent DTCs; compare with a reference scanner.
- [ ] Verify readiness monitor availability and completion states.
- [ ] Verify VIN/calibration responses only display when complete and valid.
- [ ] Verify clear-codes confirmation and re-scan behavior.
- [ ] Verify session persistence, export and deletion.

## Platform compatibility
- [ ] Android BLE native app: test at least two adapter chipsets.
- [ ] iOS BLE native app: test CoreBluetooth permissions and reconnect behavior.
- [ ] Desktop Chromium BLE: test HTTPS and adapter GATT permissions.
- [ ] Bluetooth Classic SPP: do not claim support until an Android RFCOMM native bridge is implemented and tested. Browser support is not available; generic SPP is not available on iOS.
- [ ] Test adapters with nonstandard service UUIDs and confirm a useful error is shown.

## Accessibility and responsive behavior
- [ ] Keyboard-only navigation and visible focus.
- [ ] Screen-reader labels for controls, gauges and status changes.
- [ ] 320px, 375px, 768px, 1024px and desktop viewport checks.
- [ ] Touch targets and bottom navigation do not overlap safe areas.
- [ ] Reduced-motion preference is respected.
- [ ] Contrast and text zoom meet WCAG 2.2 AA.

## Security and privacy
- [ ] No secrets, analytics, tracking pixels or third-party embeds.
- [ ] No unsafe HTML string injection; user and adapter data use text nodes.
- [ ] Validate all decoded bytes and bound numeric values before display.
- [ ] Confirm local history remains on-device and export is user-initiated.
- [ ] Review CSP and HTTP security headers for the selected host.
- [ ] Test malformed, partial, delayed and unsolicited adapter responses.

## Performance and deployment
- [ ] Run `npm run typecheck` and `npm run build`.
- [ ] Run Lighthouse on the deployed GitHub Pages URL.
- [ ] Confirm manifest, icon and service worker resolve under the repository subpath.
- [ ] Confirm offline shell loads after the first successful visit.
- [ ] Check all internal links and asset URLs on GitHub Pages.
- [ ] Configure canonical URL, sitemap and robots.txt after confirming the public Pages URL.
