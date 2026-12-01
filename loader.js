(() => {
  'use strict';

  const D = new TextDecoder();
  const E = new Map();
  const T = {};
  let M = null;
  let W = null;
  let X = null;
  let A = null;
  let H = null;
  let S = false;
  let U = false;
  let R = 0;

  const SILENT_WAV =
    'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

  const syncSession = (on) => {
    if (navigator.audioSession) {
      try {
        navigator.audioSession.type = on ? 'playback' : 'ambient';
      } catch (_) {}
    }
  };

  const K_BEST = '_mt_b1';
  const FAMS = [
    '"Inter","Noto Sans JP",sans-serif',
    '"JetBrains Mono",monospace',
    '"Noto Sans JP","Inter",sans-serif',
  ];

  const sStr = (p, n) => D.decode(new Uint8Array(M.buffer, p, n));
  const el = (id) => (id === 99 ? document.body : E.get(id));

  const indexDom = (root) => {
    root.querySelectorAll('[data-k]').forEach((node) => {
      const k = +node.dataset.k;
      E.set(k, node);
      if (node._b) return;
      node._b = 1;
      if (k === 1) {
        X = node.getContext('2d');
        bindPtr(node, 1);
      } else if (k === 3) {
        bindPtr(node, 0);
      } else if (k === 5) {
        node.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            W._c(0, 0);
          }
        });
      } else if (k === 7) {
        node.addEventListener('click', () => W._c(0, 0));
      } else if (k === 10) {
        node.addEventListener('click', () => W._c(1, 0));
      } else if (k === 16 || k === 33) {
        node.addEventListener('click', () => W._c(3, 0));
      } else if (k === 31) {
        node.addEventListener('click', () => W._c(4, 0));
      } else if (k === 32) {
        node.addEventListener('click', () => W._c(5, 0));
      } else if (k === 20 || k === 34) {
        node.addEventListener('click', () => W._c(6, 0));
      } else if (k >= 40 && k < 60) {
        node.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            e.stopPropagation();
            W._c(2, +node.dataset.c);
          }
        });
      }
    });
  };

  const bindPtr = (node, target) => {
    const send = (kind) => (e) => {
      if (kind === 0 && e.button !== undefined && e.button !== 0) return;
      if (kind === 0) node.setPointerCapture?.(e.pointerId);
      if (kind === 2 && S) ac();
      const cb = kind === 0 && e.target.closest ? e.target.closest('[data-c]') : null;
      const ci = cb ? +cb.dataset.c : -1;
      W._p(kind, target, e.pointerId, e.clientX, e.clientY, ci, performance.now());
    };
    node.addEventListener('pointerdown', send(0));
    node.addEventListener('pointermove', send(1));
    node.addEventListener('pointerup', send(2));
    node.addEventListener('pointercancel', send(3));
  };

  const ac = () => {
    if (!S) return null;
    syncSession(true);
    if (!A) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (C) A = new C();
    }
    if (!A) return null;
    if (!U) {
      U = true;
      try {
        const b = A.createBuffer(1, 1, 22050);
        const s = A.createBufferSource();
        s.buffer = b;
        s.connect(A.destination);
        s.start(0);
      } catch (_) {}
      try {
        if (!H) {
          H = new Audio(SILENT_WAV);
          H.setAttribute('playsinline', '');
          H.volume = 0.01;
        }
        H.currentTime = 0;
        H.play().catch(() => {});
      } catch (_) {}
    }
    if (A.state !== 'running') {
      A.resume().catch(() => {});
    }
    return A;
  };

  window.addEventListener(
    'touchend',
    () => {
      if (S) ac();
    },
    { passive: true }
  );

  const tone = (ctx, type, f0, f1, g0, dur, t0) => {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t0);
    if (f1 > 0) o.frequency.exponentialRampToValueAtTime(f1, t0 + dur * 0.85);
    g.gain.setValueAtTime(g0, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    o.connect(g).connect(ctx.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.015);
  };

  const noiseBurst = (ctx, dur, powDecay, f0, f1, q, g0, t0) => {
    const n = Math.floor(ctx.sampleRate * dur);
    const b = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, powDecay);
    const src = ctx.createBufferSource();
    src.buffer = b;
    const flt = ctx.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.setValueAtTime(Math.max(100, f0), t0);
    flt.frequency.exponentialRampToValueAtTime(Math.max(100, f1), t0 + dur);
    flt.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(g0, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(flt).connect(g).connect(ctx.destination);
    src.start(t0);
  };

  const playAudio = (kind, p1, p2) => {
    if (kind === 8) return S ? 1 : 0;
    if (kind === 7) {
      S = !S;
      syncSession(S);
      if (S) {
        U = false;
        playAudio(2, 0, 0);
      } else if (A && A.state === 'running') {
        A.suspend().catch(() => {});
      }
      return S ? 1 : 0;
    }
    const ctx = ac();
    if (!ctx) return 0;
    if (kind === 0) return 1;

    const emit = () => {
      const now = ctx.currentTime + 0.005;
      if (kind === 1) {
        tone(ctx, 'triangle', 260, 560, 0.18, 0.08, now);
      } else if (kind === 2) {
        tone(ctx, 'sine', 580, 880, 0.2, 0.08, now);
      } else if (kind === 3) {
        [659.25, 987.77].forEach((f, i) => tone(ctx, 'triangle', f, 0, 0.2, 0.15, now + i * 0.06));
      } else if (kind === 4) {
        noiseBurst(ctx, 0.14, 1.0, 900 * p1, 2600, 1.8, 0.26, now);
      } else if (kind === 5) {
        noiseBurst(ctx, 0.06, 1.6, 2200, 680, 1.4, 0.36, now);
        tone(ctx, 'triangle', 210, 75, 0.32, 0.085, now);
        const bf = 523.25 * Math.pow(1.06, Math.min(p1 - 1, 10));
        (p2 ? [bf, bf * 1.25, bf * 1.5] : [bf]).forEach((f, i) =>
          tone(ctx, 'triangle', f, 0, 0.18, 0.22, now + i * 0.045)
        );
      } else if (kind === 6) {
        [440, 554.37, 659.25, 880].forEach((f, i) =>
          tone(ctx, 'triangle', f, 0, 0.2, 0.3, now + i * 0.065)
        );
      }
    };

    if (ctx.state !== 'running') {
      ctx.resume().then(emit).catch(() => {});
    } else {
      emit();
    }
    return 1;
  };

  const rRect = (ctx, x, y, w, h, r) => {
    const rr = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  };

  const execDraw = (cp, cl, sp, sl) => {
    if (!X) return;
    const c = new Float32Array(M.buffer, cp, cl);
    const sb = new Uint8Array(M.buffer, sp, sl);
    let i = 0;
    while (i < cl) {
      const op = c[i++] | 0;
      switch (op) {
        case 1:
          X.save();
          break;
        case 2:
          X.restore();
          break;
        case 3: {
          const w = c[i++], h = c[i++];
          const g = X.createLinearGradient(0, 0, 0, h);
          g.addColorStop(0, '#111114');
          g.addColorStop(0.45, '#191a20');
          g.addColorStop(1, '#23252e');
          X.fillStyle = g;
          X.fillRect(0, 0, w, h);
          break;
        }
        case 4:
          X.beginPath();
          break;
        case 5:
          X.closePath();
          break;
        case 6:
          X.moveTo(c[i++], c[i++]);
          break;
        case 7:
          X.lineTo(c[i++], c[i++]);
          break;
        case 8:
          X.quadraticCurveTo(c[i++], c[i++], c[i++], c[i++]);
          break;
        case 9:
          X.arc(c[i++], c[i++], c[i++], 0, Math.PI * 2);
          break;
        case 10:
          X.ellipse(c[i++], c[i++], c[i++], c[i++], 0, 0, Math.PI * 2);
          break;
        case 12:
          X.fill();
          break;
        case 13:
          X.stroke();
          break;
        case 14:
          X.fillStyle = `rgba(${c[i++] | 0},${c[i++] | 0},${c[i++] | 0},${c[i++]})`;
          break;
        case 15:
          X.strokeStyle = `rgba(${c[i++] | 0},${c[i++] | 0},${c[i++] | 0},${c[i++]})`;
          break;
        case 16:
          X.lineWidth = c[i++];
          break;
        case 17: {
          const m = c[i++] | 0;
          X.lineJoin = m ? 'round' : 'miter';
          X.lineCap = m ? 'round' : 'butt';
          break;
        }
        case 18:
          X.globalAlpha = c[i++];
          break;
        case 19: {
          const r = c[i++] | 0, g = c[i++] | 0, b = c[i++] | 0, a = c[i++], bl = c[i++];
          X.shadowColor = bl > 0 ? `rgba(${r},${g},${b},${a})` : 'transparent';
          X.shadowBlur = bl;
          break;
        }
        case 20: {
          const g = X.createLinearGradient(c[i++], c[i++], c[i++], c[i++]);
          g.addColorStop(0, '#a38600');
          g.addColorStop(0.24, '#ffd400');
          g.addColorStop(1, '#ffe34d');
          X.fillStyle = g;
          break;
        }
        case 21: {
          const wt = c[i++] | 0, sz = c[i++], fm = c[i++] | 0, al = c[i++] | 0;
          X.font = `${wt} ${sz}px ${FAMS[fm] || FAMS[0]}`;
          X.textAlign = al === 1 ? 'right' : 'center';
          X.textBaseline = 'middle';
          break;
        }
        case 22: {
          const x = c[i++], y = c[i++], so = c[i++] | 0, sn = c[i++] | 0;
          X.fillText(D.decode(sb.subarray(so, so + sn)), x, y);
          break;
        }
        case 23: {
          const cx = c[i++], yBot = c[i++], bf = c[i++], px = c[i++], sw = c[i++], styleKind = c[i++];
          const so = c[i++] | 0, sn = c[i++] | 0;
          const txt = D.decode(sb.subarray(so, so + sn));
          X.font = `800 ${bf}px ${FAMS[1]}`;
          X.textAlign = 'center';
          X.textBaseline = 'middle';
          const bw = X.measureText(txt).width + px * 2;
          const bh = bf * 1.5;
          const bx = cx - bw * 0.5;
          const by = yBot - bh;
          X.fillStyle = styleKind > 1.5 ? '#22c55e' : styleKind > 0.5 ? '#ffd400' : '#ffffff';
          X.strokeStyle = '#111111';
          X.lineWidth = sw;
          rRect(X, bx, by, bw, bh, bh * 0.5);
          X.fill();
          X.stroke();
          X.fillStyle = '#111111';
          X.fillText(txt, cx, by + bh * 0.53);
          break;
        }
      }
    }
  };

  const loop = (t) => {
    if (!R) return;
    W._t(t);
    if (R) R = requestAnimationFrame(loop);
  };

  const imports = {
    e: {
      _s: (p, n) => {
        const st = document.createElement('style');
        st.textContent = sStr(p, n);
        document.head.appendChild(st);
      },
      _h: (id, p, n) => {
        const node = id === 0 ? document.getElementById('r') : el(id);
        if (!node) return;
        node.innerHTML = sStr(p, n);
        indexDom(node);
      },
      _x: (id, p, n) => {
        const node = el(id);
        if (node) node.textContent = sStr(p, n);
      },
      _l: (id, mode, p, n) => {
        const node = el(id);
        if (!node) return;
        const c = sStr(p, n);
        if (mode === 0) node.classList.add(c);
        else node.classList.remove(c);
      },
      _y: (id, prop, p, n) => {
        if (prop === 5) {
          document.title = sStr(p, n);
          return;
        }
        const node = el(id);
        if (!node) return;
        if (prop === 0) node.style.transform = n ? sStr(p, n) : '';
        else if (prop === 1) node.style.opacity = n ? sStr(p, n) : '';
        else if (prop === 2) node.hidden = n === 1;
        else if (prop === 3) node.setAttribute('aria-pressed', sStr(p, n));
        else if (prop === 4) node.setAttribute('aria-hidden', sStr(p, n));
      },
      _m: (kind) => {
        if (kind === 0) return el(4) ? el(4).offsetWidth : 0;
        if (kind === 1) return el(5) ? el(5).offsetWidth : 0;
        if (kind === 2) return el(15) ? el(15).offsetWidth : 0;
        if (kind === 3) return el(3) ? el(3).getBoundingClientRect().bottom : 0;
        if (kind === 4) return window.innerHeight;
        if (kind === 5) return window.innerWidth;
        if (kind === 6) return window.devicePixelRatio || 1;
        if (kind === 7) return new Date().getFullYear();
        return 0;
      },
      _a: playAudio,
      _b: (kind, a, b, c) => {
        if (kind === 0) {
          const u = location.href;
          if (navigator.clipboard?.writeText) {
            navigator.clipboard.writeText(u).catch(() => {});
          } else {
            const ta = document.createElement('textarea');
            ta.value = u;
            ta.style.cssText = 'position:fixed;opacity:0';
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            ta.remove();
          }
          return 0;
        }
        if (kind === 1) {
          const card = el(5), layer = el(2);
          if (!card || !layer) return 0;
          const r = card.getBoundingClientRect();
          const cl = document.createElement('div');
          cl.className = c ? '_c3 _c3b' : '_c3';
          cl.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
          layer.appendChild(cl);
          const sp = Math.hypot(a, b);
          const nf = Math.max(900, sp * 650);
          const dx = (a / (sp || 1)) * nf;
          const dy = (b / (sp || 1)) * nf;
          const spin = (a >= 0 ? 1 : -1) * (620 + Math.random() * 280);
          cl.animate(
            [
              { transform: 'translate3d(0,0,0) rotateX(12deg) rotateZ(0deg) scale(1)', opacity: 1 },
              {
                transform: `translate3d(${dx.toFixed(1)}px,${dy.toFixed(1)}px,-380px) rotateX(58deg) rotateZ(${spin.toFixed(0)}deg) scale(0.28)`,
                opacity: 0,
              },
            ],
            { duration: 560, easing: 'cubic-bezier(0.16,0.84,0.32,1)', fill: 'forwards' }
          ).onfinish = () => cl.remove();
          return 0;
        }
        if (kind === 2) {
          window.scrollTo(0, 0);
          return 0;
        }
        if (kind === 3) {
          try {
            return Number(localStorage.getItem(K_BEST)) || 0;
          } catch (_) {
            return 0;
          }
        }
        if (kind === 4) {
          try {
            localStorage.setItem(K_BEST, String(c));
          } catch (_) {}
          return 0;
        }
        if (kind === 5) {
          const cv = el(1);
          if (cv && X) {
            const dpr = c / 1000;
            cv.width = Math.floor(a * dpr);
            cv.height = Math.floor(b * dpr);
            X.setTransform(dpr, 0, 0, dpr, 0, 0);
          }
          return 0;
        }
        if (kind === 6) {
          if (c) {
            if (!R) R = requestAnimationFrame(loop);
          } else if (R) {
            cancelAnimationFrame(R);
            R = 0;
          }
          return 0;
        }
        return 0;
      },
      _w: (id, ms) => {
        clearTimeout(T[id]);
        T[id] = setTimeout(() => W._k(id), ms);
      },
      _d: execDraw,
    },
  };

  window.addEventListener('resize', () => {
    if (W) W._c(7, 0);
  });

  (async () => {
    const res = await fetch('./core.wasm');
    const buf = await res.arrayBuffer();
    const { instance } = await WebAssembly.instantiate(buf, imports);
    W = instance.exports;
    M = W.memory;
    E.set(0, document.getElementById('r'));
    W._i(Date.now());
  })();
})();
