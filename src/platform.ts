type RuntimePlatform = "android" | "ios" | "web";
interface CapacitorBridge { getPlatform?: () => string; isNativePlatform?: () => boolean; }
declare global { interface Window { Capacitor?: CapacitorBridge; } }
interface Capability { title: string; state: string; detail: string; supported: boolean; }
function runtimePlatform(): RuntimePlatform {
  const native = window.Capacitor?.isNativePlatform?.() === true;
  const platform = window.Capacitor?.getPlatform?.();
  if (native && platform === "android") return "android";
  if (native && platform === "ios") return "ios";
  return "web";
}
function getCapabilities(platform: RuntimePlatform): Capability[] {
  const secure = window.isSecureContext;
  const bleApi = "bluetooth" in navigator;
  const bleReady = platform !== "web" || (secure && bleApi);
  const bleDetail = platform === "ios"
    ? "Native iOS BLE through CoreBluetooth. Use a BLE-capable ELM327 adapter."
    : platform === "android"
      ? "Native Android BLE through the Capacitor Bluetooth LE plugin."
      : secure && bleApi
        ? "Browser Web Bluetooth is available in this secure context. Adapter GATT services must match."
        : "Use HTTPS in a supported Chromium browser, or install the native Android/iOS app.";
  const classicDetail = platform === "android"
    ? "Bluetooth Classic SPP requires an Android RFCOMM native bridge. That bridge is not included in this repository build yet."
    : platform === "ios"
      ? "Generic ELM327 Classic SPP is not available to iOS apps. Use BLE; Classic access generally requires Apple MFi support."
      : "Web browsers do not expose Bluetooth Classic SPP. Use a BLE adapter or a dedicated native Android companion.";
  return [
    { title: "Bluetooth Low Energy", state: bleReady ? "AVAILABLE" : "CHECK PLATFORM", detail: bleDetail, supported: bleReady },
    { title: "Bluetooth Classic · SPP", state: "NATIVE BRIDGE REQUIRED", detail: classicDetail, supported: false }
  ];
}
function mountCompatibilityNotice(): void {
  const main = document.querySelector<HTMLElement>(".main-area");
  const topbar = main?.querySelector<HTMLElement>(".topbar");
  if (!main || !topbar) return;
  const platform = runtimePlatform();
  const section = document.createElement("section");
  section.className = "adapter-compat";
  section.setAttribute("aria-label", "Adapter compatibility");
  const heading = document.createElement("div");
  heading.className = "adapter-compat-heading";
  const eyebrow = document.createElement("span");
  eyebrow.textContent = "CONNECTION MATRIX";
  const title = document.createElement("strong");
  title.textContent = platform === "web" ? "Browser adapter support" : platform === "android" ? "Android adapter support" : "iOS adapter support";
  heading.append(eyebrow, title);
  const grid = document.createElement("div");
  grid.className = "adapter-compat-grid";
  for (const item of getCapabilities(platform)) {
    const card = document.createElement("article");
    card.className = "adapter-compat-item";
    const top = document.createElement("div");
    const name = document.createElement("strong");
    name.textContent = item.title;
    const status = document.createElement("span");
    status.className = item.supported ? "compat-status is-ready" : "compat-status";
    status.textContent = item.state;
    const detail = document.createElement("p");
    detail.textContent = item.detail;
    top.append(name, status);
    card.append(top, detail);
    grid.append(card);
  }
  section.append(heading, grid);
  topbar.insertAdjacentElement("afterend", section);
}
function registerOfflineShell(): void {
  if (!("serviceWorker" in navigator) || !window.isSecureContext) return;
  const workerUrl = new URL("../sw.js", import.meta.url);
  void navigator.serviceWorker.register(workerUrl, { scope: "../" }).catch(() => {});
}
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => { mountCompatibilityNotice(); registerOfflineShell(); }, { once: true });
} else {
  mountCompatibilityNotice();
  registerOfflineShell();
}
