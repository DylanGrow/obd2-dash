import { BleClient } from '@capacitor-community/bluetooth-le';

// Common UART-style BLE service/characteristic UUIDs used by cheap ELM327 clones.
// If your adapter uses a different one, add it here once you find it in the log below.
const UART_UUIDS = [
  { service: '0000ffe0-0000-1000-8000-00805f9b34fb', tx: '0000ffe1-0000-1000-8000-00805f9b34fb', rx: '0000ffe1-0000-1000-8000-00805f9b34fb' },
  { service: '6e400001-b5a3-f393-e0a9-e50e24dcca9e', tx: '6e400002-b5a3-f393-e0a9-e50e24dcca9e', rx: '6e400003-b5a3-f393-e0a9-e50e24dcca9e' },
];

let deviceId = null;
let activeUUIDs = null;
let rxBuf = '';
let pollTimer = null;
let lastCmd = '';

const $ = (id) => document.getElementById(id);
const statusEl = $('status');
const logEl = $('log');

function log(msg, cls) {
  const d = document.createElement('div');
  if (cls) d.className = cls;
  d.textContent = msg;
  logEl.appendChild(d);
  logEl.scrollTop = logEl.scrollHeight;
}

function textToDataView(str) {
  const bytes = new TextEncoder().encode(str);
  return new DataView(bytes.buffer);
}

function dataViewToText(view) {
  return new TextDecoder().decode(view.buffer);
}

async function sendCmd(cmd) {
  lastCmd = cmd;
  log(cmd, 'tx');
  await BleClient.write(deviceId, activeUUIDs.service, activeUUIDs.tx, textToDataView(cmd + '\r'));
}

function sendAndWait(cmd, timeout = 1000) {
  return new Promise((resolve) => {
    sendCmd(cmd);
    setTimeout(resolve, timeout);
  });
}

function onNotify(value) {
  const chunk = dataViewToText(value);
  rxBuf += chunk;
  if (rxBuf.includes('>')) {
    const resp = rxBuf.replace(/>/g, '').trim();
    rxBuf = '';
    log(resp, 'rx');
    handleResponse(lastCmd, resp);
  }
}

function handleResponse(cmd, resp) {
  const hex = resp.replace(/\s/g, '').toUpperCase();
  if (cmd === '010C' && hex.startsWith('410C')) {
    const a = parseInt(hex.substr(4, 2), 16), b = parseInt(hex.substr(6, 2), 16);
    $('rpm').textContent = Math.round(((a * 256) + b) / 4);
  } else if (cmd === '010D' && hex.startsWith('410D')) {
    $('speed').textContent = parseInt(hex.substr(4, 2), 16);
  } else if (cmd === '0105' && hex.startsWith('4105')) {
    $('temp').textContent = parseInt(hex.substr(4, 2), 16) - 40;
  } else if (cmd === '03') {
    renderDTCs(hex);
  }
}

function renderDTCs(hex) {
  const list = $('dtc-list');
  const body = hex.replace(/^43/, '');
  const codes = [];
  for (let i = 0; i < body.length - 3; i += 4) {
    const word = body.substr(i, 4);
    if (word === '0000') continue;
    const first = parseInt(word[0], 16);
    const type = ['P', 'C', 'B', 'U'][(first >> 2) & 3];
    codes.push(type + (first & 3) + word.substr(1));
  }
  list.innerHTML = codes.length
    ? codes.map((c) => `<div><span class="code">${c}</span>stored fault code</div>`).join('')
    : 'No stored codes reported.';
}

async function connect() {
  try {
    await BleClient.initialize();
    const device = await BleClient.requestDevice({
      optionalServices: UART_UUIDS.map((u) => u.service),
    });
    deviceId = device.deviceId;
    log('Selected: ' + (device.name || deviceId));

    await BleClient.connect(deviceId, () => {
      statusEl.textContent = 'Disconnected';
      statusEl.className = '';
    });

    for (const uuidSet of UART_UUIDS) {
      try {
        await BleClient.startNotifications(deviceId, uuidSet.service, uuidSet.rx, onNotify);
        activeUUIDs = uuidSet;
        break;
      } catch (e) { /* try next known UUID set */ }
    }
    if (!activeUUIDs) {
      log('No known UART service found. This adapter may expose a different service UUID, or be Classic Bluetooth (which this plugin cannot reach).', 'err');
      return;
    }

    statusEl.textContent = 'Connected — initializing';
    statusEl.className = 'on';
    for (const c of ['ATZ', 'ATE0', 'ATL0', 'ATSP0']) await sendAndWait(c, 1000);
    statusEl.textContent = 'Connected: ' + (device.name || deviceId);

    $('pollBtn').disabled = false;
    $('dtcBtn').disabled = false;
    $('clearBtn').disabled = false;
  } catch (err) {
    log('Error: ' + err.message, 'err');
    statusEl.textContent = 'Not connected';
  }
}

$('connectBtn').addEventListener('click', connect);

$('pollBtn').addEventListener('click', () => {
  const btn = $('pollBtn');
  if (pollTimer) {
    clearInterval(pollTimer);
    pollTimer = null;
    btn.textContent = 'Start live data';
    return;
  }
  btn.textContent = 'Stop live data';
  const pids = ['010C', '010D', '0105'];
  let i = 0;
  pollTimer = setInterval(() => { sendCmd(pids[i % pids.length]); i++; }, 600);
});

$('dtcBtn').addEventListener('click', () => sendCmd('03'));
$('clearBtn').addEventListener('click', () => {
  sendCmd('04');
  $('dtc-list').textContent = 'Codes cleared.';
});
