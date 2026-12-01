(() => {
  'use strict';

  // Fallback profile data (used if profile.json cannot be fetched e.g. file:// protocol)
  const DEFAULT_PROFILE = {
    name: 'HOTAKE',
    nameSub: 'a.k.a ifhito',
    title: 'Software Engineer',
    avatar: '',
    card: {
      accentColor: '#ffd400',
      backHeading: 'PROFILE & LINKS',
      backBio: 'サウナ・バーガー・コーヒーと開発が好きです。',
    },
    game: {
      flicksToTrigger: 3,
      durationSeconds: 30,
    },
    categories: [
      {
        id: 'hobby',
        icon: 'hobby',
        label: '趣味',
        subLabel: 'HOBBY',
        links: [
          {
            icon: 'sauna',
            label: 'サウナイキタイ',
            handle: 'sauna-ikitai.com',
            url: 'https://sauna-ikitai.com/saunners/432219',
          },
          {
            icon: 'burger',
            label: 'burger-stack',
            handle: 'burger-stack.com',
            url: 'https://burger-stack.com/users/ba60a48c-95d7-463a-8ec3-5017717bb172',
          },
          {
            icon: 'coffee',
            label: 'coffee-collection',
            handle: 'coffee-collections.uk',
            url: 'https://coffee-collections.uk/users/9f8d6697-f8a8-4d3d-964f-691c2563eb9d',
          },
        ],
      },
      {
        id: 'connect',
        icon: 'connect',
        label: 'コネクト',
        subLabel: 'CONNECT',
        links: [
          {
            icon: 'x',
            label: 'X',
            handle: '@ifhito',
            url: 'https://x.com/ifhito',
          },
        ],
      },
      {
        id: 'tech',
        icon: 'tech',
        label: 'テック',
        subLabel: 'TECH',
        links: [
          {
            icon: 'github',
            label: 'GitHub',
            handle: '@ifhito',
            url: 'https://github.com/ifhito',
          },
          {
            icon: 'zenn',
            label: 'Zenn',
            handle: '@ifhito',
            url: 'https://zenn.dev/ifhito',
          },
        ],
      },
    ],
  };

  // Crisp SVG icons for categories, SNS & hobby links
  const ICONS = {
    // Category icons
    hobby: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z"/><path d="M19 16v4"/><path d="M17 18h4"/><path d="M5 17v2"/><path d="M4 18h2"/></svg>`,
    connect: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/><path d="M8 12h.01"/><path d="M12 12h.01"/><path d="M16 12h.01"/></svg>`,
    tech: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/><line x1="14" y1="4" x2="10" y2="20"/></svg>`,
    works: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`,

    // Link / service icons
    github: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.09 3.29 9.4 7.86 10.92.58.1.79-.25.79-.56 0-.27-.01-1.17-.02-2.12-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11.02 11.02 0 0 1 5.78 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.24 2.76.12 3.05.74.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.38-5.26 5.67.42.36.78 1.06.78 2.14 0 1.55-.01 2.79-.01 3.17 0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"/></svg>`,
    x: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>`,
    zenn: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3.2 21.2 13.8 2.8h3.7L6.9 21.2H3.2Zm10.4 0 5.5-9.5h3.5l-5.5 9.5h-3.5Z"/></svg>`,
    sauna: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 4.5c0 1.8-1.5 2.4-1.5 4.2S8 11 8 12.8"/><path d="M12 3.5c0 2-1.6 2.6-1.6 4.6S12 10.8 12 12.8"/><path d="M16 4.5c0 1.8-1.5 2.4-1.5 4.2S16 11 16 12.8"/><path d="M4 16.5c2.2 0 2.8 1.5 5 1.5s2.8-1.5 5-1.5 2.8 1.5 5 1.5"/><path d="M5.5 20.2h13"/></svg>`,
    burger: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 10a7.5 6 0 0 1 15 0H4.5Z"/><path d="M3.5 13c1.4 0 1.8 1.1 3.2 1.1S8.5 13 9.9 13s1.8 1.1 3.2 1.1S14.9 13 16.3 13s1.8 1.1 3.2 1.1"/><rect x="4.2" y="15.4" width="15.6" height="2.4" rx="1.2"/><path d="M5 17.8h14a2 2 0 0 1-2 2.4H7a2 2 0 0 1-2-2.4Z"/></svg>`,
    coffee: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3.5c0 1.3-1.1 1.8-1.1 3.1"/><path d="M13 3.5c0 1.3-1.1 1.8-1.1 3.1"/><path d="M5 9.5h11v5a5.5 5.5 0 0 1-11 0v-5Z"/><path d="M16 10.5h1.8a2.4 2.4 0 0 1 0 4.8H16"/><path d="M4 20.2h13"/></svg>`,
    qiita: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4.2-4.2"/><path d="M8.5 11h5"/><path d="M11 8.5v5"/></svg>`,
    note: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5 4h9.5C17.5 4 19 5.6 19 8.6V20h-4.1v-9.8c0-1.5-.7-2.2-2.1-2.2H9.1V20H5V4Z"/></svg>`,
    youtube: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23 12s0-3.4-.44-5.05a2.87 2.87 0 0 0-2.02-2.02C18.88 4.5 12 4.5 12 4.5s-6.88 0-8.54.43A2.87 2.87 0 0 0 1.44 6.95C1 8.6 1 12 1 12s0 3.4.44 5.05a2.87 2.87 0 0 0 2.02 2.02c1.66.43 8.54.43 8.54.43s6.88 0 8.54-.43a2.87 2.87 0 0 0 2.02-2.02C23 15.4 23 12 23 12ZM9.75 15.3V8.7L15.5 12l-5.75 3.3Z"/></svg>`,
    mail: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m22 7-10 6L2 7"/></svg>`,
    globe: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19"/><path d="M12 2.5a14.5 14.5 0 0 1 0 19 14.5 14.5 0 0 1 0-19Z"/></svg>`,
  };

  // ==========================================
  // Synthesized Tactile Sound Engine (Web Audio)
  // ==========================================
  class SoundFX {
    constructor() {
      this.ctx = null;
      this.enabled = false;
      this.unlocked = false;
      this.htmlAudio = null;
    }

    syncSession() {
      if (navigator.audioSession) {
        try {
          navigator.audioSession.type = this.enabled ? 'playback' : 'ambient';
        } catch (_) {}
      }
    }

    init() {
      if (!this.enabled) return null;
      this.syncSession();
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (!this.ctx) return null;
      if (!this.unlocked) {
        this.unlocked = true;
        try {
          const b = this.ctx.createBuffer(1, 1, 22050);
          const s = this.ctx.createBufferSource();
          s.buffer = b;
          s.connect(this.ctx.destination);
          s.start(0);
        } catch (_) {}
        try {
          if (!this.htmlAudio) {
            this.htmlAudio = new Audio(
              'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA'
            );
            this.htmlAudio.setAttribute('playsinline', '');
            this.htmlAudio.volume = 0.01;
          }
          this.htmlAudio.play().catch(() => {});
        } catch (_) {}
      }
      if (this.ctx.state !== 'running') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    runReady(fn) {
      const ctx = this.init();
      if (!ctx) return;
      if (ctx.state !== 'running') {
        ctx.resume().then(() => fn(ctx)).catch(() => {});
      } else {
        fn(ctx);
      }
    }

    flip() {
      this.runReady((ctx) => {
        const now = ctx.currentTime + 0.005;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(260, now);
        osc.frequency.exponentialRampToValueAtTime(560, now + 0.065);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.09);
      });
    }

    select() {
      this.runReady((ctx) => {
        const now = ctx.currentTime + 0.005;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(580, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.06);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.09);
      });
    }

    copy() {
      const ctx = this.init();
      if (!ctx) return;
      const now = ctx.currentTime;
      [659.25, 987.77].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        const t0 = now + idx * 0.06;
        osc.frequency.setValueAtTime(freq, t0);
        gain.gain.setValueAtTime(0.1, t0);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.14);
        osc.connect(gain).connect(ctx.destination);
        osc.start(t0);
        osc.stop(t0 + 0.15);
      });
    }

    whoosh(power = 1) {
      const ctx = this.init();
      if (!ctx) return;
      const now = ctx.currentTime;
      const dur = 0.14;
      const bufferSize = Math.floor(ctx.sampleRate * dur);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(900 * power, now);
      filter.frequency.exponentialRampToValueAtTime(2600, now + dur);
      filter.Q.value = 1.8;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      noise.connect(filter).connect(gain).connect(ctx.destination);
      noise.start(now);
    }

    hit(combo = 1, isBonus = false) {
      const ctx = this.init();
      if (!ctx) return;
      const now = ctx.currentTime;

      // Sharp cardboard slice/embed noise ("ザシュッ！")
      const sliceDur = 0.055;
      const bufLen = Math.floor(ctx.sampleRate * sliceDur);
      const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < bufLen; i++) {
        ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufLen, 1.6);
      }
      const sliceSrc = ctx.createBufferSource();
      sliceSrc.buffer = buf;
      const sliceFilter = ctx.createBiquadFilter();
      sliceFilter.type = 'bandpass';
      sliceFilter.frequency.setValueAtTime(2200, now);
      sliceFilter.frequency.exponentialRampToValueAtTime(680, now + sliceDur);
      sliceFilter.Q.value = 1.4;
      const sliceGain = ctx.createGain();
      sliceGain.gain.setValueAtTime(0.28, now);
      sliceGain.gain.exponentialRampToValueAtTime(0.001, now + sliceDur);
      sliceSrc.connect(sliceFilter).connect(sliceGain).connect(ctx.destination);
      sliceSrc.start(now);

      // Deep board impact thud
      const thwack = ctx.createOscillator();
      const thwackGain = ctx.createGain();
      thwack.type = 'sine';
      thwack.frequency.setValueAtTime(175, now);
      thwack.frequency.exponentialRampToValueAtTime(52, now + 0.075);
      thwackGain.gain.setValueAtTime(0.26, now);
      thwackGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      thwack.connect(thwackGain).connect(ctx.destination);
      thwack.start(now);
      thwack.stop(now + 0.085);

      // Rising harmonic chime
      const baseFreq = 523.25 * Math.pow(1.06, Math.min(combo - 1, 10));
      const notes = isBonus ? [baseFreq, baseFreq * 1.25, baseFreq * 1.5] : [baseFreq];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        const t0 = now + idx * 0.045;
        osc.frequency.setValueAtTime(freq, t0);
        g.gain.setValueAtTime(0.1, t0);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.22);
        osc.connect(g).connect(ctx.destination);
        osc.start(t0);
        osc.stop(t0 + 0.23);
      });
    }

    modeUnlock() {
      const ctx = this.init();
      if (!ctx) return;
      const now = ctx.currentTime;
      [440, 554.37, 659.25, 880].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        const t0 = now + i * 0.065;
        osc.frequency.setValueAtTime(freq, t0);
        g.gain.setValueAtTime(0.11, t0);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.3);
        osc.connect(g).connect(ctx.destination);
        osc.start(t0);
        osc.stop(t0 + 0.32);
      });
    }
  }

  const sfx = new SoundFX();

  // ==========================================
  // DOM Elements & State
  // ==========================================
  const cardStage = document.getElementById('card-stage');
  const cardRig = document.getElementById('card-rig');
  const meishiCard = document.getElementById('meishi-card');
  const flyingLayer = document.getElementById('flying-layer');
  const btnFlip = document.getElementById('btn-flip');
  const btnCopyUrl = document.getElementById('btn-copy-url');
  const cardBackLinks = document.getElementById('card-back-links');
  const linksDrawer = document.getElementById('links-drawer');
  const linksSection = document.getElementById('links-section');
  const linksHeading = document.getElementById('links-heading');
  const btnCloseLinks = document.getElementById('btn-close-links');
  const linksList = document.getElementById('links-list');
  const toastEl = document.getElementById('toast');

  const gameCanvas = document.getElementById('game-canvas');
  const gameBanner = document.getElementById('game-banner');
  const gameResult = document.getElementById('game-result');
  const btnExitGame = document.getElementById('btn-exit-game');
  const btnSound = document.getElementById('btn-sound');
  const btnProfileSound = document.getElementById('btn-profile-sound');
  const hudTime = document.getElementById('hud-time');
  const hudCards = document.getElementById('hud-cards');
  const hudCardsBox = document.getElementById('hud-cards-box');
  const hudCardsUnit = document.getElementById('hud-cards-unit');
  const hudScore = document.getElementById('hud-score');
  const hudBest = document.getElementById('hud-best');
  const hudCombo = document.getElementById('hud-combo');
  const hudComboCount = document.getElementById('hud-combo-count');

  const btnRetryTimed = document.getElementById('btn-retry-timed');
  const btnRetryEndless = document.getElementById('btn-retry-endless');
  const btnResultBack = document.getElementById('btn-result-back');

  let profileData = DEFAULT_PROFILE;
  let categoriesList = [];
  let activeCategoryId = null;
  let isFlipped = false;
  let isGameMode = false;
  let profileFlickCount = 0;
  let flicksToTrigger = 3;
  let defaultDuration = 30;
  let accentColor = '#ffd400';

  const STORAGE_BEST_KEY = 'meishi_throw_best_v1';

  // ==========================================
  // Profile Rendering
  // ==========================================
  async function loadProfile() {
    try {
      const res = await fetch('./profile.json', { cache: 'no-cache' });
      if (res.ok) {
        const json = await res.json();
        profileData = {
          ...DEFAULT_PROFILE,
          ...json,
          card: { ...DEFAULT_PROFILE.card, ...(json.card || {}) },
          game: { ...DEFAULT_PROFILE.game, ...(json.game || {}) },
        };
      }
    } catch (_) {
      // Fallback to DEFAULT_PROFILE seamlessly
    }
    applyProfile(profileData);
  }

  function applyProfile(data) {
    document.title = data.nameSub ? `${data.name} (${data.nameSub})` : data.name;
    accentColor = data.card.accentColor || '#ffd400';
    document.documentElement.style.setProperty('--accent', accentColor);

    flicksToTrigger = Math.max(2, Number(data.game.flicksToTrigger) || 3);
    defaultDuration = Math.max(10, Number(data.game.durationSeconds) || 30);

    document.getElementById('card-title').textContent = data.title || '';
    document.getElementById('card-name').textContent = data.name || '';
    document.getElementById('card-name-sub').textContent = data.nameSub || '';
    document.getElementById('footer-name').textContent = data.name || '';
    document.getElementById('footer-year').textContent = String(new Date().getFullYear());

    const avatarWrap = document.getElementById('card-avatar-wrap');
    const avatarImg = document.getElementById('card-avatar-img');
    if (data.avatar) {
      avatarImg.src = data.avatar;
      avatarImg.alt = data.name;
      avatarWrap.hidden = false;
    } else {
      avatarWrap.hidden = true;
    }

    // Back face heading, bio & category icon buttons
    document.getElementById('card-back-heading').textContent = data.card.backHeading || 'PROFILE & LINKS';
    document.getElementById('card-back-bio').textContent = data.card.backBio || data.tagline || '';

    // Normalize categories (fallback if flat links array was provided)
    if (Array.isArray(data.categories) && data.categories.length > 0) {
      categoriesList = data.categories;
    } else if (Array.isArray(data.links)) {
      categoriesList = [{ id: 'links', icon: 'connect', label: 'リンク', subLabel: 'LINKS', links: data.links }];
    } else {
      categoriesList = [];
    }

    cardBackLinks.innerHTML = '';
    categoriesList.forEach((cat) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'back-cat-btn';
      btn.dataset.catId = cat.id;
      btn.setAttribute('aria-pressed', 'false');

      const iconKey = (cat.icon || cat.id || 'globe').toLowerCase();
      btn.innerHTML = ICONS[iconKey] || ICONS.globe;

      const labelSpan = document.createElement('span');
      labelSpan.className = 'back-cat-label';
      labelSpan.textContent = cat.label || '';
      btn.appendChild(labelSpan);

      if (cat.subLabel) {
        const subSpan = document.createElement('span');
        subSpan.className = 'back-cat-sub';
        subSpan.textContent = cat.subLabel;
        btn.appendChild(subSpan);
      }

      // Keyboard accessibility (Enter / Space)
      btn.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          ev.stopPropagation();
          selectCategory(cat.id);
        }
      });

      cardBackLinks.appendChild(btn);
    });

    // Initially keep links section hidden until a category icon is clicked
    closeCategoryLinks(false);
  }

  function renderCategoryLinks(cat) {
    linksList.innerHTML = '';
    (cat.links || []).forEach((item, idx) => {
      const a = document.createElement('a');
      a.className = 'link-item';
      a.style.setProperty('--stagger', `${idx * 45}ms`);
      a.href = item.url;
      if (/^https?:\/\//i.test(item.url)) {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      }
      const iconKey = (item.icon || 'globe').toLowerCase();
      const svg = ICONS[iconKey] || ICONS.globe;

      const iconBox = document.createElement('div');
      iconBox.className = 'link-icon-box';
      iconBox.innerHTML = svg;

      const textWrap = document.createElement('div');
      textWrap.className = 'link-text';
      const labelEl = document.createElement('span');
      labelEl.className = 'link-label';
      labelEl.textContent = item.label || '';
      textWrap.appendChild(labelEl);

      if (item.handle) {
        const handleEl = document.createElement('span');
        handleEl.className = 'link-handle';
        handleEl.textContent = item.handle;
        textWrap.appendChild(handleEl);
      }

      const arrow = document.createElement('span');
      arrow.className = 'link-arrow';
      arrow.setAttribute('aria-hidden', 'true');
      arrow.textContent = '↗';

      a.appendChild(iconBox);
      a.appendChild(textWrap);
      a.appendChild(arrow);
      linksList.appendChild(a);
    });
  }

  function updateCategoryButtonsUI() {
    cardBackLinks.querySelectorAll('.back-cat-btn').forEach((btn) => {
      const active = btn.dataset.catId === activeCategoryId;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function closeCategoryLinks(playSfx = false) {
    activeCategoryId = null;
    updateCategoryButtonsUI();
    if (linksDrawer) {
      linksDrawer.classList.remove('is-open');
      linksDrawer.setAttribute('aria-hidden', 'true');
    }
    if (playSfx) sfx.select();
  }

  function selectCategory(catId) {
    if (isGameMode) return;
    const isDrawerOpen = linksDrawer && linksDrawer.classList.contains('is-open');
    if (activeCategoryId === catId && isDrawerOpen) {
      closeCategoryLinks(true);
      return;
    }

    const cat = categoriesList.find((c) => c.id === catId);
    if (!cat) return;

    sfx.select();
    activeCategoryId = catId;
    updateCategoryButtonsUI();

    if (linksHeading) {
      linksHeading.textContent = cat.subLabel ? `${cat.subLabel} // ${cat.label}` : cat.label;
    }
    renderCategoryLinks(cat);

    // Smoothly slide card upward as drawer expands (0fr -> 1fr)
    if (linksDrawer) {
      linksDrawer.classList.add('is-open');
      linksDrawer.setAttribute('aria-hidden', 'false');
    }
  }

  if (btnCloseLinks) {
    btnCloseLinks.addEventListener('click', () => closeCategoryLinks(true));
  }

  // ==========================================
  // Flip & Toast Helpers
  // ==========================================
  let flipSlideTimer = null;

  function setFlipped(next, animateSlide = false) {
    isFlipped = Boolean(next);
    // Clear any inline transform so CSS .is-flipped cleanly drives both 0deg <-> 180deg!
    meishiCard.classList.remove('is-dragging', 'is-respawning');
    meishiCard.style.transform = '';
    meishiCard.classList.toggle('is-flipped', isFlipped);

    if (animateSlide && cardRig && !isGameMode) {
      cardRig.classList.remove('is-flip-sliding');
      void cardRig.offsetWidth;
      cardRig.classList.add('is-flip-sliding');
      clearTimeout(flipSlideTimer);
      flipSlideTimer = setTimeout(() => {
        cardRig.classList.remove('is-flip-sliding');
      }, 560);
    }

    // Returning to front smoothly closes the drawer & slides card back to center
    if (!isFlipped) {
      closeCategoryLinks(false);
    }

    btnFlip.innerHTML = isFlipped
      ? `<span class="pill-icon">↻</span> 表面に戻る`
      : `<span class="pill-icon">↻</span> 裏面を見る`;
  }

  function toggleFlip() {
    if (isGameMode) return;
    sfx.flip();
    setFlipped(!isFlipped, true);
  }

  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2200);
  }

  btnFlip.addEventListener('click', toggleFlip);

  meishiCard.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleFlip();
    }
  });

  async function copyProfileUrl(fromPull = false) {
    const url = window.location.href;
    sfx.copy();

    if (fromPull) {
      const baseRot = isFlipped && !isGameMode ? 'rotateY(180deg) ' : '';
      meishiCard.classList.remove('is-dragging');
      meishiCard.classList.add('is-respawning');
      meishiCard.style.transform = `${baseRot}translate3d(0, 26px, 24px) scale(1.03)`;
      setTimeout(() => {
        meishiCard.style.transform = '';
      }, 140);
      setTimeout(() => {
        meishiCard.classList.remove('is-respawning');
      }, 380);
    }

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const ta = document.createElement('textarea');
        ta.value = url;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      showToast('🔗 URLをコピーしました！');
    } catch (_) {
      showToast(url);
    }
  }

  if (btnCopyUrl) {
    btnCopyUrl.addEventListener('click', () => copyProfileUrl(false));
  }

  // ==========================================
  // Profile Mode Flying Card Animation
  // ==========================================
  function launchProfileCardClone(vx, vy) {
    const rect = meishiCard.getBoundingClientRect();
    const clone = document.createElement('div');
    clone.className = isFlipped ? 'flying-card-clone is-back' : 'flying-card-clone';
    clone.style.left = `${rect.left}px`;
    clone.style.top = `${rect.top}px`;
    clone.style.width = `${rect.width}px`;
    clone.style.height = `${rect.height}px`;
    flyingLayer.appendChild(clone);

    const speed = Math.hypot(vx, vy);
    const normFactor = Math.max(900, speed * 650);
    const dirX = (vx / (speed || 1)) * normFactor;
    const dirY = (vy / (speed || 1)) * normFactor;
    const spinDeg = (vx >= 0 ? 1 : -1) * (620 + Math.random() * 280);

    const anim = clone.animate(
      [
        {
          transform: 'translate3d(0, 0, 0) rotateX(12deg) rotateZ(0deg) scale(1)',
          opacity: 1,
        },
        {
          transform: `translate3d(${dirX.toFixed(1)}px, ${dirY.toFixed(1)}px, -380px) rotateX(58deg) rotateZ(${spinDeg.toFixed(0)}deg) scale(0.28)`,
          opacity: 0,
        },
      ],
      {
        duration: 560,
        easing: 'cubic-bezier(0.16, 0.84, 0.32, 1)',
        fill: 'forwards',
      }
    );

    anim.onfinish = () => clone.remove();
  }

  function respawnHandCard() {
    meishiCard.classList.remove('is-dragging');
    meishiCard.classList.remove('is-respawning');
    const baseRot = isFlipped && !isGameMode ? 'rotateY(180deg) ' : '';
    meishiCard.style.transform = `${baseRot}translate3d(0, 48px, -20px) scale(0.92)`;
    meishiCard.style.opacity = '0';

    // Force reflow so spring respawn plays cleanly
    void meishiCard.offsetWidth;

    meishiCard.classList.add('is-respawning');
    meishiCard.style.transform = '';
    meishiCard.style.opacity = '1';

    setTimeout(() => {
      meishiCard.classList.remove('is-respawning');
      meishiCard.style.opacity = '';
    }, 350);
  }

  // ==========================================
  // Pointer Gesture Controller (Flick & Drag)
  // ==========================================
  let dragState = null;

  function beginDrag(e) {
    if (e.button !== undefined && e.button !== 0) return;
    if (!gameResult.hidden) return;

    // In game mode, allow grabbing anywhere in the bottom 58% of screen
    if (isGameMode && e.currentTarget === gameCanvas) {
      if (e.clientY < window.innerHeight * 0.42) return;
    }

    sfx.init();

    const clickedCatBtn = !isGameMode && e.target.closest ? e.target.closest('.back-cat-btn') : null;
    e.currentTarget.setPointerCapture?.(e.pointerId);

    const now = performance.now();
    dragState = {
      pointerId: e.pointerId,
      clickedCatBtn,
      maxDist: 0,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      startTime: now,
      samples: [{ x: e.clientX, y: e.clientY, t: now }],
    };

    meishiCard.classList.remove('is-respawning');
    if (!clickedCatBtn) {
      meishiCard.classList.add('is-dragging');
    }
  }

  function moveDrag(e) {
    if (!dragState || e.pointerId !== dragState.pointerId) return;
    const now = performance.now();
    const dx = e.clientX - dragState.startX;
    const dy = e.clientY - dragState.startY;
    const dist = Math.hypot(dx, dy);
    dragState.maxDist = Math.max(dragState.maxDist, dist);
    dragState.lastX = e.clientX;
    dragState.lastY = e.clientY;

    if (dragState.clickedCatBtn && dragState.maxDist >= 8) {
      meishiCard.classList.add('is-dragging');
    }

    dragState.samples.push({ x: e.clientX, y: e.clientY, t: now });
    while (dragState.samples.length > 2 && now - dragState.samples[0].t > 95) {
      dragState.samples.shift();
    }

    if (dragState.clickedCatBtn && dragState.maxDist < 8) return;

    // Tactile spring resistance while holding card
    const pullX = dx * 0.38;
    const pullY = dy * 0.38;
    const tiltZ = Math.max(-18, Math.min(18, dx * 0.06));
    const tiltX = Math.max(-16, Math.min(16, -dy * 0.05));
    const flipPart = isFlipped && !isGameMode ? 'rotateY(180deg) ' : '';

    meishiCard.style.transform = `${flipPart}translate3d(${pullX.toFixed(1)}px, ${pullY.toFixed(1)}px, 12px) rotateX(${tiltX.toFixed(1)}deg) rotateZ(${tiltZ.toFixed(1)}deg)`;

    if (isGameMode) {
      game.setAimPreview(dx, dy);
    }
  }

  function endDrag(e) {
    if (!dragState || e.pointerId !== dragState.pointerId) return;
    const now = performance.now();
    const totalDx = e.clientX - dragState.startX;
    const totalDy = e.clientY - dragState.startY;
    const totalDist = Math.max(dragState.maxDist, Math.hypot(totalDx, totalDy));
    const totalElapsed = Math.max(1, now - dragState.startTime);

    const first = dragState.samples[0];
    const dt = Math.max(8, now - first.t);
    const vx = (e.clientX - first.x) / dt; // px/ms
    const vy = (e.clientY - first.y) / dt; // px/ms
    const speed = Math.hypot(vx, vy);

    const catBtn = dragState.clickedCatBtn;

    dragState = null;
    meishiCard.classList.remove('is-dragging');
    game.clearAimPreview();

    if (!isGameMode) {
      // Tap / Click on card
      if (totalDist < 12 && totalElapsed < 700) {
        meishiCard.style.transform = '';
        if (catBtn && catBtn.dataset.catId) {
          selectCategory(catBtn.dataset.catId);
        } else {
          toggleFlip();
        }
        return;
      }

      // Pull downward toward yourself -> Copy URL ("名刺を受け取る" gesture!)
      if (totalDy > 48 && totalDy > Math.abs(totalDx) * 1.15) {
        copyProfileUrl(true);
        return;
      }

      // Flick away (upward / sideways) -> Throw card!
      if ((speed > 0.42 || (totalDist > 68 && speed > 0.24)) && totalDy <= 32) {
        handleProfileFlick(vx, vy);
        return;
      }

      // Gentle release -> Snap back to rest (CSS .is-flipped handles rotation)
      meishiCard.style.transform = '';
    } else {
      if (game.mode !== 'endless' && game.cardsLeft <= 0) {
        game.reloadTimer = Math.max(0.05, game.reloadTimer - 0.45);
        meishiCard.style.transform = '';
        meishiCard.style.opacity = '0.32';
        showToast('名刺切れ！補充中…（タップで早送り）');
        return;
      }
      // Game mode flick (upward/forward swipe)
      const upwardDy = -totalDy;
      if ((upwardDy > 16 && speed > 0.18) || upwardDy > 24) {
        if (game.throwCard(totalDx, upwardDy, vx, vy, speed)) {
          sfx.whoosh(Math.min(1.6, 0.8 + speed * 0.35));
          if (game.mode === 'endless' || game.cardsLeft > 0) {
            respawnHandCard();
          } else {
            meishiCard.style.transform = '';
            meishiCard.style.opacity = '0.32';
          }
        } else {
          meishiCard.style.transform = '';
        }
      } else {
        meishiCard.style.transform = '';
      }
    }
  }

  function cancelDrag() {
    if (!dragState) return;
    dragState = null;
    meishiCard.classList.remove('is-dragging');
    meishiCard.style.transform = '';
    game.clearAimPreview();
  }

  cardStage.addEventListener('pointerdown', beginDrag);
  cardStage.addEventListener('pointermove', moveDrag);
  cardStage.addEventListener('pointerup', endDrag);
  cardStage.addEventListener('pointercancel', cancelDrag);

  gameCanvas.addEventListener('pointerdown', beginDrag);
  gameCanvas.addEventListener('pointermove', moveDrag);
  gameCanvas.addEventListener('pointerup', endDrag);
  gameCanvas.addEventListener('pointercancel', cancelDrag);

  function handleProfileFlick(vx, vy) {
    profileFlickCount++;
    sfx.whoosh(1 + profileFlickCount * 0.15);
    launchProfileCardClone(vx, vy);
    respawnHandCard();

    if (profileFlickCount >= flicksToTrigger) {
      enterGameMode('timed');
    }
  }

  // ==========================================
  // Seamless Camera Shift: Profile <-> Game
  // ==========================================
  function positionCardForGame() {
    cardStage.style.transform = '';
    const rect = cardStage.getBoundingClientRect();
    const desiredBottom = window.innerHeight - 10;
    const deltaY = desiredBottom - rect.bottom;
    cardStage.style.transform = `translate3d(0, ${deltaY.toFixed(1)}px, 0)`;
  }

  function enterGameMode(mode = 'timed') {
    if (isGameMode) {
      game.start(mode);
      return;
    }

    isGameMode = true;
    profileFlickCount = 0;

    closeCategoryLinks(false);
    if (isFlipped) setFlipped(false);
    window.scrollTo(0, 0);

    document.body.classList.add('game-mode');
    positionCardForGame();
    sfx.modeUnlock();

    gameBanner.classList.add('is-visible');
    setTimeout(() => {
      gameBanner.classList.remove('is-visible');
    }, 2000);

    game.start(mode);
  }

  function exitGameMode() {
    if (!isGameMode) return;
    isGameMode = false;
    gameResult.hidden = true;
    gameBanner.classList.remove('is-visible');
    game.stop();

    cardStage.style.transform = '';
    meishiCard.style.transform = '';
    document.body.classList.remove('game-mode');
  }

  btnExitGame.addEventListener('click', exitGameMode);
  btnResultBack.addEventListener('click', exitGameMode);
  btnRetryTimed.addEventListener('click', () => {
    gameResult.hidden = true;
    game.start('timed');
  });
  btnRetryEndless.addEventListener('click', () => {
    gameResult.hidden = true;
    game.start('endless');
  });

  function toggleSoundMute() {
    sfx.enabled = !sfx.enabled;
    sfx.unlocked = false;
    sfx.syncSession();
    const icon = sfx.enabled ? '🔊' : '🔇';
    if (btnSound) btnSound.textContent = icon;
    if (btnProfileSound) btnProfileSound.textContent = icon;
    if (sfx.enabled) sfx.select();
  }

  btnSound.addEventListener('click', toggleSoundMute);
  if (btnProfileSound) {
    btnProfileSound.addEventListener('click', toggleSoundMute);
  }

  window.addEventListener('resize', () => {
    if (isGameMode) {
      positionCardForGame();
      game.resize();
    }
  });

  // ==========================================
  // 3D Meishi Throwing Mini-Game Engine
  // (Classic Shooting-Range Man-Target Silhouette on Center Pole!)
  // ==========================================
  // Normalized symmetric half-width profile (u = 0.0 crown of head .. 1.0 hip base above post)
  const MAN_TARGET_PROFILE = [
    [0.0, 0.0],
    [0.016, 0.19],
    [0.042, 0.278],
    [0.076, 0.312],
    [0.106, 0.364], // ear top
    [0.132, 0.358], // ear bottom
    [0.156, 0.315], // jawline
    [0.18, 0.235],
    [0.202, 0.188], // narrowest neck
    [0.225, 0.232], // collar
    [0.248, 0.365], // trapezius slope
    [0.268, 0.76],  // shoulder corner
    [0.292, 0.848], // outer shoulder
    [0.345, 0.9],
    [0.425, 0.962],
    [0.52, 1.0],    // widest upper sleeve
    [0.6, 0.985],
    [0.69, 0.95],
    [0.735, 0.895], // elbow
    [0.768, 0.855], // sleeve cuff outer
    [0.798, 0.758], // sleeve cuff step-in
    [0.85, 0.722],
    [0.91, 0.66],
    [0.955, 0.548], // rounded lower hip
    [0.982, 0.38],
    [1.0, 0.09],    // joins center mounting post
  ];

  function silhouetteHalfWidthNorm(u) {
    if (u <= 0) return MAN_TARGET_PROFILE[0][1];
    if (u >= 1) return MAN_TARGET_PROFILE[MAN_TARGET_PROFILE.length - 1][1];
    for (let i = 1; i < MAN_TARGET_PROFILE.length; i++) {
      const [u1, w1] = MAN_TARGET_PROFILE[i];
      if (u <= u1) {
        const [u0, w0] = MAN_TARGET_PROFILE[i - 1];
        const t = (u - u0) / Math.max(0.0001, u1 - u0);
        return w0 + (w1 - w0) * t;
      }
    }
    return 0.5;
  }

  const TARGET_RANKS = {
    hira: {
      title: 'ヒラ',
      pts: 40,
      timeBonus: 0,
      cardBonus: 0,
      hw: 0.45,
      hh: 0.74,
      moveAmp: 0.38,
      moveSpeed: 0.82,
      vertAmp: 0.2,
      vertSpeed: 1.05,
      maxLife: 11.5,
    },
    kakari: {
      title: '係長',
      pts: 90,
      timeBonus: 0,
      cardBonus: 0,
      hw: 0.44,
      hh: 0.72,
      moveAmp: 0.56,
      moveSpeed: 1.02,
      vertAmp: 0.26,
      vertSpeed: 1.25,
      maxLife: 10.8,
    },
    kacho: {
      title: '課長',
      pts: 180,
      timeBonus: 0,
      cardBonus: 0,
      hw: 0.42,
      hh: 0.7,
      moveAmp: 0.92,
      moveSpeed: 1.3,
      vertAmp: 0.32,
      vertSpeed: 1.52,
      maxLife: 9.8,
    },
    bucho: {
      title: '部長',
      pts: 350,
      timeBonus: 0.5,
      cardBonus: 0,
      hw: 0.39,
      hh: 0.66,
      moveAmp: 1.25,
      moveSpeed: 1.62,
      vertAmp: 0.38,
      vertSpeed: 1.82,
      maxLife: 8.5,
    },
    senmu: {
      title: '専務',
      pts: 650,
      timeBonus: 1.0,
      cardBonus: 1,
      hw: 0.36,
      hh: 0.62,
      moveAmp: 1.52,
      moveSpeed: 2.02,
      vertAmp: 0.45,
      vertSpeed: 2.18,
      maxLife: 6.8,
    },
    shacho: {
      title: '社長',
      pts: 1200,
      timeBonus: 1.5,
      cardBonus: 2,
      hw: 0.33,
      hh: 0.58,
      moveAmp: 1.82,
      moveSpeed: 2.55,
      vertAmp: 0.54,
      vertSpeed: 2.65,
      maxLife: 5.4,
    },
  };

  class MeishiGame {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.running = false;
      this.rafId = 0;
      this.lastTime = 0;

      this.mode = 'timed'; // 'timed' | 'endless'
      this.timeLeft = 30;
      this.score = 0;
      this.bestScore = this.loadBest();
      this.combo = 0;
      this.maxCombo = 0;
      this.hits = 0;

      this.cards = [];
      this.targets = [];
      this.particles = [];
      this.popups = [];
      this.spawnTimer = 0;
      this.aimPreview = null;
      this.cameraLerp = 0;

      this.width = 1;
      this.height = 1;
      this.dpr = 1;
    }

    loadBest() {
      try {
        return Number(localStorage.getItem(STORAGE_BEST_KEY)) || 0;
      } catch (_) {
        return 0;
      }
    }

    saveBest(val) {
      this.bestScore = Math.max(this.bestScore, val);
      try {
        localStorage.setItem(STORAGE_BEST_KEY, String(this.bestScore));
      } catch (_) {}
    }

    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    start(mode = 'timed') {
      this.resize();
      this.mode = mode;
      this.timeLeft = defaultDuration;
      this.cardsLeft = 15;
      this.reloadTimer = 0;
      this.supplyTimer = 4.2;
      this.score = 0;
      this.combo = 0;
      this.maxCombo = 0;
      this.hits = 0;
      this.cards = [];
      this.targets = [];
      this.supplies = [];
      this.particles = [];
      this.popups = [];
      this.spawnTimer = 0;
      this.cameraLerp = 0;
      meishiCard.style.opacity = '';
      gameResult.hidden = true;

      // Spawn initial welcoming wave of corporate Meishi targets
      this.spawnTarget('hira', -1.45, 5.4);
      this.spawnTarget('kakari', 1.45, 6.7);
      this.spawnTarget('kacho', 0, 8.4);

      this.updateHUD();

      if (!this.running) {
        this.running = true;
        this.lastTime = performance.now();
        this.loop = this.loop.bind(this);
        this.rafId = requestAnimationFrame(this.loop);
      }
    }

    stop() {
      this.running = false;
      cancelAnimationFrame(this.rafId);
    }

    setAimPreview(dx, dy) {
      if (dy < -8) {
        this.aimPreview = { dx, upward: -dy };
      } else {
        this.aimPreview = null;
      }
    }

    clearAimPreview() {
      this.aimPreview = null;
    }

    computeLaunchVelocity(dx, upwardDy, vx, vy, speed) {
      const spanX = Math.max(110, Math.min(this.width, this.height) * 0.32);
      const spanY = Math.max(180, Math.min(290, this.height * 0.32));
      const lat = Math.max(-1.25, Math.min(1.25, dx / spanX));
      const elev = Math.max(0, Math.min(1.15, (upwardDy - 22) / spanY));
      const zip = 1 + Math.max(0, Math.min(0.14, (speed - 0.5) * 0.12));

      return {
        vx: lat * 7.8 * zip,
        vy: (-0.32 + elev * 6.45) * zip,
        vz: 17.8 * zip,
      };
    }

    throwCard(dx, upwardDy, vx, vy, speed) {
      if (!this.running || !gameResult.hidden) return false;
      if (this.mode !== 'endless') {
        if (this.cardsLeft <= 0) return false;
        this.cardsLeft--;
        if (this.cardsLeft === 0) this.reloadTimer = 2.0;
      }
      const vel = this.computeLaunchVelocity(dx, upwardDy, vx, vy, speed);
      const spinDir = dx >= 0 ? 1 : -1;
      this.cards.push({
        x: 0,
        y: 0.72,
        z: 1.35,
        prevX: 0,
        prevY: 0.72,
        prevZ: 1.35,
        vx: vel.vx,
        vy: vel.vy,
        vz: vel.vz,
        angle: 0,
        spinSpeed: spinDir * (18 + speed * 8),
        trail: [],
        active: true,
      });
      this.updateHUD();
      return true;
    }

    spawnSupply() {
      const z = 5.2 + Math.random() * 2.8;
      const spread = Math.min(2.1, 1.0 + z * 0.14);
      const baseX = (Math.random() * 2 - 1) * spread;
      const baseY = 1.32 + Math.random() * 0.42;
      this.supplies.push({
        baseX,
        baseY,
        x: baseX,
        y: baseY,
        z,
        hw: 0.32,
        hh: 0.24,
        phaseX: Math.random() * Math.PI * 2,
        phaseY: Math.random() * Math.PI * 2,
        speedX: 1.05 + Math.random() * 0.45,
        speedY: 2.1 + Math.random() * 0.6,
        age: 0,
        maxLife: 9.5,
      });
    }

    spawnTarget(forcedRank, forcedX, forcedZ) {
      const roll = Math.random();
      const rankKey =
        forcedRank ||
        (roll < 0.055
          ? 'shacho'
          : roll < 0.145
            ? 'senmu'
            : roll < 0.3
              ? 'bucho'
              : roll < 0.52
                ? 'kacho'
                : roll < 0.76
                  ? 'kakari'
                  : 'hira');

      const spec = TARGET_RANKS[rankKey] || TARGET_RANKS.kacho;
      const depthMin = rankKey === 'shacho' ? 8.2 : rankKey === 'senmu' ? 7.0 : 5.0;
      const z = forcedZ !== undefined ? forcedZ : depthMin + Math.random() * 4.4;
      const maxSpread = Math.min(2.5, 1.15 + z * 0.17);
      const baseX =
        forcedX !== undefined
          ? forcedX
          : (Math.random() * 2 - 1) * maxSpread;

      const poleHeight = 0.32;
      const baseY = spec.hh + poleHeight + spec.vertAmp * 0.85 + Math.random() * 0.22;

      this.targets.push({
        rankKey,
        spec,
        poleHeight,
        baseX,
        baseY,
        x: baseX,
        y: baseY,
        z,
        hw: spec.hw,
        hh: spec.hh,
        phase: Math.random() * Math.PI * 2,
        moveAmp: forcedX !== undefined && forcedRank === 'hira' ? 0.24 : spec.moveAmp,
        moveSpeed: spec.moveSpeed,
        vertPhase: Math.random() * Math.PI * 2,
        vertAmp: spec.vertAmp,
        vertSpeed: spec.vertSpeed,
        age: 0,
        maxLife: spec.maxLife,
        hitFlash: 0,
        recoilZ: 0,
        recoilVelZ: 0,
        recoilTilt: 0,
        recoilVelTilt: 0,
        retireScheduled: false,
        retiring: false,
        retireAnim: 0,
        stuckCards: [],
      });
    }

    // 3D -> 2D perspective projection
    project(x, y, z) {
      const camY = 1.48;
      const pitch = 0.095 * this.cameraLerp;
      const cosP = Math.cos(pitch);
      const sinP = Math.sin(pitch);

      const cy = y - camY;
      const cz = Math.max(0.2, z);

      const ry = cy * cosP + cz * sinP;
      const rz = Math.max(0.2, -cy * sinP + cz * cosP);

      const fov = Math.min(this.width, this.height) * 0.92;
      const scale = fov / rz;
      const horizonY = this.height * (0.5 - 0.13 * this.cameraLerp);

      return {
        sx: this.width * 0.5 + x * scale,
        sy: horizonY - ry * scale,
        scale,
        rz,
      };
    }

    updateHUD() {
      hudScore.textContent = String(this.score);
      hudBest.textContent = String(this.bestScore);
      if (hudCards) {
        if (this.mode === 'endless') {
          hudCards.textContent = 'FREE';
          if (hudCardsUnit) hudCardsUnit.textContent = '';
          hudCards.classList.remove('is-low');
          if (hudCardsBox) hudCardsBox.classList.remove('is-low');
        } else {
          hudCards.textContent = this.cardsLeft <= 0 ? '補充中' : String(this.cardsLeft);
          if (hudCardsUnit) hudCardsUnit.textContent = this.cardsLeft <= 0 ? '' : '枚';
          hudCards.classList.toggle('is-low', this.cardsLeft <= 4);
          if (hudCardsBox) hudCardsBox.classList.toggle('is-low', this.cardsLeft <= 4);
        }
      }
      hudTime.textContent =
        this.mode === 'endless' ? 'FREE' : Math.max(0, this.timeLeft).toFixed(1);

      if (this.combo >= 2) {
        hudCombo.hidden = false;
        hudComboCount.textContent = String(this.combo);
      } else {
        hudCombo.hidden = true;
      }
    }

    finishRound() {
      this.saveBest(this.score);
      this.updateHUD();

      let rank = 'C';
      let title = '新入社員ルーキー';
      if (this.score >= 12000) {
        rank = 'S';
        title = '伝説の社長ハンター';
      } else if (this.score >= 7500) {
        rank = 'A';
        title = '役員室スナイパー';
      } else if (this.score >= 3800) {
        rank = 'B';
        title = '敏腕エース営業';
      }

      document.getElementById('result-rank').textContent = rank;
      document.getElementById('result-title').textContent = title;
      document.getElementById('result-score').textContent = String(this.score);
      document.getElementById('result-hits').textContent = `${this.hits}枚`;
      document.getElementById('result-max-combo').textContent = String(this.maxCombo);
      document.getElementById('result-best').textContent = String(this.bestScore);

      gameResult.hidden = false;
    }

    loop(now) {
      if (!this.running) return;
      const dt = Math.min(0.05, (now - this.lastTime) / 1000);
      this.lastTime = now;

      this.update(dt);
      this.render();

      this.rafId = requestAnimationFrame(this.loop);
    }

    update(dt) {
      // Smoothly animate camera pitch into range view
      this.cameraLerp += (1 - this.cameraLerp) * Math.min(1, dt * 5);

      if (this.mode === 'timed' && gameResult.hidden) {
        this.timeLeft -= dt;
        if (this.timeLeft <= 0) {
          this.timeLeft = 0;
          this.finishRound();
        }
      }

      // Maintain 3..5 active Meishi targets & floating supply box
      if (gameResult.hidden) {
        if (this.mode !== 'endless' && this.cardsLeft <= 0) {
          this.reloadTimer -= dt;
          if (this.reloadTimer <= 0) {
            this.cardsLeft = 8;
            this.reloadTimer = 0;
            this.combo = 0;
            respawnHandCard();
          }
        }
        this.spawnTimer -= dt;
        const activeCount = this.targets.filter((t) => !t.retiring).length;
        if (activeCount < 3 || (this.spawnTimer <= 0 && activeCount < 5)) {
          this.spawnTarget();
          this.spawnTimer = 1.05;
        }
        if (this.mode !== 'endless') {
          if (this.cardsLeft <= 6 && (!this.supplies || this.supplies.length === 0) && this.supplyTimer > 0.85) {
            this.supplyTimer = 0.85;
          }
          this.supplyTimer -= dt;
          if (this.supplyTimer <= 0 && this.supplies.length < 2) {
            this.spawnSupply();
            this.supplyTimer = this.cardsLeft <= 8 ? 4.2 : 6.8;
          }
        }
      }

      for (let i = (this.supplies || []).length - 1; i >= 0; i--) {
        const s = this.supplies[i];
        s.age += dt;
        if (s.age >= s.maxLife) {
          this.supplies.splice(i, 1);
          continue;
        }
        const maxBX = Math.min(2.3, 1.05 + s.z * 0.16);
        s.x = Math.max(-maxBX, Math.min(maxBX, s.baseX + Math.sin(s.age * s.speedX + s.phaseX) * 0.65));
        s.y = Math.max(0.55, s.baseY + Math.sin(s.age * s.speedY + s.phaseY) * 0.32);
      }

      // Update targets (movement + impact recoil spring + stuck card twang)
      for (let i = this.targets.length - 1; i >= 0; i--) {
        const t = this.targets[i];
        t.age += dt;
        t.hitFlash = Math.max(0, t.hitFlash - dt * 5.5);

        // Damped spring recoil on impact (standee jolts back & shudders on its pole!)
        const accZ = -58 * t.recoilZ - 9.5 * t.recoilVelZ;
        t.recoilVelZ += accZ * dt;
        t.recoilZ += t.recoilVelZ * dt;

        const accTilt = -75 * t.recoilTilt - 8.5 * t.recoilVelTilt;
        t.recoilVelTilt += accTilt * dt;
        t.recoilTilt += t.recoilVelTilt * dt;

        for (let s = 0; s < t.stuckCards.length; s++) {
          t.stuckCards[s].age += dt;
        }

        const maxBound = Math.min(2.6, 1.15 + t.z * 0.19);
        t.x = Math.max(
          -maxBound,
          Math.min(maxBound, t.baseX + Math.sin(t.age * t.moveSpeed + t.phase) * t.moveAmp)
        );
        t.y = Math.max(
          t.hh + 0.14,
          t.baseY + Math.sin(t.age * t.vertSpeed + t.vertPhase) * t.vertAmp
        );

        if (t.age >= t.maxLife) {
          t.retiring = true;
        }
        if (t.retiring) {
          t.retireAnim += dt * 3.2;
          if (t.retireAnim >= 1) {
            this.targets.splice(i, 1);
          }
        }
      }

      // Update flying cards & swept anatomical silhouette collision
      const gravity = 4.6;
      for (let i = this.cards.length - 1; i >= 0; i--) {
        const c = this.cards[i];
        c.prevX = c.x;
        c.prevY = c.y;
        c.prevZ = c.z;

        c.trail.push({ x: c.x, y: c.y, z: c.z });
        if (c.trail.length > 6) c.trail.shift();

        // Subtle aerodynamic lift from rapid spin reduces drop
        c.vy -= gravity * 0.52 * dt;
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.z += c.vz * dt;
        c.angle += c.spinSpeed * dt;

        let bestHit = null;
        for (let j = 0; j < this.targets.length; j++) {
          const t = this.targets[j];
          if (t.retiring) continue;

          if (c.prevZ <= t.z && c.z >= t.z) {
            const frac = (t.z - c.prevZ) / Math.max(0.0001, c.z - c.prevZ);
            const ix = c.prevX + (c.x - c.prevX) * frac;
            const iy = c.prevY + (c.y - c.prevY) * frac;
            const dx = ix - t.x;
            const dy = iy - t.y;

            // Normalized vertical position u: 0.0 at crown of head .. 1.0 at bottom of hip
            const u = (t.hh - dy) / (2 * t.hh);
            if (u >= -0.05 && u <= 1.03) {
              const clampedU = Math.max(0.02, Math.min(0.98, u));
              const profileHW = t.hw * silhouetteHalfWidthNorm(clampedU);
              const isHeadZone = u <= 0.21;

              if (Math.abs(dx) <= profileHW + 0.095) {
                if (!bestHit || frac < bestHit.frac) {
                  bestHit = { target: t, dx, dy, u: clampedU, isHeadZone, frac };
                }
              }
            }
          }
        }

        let bestSupply = -1;
        for (let j = 0; j < (this.supplies || []).length; j++) {
          const s = this.supplies[j];
          if (c.prevZ <= s.z && c.z >= s.z) {
            const frac = (s.z - c.prevZ) / Math.max(0.0001, c.z - c.prevZ);
            const ix = c.prevX + (c.x - c.prevX) * frac;
            const iy = c.prevY + (c.y - c.prevY) * frac;
            if (Math.abs(ix - s.x) <= s.hw + 0.14 && Math.abs(iy - s.y) <= s.hh + 0.14) {
              bestSupply = j;
              break;
            }
          }
        }
        if (bestSupply >= 0) {
          const s = this.supplies.splice(bestSupply, 1)[0];
          const wasEmpty = this.cardsLeft <= 0;
          this.cardsLeft = Math.min(25, this.cardsLeft + 8);
          this.reloadTimer = 0;
          if (wasEmpty) respawnHandCard();
          this.score += 100;
          this.saveBest(this.score);
          sfx.copy();
          this.popups.push({
            x: s.x,
            y: s.y + s.hh + 0.24,
            z: s.z,
            text: '📦 名刺補充! +8枚',
            color: '#4ade80',
            life: 1.15,
            maxLife: 1.15,
          });
          this.cards.splice(i, 1);
          continue;
        }

        if (bestHit) {
          this.onCardHitTarget(
            c,
            bestHit.target,
            bestHit.dx,
            bestHit.dy,
            bestHit.u,
            bestHit.isHeadZone
          );
          this.cards.splice(i, 1);
          continue;
        }

        // Missed / hit floor or flew past range
        if (c.y <= 0 || c.z > 17.5) {
          if (gameResult.hidden && this.combo > 0) {
            this.combo = 0;
          }
          this.cards.splice(i, 1);
        }
      }

      // Update particles
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        p.vy -= 5.5 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
      }

      // Update floating popups
      for (let i = this.popups.length - 1; i >= 0; i--) {
        const pop = this.popups[i];
        pop.life -= dt;
        pop.y += dt * 0.65;
        if (pop.life <= 0) this.popups.splice(i, 1);
      }

      this.updateHUD();
    }

    onCardHitTarget(card, target, localX, localY, uNorm = 0.5, isHeadshot = false) {
      this.hits++;
      this.combo++;
      this.maxCombo = Math.max(this.maxCombo, this.combo);

      const spec = target.spec;
      const shotBonus = isHeadshot ? 1.4 : 1.0;
      const comboMult = 1 + Math.min(this.combo - 1, 10) * 0.12;
      const earned = Math.round(spec.pts * shotBonus * comboMult);
      this.score += earned;
      if (this.score > this.bestScore) {
        this.saveBest(this.score);
      }

      let label = `${spec.title}に命中!`;
      if (target.rankKey === 'shacho') {
        label = isHeadshot ? '社長ヘッドショット!! 🎊' : '社長と名刺交換!! 🎊';
      } else if (target.rankKey === 'senmu') {
        label = isHeadshot ? '専務ヘッドショット! ✨' : '専務に命中! ✨';
      } else if (isHeadshot) {
        label = `${spec.title} ヘッドショット!`;
      }

      if (this.mode === 'timed' && spec.timeBonus > 0 && gameResult.hidden) {
        this.timeLeft = Math.min(45, this.timeLeft + spec.timeBonus);
        label += ` +${spec.timeBonus.toFixed(0)}s`;
      }
      if (this.mode !== 'endless' && spec.cardBonus > 0 && gameResult.hidden) {
        const wasEmpty = this.cardsLeft <= 0;
        this.cardsLeft = Math.min(25, this.cardsLeft + spec.cardBonus);
        this.reloadTimer = 0;
        if (wasEmpty) respawnHandCard();
        label += ` +${spec.cardBonus}枚`;
      }

      const isHighRank =
        target.rankKey === 'shacho' || target.rankKey === 'senmu' || isHeadshot;
      sfx.hit(this.combo, isHighRank);

      // Clamp impact coordinates strictly inside the anatomical silhouette at uNorm
      const maxLocalX = Math.max(0.04, target.hw * silhouetteHalfWidthNorm(uNorm) * 0.72);
      const clampedX = Math.max(-maxLocalX, Math.min(maxLocalX, localX));
      const clampedY = Math.max(-target.hh * 0.88, Math.min(target.hh * 0.88, localY));

      // Compute realistic 3D entry slit & protruding angle matching incoming throw vector!
      const slitAngle = Math.max(
        -0.58,
        Math.min(0.58, -card.vx * 0.045 + (Math.random() - 0.5) * 0.42)
      );
      const dirX = Math.max(-0.5, Math.min(0.5, (-card.vx / Math.max(8, card.vz)) * 0.9));
      const dirY = Math.max(
        -0.35,
        Math.min(0.35, (-card.vy / Math.max(8, card.vz)) * 0.5 + 0.08)
      );

      target.stuckCards.push({
        dx: clampedX,
        dy: clampedY,
        slitAngle,
        dirX,
        dirY,
        penetrate: 0.4 + Math.random() * 0.14, // ~45% buried inside board!
        age: 0,
      });

      // Physical jolt & shudder on the target standee!
      target.hitFlash = 0.75;
      target.recoilVelZ = 2.6;
      target.recoilVelTilt = (clampedX >= 0 ? 1 : -1) * 1.15;

      // Keep standee standing for 0.85s so the quivering embedded card is clearly visible!
      if (!target.retireScheduled) {
        target.retireScheduled = true;
        setTimeout(() => {
          target.retiring = true;
        }, 850);
      }

      // Cardboard splinters + yellow impact sparks flying from the incision point!
      const count = target.rankKey === 'shacho' ? 20 : 12;
      for (let k = 0; k < count; k++) {
        const ang = (Math.PI * 2 * k) / count + Math.random() * 0.35;
        const spd = 1.1 + Math.random() * 2.5;
        this.particles.push({
          x: target.x + clampedX,
          y: target.y + clampedY,
          z: target.z - 0.05,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd + 0.9,
          vz: -1.1 - Math.random() * 1.5,
          color: k % 3 === 0 ? '#111111' : k % 2 === 0 ? '#ffd400' : '#ffffff',
          life: 0.42 + Math.random() * 0.22,
          maxLife: 0.64,
        });
      }

      this.popups.push({
        x: target.x,
        y: target.y + target.hh + 0.22,
        z: target.z,
        text: `+${earned} ${label}`,
        color: target.rankKey === 'shacho' || isHeadshot ? '#ffd400' : '#ffffff',
        life: 1.0,
        maxLife: 1.0,
      });
    }

    render() {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;

      // Dark architectural throwing range backdrop
      const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
      skyGrad.addColorStop(0, '#111114');
      skyGrad.addColorStop(0.45, '#191a20');
      skyGrad.addColorStop(1, '#23252e');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // Perspective floor grid
      this.drawRangeFloor(ctx);

      // Optional drag-aim trajectory dots
      if (this.aimPreview) {
        this.drawAimArc(ctx);
      }

      // Painter's algorithm: sort targets + cards back-to-front by Z
      const renderables = [];
      for (const t of this.targets) {
        renderables.push({ kind: 'target', z: t.z, obj: t });
      }
      for (const c of this.cards) {
        renderables.push({ kind: 'card', z: c.z, obj: c });
      }
      for (const s of this.supplies || []) {
        renderables.push({ kind: 'supply', z: s.z, obj: s });
      }
      renderables.sort((a, b) => b.z - a.z);

      for (const item of renderables) {
        if (item.kind === 'target') {
          this.drawTarget(ctx, item.obj);
        } else if (item.kind === 'supply') {
          this.drawSupply(ctx, item.obj);
        } else {
          this.drawFlyingCard(ctx, item.obj);
        }
      }

      // Particles
      for (const p of this.particles) {
        const pt = this.project(p.x, p.y, p.z);
        const r = Math.max(2, 0.045 * pt.scale);
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Score popups
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const pop of this.popups) {
        const pt = this.project(pop.x, pop.y, pop.z);
        const alpha = Math.min(1, (pop.life / pop.maxLife) * 1.4);
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.font = '800 15px "Inter", "Noto Sans JP", sans-serif';
        ctx.fillStyle = 'rgba(0,0,0,0.65)';
        ctx.fillText(pop.text, pt.sx + 1, pt.sy + 2);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, pt.sx, pt.sy);
      }
      ctx.globalAlpha = 1;
    }

    drawRangeFloor(ctx) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.07)';
      ctx.lineWidth = 1;

      for (let x = -4; x <= 4; x += 1) {
        const near = this.project(x, 0, 1.1);
        const far = this.project(x, 0, 18);
        ctx.beginPath();
        ctx.moveTo(near.sx, near.sy);
        ctx.lineTo(far.sx, far.sy);
        ctx.stroke();
      }

      for (let z = 2; z <= 18; z += 2) {
        const left = this.project(-4, 0, z);
        const right = this.project(4, 0, z);
        ctx.strokeStyle =
          z % 4 === 0 ? 'rgba(255, 255, 255, 0.13)' : 'rgba(255, 255, 255, 0.05)';
        ctx.beginPath();
        ctx.moveTo(left.sx, left.sy);
        ctx.lineTo(right.sx, right.sy);
        ctx.stroke();

        if (z === 6 || z === 10 || z === 14) {
          const labelPt = this.project(-4.25, 0.02, z);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
          ctx.font = '600 11px "JetBrains Mono", monospace';
          ctx.textAlign = 'right';
          ctx.fillText(`${z}m`, labelPt.sx, labelPt.sy);
        }
      }
      ctx.restore();
    }

    drawAimArc(ctx) {
      const { dx, upward } = this.aimPreview;
      const vel = this.computeLaunchVelocity(dx, upward, 0, 0, 0.5);
      ctx.save();
      for (let step = 1; step <= 12; step++) {
        const t = step * 0.04;
        const px = vel.vx * t;
        const py = 0.72 + vel.vy * t - 0.5 * 4.6 * 0.52 * t * t;
        if (py < 0.03) break;
        const pz = 1.35 + vel.vz * t;
        const pt = this.project(px, py, pz);
        ctx.fillStyle = `rgba(255, 212, 0, ${Math.max(0.18, 0.78 - step * 0.048).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, Math.max(2.2, 5.8 - step * 0.32), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    drawSupply(ctx, s) {
      const scaleAnim = Math.min(1, s.age * 4.5, Math.max(0, (s.maxLife - s.age) * 3));
      const pt = this.project(s.x, s.y, s.z);
      const floorPt = this.project(s.x, 0, s.z);
      const w = s.hw * 2 * pt.scale * scaleAnim;
      const h = s.hh * 2 * pt.scale * scaleAnim;
      if (w <= 6 || h <= 5) return;

      const cx = pt.sx;
      const cy = pt.sy;
      const sway = Math.sin(s.age * 2.4 + s.phaseX) * w * 0.035;
      const x0 = cx - w * 0.5;
      const x1 = cx + w * 0.5;
      const pTop = cy - h * 0.05;
      const pBot = cy + h * 0.52;
      const flX0 = x0 + w * 0.04 + sway;
      const flX1 = x1 - w * 0.02 + sway;
      const flY0 = cy - h * 0.62;

      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.34)';
      ctx.beginPath();
      ctx.ellipse(floorPt.sx, floorPt.sy, w * 0.5, Math.max(2.5, w * 0.12), 0, 0, Math.PI * 2);
      ctx.fill();

      // Open Top Flap
      ctx.shadowColor = 'rgba(255, 212, 0, 0.62)';
      ctx.shadowBlur = 18;
      ctx.fillStyle = '#18181c';
      ctx.strokeStyle = '#52525b';
      ctx.lineWidth = Math.max(1.5, w * 0.032);
      ctx.beginPath();
      ctx.moveTo(x0, pTop);
      ctx.lineTo(flX0, flY0);
      ctx.lineTo(flX1, flY0);
      ctx.lineTo(x1, pTop);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.stroke();

      // Fanned Yellow & Black Meishi Cards peeking out
      const c1L = cx - w * 0.4;
      const c1R = cx + w * 0.4;
      const c1T = cy - h * 0.27;
      const c1B = cy + h * 0.32;
      const stripeW = Math.max(3, (c1R - c1L) * 0.085);
      ctx.fillStyle = '#e0b800';
      ctx.fillRect(cx - w * 0.36, cy - h * 0.44, w * 0.79, h * 0.66);
      ctx.fillStyle = '#f2c800';
      ctx.fillRect(cx - w * 0.42, cy - h * 0.36, w * 0.8, h * 0.61);
      ctx.fillStyle = '#ffd400';
      ctx.fillRect(c1L, c1T, c1R - c1L, c1B - c1T);
      ctx.fillStyle = '#111111';
      ctx.fillRect(c1L, c1T, stripeW, c1B - c1T);

      // Front Leather Pocket with Curved Thumb Cutout
      ctx.fillStyle = '#141418';
      ctx.strokeStyle = 'rgba(255,255,255,0.34)';
      ctx.lineWidth = Math.max(1.4, w * 0.028);
      ctx.beginPath();
      ctx.moveTo(x0, pTop);
      ctx.lineTo(cx - w * 0.24, pTop);
      ctx.quadraticCurveTo(cx, pTop + h * 0.28, cx + w * 0.24, pTop);
      ctx.lineTo(x1, pTop);
      ctx.lineTo(x1, pBot);
      ctx.lineTo(x0, pBot);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // +8枚 Tag
      const bf = Math.max(10, Math.round(w * 0.19));
      ctx.font = `800 ${bf}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const bw = ctx.measureText('+8枚').width + Math.max(10, w * 0.16);
      const bh = bf * 1.5;
      ctx.fillStyle = '#22c55e';
      ctx.strokeStyle = '#111111';
      ctx.lineWidth = Math.max(1.6, w * 0.032);
      ctx.beginPath();
      ctx.roundRect(cx - bw * 0.5, flY0 - 5 - bh, bw, bh, bh * 0.5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#111111';
      ctx.fillText('+8枚', cx, flY0 - 5 - bh * 0.47);
      ctx.restore();
    }

    drawTarget(ctx, t) {
      const scaleAnim = t.retiring ? Math.max(0, 1 - t.retireAnim) : Math.min(1, t.age * 5);
      const effZ = t.z + t.recoilZ;
      const effX = t.x + t.recoilTilt * 0.14;
      const center = this.project(effX, t.y, effZ);
      const floorPt = this.project(t.x, 0, effZ);
      const W = t.hw * 2 * center.scale * scaleAnim;
      const H = t.hh * 2 * center.scale * scaleAnim;
      if (W <= 4 || H <= 6) return;

      const spec = t.spec;
      const cx = center.sx;
      const yTop = center.sy - H * 0.5;
      const yBot = center.sy + H * 0.5;
      const bodyHW = W * 0.5;

      ctx.save();

      // 1. Floor ground shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
      ctx.beginPath();
      ctx.ellipse(floorPt.sx, floorPt.sy, W * 0.5, Math.max(3, W * 0.12), 0, 0, Math.PI * 2);
      ctx.fill();

      // 2. Thick Black Vertical Mounting Post (支柱 — just like shooting-range standee!)
      const poleW = Math.max(4, W * 0.095);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.lineWidth = poleW + 2.5;
      ctx.beginPath();
      ctx.moveTo(floorPt.sx, floorPt.sy);
      ctx.lineTo(cx, yBot - 2);
      ctx.stroke();

      ctx.strokeStyle = '#111111';
      ctx.lineWidth = poleW;
      ctx.beginPath();
      ctx.moveTo(floorPt.sx, floorPt.sy);
      ctx.lineTo(cx, yBot - 2);
      ctx.stroke();

      // 3. Smooth Anatomical Shooting-Range Man-Target Silhouette (White + Thick Black Outline!)
      const contourPts = [];
      for (let i = 0; i < MAN_TARGET_PROFILE.length; i++) {
        const [u, wNorm] = MAN_TARGET_PROFILE[i];
        contourPts.push({ x: cx + wNorm * bodyHW, y: yTop + u * H });
      }
      for (let i = MAN_TARGET_PROFILE.length - 1; i >= 1; i--) {
        const [u, wNorm] = MAN_TARGET_PROFILE[i];
        contourPts.push({ x: cx - wNorm * bodyHW, y: yTop + u * H });
      }

      ctx.shadowColor =
        t.rankKey === 'shacho'
          ? 'rgba(255, 212, 0, 0.72)'
          : 'rgba(255, 255, 255, 0.24)';
      ctx.shadowBlur = t.rankKey === 'shacho' ? 20 : 8;

      ctx.beginPath();
      const nPts = contourPts.length;
      ctx.moveTo(
        (contourPts[nPts - 1].x + contourPts[0].x) * 0.5,
        (contourPts[nPts - 1].y + contourPts[0].y) * 0.5
      );
      for (let i = 0; i < nPts; i++) {
        const curr = contourPts[i];
        const next = contourPts[(i + 1) % nPts];
        ctx.quadraticCurveTo(curr.x, curr.y, (curr.x + next.x) * 0.5, (curr.y + next.y) * 0.5);
      }
      ctx.closePath();

      ctx.fillStyle = '#ffffff';
      ctx.fill();

      ctx.shadowBlur = 0;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#111111';
      ctx.lineWidth = Math.max(3.4, W * 0.082);
      ctx.stroke();

      // 4. Bold Vertical Japanese Rank Title down Torso (縦書き: 社 長 / 専 務 / 部 長 / 課 長 / 係 長)
      const chars = Array.from(spec.title);
      const torsoTopY = yTop + H * 0.27;
      const torsoBotY = yTop + H * 0.92;
      const torsoH = torsoBotY - torsoTopY;
      const fontSize = Math.max(
        11,
        Math.round(Math.min(W * 0.44, (torsoH * 0.76) / Math.max(1, chars.length)))
      );
      const stepY = fontSize * 1.12;
      const torsoMidY = torsoTopY + torsoH * 0.48;
      const startCharY = torsoMidY - ((chars.length - 1) * stepY) * 0.5;

      ctx.fillStyle = '#111111';
      ctx.font = `900 ${fontSize}px "Noto Sans JP", "Inter", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let k = 0; k < chars.length; k++) {
        ctx.fillText(chars[k], cx, startCharY + k * stepY);
      }

      // 5. Crisp Point Tag above Head
      const ptsText = `${spec.pts}pt`;
      const badgeFont = Math.max(9, Math.round(W * 0.17));
      ctx.font = `800 ${badgeFont}px "JetBrains Mono", monospace`;
      const padX = Math.max(5, W * 0.08);
      const badgeW = ctx.measureText(ptsText).width + padX * 2;
      const badgeH = badgeFont * 1.5;
      const bx = cx - badgeW * 0.5;
      const by = yTop - badgeH - Math.max(4, H * 0.032);

      ctx.fillStyle = t.rankKey === 'shacho' ? '#ffd400' : '#ffffff';
      ctx.strokeStyle = '#111111';
      ctx.lineWidth = Math.max(1.8, W * 0.035);
      ctx.beginPath();
      ctx.roundRect(bx, by, badgeW, badgeH, badgeH * 0.5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#111111';
      ctx.fillText(ptsText, cx, by + badgeH * 0.53);

      // 6. Realistic 3D Embedded Cards (Slit Wound + Cast Shadow + Quivering Protruding Half-Card!)
      for (const sc of t.stuckCards) {
        this.drawEmbeddedCard(ctx, effX + sc.dx, t.y + sc.dy, effZ, sc, scaleAnim);
      }

      ctx.restore();
    }

    drawEmbeddedCard(ctx, hitX, hitY, hitZ, sc, scaleAnim) {
      const cHW = 0.145 * scaleAnim; // Card half-width along entry slit
      const protrude = 0.25 * (1 - sc.penetrate * 0.42) * scaleAnim; // Protruding length toward viewer
      if (protrude <= 0.01) return;

      // Damped high-frequency twang vibration right after sticking into board!
      const twang = Math.exp(-sc.age * 14) * Math.sin(sc.age * 76) * 0.052 * scaleAnim;

      const tx = Math.cos(sc.slitAngle);
      const ty = Math.sin(sc.slitAngle);
      const nx = -ty;
      const ny = tx;

      // Entry seam corners flush on target board
      const zSeam = hitZ - 0.006;
      const e0 = this.project(hitX - tx * cHW, hitY - ty * cHW, zSeam);
      const e1 = this.project(hitX + tx * cHW, hitY + ty * cHW, zSeam);

      // Slightly wider incision gash endpoints on board
      const slitHW = cHW * 1.28;
      const sL = this.project(hitX - tx * slitHW, hitY - ty * slitHW, zSeam);
      const sR = this.project(hitX + tx * slitHW, hitY + ty * slitHW, zSeam);

      // Protruding rear corners jutting out toward camera in 3D!
      const ox = sc.dirX * protrude + nx * twang;
      const oy = sc.dirY * protrude + ny * twang;
      const zTail = zSeam - protrude;
      const t0 = this.project(hitX - tx * cHW + ox, hitY - ty * cHW + oy, zTail);
      const t1 = this.project(hitX + tx * cHW + ox, hitY + ty * cHW + oy, zTail);

      // Cast shadow polygon falling onto the white target surface beneath the protruding card
      const sh0 = this.project(
        hitX - tx * cHW + ox * 0.42 + 0.045 * scaleAnim,
        hitY - ty * cHW - 0.095 * scaleAnim,
        hitZ - 0.004
      );
      const sh1 = this.project(
        hitX + tx * cHW + ox * 0.42 + 0.045 * scaleAnim,
        hitY + ty * cHW - 0.095 * scaleAnim,
        hitZ - 0.004
      );

      ctx.save();

      // A) Soft angled cast shadow on the white board
      ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
      ctx.beginPath();
      ctx.moveTo(e0.sx, e0.sy);
      ctx.lineTo(e1.sx, e1.sy);
      ctx.lineTo(sh1.sx, sh1.sy);
      ctx.lineTo(sh0.sx, sh0.sy);
      ctx.closePath();
      ctx.fill();

      // B) Dark incision cut slit & subtle cardboard stress notch on target board
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.28)';
      ctx.lineWidth = Math.max(2.5, 0.032 * e0.scale);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sL.sx, sL.sy);
      ctx.lineTo(sR.sx, sR.sy);
      ctx.stroke();

      ctx.strokeStyle = '#111111';
      ctx.lineWidth = Math.max(1.6, 0.02 * e0.scale);
      ctx.beginPath();
      ctx.moveTo(sL.sx, sL.sy);
      ctx.lineTo(sR.sx, sR.sy);
      ctx.stroke();

      // C) 3D Protruding Half-Card Quad with Ambient-Occlusion Crease Shading!
      const midEx = (e0.sx + e1.sx) * 0.5;
      const midEy = (e0.sy + e1.sy) * 0.5;
      const midTx = (t0.sx + t1.sx) * 0.5;
      const midTy = (t0.sy + t1.sy) * 0.5;

      const cardGrad = ctx.createLinearGradient(midEx, midEy, midTx, midTy);
      cardGrad.addColorStop(0, '#a38600'); // Darkened AO crease right where card enters board
      cardGrad.addColorStop(0.24, accentColor);
      cardGrad.addColorStop(1, '#ffe34d'); // Bright lit trailing edge closest to camera

      ctx.fillStyle = cardGrad;
      ctx.beginPath();
      ctx.moveTo(e0.sx, e0.sy);
      ctx.lineTo(e1.sx, e1.sy);
      ctx.lineTo(t1.sx, t1.sy);
      ctx.lineTo(t0.sx, t0.sy);
      ctx.closePath();
      ctx.fill();

      // Black accent bar along the left protruding edge of the HOTAKE card
      const barFrac = 0.14;
      const bE = {
        sx: e0.sx + (e1.sx - e0.sx) * barFrac,
        sy: e0.sy + (e1.sy - e0.sy) * barFrac,
      };
      const bT = {
        sx: t0.sx + (t1.sx - t0.sx) * barFrac,
        sy: t0.sy + (t1.sy - t0.sy) * barFrac,
      };
      ctx.fillStyle = '#111111';
      ctx.beginPath();
      ctx.moveTo(e0.sx, e0.sy);
      ctx.lineTo(bE.sx, bE.sy);
      ctx.lineTo(bT.sx, bT.sy);
      ctx.lineTo(t0.sx, t0.sy);
      ctx.closePath();
      ctx.fill();

      // Subtle paper edge definition on the 3 exposed protruding edges
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.22)';
      ctx.lineWidth = 1;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(e0.sx, e0.sy);
      ctx.lineTo(t0.sx, t0.sy);
      ctx.lineTo(t1.sx, t1.sy);
      ctx.lineTo(e1.sx, e1.sy);
      ctx.stroke();

      // Crisp paper thickness highlight along the closest cut edge (t0 -> t1)
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(t0.sx, t0.sy);
      ctx.lineTo(t1.sx, t1.sy);
      ctx.stroke();

      ctx.restore();
    }

    drawFlyingCard(ctx, c) {
      // Yellow motion ribbon trail
      if (c.trail.length >= 2) {
        ctx.save();
        for (let i = 1; i < c.trail.length; i++) {
          const p0 = this.project(c.trail[i - 1].x, c.trail[i - 1].y, c.trail[i - 1].z);
          const p1 = this.project(c.trail[i].x, c.trail[i].y, c.trail[i].z);
          ctx.strokeStyle = `rgba(255, 212, 0, ${(i / c.trail.length) * 0.34})`;
          ctx.lineWidth = Math.max(2, 0.16 * p1.scale);
          ctx.beginPath();
          ctx.moveTo(p0.sx, p0.sy);
          ctx.lineTo(p1.sx, p1.sy);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Shadow on floor
      const floorShadow = this.project(c.x, 0, c.z);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
      ctx.beginPath();
      ctx.ellipse(
        floorShadow.sx,
        floorShadow.sy,
        Math.max(4, 0.22 * floorShadow.scale),
        Math.max(1.5, 0.07 * floorShadow.scale),
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();

      // True 3D spinning Yellow & Black business card quad!
      const hw = 0.22;
      const hd = 0.135;
      const cosA = Math.cos(c.angle);
      const sinA = Math.sin(c.angle);

      const localCorners = [
        [-hw, -hd],
        [hw, -hd],
        [hw, hd],
        [-hw, hd],
      ];

      const pts = localCorners.map(([lx, lz]) => {
        const rx = lx * cosA - lz * sinA;
        const rz = lx * sinA + lz * cosA;
        return this.project(c.x + rx, c.y, c.z + rz);
      });

      ctx.save();
      ctx.fillStyle = accentColor;
      ctx.beginPath();
      ctx.moveTo(pts[0].sx, pts[0].sy);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].sx, pts[i].sy);
      ctx.closePath();
      ctx.fill();

      // Jet-black stripe on left edge of spinning card
      ctx.strokeStyle = '#111111';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(pts[0].sx, pts[0].sy);
      ctx.lineTo(pts[3].sx, pts[3].sy);
      ctx.stroke();
      ctx.restore();
    }
  }

  const game = new MeishiGame(gameCanvas);

  // Boot!
  loadProfile();
})();
