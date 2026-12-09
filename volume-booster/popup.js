// Knowhow Volume Booster - popup
const $ = id => document.getElementById(id);
const MAX = 6;                       // 600%
const C = 2 * Math.PI * 54;          // ring circumference
const ring = $('ring');
ring.style.strokeDasharray = C;

let level = 1;
let enabled = true;

// Build the meter bars
const bars = [];
for (let i = 0; i < 28; i++) {
  const b = document.createElement('i');
  $('meter').appendChild(b);
  bars.push(b);
}

function render() {
  const pct = Math.round(level * 100);
  $('pct').textContent = pct;
  $('level').value = pct;
  ring.style.strokeDashoffset = C * (1 - Math.min(level, MAX) / MAX);
  ring.classList.toggle('hot', level > 3);
  $('warn').classList.toggle('loud', level > 3);
  $('warn').textContent = level > 3
    ? 'Loud zone. The limiter is protecting your ears.'
    : 'Above 300% the limiter keeps things clean.';
  document.body.classList.toggle('off', !enabled);
  document.querySelectorAll('.chips button').forEach(b =>
    b.classList.toggle('on', Number(b.dataset.v) === pct));
}

function setLevel(v) {
  level = v;
  chrome.storage.local.set({ level });
  render();
}

function burst() {
  const dial = $('dial');
  for (let i = 0; i < 12; i++) {
    const p = document.createElement('span');
    p.className = 'spark';
    const a = (i / 12) * Math.PI * 2;
    p.style.setProperty('--dx', Math.cos(a) * 80 + 'px');
    p.style.setProperty('--dy', Math.sin(a) * 80 + 'px');
    dial.appendChild(p);
    setTimeout(() => p.remove(), 700);
  }
}

// Load saved settings
chrome.storage.local.get({ enabled: true, level: 1 }, v => {
  enabled = v.enabled;
  level = v.level;
  $('enabled').checked = enabled;
  render();
});

// Controls
$('level').addEventListener('input', e => setLevel(e.target.value / 100));
document.querySelectorAll('.chips button').forEach(b =>
  b.addEventListener('click', () => { setLevel(Number(b.dataset.v) / 100); burst(); }));
$('enabled').addEventListener('change', e => {
  enabled = e.target.checked;
  chrome.storage.local.set({ enabled });
  render();
});

// Live meter: pull output levels from the active tab's content script
let target = 0;
let smooth = 0;
chrome.tabs.query({ active: true, currentWindow: true }, tabs => {
  const tab = tabs && tabs[0];
  if (!tab) return;
  let port;
  try {
    port = chrome.tabs.connect(tab.id, { name: 'kb-meter' });
  } catch (e) { return; }
  port.onMessage.addListener(m => {
    const db = 20 * Math.log10((m.rms || 0) + 1e-6);
    target = Math.max(0, Math.min(1, (db + 60) / 60));
  });
  port.onDisconnect.addListener(() => { void chrome.runtime.lastError; target = 0; });
});

function frame(now) {
  smooth = Math.max(target, smooth * 0.9);
  const on = enabled ? 1 : 0;
  bars.forEach((b, i) => {
    const wobble = 0.75 + 0.25 * Math.sin(now / 120 + i * 0.9);
    const edge = 1 - Math.abs(i - bars.length / 2) / bars.length * 0.5;
    const h = Math.max(0.06, Math.min(1, smooth * wobble * edge)) * on;
    b.style.height = (h * 100) + '%';
    b.classList.toggle('hot', h > 0.8);
  });
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
