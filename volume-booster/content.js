// Knowhow Volume Booster - content script
// Routes every <audio>/<video> on the page through a Web Audio gain node,
// then a limiter, so volume can go past 100% without clipping harshly.
(() => {
  if (window.__knowhowBooster) return;
  window.__knowhowBooster = true;

  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;

  let ctx = null, limiter = null, analyser = null;
  const gainNodes = new Set();
  const hooked = new WeakSet();
  let state = { enabled: true, level: 1 };

  function ensureGraph() {
    if (ctx) return true;
    ctx = new AC();
    limiter = ctx.createDynamicsCompressor();
    // Ceiling just under full scale. A higher threshold (the old -2 dB) capped
    // the boost on already-loud audio, so the extra gain was mostly thrown away.
    limiter.threshold.value = -0.5;
    limiter.knee.value = 0;
    limiter.ratio.value = 20;
    limiter.attack.value = 0.001;
    limiter.release.value = 0.05;
    analyser = ctx.createAnalyser();
    analyser.fftSize = 512;
    limiter.connect(analyser);
    limiter.connect(ctx.destination);
    return true;
  }

  const targetGain = () => (state.enabled ? state.level : 1);

  function applyGain() {
    if (!ctx) return;
    gainNodes.forEach(g => g.gain.setTargetAtTime(targetGain(), ctx.currentTime, 0.04));
  }

  function hook(el) {
    if (hooked.has(el)) return;
    hooked.add(el);
    try {
      ensureGraph();
      const src = ctx.createMediaElementSource(el);
      const gain = ctx.createGain();
      gain.gain.value = targetGain();
      src.connect(gain).connect(limiter);
      gainNodes.add(gain);
      el.addEventListener('play', () => ctx.resume());
      if (!el.paused) ctx.resume();
    } catch (err) {
      // Element already routed by another script, or cross-origin restrictions.
    }
  }

  const scan = root => {
    if (root.matches && root.matches('audio,video')) hook(root);
    if (root.querySelectorAll) root.querySelectorAll('audio,video').forEach(hook);
  };

  const boot = () => {
    scan(document);
    new MutationObserver(muts => {
      for (const m of muts)
        for (const n of m.addedNodes)
          if (n.nodeType === 1) scan(n);
    }).observe(document.documentElement, { childList: true, subtree: true });
  };
  if (document.documentElement) boot();
  else document.addEventListener('DOMContentLoaded', boot, { once: true });

  // Settings from the popup, synced across every tab.
  chrome.storage.local.get({ enabled: true, level: 1 }, v => {
    state = { enabled: v.enabled, level: v.level };
    applyGain();
  });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local') return;
    if (changes.enabled) state.enabled = changes.enabled.newValue;
    if (changes.level) state.level = changes.level.newValue;
    applyGain();
  });

  // Live output meter for the popup (top frame only).
  chrome.runtime.onConnect.addListener(port => {
    if (port.name !== 'kb-meter' || window.top !== window) return;
    const timer = setInterval(() => {
      let rms = 0;
      if (analyser) {
        const buf = new Float32Array(analyser.fftSize);
        analyser.getFloatTimeDomainData(buf);
        let s = 0;
        for (const v of buf) s += v * v;
        rms = Math.sqrt(s / buf.length);
      }
      try { port.postMessage({ rms }); } catch (e) { clearInterval(timer); }
    }, 50);
    port.onDisconnect.addListener(() => clearInterval(timer));
  });
})();
