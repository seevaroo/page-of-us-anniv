/**
 * =========================================================
 * 1. CONFIG — EDIT NAMA, SANDI, TANGGAL & FOTO DI SINI
 * =========================================================
 */
const CONFIG = {
  // Kata sandi pembuka gembok buku
  SECRET_PASSWORD: "1809",
  PASSWORD_HINT: "Clue: our special dates",

  // Data Pasangan & Tanggal Spesial
  PARTNER_1: {
    name: "Alvaro Raka Pratama",
    birthDate: "18-07-08",
    zodiac: "Cancer boy ♋",
    hobbies: "Running, playing futsal, working out.",
    favorites: "Katsu, sushi, ayam geprek, mango juice, matcha.",
    quote: "Quiet at first, endlessly soft for her."
  },
  PARTNER_2: {
    name: "Sahira Kamila",
    birthDate: "09-08-09",
    zodiac: "Leo girl ♌",
    hobbies: "Running, yoga, working out.",
    favorites: "Matcha, Cimory Regal, sushi, katsu, ramen.",
    quote: "Warm sunshine wrapped in the sweetest smile."
  },
  SPECIAL_DATE: "2/12/25",
  CALENDAR_MONTH: "December",
  CALENDAR_DAY: 2,
  CHAPTER_LABEL: "1st",

  // Teks Sampul Belakang saat Buku Ditutup (Bebas diganti)
  BACK_COVER: {
    volume: "Year One",
    title: "Chapter One, Forever to Go",
    subtitle: "Here’s to our first year, and all the chapters still waiting for us."
  },

  // Daftar 5 Lagu Favorit di Slide 17 (Vinyl Player)
  // Isi properti `mp3` dengan path file MP3 kamu (contoh: "./music/lagu1.mp3")
  // Jika `mp3` dikosongkan (""), otomatis memakai melodi kotak musik lembut.
  SONGS: [
    {
      title: "Firasat",
      artist: "Marcell Siahaan",
      mp3: "./music/firasat.mp3",
      notes: [659.25, 587.33, 523.25, 493.88, 440.00, 392.00, 440.00, 493.88, 523.25, 659.25, 783.99, 659.25, 587.33, 523.25, 493.88, 392.00]
    },
    {
      title: "Aku Milikmu",
      artist: "Dewa 19",
      mp3: "./music/aku milikmu.mp3",
      notes: [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880.00, 698.46, 659.25, 783.99, 987.77, 783.99, 659.25, 587.33, 523.25, 392.00]
    },
    {
      title: "Kangen",
      artist: "Dewa 19",
      mp3: "./music/kangen.mp3",
      notes: [440.00, 523.25, 659.25, 587.33, 523.25, 493.88, 440.00, 392.00, 440.00, 523.25, 659.25, 783.99, 659.25, 587.33, 523.25, 440.00]
    },
    {
      title: "Kamu",
      artist: "CJR",
      mp3: "./music/kamu.mp3",
      notes: [587.33, 659.25, 783.99, 659.25, 587.33, 493.88, 587.33, 659.25, 783.99, 880.00, 783.99, 659.25, 587.33, 493.88, 440.00, 587.33]
    },
    {
      title: "Pelangi",
      artist: "HIVI!",
      mp3: "./music/pelangi.mp3",
      notes: [523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 493.88, 440.00, 523.25, 659.25, 587.33, 523.25, 493.88, 392.00, 523.25]
    }
  ],

  // Aset foto per slide dikelola di file terpisah: assets/photos.js
  PHOTOS: SLIDE_PHOTOS
};

/**
 * =========================================================
 * 2. APPLICATION STATE
 * =========================================================
 */
const state = {
  isUnlocked: false,
  currentPage: 0, // 0..19
  isDesktop: window.innerWidth >= 768,
  isFlipping: false,
  musicPlaying: false,
  needleDropped: false,
  activeSongIndex: 0,
  candleLit: true,
  micActive: false
};

// Normalisasi data foto: mendukung string path biasa atau objek { src, pos, zoom }
function resolvePhoto(photo) {
  if (typeof photo === "object" && photo !== null) {
    return {
      src: photo.src || "",
      pos: photo.pos || "center",
      zoom: Number(photo.zoom) || 1
    };
  }
  return { src: photo || "", pos: "center", zoom: 1 };
}

// Resilient image helper with warm romantic fallback + custom position & zoom
function imgTag(photo, alt, classes = "w-full h-full object-cover", customFallback = "") {
  const { src, pos, zoom } = resolvePhoto(photo);
  const safeAlt = encodeURIComponent(alt || "Memory");
  const fallback = customFallback || `https://placehold.co/400x400/58141c/f8f4ec?text=${safeAlt}`;
  const styles = [`object-position: ${pos}`];
  if (zoom !== 1) styles.push(`transform: scale(${zoom})`, "transform-origin: center");
  return `<img src="${src}" alt="${alt}" loading="lazy" class="${classes}" style="${styles.join("; ")};" onerror="this.onerror=null;this.src='${fallback}';" />`;
}

// Helper untuk <image> di dalam SVG (Slide 1, Slide 13, Slide 16)
function svgImageTag(photo, clipPathId) {
  const { src, pos, zoom } = resolvePhoto(photo);
  const p = pos.toLowerCase();
  let xAlign = "xMid";
  let yAlign = "YMid";
  if (p.includes("left") || /^([0-2]?\d)%/.test(p)) xAlign = "xMin";
  else if (p.includes("right") || /^(7\d|8\d|9\d|100)%/.test(p)) xAlign = "xMax";
  if (p.includes("top") || /\s([0-2]?\d)%$/.test(p)) yAlign = "YMin";
  else if (p.includes("bottom") || /\s(7\d|8\d|9\d|100)%$/.test(p)) yAlign = "YMax";
  const styleAttr = zoom !== 1 ? ` style="transform: scale(${zoom}); transform-origin: center;"` : "";
  return `<image href="${src}" width="100" height="100" preserveAspectRatio="${xAlign}${yAlign} slice" clip-path="url(#${clipPathId})"${styleAttr} />`;
}

/**
 * =========================================================
 * 3. TOAST HELPER (Replaces alert)
 * =========================================================
 */
let toastTimer = null;
function showToast(message, duration = 2800) {
  const el = document.getElementById("toast");
  el.textContent = message;
  el.classList.remove("opacity-0", "translate-y-[-10px]");
  el.classList.add("opacity-100", "translate-y-0");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.add("opacity-0", "translate-y-[-10px]");
    el.classList.remove("opacity-100", "translate-y-0");
  }, duration);
}

/**
 * =========================================================
 * 4. WEB AUDIO API: UNLOCK CLICK, PAPER RUSTLE, MUSIC BOX, CHIME
 * =========================================================
 */
let audioCtx = null;
let musicGain = null;
let activeMusicNodes = [];
let musicTimer = null;
let needleDropTimer = null;
let musicBoxStep = 0;
let mp3Player = null;

function ensureAudioCtx() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) audioCtx = new AudioContextClass();
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume();
  }
}

function playBellNote(freq, duration = 1.1, volume = 0.05) {
  try {
    ensureAudioCtx();
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const noteGain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(noteGain);
    noteGain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.04);
  } catch (e) {}
}

function playMusicBoxNote(freq, duration = 1.15, volume = 0.05) {
  try {
    ensureAudioCtx();
    if (!audioCtx || !musicGain || !state.musicPlaying) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const noteGain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(noteGain);
    noteGain.connect(musicGain);

    const entry = { osc, noteGain };
    activeMusicNodes.push(entry);
    osc.onended = () => {
      const i = activeMusicNodes.indexOf(entry);
      if (i !== -1) activeMusicNodes.splice(i, 1);
      try { osc.disconnect(); } catch (e) {}
      try { noteGain.disconnect(); } catch (e) {}
    };

    osc.start(now);
    osc.stop(now + duration + 0.04);
  } catch (e) {}
}

function playCelebrationChime() {
  const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51];
  notes.forEach((n, idx) => {
    setTimeout(() => playBellNote(n, 1.3, 0.065), idx * 115);
  });
}

// Crisp metallic brass padlock unlock click
function playUnlockSound() {
  try {
    ensureAudioCtx();
    if (!audioCtx) return;
    const now = audioCtx.currentTime;

    // First mechanical latch click
    const osc1 = audioCtx.createOscillator();
    const gain1 = audioCtx.createGain();
    osc1.type = "triangle";
    osc1.frequency.setValueAtTime(980, now);
    osc1.frequency.exponentialRampToValueAtTime(320, now + 0.055);
    gain1.gain.setValueAtTime(0.14, now);
    gain1.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);
    osc1.connect(gain1);
    gain1.connect(audioCtx.destination);
    osc1.start(now);
    osc1.stop(now + 0.07);

    // Second soft brass spring chime
    const osc2 = audioCtx.createOscillator();
    const gain2 = audioCtx.createGain();
    osc2.type = "sine";
    osc2.frequency.setValueAtTime(1480, now + 0.08);
    osc2.frequency.exponentialRampToValueAtTime(1180, now + 0.24);
    gain2.gain.setValueAtTime(0.08, now + 0.08);
    gain2.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    osc2.connect(gain2);
    gain2.connect(audioCtx.destination);
    osc2.start(now + 0.08);
    osc2.stop(now + 0.3);
  } catch (e) {}
}

// Soft tactile mechanical click sound for numpad key press
function playKeyClick() {
  try {
    ensureAudioCtx();
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.032);
    gain.gain.setValueAtTime(0.065, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.038);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.042);
  } catch (e) {}
}

// Soft dull thud for incorrect PIN entry
function playErrorThud() {
  try {
    ensureAudioCtx();
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.exponentialRampToValueAtTime(85, now + 0.14);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  } catch (e) {}
}

// Soft realistic paper rustle using bandpass-filtered white noise
function playPaperRustle() {
  try {
    ensureAudioCtx();
    if (!audioCtx) return;
    const duration = 0.26;
    const sampleRate = audioCtx.sampleRate;
    const buffer = audioCtx.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.65;
    }

    const noise = audioCtx.createBufferSource();
    noise.buffer = buffer;

    const filter = audioCtx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1100, audioCtx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(2400, audioCtx.currentTime + 0.14);
    filter.frequency.exponentialRampToValueAtTime(900, audioCtx.currentTime + duration);
    filter.Q.value = 1.4;

    const gain = audioCtx.createGain();
    const now = audioCtx.currentTime;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.065, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    noise.start(now);
    noise.stop(now + duration + 0.02);
  } catch (e) {}
}

// Syncs all music UI indicators (Slide 17 vinyl + tonearm, song list, and global bottom button)
function updateMusicUI() {
  const disc = document.getElementById("vinyl-disc");
  const tonearm = document.getElementById("tonearm-assembly");
  const status = document.getElementById("vinyl-status");

  if (tonearm) {
    tonearm.classList.toggle("is-playing", state.musicPlaying);
  }
  if (disc) {
    const shouldSpin = state.musicPlaying && state.needleDropped;
    disc.classList.toggle("vinyl-spinning", shouldSpin);
    disc.classList.toggle("vinyl-paused", !shouldSpin);
  }
  if (status) {
    status.textContent = state.musicPlaying
      ? "Sedang diputar • Klik vinyl / jarum untuk matikan"
      : "Klik piringan / jarum untuk putar";
  }

  document.querySelectorAll(".song-btn").forEach((btn) => {
    const idx = Number(btn.getAttribute("data-song-idx"));
    const isCurrent = idx === state.activeSongIndex;
    btn.classList.toggle("bg-[#f8f4ec]/18", isCurrent);
    btn.classList.toggle("border", isCurrent);
    btn.classList.toggle("border-[#d8b068]/55", isCurrent);
    btn.classList.toggle("hover:bg-white/10", !isCurrent);

    const iconSpan = btn.querySelector(".song-icon");
    if (iconSpan) {
      iconSpan.textContent = isCurrent && state.musicPlaying ? "🎵" : "♪";
    }
  });

  const globalBtn = document.getElementById("btn-music-toggle");
  const iconOn = document.getElementById("icon-music-on");
  const iconOff = document.getElementById("icon-music-off");
  if (globalBtn && iconOn && iconOff) {
    iconOn.classList.toggle("hidden", !state.musicPlaying);
    iconOff.classList.toggle("hidden", state.musicPlaying);
    globalBtn.title = state.musicPlaying ? "Matikan musik" : "Putar musik";
    globalBtn.classList.toggle("border-[#d8b068]/60", state.musicPlaying);
    globalBtn.classList.toggle("bg-[#f8f4ec]/22", state.musicPlaying);
  }
}

// Clean, instantaneous audio shutoff & tonearm return to resting position
function stopMusic() {
  state.musicPlaying = false;
  state.needleDropped = false;

  if (needleDropTimer !== null) {
    clearTimeout(needleDropTimer);
    needleDropTimer = null;
  }

  if (musicTimer !== null) {
    clearInterval(musicTimer);
    clearTimeout(musicTimer);
    musicTimer = null;
  }

  if (mp3Player) {
    try {
      mp3Player.pause();
      mp3Player.currentTime = 0;
    } catch (e) {}
    mp3Player = null;
  }

  if (audioCtx && musicGain) {
    try {
      const now = audioCtx.currentTime;
      musicGain.gain.cancelScheduledValues(now);
      musicGain.gain.setValueAtTime(Math.max(musicGain.gain.value, 0.0001), now);
      musicGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
    } catch (e) {}
  }

  const nodesToStop = activeMusicNodes.splice(0, activeMusicNodes.length);
  nodesToStop.forEach((entry) => {
    try {
      if (audioCtx && entry.noteGain) {
        const now = audioCtx.currentTime;
        entry.noteGain.gain.cancelScheduledValues(now);
        entry.noteGain.gain.setValueAtTime(Math.max(entry.noteGain.gain.value, 0.0001), now);
        entry.noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
      }
      if (entry.osc) {
        entry.osc.onended = null;
        entry.osc.stop(audioCtx ? audioCtx.currentTime + 0.05 : 0);
      }
    } catch (e) {}

    setTimeout(() => {
      try { if (entry.osc) entry.osc.disconnect(); } catch (e) {}
      try { if (entry.noteGain) entry.noteGain.disconnect(); } catch (e) {}
    }, 60);
  });

  updateMusicUI();
}

// Starts musicbox synthesizer fallback for active song
function startMusicBoxFallback(song) {
  if (!state.musicPlaying) return;
  ensureAudioCtx();
  if (!audioCtx) return;

  const oldGain = musicGain;
  if (oldGain) {
    setTimeout(() => {
      try { oldGain.disconnect(); } catch (e) {}
    }, 70);
  }
  musicGain = audioCtx.createGain();
  musicGain.gain.setValueAtTime(1.0, audioCtx.currentTime);
  musicGain.connect(audioCtx.destination);

  const melody = song.notes || CONFIG.SONGS[0].notes;
  const playStep = () => {
    if (!state.musicPlaying) return;
    playMusicBoxNote(melody[musicBoxStep % melody.length], 1.2, 0.055);
    musicBoxStep++;
  };

  playStep();
  musicTimer = setInterval(playStep, 620);
}

// Swings tonearm onto vinyl first, then starts spinning & playing MP3 (or musicbox fallback)
function startMusic() {
  stopMusic();
  state.musicPlaying = true;
  state.needleDropped = false;
  updateMusicUI();

  const song = CONFIG.SONGS[state.activeSongIndex] || CONFIG.SONGS[0];
  const hasMp3 = song.mp3 && song.mp3.trim().length > 0;

  // Wait ~340ms for tonearm needle to touch down on the vinyl groove before spinning & sounding
  needleDropTimer = setTimeout(() => {
    if (!state.musicPlaying) return;
    state.needleDropped = true;
    updateMusicUI();

    if (hasMp3) {
      try {
        const audio = new Audio(song.mp3.trim());
        audio.loop = true;
        audio.volume = 0.85;
        mp3Player = audio;

        audio.addEventListener("error", () => {
          if (state.musicPlaying && mp3Player === audio) {
            mp3Player = null;
            startMusicBoxFallback(song);
          }
        });

        const playPromise = audio.play();
        if (playPromise && typeof playPromise.catch === "function") {
          playPromise.catch(() => {
            if (state.musicPlaying) {
              mp3Player = null;
              startMusicBoxFallback(song);
            }
          });
        }
      } catch (e) {
        startMusicBoxFallback(song);
      }
    } else {
      startMusicBoxFallback(song);
    }
  }, 340);
}

function toggleMusic() {
  if (state.musicPlaying) {
    stopMusic();
  } else {
    startMusic();
  }
}

/**
 * =========================================================
 * 5. WELCOME SCREEN: GOLD NUMPAD, KEYBOARD & 3D BOOK OPENING
 * =========================================================
 */
function initWelcomeScreen() {
  document.getElementById("cover-couple-names").textContent = `${CONFIG.PARTNER_1.name} & ${CONFIG.PARTNER_2.name}`;
  document.getElementById("cover-date-stamp").textContent = CONFIG.SPECIAL_DATE;
  document.getElementById("password-hint-text").textContent = CONFIG.PASSWORD_HINT;

  const numpadPanel = document.getElementById("numpad-panel");
  const pinHearts = Array.from(document.querySelectorAll("#pin-indicators .pin-heart"));
  const numpadKeys = Array.from(document.querySelectorAll("#numpad-panel .numpad-key"));
  const errEl = document.getElementById("password-error");
  const padlockWrap = document.getElementById("padlock-wrap");
  const bookClasp = document.getElementById("book-clasp");
  const bookCover = document.getElementById("closed-book-cover");
  const bookStage = document.getElementById("closed-book-stage");
  const welcomeScreen = document.getElementById("welcome-screen");
  const scrapbookApp = document.getElementById("scrapbook-app");

  const pinLength = CONFIG.SECRET_PASSWORD.length;
  let enteredPin = "";
  let isChecking = false;

  function syncPinHearts(isError = false) {
    pinHearts.forEach((heart, idx) => {
      heart.classList.toggle("filled", idx < enteredPin.length);
      heart.classList.toggle("error", isError);
    });
  }

  function triggerUnlockSuccess() {
    state.isUnlocked = true;
    isChecking = true;
    errEl.classList.add("opacity-0");

    // 1. Fade & slide away the numpad panel on the right
    numpadPanel.classList.add("is-dismissed");

    // 2. Smoothly glide the closed book to the center of the viewport
    const rect = bookStage.getBoundingClientRect();
    const dx = (window.innerWidth / 2) - (rect.left + rect.width / 2);
    const dy = (window.innerHeight / 2) - (rect.top + rect.height / 2);
    const scaleTarget = window.innerWidth >= 768 ? 1.06 : 1.24;
    bookStage.style.transform = `translate(${dx}px, ${dy}px) scale(${scaleTarget})`;

    // 3. Play metallic unlock click, pop shackle open & burst golden sparkles
    setTimeout(() => {
      playUnlockSound();
      padlockWrap.classList.add("shackle-open");
      triggerUnlockCelebration("sparkles");
    }, 380);

    // 4. Slide/fade away leather clasp & padlock
    setTimeout(() => {
      bookClasp.classList.add("unlocked");
    }, 760);

    // 5. Swing closed front cover open in 3D + soft paper rustle + drifting rose petals
    setTimeout(() => {
      playPaperRustle();
      bookCover.classList.add("swing-open");
      triggerUnlockCelebration("petals");
    }, 1120);

    // 6. Smoothly reveal the open 20-slide scrapbook
    setTimeout(() => {
      welcomeScreen.classList.add("is-hidden");
      scrapbookApp.classList.add("is-open");
    }, 2050);
  }

  function triggerUnlockError() {
    isChecking = true;
    playErrorThud();
    errEl.classList.remove("opacity-0");
    syncPinHearts(true);

    numpadPanel.classList.remove("shake-error", "error-glow");
    padlockWrap.classList.remove("shake-error");
    void numpadPanel.offsetWidth;
    numpadPanel.classList.add("shake-error", "error-glow");
    padlockWrap.classList.add("shake-error");

    setTimeout(() => {
      enteredPin = "";
      syncPinHearts(false);
      numpadPanel.classList.remove("error-glow");
      isChecking = false;
    }, 480);
  }

  function handleKeyInput(key) {
    if (state.isUnlocked || isChecking) return;

    if (key === "clear") {
      if (enteredPin.length > 0) playKeyClick();
      enteredPin = "";
      errEl.classList.add("opacity-0");
      syncPinHearts(false);
      return;
    }

    if (key === "backspace") {
      if (enteredPin.length > 0) {
        playKeyClick();
        enteredPin = enteredPin.slice(0, -1);
        errEl.classList.add("opacity-0");
        syncPinHearts(false);
      }
      return;
    }

    if (/^\d$/.test(key) && enteredPin.length < pinLength) {
      playKeyClick();
      enteredPin += key;
      errEl.classList.add("opacity-0");
      syncPinHearts(false);

      if (enteredPin.length === pinLength) {
        if (enteredPin === CONFIG.SECRET_PASSWORD) {
          triggerUnlockSuccess();
        } else {
          triggerUnlockError();
        }
      }
    }
  }

  // Click / Tap listeners on Numpad buttons
  numpadKeys.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-key");
      handleKeyInput(key);
    });
  });

  // Full physical keyboard support (0-9, Backspace, Escape, Enter) on Welcome Screen
  window.addEventListener("keydown", (e) => {
    if (state.isUnlocked || isChecking) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    let mappedKey = null;
    if (/^\d$/.test(e.key)) mappedKey = e.key;
    else if (e.key === "Backspace") mappedKey = "backspace";
    else if (e.key === "Escape") mappedKey = "clear";
    else if (e.key === "Enter" && enteredPin.length > 0) {
      if (enteredPin === CONFIG.SECRET_PASSWORD) triggerUnlockSuccess();
      else triggerUnlockError();
      return;
    }

    if (mappedKey) {
      e.preventDefault();
      const btnEl = numpadPanel.querySelector(`[data-key="${mappedKey}"]`);
      if (btnEl) {
        btnEl.classList.add("is-pressed");
        setTimeout(() => btnEl.classList.remove("is-pressed"), 140);
      }
      handleKeyInput(mappedKey);
    }
  });
}

/**
 * =========================================================
 * 5A. BACK COVER 3D CLOSE & REOPEN (NO PASSWORD REQUIRED)
 * =========================================================
 */
let isClosingOrReopening = false;

function initBackCover() {
  document.getElementById("back-cover-volume").textContent = CONFIG.BACK_COVER.volume;
  document.getElementById("back-cover-title").textContent = CONFIG.BACK_COVER.title;
  document.getElementById("back-cover-subtitle").textContent = CONFIG.BACK_COVER.subtitle;
  document.getElementById("back-cover-date").textContent = CONFIG.SPECIAL_DATE;

  document.getElementById("btn-reopen-book").addEventListener("click", () => reopenFromBackCover(false));
  document.getElementById("btn-read-again").addEventListener("click", () => reopenFromBackCover(true));
}

function closeBookToBackCover() {
  if (isClosingOrReopening || state.isFlipping) return;
  isClosingOrReopening = true;

  if (state.micActive) stopMicrophone();

  const scrapbookApp = document.getElementById("scrapbook-app");
  const backScreen = document.getElementById("back-cover-screen");
  const backStage = document.getElementById("back-book-stage");
  const backCover = document.getElementById("back-book-cover");
  const backActions = document.getElementById("back-cover-actions");

  // Prepare initial open angle before swinging shut
  backCover.classList.remove("swing-closed");
  backStage.classList.remove("is-closed");
  backActions.classList.add("opacity-0", "pointer-events-none");

  // Fade out open scrapbook & reveal back cover stage
  scrapbookApp.classList.remove("is-open");
  backScreen.classList.add("is-visible");

  // Swing the back cover closed in 3D with soft paper rustle
  setTimeout(() => {
    playPaperRustle();
    backCover.classList.add("swing-closed");
    backStage.classList.add("is-closed");
  }, 180);

  // Reveal subtle reopen buttons once closed
  setTimeout(() => {
    backActions.classList.remove("opacity-0", "pointer-events-none");
    isClosingOrReopening = false;
  }, 1150);
}

function reopenFromBackCover(goToStart = false) {
  if (isClosingOrReopening) return;
  isClosingOrReopening = true;

  const scrapbookApp = document.getElementById("scrapbook-app");
  const backScreen = document.getElementById("back-cover-screen");
  const backStage = document.getElementById("back-book-stage");
  const backCover = document.getElementById("back-book-cover");
  const backActions = document.getElementById("back-cover-actions");

  if (goToStart) {
    state.currentPage = 0;
    renderStaticSpread();
  }

  backActions.classList.add("opacity-0", "pointer-events-none");
  playPaperRustle();
  backCover.classList.remove("swing-closed");
  backStage.classList.remove("is-closed");

  setTimeout(() => {
    backScreen.classList.remove("is-visible");
    scrapbookApp.classList.add("is-open");
    isClosingOrReopening = false;
  }, 820);
}

/**
 * =========================================================
 * 5B. AMBIENT WARM GOLDEN DUST & UNLOCK PETALS / SPARKLES
 * =========================================================
 */
function initAmbientParticles() {
  const canvas = document.getElementById("ambient-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let width = 0;
  let height = 0;
  let dustParticles = [];

  const palette = [
    "245, 220, 160", // warm champagne gold
    "216, 176, 104", // antique gold
    "248, 234, 198", // soft ivory glow
    "228, 175, 186"  // subtle dusty rose tint
  ];

  function createDust(randomY = true) {
    const radius = Math.random() * 2.1 + 0.7;
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : height + 12,
      r: radius,
      vy: -(Math.random() * 0.22 + 0.08),
      vx: (Math.random() - 0.5) * 0.14,
      swayAmp: Math.random() * 0.35 + 0.1,
      swayFreq: Math.random() * 0.008 + 0.004,
      phase: Math.random() * Math.PI * 2,
      baseAlpha: Math.random() * 0.32 + 0.12,
      pulseSpeed: Math.random() * 0.014 + 0.006,
      rgb: palette[Math.floor(Math.random() * palette.length)]
    };
  }

  function resizeAmbient() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const targetCount = width < 768 ? 22 : 38;
    if (dustParticles.length === 0) {
      for (let i = 0; i < targetCount; i++) dustParticles.push(createDust(true));
    } else if (dustParticles.length > targetCount) {
      dustParticles.length = targetCount;
    } else {
      while (dustParticles.length < targetCount) dustParticles.push(createDust(true));
    }
  }

  resizeAmbient();
  window.addEventListener("resize", resizeAmbient);

  let tick = 0;
  function animateDust() {
    tick++;
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < dustParticles.length; i++) {
      const p = dustParticles[i];
      p.y += p.vy;
      p.x += p.vx + Math.sin(tick * p.swayFreq + p.phase) * p.swayAmp;

      // Wrap softly when drifting out of viewport
      if (p.y < -15) {
        p.y = height + 12;
        p.x = Math.random() * width;
      }
      if (p.x < -15) p.x = width + 12;
      if (p.x > width + 15) p.x = -12;

      const alpha = p.baseAlpha + Math.sin(tick * p.pulseSpeed + p.phase) * 0.12;
      const clampedAlpha = Math.max(0.04, Math.min(0.55, alpha));

      // Soft warm halo around each mote
      const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3.4);
      grad.addColorStop(0, `rgba(${p.rgb}, ${clampedAlpha})`);
      grad.addColorStop(0.45, `rgba(${p.rgb}, ${clampedAlpha * 0.45})`);
      grad.addColorStop(1, `rgba(${p.rgb}, 0)`);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 3.4, 0, Math.PI * 2);
      ctx.fill();
    }

    requestAnimationFrame(animateDust);
  }
  animateDust();
}

// Unlock Celebration FX: Golden Sparkles + Drifting Rose Petals
const unlockFxState = {
  items: [],
  running: false
};

function triggerUnlockCelebration(mode = "sparkles") {
  const canvas = document.getElementById("unlock-fx-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth;
  const h = window.innerHeight;
  canvas.width = Math.floor(w * dpr);
  canvas.height = Math.floor(h * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const cx = w / 2;
  const cy = h / 2;

  if (mode === "sparkles") {
    // Soft golden 4-point sparkles radiating near the padlock/book center
    const count = w < 768 ? 20 : 30;
    const sparkleColors = ["#fff6dc", "#f8e3ae", "#d8b068", "#f3cfa0"];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 2.6 + 0.9;
      unlockFxState.items.push({
        type: "sparkle",
        x: cx + (Math.random() - 0.5) * 90,
        y: cy + (Math.random() - 0.5) * 70,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.8,
        size: Math.random() * 5.5 + 3.5,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 0.08,
        life: 1,
        decay: Math.random() * 0.01 + 0.012,
        color: sparkleColors[Math.floor(Math.random() * sparkleColors.length)]
      });
    }
  } else if (mode === "petals") {
    // Gentle drifting rose & blush petals floating down across the screen
    const count = w < 768 ? 18 : 28;
    const petalColors = ["#f4c2cc", "#e49aa8", "#f8dce2", "#d98b96", "#eed2d8"];
    for (let i = 0; i < count; i++) {
      unlockFxState.items.push({
        type: "petal",
        x: Math.random() * w,
        y: -20 - Math.random() * (h * 0.35),
        vx: (Math.random() - 0.5) * 0.9,
        vy: Math.random() * 1.15 + 0.65,
        size: Math.random() * 7 + 6,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.035,
        tumble: Math.random() * Math.PI * 2,
        vtumble: Math.random() * 0.05 + 0.025,
        swayPhase: Math.random() * Math.PI * 2,
        life: 1,
        decay: 0.0042 + Math.random() * 0.0025,
        color: petalColors[Math.floor(Math.random() * petalColors.length)]
      });
    }
  }

  if (unlockFxState.running) return;
  unlockFxState.running = true;

  function drawFourPointStar(x, y, r, rot, color, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      const mid = a + Math.PI / 4;
      ctx.lineTo(Math.cos(mid) * (r * 0.26), Math.sin(mid) * (r * 0.26));
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawRosePetal(p) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(0.85, p.life));
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    // Gentle 3D-like flutter scale
    ctx.scale(1, 0.45 + Math.abs(Math.cos(p.tumble)) * 0.55);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.moveTo(0, -p.size);
    ctx.bezierCurveTo(p.size * 0.95, -p.size * 0.55, p.size * 0.85, p.size * 0.65, 0, p.size);
    ctx.bezierCurveTo(-p.size * 0.85, p.size * 0.65, -p.size * 0.95, -p.size * 0.55, 0, -p.size);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function renderUnlockFx() {
    ctx.clearRect(0, 0, w, h);
    for (let i = unlockFxState.items.length - 1; i >= 0; i--) {
      const p = unlockFxState.items[i];
      if (p.type === "sparkle") {
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.97;
        p.vy *= 0.97;
        p.rot += p.vrot;
        p.life -= p.decay;
        if (p.life <= 0) {
          unlockFxState.items.splice(i, 1);
          continue;
        }
        drawFourPointStar(p.x, p.y, p.size, p.rot, p.color, p.life);
      } else {
        p.swayPhase += 0.025;
        p.tumble += p.vtumble;
        p.x += p.vx + Math.sin(p.swayPhase) * 0.55;
        p.y += p.vy;
        p.rot += p.vrot;
        if (p.y > h * 0.72) p.life -= p.decay * 2.2;
        else p.life -= p.decay * 0.45;
        if (p.life <= 0 || p.y > h + 30) {
          unlockFxState.items.splice(i, 1);
          continue;
        }
        drawRosePetal(p);
      }
    }

    if (unlockFxState.items.length > 0) {
      requestAnimationFrame(renderUnlockFx);
    } else {
      ctx.clearRect(0, 0, w, h);
      unlockFxState.running = false;
    }
  }

  renderUnlockFx();
}

/**
 * =========================================================
 * 6. PAGE 19: MICROPHONE BLOW DETECTION & CONFETTI
 * =========================================================
 */
let micStream = null;
let micAnalyser = null;
let micRafId = null;

function stopMicrophone() {
  state.micActive = false;
  if (micRafId) cancelAnimationFrame(micRafId);
  if (micStream) {
    micStream.getTracks().forEach(t => t.stop());
    micStream = null;
  }
  micAnalyser = null;
}

async function startMicrophoneBlow() {
  if (!state.candleLit) {
    showToast('Lilin sudah padam! Klik "Nyalakan Lagi" untuk mengulang');
    return;
  }
  if (state.micActive) {
    stopMicrophone();
    updateCakeUI();
    return;
  }

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showToast("Perangkat tidak mendukung mikrofon. Klik langsung api lilin untuk meniupnya! 🕯️", 3500);
    return;
  }

  try {
    ensureAudioCtx();
    micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const source = audioCtx.createMediaStreamSource(micStream);
    micAnalyser = audioCtx.createAnalyser();
    micAnalyser.fftSize = 512;
    micAnalyser.smoothingTimeConstant = 0.35;
    source.connect(micAnalyser);

    state.micActive = true;
    updateCakeUI();
    showToast("Mikrofon aktif! Tiup lembut ke arah layar 💨", 2500);

    const freqData = new Uint8Array(micAnalyser.frequencyBinCount);
    let blowDurationMs = 0;
    let lastTime = performance.now();

    function detectLoop(now) {
      if (!state.micActive || !state.candleLit) return;
      const dt = Math.min(80, Math.max(0, now - lastTime));
      lastTime = now;

      micAnalyser.getByteFrequencyData(freqData);

      // Fokus pada frekuensi rendah (hembusan napas/angin) vs frekuensi bicara (mid-high)
      let lowSum = 0;
      const lowStart = 1;
      const lowEnd = 10;
      for (let i = lowStart; i <= lowEnd; i++) {
        lowSum += freqData[i];
      }
      const lowAvg = lowSum / (lowEnd - lowStart + 1);

      let midHighSum = 0;
      const highStart = 14;
      const highEnd = 70;
      for (let i = highStart; i <= highEnd; i++) {
        midHighSum += freqData[i];
      }
      const midHighAvg = midHighSum / (highEnd - highStart + 1);

      // Tiupan angin dominan di frekuensi rendah dibanding suara bicara biasa
      const isWindDominant = lowAvg > midHighAvg * 1.25;
      const rawLevel = isWindDominant ? Math.max(0, (lowAvg - 45) * 1.35) : Math.max(0, (lowAvg - 95) * 0.6);
      const intensity = Math.min(100, Math.round(rawLevel));

      const meterEl = document.getElementById("blow-meter-fill");
      const flameEl = document.getElementById("candle-flame");

      if (meterEl) meterEl.style.width = `${Math.max(4, intensity)}%`;

      if (flameEl) {
        if (intensity > 15) {
          const ratio = intensity / 100;
          const flutter = (Math.random() - 0.5) * 6;
          const leanDeg = 12 + ratio * 28 + flutter;
          const skewDeg = 8 + ratio * 20;
          const scaleX = Math.max(0.65, 1 - ratio * 0.25);
          const scaleY = Math.max(0.52, 1 - ratio * 0.4);

          flameEl.classList.add("blowing");
          flameEl.style.setProperty("--blow-lean", `${leanDeg.toFixed(1)}deg`);
          flameEl.style.setProperty("--blow-skew", `${skewDeg.toFixed(1)}deg`);
          flameEl.style.setProperty("--blow-scale-x", scaleX.toFixed(2));
          flameEl.style.setProperty("--blow-scale-y", scaleY.toFixed(2));
        } else {
          flameEl.classList.remove("blowing");
        }
      }

      if (intensity >= 42) {
        blowDurationMs += dt;
      } else {
        blowDurationMs = Math.max(0, blowDurationMs - dt * 0.65);
      }

      // Padamkan setelah tiupan melewati threshold selama ~220ms
      if (blowDurationMs >= 220) {
        extinguishCandle();
        return;
      }

      micRafId = requestAnimationFrame(detectLoop);
    }
    micRafId = requestAnimationFrame(detectLoop);
  } catch (err) {
    stopMicrophone();
    updateCakeUI();
    showToast("Mikrofon tidak tersedia atau izin ditolak. Klik langsung api lilin untuk meniupnya! 🕯️", 3600);
  }
}

function extinguishCandle() {
  if (!state.candleLit) return;
  state.candleLit = false;
  stopMicrophone();
  updateCakeUI();
  playCelebrationChime();
  triggerConfetti();
}

function relightCandle() {
  state.candleLit = true;
  stopMicrophone();
  updateCakeUI();
  playBellNote(659.25, 0.7, 0.055);
}

function updateCakeUI() {
  const flameEl = document.getElementById("candle-flame");
  const haloEl = document.getElementById("candle-halo");
  const smoke1 = document.getElementById("smoke-1");
  const smoke2 = document.getElementById("smoke-2");
  const smoke3 = document.getElementById("smoke-3");
  const wishReveal = document.getElementById("wish-reveal");
  const controlsLit = document.getElementById("cake-controls-lit");
  const controlsOut = document.getElementById("cake-controls-out");
  const micBtn = document.getElementById("btn-mic-blow");
  const meterWrap = document.getElementById("blow-meter-wrap");

  if (!flameEl) return;

  if (state.candleLit) {
    flameEl.classList.remove("extinguished", "blowing");
    if (haloEl) haloEl.classList.remove("extinguished");
    [smoke1, smoke2, smoke3].forEach(s => s && s.classList.remove("active"));
    if (wishReveal) wishReveal.classList.add("hidden");
    if (controlsLit) controlsLit.classList.remove("hidden");
    if (controlsOut) controlsOut.classList.add("hidden");
    if (micBtn) {
      micBtn.classList.toggle("btn-blow-active", state.micActive);
      micBtn.innerHTML = "<span>💨</span><span>Tiup Lilin ke layar</span>";
    }
    if (meterWrap) meterWrap.classList.toggle("hidden", !state.micActive);
  } else {
    flameEl.classList.add("extinguished");
    flameEl.classList.remove("blowing");
    if (haloEl) haloEl.classList.add("extinguished");
    [smoke1, smoke2, smoke3].forEach((s, idx) => {
      if (!s) return;
      s.classList.remove("active");
      void s.offsetWidth;
      s.style.animationDelay = `${idx * 0.22}s`;
      s.classList.add("active");
    });
    if (wishReveal) wishReveal.classList.remove("hidden");
    if (controlsLit) controlsLit.classList.add("hidden");
    if (controlsOut) controlsOut.classList.remove("hidden");
    if (meterWrap) meterWrap.classList.add("hidden");
  }
}

function triggerConfetti() {
  const canvas = document.getElementById("confetti-canvas");
  if (!canvas) return;
  const rect = canvas.parentElement.getBoundingClientRect();
  canvas.width = rect.width;
  canvas.height = rect.height;
  const ctx = canvas.getContext("2d");

  const colors = ["#58141c", "#d8b068", "#d98b96", "#f5a9b8", "#e8c474", "#9e2a38"];
  const particles = Array.from({ length: 78 }, () => ({
    x: canvas.width / 2 + (Math.random() - 0.5) * 60,
    y: canvas.height * 0.42,
    vx: (Math.random() - 0.5) * 7.5,
    vy: -(Math.random() * 6.5 + 2.5),
    size: Math.random() * 6 + 3.5,
    color: colors[Math.floor(Math.random() * colors.length)],
    rot: Math.random() * 360,
    vrot: (Math.random() - 0.5) * 12,
    life: 1
  }));

  function animateConfetti() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let alive = false;
    particles.forEach(p => {
      if (p.life <= 0) return;
      alive = true;
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.16;
      p.rot += p.vrot;
      p.life -= 0.011;

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rot * Math.PI) / 180);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
      ctx.restore();
    });
    if (alive) requestAnimationFrame(animateConfetti);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  animateConfetti();
}

/**
 * =========================================================
 * 7. ALL 20 SCRAPBOOK PAGES
 * =========================================================
 */
function buildCalendarGrid(specialDay) {
  let cells = "<span></span><span></span>";
  for (let d = 1; d <= 31; d++) {
    if (d === Number(specialDay)) {
      cells += `
        <span class="relative flex items-center justify-center font-bold text-[#f8f4ec] z-10">
          <svg class="absolute w-7 h-7 text-[#8e1b29] -z-10 drop-shadow-sm" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
          </svg>
          ${d}
        </span>`;
    } else {
      cells += `<span class="text-[#4a1820]/80">${d}</span>`;
    }
  }
  return cells;
}

function renderPageHTML(pageIdx, uidPrefix = "p") {
  const P = CONFIG.PHOTOS;
  const p1 = CONFIG.PARTNER_1;
  const p2 = CONFIG.PARTNER_2;
  const numBadge = `<span class="absolute bottom-2.5 ${pageIdx % 2 === 0 ? "left-3.5" : "right-3.5"} text-[10px] font-editorial tracking-widest opacity-45 z-20">${String(pageIdx + 1).padStart(2, "0")}</span>`;

  switch (pageIdx) {
    /* PAGE 1: The day of Anniversary */
    case 0:
      return `
        <div class="w-full h-full paper-polka-cream flex flex-col items-center justify-between p-6 text-center relative">
          <div class="mt-4">
            <p class="font-script text-3xl sm:text-4xl text-[#58141c] leading-none">The day of</p>
          </div>
          <div class="relative w-56 h-44 sm:w-64 sm:h-48 flex items-center justify-center my-2">
            <div class="w-32 h-32 sm:w-36 sm:h-36 -mr-6 -rotate-6 drop-shadow-lg relative">
              <svg viewBox="0 0 100 100" class="w-full h-full">
                <defs>
                  <clipPath id="${uidPrefix}HeartL"><path d="M50 88 C20 68 5 48 5 30 C5 15 17 5 31 5 C40 5 47 10 50 17 C53 10 60 5 69 5 C83 5 95 15 95 30 C95 48 80 68 50 88 Z"/></clipPath>
                </defs>
                <path d="M50 91 C18 70 2 49 2 30 C2 13 15 2 31 2 C40 2 47 7 50 14 C53 7 60 2 69 2 C85 2 98 13 98 30 C98 49 82 70 50 91 Z" fill="#e2dcd4" stroke="#b8a99a" stroke-width="2.5"/>
                ${svgImageTag(P.slide1.cover1, `${uidPrefix}HeartL`)}
              </svg>
            </div>
            <div class="w-32 h-32 sm:w-36 sm:h-36 -ml-4 rotate-6 -mt-8 drop-shadow-xl relative">
              <svg viewBox="0 0 100 100" class="w-full h-full">
                <defs>
                  <clipPath id="${uidPrefix}HeartR"><path d="M50 88 C20 68 5 48 5 30 C5 15 17 5 31 5 C40 5 47 10 50 17 C53 10 60 5 69 5 C83 5 95 15 95 30 C95 48 80 68 50 88 Z"/></clipPath>
                </defs>
                <path d="M50 91 C18 70 2 49 2 30 C2 13 15 2 31 2 C40 2 47 7 50 14 C53 7 60 2 69 2 C85 2 98 13 98 30 C98 49 82 70 50 91 Z" fill="#e2dcd4" stroke="#b8a99a" stroke-width="2.5"/>
                ${svgImageTag(P.slide1.cover2, `${uidPrefix}HeartR`)}
              </svg>
            </div>
          </div>
          <div class="mb-4">
            <h2 class="font-script text-5xl sm:text-6xl text-[#58141c] leading-none">Anniversary</h2>
            <p class="mt-3 text-xs tracking-[0.25em] text-[#58141c]/80 font-editorial border-b border-[#58141c]/35 inline-block pb-0.5">${CONFIG.SPECIAL_DATE}</p>
          </div>
          ${numBadge}
        </div>
      `;

    /* PAGE 2: I love you. */
    case 1:
      return `
        <div class="w-full h-full paper-polka-cream flex flex-col items-center justify-between p-8 text-center relative">
          <div class="text-[#58141c]/50 text-xs tracking-widest uppercase font-editorial mt-2">♥ ♥ ♥</div>
          <div class="my-auto">
            <p class="font-script text-5xl sm:text-6xl text-[#58141c]">I love you.</p>
            <p class="mt-2 font-letter italic text-xs text-[#4a1820]/70">always &amp; in all ways</p>
          </div>
          <div class="mb-3">
            <span class="text-[11px] font-editorial tracking-[0.22em] text-[#58141c]/75 border-b border-[#58141c]/30 pb-0.5">${CONFIG.SPECIAL_DATE}</span>
          </div>
          ${numBadge}
        </div>
      `;

    /* PAGE 3: Pages of us */
    case 2:
      return `
        <div class="w-full h-full paper-maroon-polka text-[#f8f4ec] flex flex-col items-center justify-center p-8 text-center relative overflow-hidden">
          <!-- Crisp White Lace Borders (Top & Bottom, aligned to center spine) -->
          <div class="lace-border-h lace-light lace-join-left absolute top-1 left-0 right-0"></div>
          <div class="lace-border-h lace-light lace-join-left absolute bottom-1 left-0 right-0"></div>

          <!-- Decorative Round Polka Circles & Stars (Top-Left) -->
          <svg class="absolute top-5 left-4 w-16 h-16 pointer-events-none z-10" viewBox="0 0 70 70" fill="none">
            <circle cx="18" cy="18" r="9.5" fill="#ffffff" opacity="0.9"/>
            <circle cx="34" cy="12" r="4.8" fill="#ffffff" opacity="0.95"/>
            <circle cx="12" cy="36" r="4.2" fill="#ffffff" opacity="0.85"/>
            <path d="M44 26 L45.5 30 L49.5 31.5 L45.5 33 L44 37 L42.5 33 L38.5 31.5 L42.5 30 Z" fill="#d8b068" opacity="0.9"/>
          </svg>

          <!-- Decorative Mini Sunflower & Hearts (Top-Right) -->
          <svg class="absolute top-5 right-4 w-14 h-14 pointer-events-none rotate-12 z-10" viewBox="0 0 80 80" fill="none">
            <g transform="translate(44 36)">
              ${[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map(deg => `
                <ellipse cx="0" cy="-16" rx="4.2" ry="9" fill="${deg % 72 === 0 ? "#e8b84b" : "#d89e36"}" transform="rotate(${deg})" />
              `).join("")}
              <circle cx="0" cy="0" r="8.5" fill="#420d14" stroke="#d8b068" stroke-width="1.2"/>
            </g>
            <circle cx="14" cy="18" r="4" fill="#ffffff" opacity="0.92"/>
          </svg>

          <!-- Decorative Round Circles & Heart (Bottom-Left) -->
          <svg class="absolute bottom-5 left-4 w-14 h-14 pointer-events-none z-10" viewBox="0 0 64 64" fill="none">
            <circle cx="20" cy="42" r="8.5" fill="#ffffff" opacity="0.9"/>
            <circle cx="36" cy="48" r="4.5" fill="#ffffff" opacity="0.92"/>
            <path d="M24 30 C19 25 14 27 14 32 C14 36 19 40 24 43 C29 40 34 36 34 32 C34 27 29 25 24 30 Z" fill="#d98b96" opacity="0.75" transform="rotate(-12 24 34)"/>
          </svg>

          <!-- Decorative Round Polka Circles & Sparkles (Bottom-Right) -->
          <svg class="absolute bottom-5 right-4 w-16 h-16 pointer-events-none z-10" viewBox="0 0 70 70" fill="none">
            <circle cx="48" cy="48" r="10" fill="#ffffff" opacity="0.9"/>
            <circle cx="32" cy="54" r="4.8" fill="#ffffff" opacity="0.95"/>
            <circle cx="54" cy="30" r="4" fill="#ffffff" opacity="0.85"/>
            <path d="M24 30 L25.5 34 L29.5 35.5 L25.5 37 L24 41 L22.5 37 L18.5 35.5 L22.5 34 Z" fill="#d8b068" opacity="0.9"/>
          </svg>

          <!-- Inner Dashed Vintage Frame -->
          <div class="w-full max-w-[260px] py-8 px-5 rounded-2xl border border-[#d8b068]/35 bg-[#420d14]/35 backdrop-blur-[1px] shadow-inner relative z-20 flex flex-col items-center">
            <div class="flex items-center gap-2 text-[#d8b068]/90 text-[10px] tracking-[0.25em] uppercase font-editorial mb-3">
              <span>✦</span>
              <span>Year One</span>
              <span>✦</span>
            </div>
            <div class="w-12 h-[1px] bg-[#d8b068]/45 mb-4"></div>
            <h2 class="font-script text-5xl sm:text-6xl text-[#f8f4ec] drop-shadow-sm">Pages of us</h2>
            <p class="mt-3 text-[11px] font-editorial tracking-widest text-[#f8f4ec]/85 uppercase leading-relaxed">
              To ${p2.name},<br/>from ${p1.name}
            </p>
            <div class="w-12 h-[1px] bg-[#d8b068]/45 mt-4"></div>
            <span class="mt-3 text-[#d98b96] text-xs">♥</span>
          </div>
          ${numBadge}
        </div>
      `;

    /* PAGE 4: Vintage Calendar */
    case 3:
      return `
        <div class="w-full h-full paper-cream flex flex-col justify-between relative overflow-hidden">
          <div class="lace-border-h lace-join-right mt-1 relative z-10"></div>

          <!-- Decorative Sunflower (Top-Left) -->
          <svg class="absolute top-4 left-3 w-14 h-14 sm:w-16 sm:h-16 pointer-events-none opacity-90 -rotate-12 z-10 drop-shadow-sm" viewBox="0 0 80 80" fill="none">
            <g transform="translate(40 40)">
              ${[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(deg => `
                <ellipse cx="0" cy="-22" rx="5.2" ry="12" fill="${deg % 60 === 0 ? "#e8b84b" : "#d89e36"}" transform="rotate(${deg})" />
              `).join("")}
              <circle cx="0" cy="0" r="12" fill="#58141c" stroke="#3b0c12" stroke-width="1.5"/>
              <circle cx="-3.5" cy="-3" r="1.3" fill="#d8b068" opacity="0.8"/>
              <circle cx="3.5" cy="-2" r="1.2" fill="#d8b068" opacity="0.7"/>
              <circle cx="0" cy="3.5" r="1.3" fill="#d8b068" opacity="0.8"/>
              <circle cx="-4" cy="3" r="1" fill="#d8b068" opacity="0.6"/>
              <circle cx="4" cy="3.5" r="1" fill="#d8b068" opacity="0.6"/>
            </g>
          </svg>

          <!-- Decorative Hearts & Golden Stars (Top-Right) -->
          <svg class="absolute top-5 right-3.5 w-14 h-14 pointer-events-none z-10" viewBox="0 0 64 64" fill="none">
            <path d="M40 24 C34 18 26 20 26 27 C26 33 34 39 40 43 C46 39 54 33 54 27 C54 20 46 18 40 24 Z" fill="#d98b96" opacity="0.55" transform="rotate(10 40 31)"/>
            <path d="M22 18 C19 15 15 16 15 20 C15 23 19 26 22 28 C25 26 29 23 29 20 C29 16 25 15 22 18 Z" stroke="#8e1b29" stroke-width="1.4" opacity="0.7" transform="rotate(-12 22 22)"/>
            <path d="M14 38 L15.6 42.4 L20 44 L15.6 45.6 L14 50 L12.4 45.6 L8 44 L12.4 42.4 Z" fill="#d8b068" opacity="0.85"/>
            <path d="M50 8 L51 11 L54 12 L51 13 L50 16 L49 13 L46 12 L49 11 Z" fill="#d8b068" opacity="0.85"/>
          </svg>

          <!-- Decorative Mini Sunflower & Sparkles (Bottom-Right) -->
          <svg class="absolute bottom-5 right-3 w-12 h-12 sm:w-14 sm:h-14 pointer-events-none opacity-85 rotate-12 z-10 drop-shadow-sm" viewBox="0 0 80 80" fill="none">
            <g transform="translate(40 40)">
              ${[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map(deg => `
                <ellipse cx="0" cy="-19" rx="4.8" ry="10.5" fill="${deg % 72 === 0 ? "#e8b84b" : "#d89e36"}" transform="rotate(${deg})" />
              `).join("")}
              <circle cx="0" cy="0" r="10.5" fill="#58141c" stroke="#3b0c12" stroke-width="1.4"/>
              <circle cx="-2.5" cy="-2.5" r="1.2" fill="#d8b068" opacity="0.8"/>
              <circle cx="3" cy="1.5" r="1.1" fill="#d8b068" opacity="0.7"/>
            </g>
          </svg>

          <!-- Decorative Love & Star Accent (Bottom-Left) -->
          <svg class="absolute bottom-6 left-4 w-12 h-12 pointer-events-none z-10" viewBox="0 0 60 60" fill="none">
            <path d="M24 38 C16 32 11 26 11 20 C11 15 15 12 19 12 C21.5 12 23.2 13.5 24 15.5 C24.8 13.5 26.5 12 29 12 C33 12 37 15 37 20 C37 26 32 32 24 38 Z" fill="#d98b96" opacity="0.45" transform="rotate(-14 24 25)"/>
            <path d="M44 18 L45.5 22.5 L50 24 L45.5 25.5 L44 30 L42.5 25.5 L38 24 L42.5 22.5 Z" fill="#d8b068" opacity="0.85"/>
            <circle cx="14" cy="44" r="1.8" fill="#d8b068" opacity="0.7"/>
          </svg>

          <div class="px-6 sm:px-8 py-2 flex-1 flex flex-col justify-center relative z-20">
            <div class="flex items-center justify-center gap-2 mb-4">
              <span class="text-[#d8b068] text-sm">✦</span>
              <h2 class="font-script text-5xl text-[#58141c] text-center">${CONFIG.CALENDAR_MONTH}</h2>
              <span class="text-[#d8b068] text-sm">✦</span>
            </div>
            <div class="grid grid-cols-7 gap-y-2.5 text-center text-xs sm:text-sm font-editorial">
              <span class="text-[10px] font-bold text-[#58141c]/50">S</span>
              <span class="text-[10px] font-bold text-[#58141c]/50">M</span>
              <span class="text-[10px] font-bold text-[#58141c]/50">T</span>
              <span class="text-[10px] font-bold text-[#58141c]/50">W</span>
              <span class="text-[10px] font-bold text-[#58141c]/50">T</span>
              <span class="text-[10px] font-bold text-[#58141c]/50">F</span>
              <span class="text-[10px] font-bold text-[#58141c]/50">S</span>
              ${buildCalendarGrid(CONFIG.CALENDAR_DAY)}
            </div>
            <p class="mt-5 text-center text-[11px] font-letter italic text-[#58141c] underline decoration-[#d98b96]">Today is our special day ♥</p>
          </div>
          <div class="lace-border-h lace-join-right mb-1 relative z-10"></div>
          ${numBadge}
        </div>
      `;

    /* PAGE 5: Deep Maroon 1st Chapter */
    case 4:
      return `
        <div class="w-full h-full paper-maroon text-[#f8f4ec] flex flex-col items-center justify-center p-6 relative overflow-hidden">
          <!-- Soft Center Floral/Petal Glow -->
          <svg class="absolute w-72 h-72 text-[#d98b96]/20 pointer-events-none" viewBox="0 0 200 200" fill="currentColor">
            <circle cx="100" cy="100" r="68" opacity="0.35"/>
            <path d="M100 22 C132 22 162 48 164 84 C166 122 138 164 100 174 C62 164 34 122 36 84 C38 48 68 22 100 22 Z" opacity="0.5"/>
            <path d="M100 42 C122 42 142 62 142 88 C142 115 122 142 100 148 C78 142 58 115 58 88 C58 62 78 42 100 42 Z" opacity="0.65"/>
            <circle cx="100" cy="92" r="24" opacity="0.8"/>
          </svg>

          <!-- Decorative Coquette Ribbon & Golden Stars (Top-Left) -->
          <svg class="absolute top-4 left-4 w-16 h-16 pointer-events-none -rotate-12 z-10 opacity-90" viewBox="0 0 64 64" fill="none">
            <path d="M32 26 C21 14 9 18 13 27 C16 33 27 30 32 26 Z" fill="#d98b96" fill-opacity="0.32" stroke="#f8f4ec" stroke-width="1.5"/>
            <path d="M32 26 C43 14 55 18 51 27 C48 33 37 30 32 26 Z" fill="#d98b96" fill-opacity="0.32" stroke="#f8f4ec" stroke-width="1.5"/>
            <path d="M31 27 C27 37 22 45 18 51" stroke="#f8f4ec" stroke-width="1.5" stroke-linecap="round"/>
            <path d="M33 27 C37 37 42 45 46 51" stroke="#f8f4ec" stroke-width="1.5" stroke-linecap="round"/>
            <circle cx="32" cy="26" r="2.5" fill="#d8b068"/>
            <path d="M52 10 L53.4 13.6 L57 15 L53.4 16.4 L52 20 L50.6 16.4 L47 15 L50.6 13.6 Z" fill="#d8b068"/>
          </svg>

          <!-- Golden Stars Accent (Top-Right) -->
          <svg class="absolute top-5 right-5 w-14 h-14 pointer-events-none z-10 opacity-90" viewBox="0 0 64 64" fill="none">
            <path d="M38 14 L40.2 20.8 L47 23 L40.2 25.2 L38 32 L35.8 25.2 L29 23 L35.8 20.8 Z" fill="#d8b068"/>
            <path d="M18 32 L19.5 36.5 L24 38 L19.5 39.5 L18 44 L16.5 39.5 L12 38 L16.5 36.5 Z" fill="#d8b068" opacity="0.8"/>
            <circle cx="48" cy="40" r="1.8" fill="#d8b068" opacity="0.75"/>
          </svg>

          <!-- Golden Stars Accent (Bottom-Left) -->
          <svg class="absolute bottom-6 left-5 w-14 h-14 pointer-events-none z-10 opacity-90" viewBox="0 0 64 64" fill="none">
            <path d="M22 30 L24.2 36.8 L31 39 L24.2 41.2 L22 48 L19.8 41.2 L13 39 L19.8 36.8 Z" fill="#d8b068"/>
            <path d="M42 20 L43.3 23.7 L47 25 L43.3 26.3 L42 30 L40.7 26.3 L37 25 L40.7 23.7 Z" fill="#d8b068" opacity="0.8"/>
            <circle cx="14" cy="20" r="1.6" fill="#d8b068" opacity="0.7"/>
          </svg>

          <!-- Decorative Coquette Ribbon & Golden Stars (Bottom-Right) -->
          <svg class="absolute bottom-4 right-4 w-16 h-16 pointer-events-none rotate-12 z-10 opacity-90" viewBox="0 0 64 64" fill="none">
            <path d="M32 26 C21 14 9 18 13 27 C16 33 27 30 32 26 Z" fill="#d98b96" fill-opacity="0.32" stroke="#f8f4ec" stroke-width="1.5"/>
            <path d="M32 26 C43 14 55 18 51 27 C48 33 37 30 32 26 Z" fill="#d98b96" fill-opacity="0.32" stroke="#f8f4ec" stroke-width="1.5"/>
            <path d="M31 27 C27 37 22 45 18 51" stroke="#f8f4ec" stroke-width="1.5" stroke-linecap="round"/>
            <path d="M33 27 C37 37 42 45 46 51" stroke="#f8f4ec" stroke-width="1.5" stroke-linecap="round"/>
            <circle cx="32" cy="26" r="2.5" fill="#d8b068"/>
            <path d="M12 14 L13.4 17.6 L17 19 L13.4 20.4 L12 24 L10.6 20.4 L7 19 L10.6 17.6 Z" fill="#d8b068"/>
          </svg>

          <!-- Subtle Center-Flanking Golden Sparkles -->
          <span class="absolute left-10 top-1/2 -translate-y-8 text-[#d8b068]/80 text-sm pointer-events-none z-10">✦</span>
          <span class="absolute right-10 top-1/2 translate-y-6 text-[#d8b068]/80 text-sm pointer-events-none z-10">✦</span>

          <p class="font-script text-2xl sm:text-3xl text-[#f8f4ec]/90 z-10 -mb-2">it's our</p>
          <span class="font-script text-8xl sm:text-9xl text-[#f8f4ec] drop-shadow-md z-10">${CONFIG.CHAPTER_LABEL}</span>
          <p class="font-script text-3xl sm:text-4xl text-[#f8f4ec]/90 z-10 -mt-2">Chapter</p>
          ${numBadge}
        </div>
      `;

    /* PAGE 6: How we met for the 1st time */
    case 5:
      return `
        <div class="w-full h-full paper-cream p-5 flex flex-col justify-between relative">
          <div class="relative h-28 w-full">
            <svg class="w-full h-full" viewBox="0 0 300 100" fill="none">
              <path d="M25 25 L55 70 L110 22 L145 78 L195 34 L255 24 L270 68" stroke="#58141c" stroke-width="1.5" stroke-dasharray="4 4" opacity="0.6"/>
              <circle cx="25" cy="25" r="3" fill="#58141c"/>
              <circle cx="55" cy="70" r="3" fill="#58141c"/>
              <circle cx="110" cy="22" r="3" fill="#58141c"/>
              <circle cx="145" cy="78" r="3" fill="#58141c"/>
              <circle cx="195" cy="34" r="3" fill="#58141c"/>
              <circle cx="255" cy="24" r="3" fill="#58141c"/>
              <circle cx="270" cy="68" r="3" fill="#58141c"/>
            </svg>
            <span class="absolute top-1 left-2 font-editorial italic text-sm font-semibold">How</span>
            <span class="absolute bottom-3 left-10 font-editorial italic text-sm">we</span>
            <span class="absolute top-0 left-24 font-editorial italic text-sm font-semibold">met</span>
            <span class="absolute bottom-1 left-[44%] font-editorial italic text-sm">for</span>
            <span class="absolute top-4 right-20 font-editorial italic text-sm">the</span>
            <span class="absolute top-1 right-6 font-editorial italic text-sm font-semibold text-[#8e1b29]">1st</span>
            <span class="absolute bottom-2 right-3 font-editorial italic text-sm">time</span>
          </div>
          <div class="grid grid-cols-2 gap-3 items-center flex-1 mt-1">
            <div class="space-y-2 bg-white/80 p-2.5 rounded-xl border border-[#58141c]/15 shadow-sm text-[10px]">
              <div class="bg-[#e8e3dc] text-[#4a1820] px-2.5 py-1.5 rounded-2xl rounded-bl-sm w-fit max-w-[90%]">Hai, boleh kenalan? 😊</div>
              <div class="bg-[#58141c] text-[#f8f4ec] px-2.5 py-1.5 rounded-2xl rounded-br-sm ml-auto w-fit max-w-[92%]">Boleh banget! Kok baru chat sekarang?</div>
              <div class="bg-[#e8e3dc] text-[#4a1820] px-2.5 py-1.5 rounded-2xl rounded-bl-sm w-fit max-w-[90%]">Deg-degan soalnya haha ✨</div>
              <p class="text-[9px] text-center text-[#58141c]/60 pt-1 font-letter italic">and that's how it began...</p>
            </div>
            <div class="polaroid rotate-3 relative">
              <div class="washi-tape -top-2 left-1/2 -translate-x-1/2 -rotate-3"></div>
              <div class="aspect-[4/5] overflow-hidden rounded-sm">${imgTag(P.slide6.met, "First Meet")}</div>
              <p class="text-[10px] font-script text-center text-[#58141c] mt-1">our first photo</p>
            </div>
          </div>
          ${numBadge}
        </div>
      `;

    /* PAGE 7: Partner 1 Bio */
    case 6:
      return `
        <div class="w-full h-full paper-cream p-5 flex flex-col justify-between relative overflow-hidden">
          <div class="flex items-baseline justify-between border-b border-[#58141c]/20 pb-1.5">
            <h2 class="font-script text-3xl sm:text-4xl text-[#58141c]">${p1.name}</h2>
            <span class="text-[10px] font-editorial tracking-widest text-[#58141c]/70">${p1.birthDate}</span>
          </div>
          <div class="grid grid-cols-12 gap-2 my-2 text-[10px] leading-snug">
            <div class="col-span-6">
              <p class="font-bold text-[#58141c] uppercase tracking-wider text-[9px]">Hobbies</p>
              <p class="text-[#4a1820]/80">${p1.hobbies}</p>
            </div>
            <div class="col-span-6 text-right">
              <p class="font-bold text-[#58141c] uppercase tracking-wider text-[9px]">Favorites</p>
              <p class="text-[#4a1820]/80">${p1.favorites}</p>
            </div>
          </div>
          <div class="relative flex-1 flex items-center justify-center my-1">
            <svg class="absolute -left-2 top-3 w-16 h-16 text-[#8e1b29]/80" viewBox="0 0 100 100" fill="currentColor"><polygon points="50,5 63,36 96,38 70,60 79,93 50,74 21,93 30,60 4,38 37,36"/></svg>
            <svg class="absolute right-0 bottom-3 w-14 h-14 text-[#b8a28c]/75" viewBox="0 0 100 100" fill="currentColor"><polygon points="50,5 63,36 96,38 70,60 79,93 50,74 21,93 30,60 4,38 37,36"/></svg>
            <div class="w-40 h-48 sm:w-44 sm:h-52 rounded-xl overflow-hidden shadow-lg border-4 border-white relative z-10 -rotate-2">${imgTag(P.slide7.him, p1.name)}</div>
            <span class="absolute top-2 right-2 bg-[#58141c] text-[#f8f4ec] text-[10px] px-2.5 py-0.5 rounded-full font-editorial italic z-20 shadow">${p1.zodiac}</span>
          </div>
          <p class="text-[10px] text-center font-letter italic text-[#58141c]/80">"${p1.quote}"</p>
          <!-- Left Half of Center Spine Heart (Joins seamlessly with Slide 8) -->
          <svg class="hidden md:block absolute right-0 top-1/2 -translate-y-1/2 w-[105px] h-[192px] text-[#8e1b29] pointer-events-none z-30 drop-shadow-md" viewBox="0 0 24 44" preserveAspectRatio="xMaxYMid meet" fill="currentColor">
            <path d="M24 42 C8 31 1 21 1 12 C1 5.5 6.5 1 13 1 C18 1 21.8 4 24 8 Z"/>
          </svg>
          ${numBadge}
        </div>
      `;

    /* PAGE 8: Partner 2 Bio */
    case 7:
      return `
        <div class="w-full h-full paper-cream p-5 flex flex-col justify-between relative overflow-hidden">
          <div class="flex items-baseline justify-between border-b border-[#58141c]/20 pb-1.5">
            <span class="text-[10px] font-editorial tracking-widest text-[#58141c]/70">${p2.birthDate}</span>
            <h2 class="font-script text-3xl sm:text-4xl text-[#58141c]">${p2.name}</h2>
          </div>
          <div class="grid grid-cols-12 gap-2 my-2 text-[10px] leading-snug">
            <div class="col-span-6">
              <p class="font-bold text-[#58141c] uppercase tracking-wider text-[9px]">Favorites</p>
              <p class="text-[#4a1820]/80">${p2.favorites}</p>
            </div>
            <div class="col-span-6 text-right">
              <p class="font-bold text-[#58141c] uppercase tracking-wider text-[9px]">Hobbies</p>
              <p class="text-[#4a1820]/80">${p2.hobbies}</p>
            </div>
          </div>
          <div class="relative flex-1 flex items-center justify-center my-1">
            <svg class="absolute left-1 bottom-4 w-14 h-14 text-[#b8a28c]/75" viewBox="0 0 100 100" fill="currentColor"><polygon points="50,5 63,36 96,38 70,60 79,93 50,74 21,93 30,60 4,38 37,36"/></svg>
            <svg class="absolute -right-1 top-3 w-16 h-16 text-[#8e1b29]/80" viewBox="0 0 100 100" fill="currentColor"><polygon points="50,5 63,36 96,38 70,60 79,93 50,74 21,93 30,60 4,38 37,36"/></svg>
            <div class="w-40 h-48 sm:w-44 sm:h-52 rounded-xl overflow-hidden shadow-lg border-4 border-white relative z-10 rotate-2">${imgTag(P.slide8.her, p2.name)}</div>
            <span class="absolute top-2 left-2 bg-[#58141c] text-[#f8f4ec] text-[10px] px-2.5 py-0.5 rounded-full font-editorial italic z-20 shadow">${p2.zodiac}</span>
          </div>
          <p class="text-[10px] text-center font-letter italic text-[#58141c]/80">"${p2.quote}"</p>
          <!-- Right Half of Center Spine Heart (Joins seamlessly with Slide 7) -->
          <svg class="hidden md:block absolute left-0 top-1/2 -translate-y-1/2 w-[105px] h-[192px] text-[#8e1b29] pointer-events-none z-30 drop-shadow-md" viewBox="24 0 24 44" preserveAspectRatio="xMinYMid meet" fill="currentColor">
            <path d="M24 8 C26.2 4 30 1 35 1 C41.5 1 47 5.5 47 12 C47 21 40 31 24 42 Z"/>
          </svg>
          ${numBadge}
        </div>
      `;

    /* PAGE 9: Vertical 3-Photo Filmstrip + Lace + Plaid */
    case 8:
      return `
        <div class="w-full h-full paper-cream flex relative">
          <div class="flex-1 p-3.5 flex flex-col gap-2.5 justify-between">
            <div class="flex-1 rounded-lg overflow-hidden shadow-md border-2 border-white">${imgTag(P.slide9.strip1, "Moment 1")}</div>
            <div class="flex-1 rounded-lg overflow-hidden shadow-md border-2 border-white">${imgTag(P.slide9.strip2, "Moment 2")}</div>
            <div class="flex-1 rounded-lg overflow-hidden shadow-md border-2 border-white">${imgTag(P.slide9.strip3, "Moment 3")}</div>
          </div>
          <div class="lace-border-v shrink-0"></div>
          <div class="w-7 sm:w-9 gingham-strip shrink-0"></div>
          ${numBadge}
        </div>
      `;

    /* PAGE 10: Deep Maroon Anniversary Love Letter */
    case 9:
      return `
        <div class="w-full h-full paper-maroon text-[#f8f4ec] p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden">
          <div class="my-auto pt-4 sm:pt-6 space-y-3.5 z-10">
            <p class="font-letter italic text-xs sm:text-sm text-[#f8f4ec]/85 leading-relaxed">
              Another <span class="underline decoration-[#d98b96]">year</span>, another <span class="underline decoration-[#d98b96]">chapter</span>,<br/>
              another <span class="underline decoration-[#d98b96]">reason</span> to celebrate.
            </p>
            <h2 class="font-script text-4xl sm:text-5xl text-[#f8f4ec] pt-1">Happy Anniversary!</h2>
            <p class="font-letter text-xs sm:text-[13px] leading-relaxed text-[#f8f4ec]/90">
              May this journey continue to be filled with growth, laughter, meaningful moments, and endless happiness. Thank you for being my safe place, my favorite story, and my home. Here's to everything we've shared and everything still to come.
            </p>

            
            <!-- Die-Cut White Sticker: Hugging Couple (Below Text, Right-Aligned) -->
            <div class="flex justify-end pt-1 pointer-events-none">
              <svg class="w-28 h-28 sm:w-32 sm:h-32 overflow-visible" style="filter: drop-shadow(0 4px 8px rgba(25, 5, 10, 0.38));" viewBox="-8 -8 136 138" fill="none">
                <!-- Die-Cut White Sticker Backing Layer -->
                <g stroke="#ffffff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" fill="#ffffff">
                  <!-- Hearts Die-Cut Halo -->
                  <path d="M62 8 C58.5 3.5 52 5 52 10 C52 14 58.5 18.5 62 21 C65.5 18.5 72 14 72 10 C72 5 65.5 3.5 62 8 Z"/>
                  <path d="M52 24 C48 19 40.5 21 40.5 26.5 C40.5 31 48 36 52 39 C56 36 63.5 31 63.5 26.5 C63.5 21 56 19 52 24 Z"/>
                  <!-- Left Character Tuft + Body Die-Cut Halo -->
                  <path d="M25 48 C18 41 18 35 24 39 C25 34 29 37 29 45"/>
                  <path d="M10 118 L18 90 C10 81 10 61 20 51 C30 41 48 42 57 54 C64 64 63 82 54 91 L61 118 Z"/>
                  <!-- Right Character Body Die-Cut Halo -->
                  <path d="M54 118 L55 86 C52 75 53 49 69 40 C85 32 105 37 112 52 C119 66 114 87 104 95 L107 118 Z"/>
                </g>

                <!-- Two Stacked Crimson Hearts Above -->
                <path d="M62 8 C58.5 3.5 52 5 52 10 C52 14 58.5 18.5 62 21 C65.5 18.5 72 14 72 10 C72 5 65.5 3.5 62 8 Z" fill="#c41e3a" stroke="#1e181a" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M52 24 C48 19 40.5 21 40.5 26.5 C40.5 31 48 36 52 39 C56 36 63.5 31 63.5 26.5 C63.5 21 56 19 52 24 Z" fill="#a81228" stroke="#1e181a" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>

                <!-- Right Character (Taller, Plain Round Head, Hugging from Right) -->
                <path d="M54 118 L55 86 C52 75 53 49 69 40 C85 32 105 37 112 52 C119 66 114 87 104 95 L107 118 Z" fill="#ffffff"/>
                <path d="M54 118 L55 86 C52 75 53 49 69 40 C85 32 105 37 112 52 C119 66 114 87 104 95 L107 118" stroke="#1e181a" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
                <!-- Right Character Closed Happy Eyes (^ ^) & Sweet Smile -->
                <path d="M69 54 Q75 46 81 53" stroke="#1e181a" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M89 52 Q95 45 101 52" stroke="#1e181a" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M79 60 Q85 66 91 60" stroke="#1e181a" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
                <!-- Right Character Soft Pink Blush -->
                <ellipse cx="64" cy="60" rx="5.5" ry="4.5" fill="#f4a6b8" opacity="0.82"/>
                <ellipse cx="99" cy="66" rx="5.5" ry="4.5" fill="#f4a6b8" opacity="0.82"/>

                <!-- Left Character (Slightly Shorter, Round Head + Tuft of Hair) -->
                <path d="M10 118 L18 90 C10 81 10 61 20 51 C30 41 48 42 57 54 C64 64 63 82 54 91 L61 118 Z" fill="#ffffff"/>
                <!-- Cute Hair Tuft Tilted Up-Left -->
                <path d="M25 48 C18 41 18 35 24 39 C25 34 29 37 29 45" fill="#ffffff" stroke="#1e181a" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M10 118 L18 90 C10 81 10 61 20 51 C30 41 48 42 57 54 C64 64 63 82 54 91 L61 118" stroke="#1e181a" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
                <!-- Left Character Big Shiny Black Eyes with Catchlight -->
                <circle cx="30" cy="62" r="4.6" fill="#1e181a"/>
                <circle cx="28.4" cy="60.2" r="1.5" fill="#ffffff"/>
                <circle cx="44" cy="63" r="4.6" fill="#1e181a"/>
                <circle cx="42.4" cy="61.2" r="1.5" fill="#ffffff"/>
                <!-- Left Character Thin Curved Smile -->
                <path d="M31 72 Q36.5 77 42 72" stroke="#1e181a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
                <!-- Left Character Soft Pink Blush -->
                <ellipse cx="20" cy="70" rx="5" ry="4.2" fill="#f4a6b8" opacity="0.84"/>
                <ellipse cx="49" cy="72" rx="5" ry="4.2" fill="#f4a6b8" opacity="0.84"/>
                <!-- Left Character Folded Hands in Front -->
                <path d="M19 111 Q27 97 32 109" stroke="#1e181a" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M37 109 Q42 97 50 111" stroke="#1e181a" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>

                <!-- Right Character's Left Arm Hugging Waist -->
                <path d="M68 82 C61 85 54 86 48 87 C41 88 40 95 47 97 C53 98 61 95 69 91" fill="#ffffff" stroke="#1e181a" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </div>
          </div>
          <svg class="absolute bottom-0 left-0 w-full h-10 text-[#f8f4ec]" viewBox="0 0 400 40" preserveAspectRatio="none" fill="currentColor">
            <path d="M0,40 L0,24 Q25,14 55,22 T120,18 T190,26 T265,12 T335,24 T400,15 L400,40 Z"/>
          </svg>
          ${numBadge}
        </div>
      `;

    /* PAGE 11: Simple Story Horizontal Mini-Timeline + Scrapbook Stamp & Washi Tape */
    case 10:
      return `
        <div class="w-full h-full paper-cream p-7 flex flex-col items-center justify-center text-center relative overflow-hidden">
          <!-- Top-Left Washi Tape Strip -->
          <div class="absolute -top-1 left-5 w-16 h-5 bg-[#d98b96]/45 border-x border-dashed border-[#58141c]/25 -rotate-12 pointer-events-none z-10 shadow-sm"></div>

          <!-- Top-Right Vintage Postage Stamp ("OUR STORY") -->
          <svg class="absolute top-4 right-4 w-16 h-16 pointer-events-none rotate-6 z-10 drop-shadow-sm opacity-90" viewBox="0 0 70 70" fill="none">
            <rect x="6" y="6" width="58" height="58" rx="3" fill="#fffaf4" stroke="#58141c" stroke-width="1.3" stroke-dasharray="3 2.5"/>
            <rect x="11" y="11" width="48" height="48" fill="#f2eadc" stroke="#d98b96" stroke-width="1"/>
            <path d="M35 28 C31.5 23.5 25 25 25 30 C25 34.5 31.5 39 35 42 C38.5 39 45 34.5 45 30 C45 25 38.5 23.5 35 28 Z" fill="#8e1b29" opacity="0.85"/>
            <text x="35" y="53" text-anchor="middle" font-size="6.5" fill="#58141c" font-family="serif" letter-spacing="1.2">CHAPTER 01</text>
            <!-- Postmark Wavy Lines -->
            <path d="M2 22 Q10 18 18 22 T34 22" stroke="#58141c" stroke-width="1" opacity="0.45"/>
            <path d="M2 27 Q10 23 18 27 T34 27" stroke="#58141c" stroke-width="1" opacity="0.45"/>
          </svg>

          <!-- Bottom-Left Paper Airplane & Dotted Trail -->
          <svg class="absolute bottom-5 left-4 w-20 h-16 pointer-events-none z-10 opacity-85" viewBox="0 0 90 70" fill="none">
            <path d="M8 58 Q26 54 38 42 T62 24" stroke="#58141c" stroke-width="1.3" stroke-dasharray="3 3" opacity="0.5"/>
            <path d="M62 22 L80 12 L71 31 L66 25 Z" fill="#d98b96" stroke="#58141c" stroke-width="1.3" stroke-linejoin="round"/>
            <path d="M80 12 L66 25 L67 32" stroke="#58141c" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>

          <!-- Bottom-Right Washi Tape & Gold Sparkle -->
          <div class="absolute bottom-5 -right-2 w-16 h-5 bg-[#d8b068]/45 border-x border-dashed border-[#58141c]/25 -rotate-12 pointer-events-none z-10 shadow-sm"></div>
          <span class="absolute bottom-14 right-7 text-[#d8b068] text-sm pointer-events-none z-10">✦</span>

          <div class="space-y-4 max-w-xs relative z-20">
            <div class="flex items-center justify-center gap-2 font-letter text-xs sm:text-sm text-[#4a1820]">
              <span>You and me</span>
              <div class="w-10 h-10 rounded-full overflow-hidden border-2 border-[#58141c]/40 shadow-sm shrink-0">${imgTag(P.slide11.timelineUs, "Us")}</div>
            </div>
            <p class="font-letter italic text-xs sm:text-sm text-[#58141c]/85">started from a very simple story</p>
            <div class="flex items-center justify-center gap-2 py-1">
              <div class="w-12 h-12 rounded-full overflow-hidden border-2 border-[#58141c]/40 shadow">${imgTag(P.slide11.timelinePartner1, p1.name)}</div>
              <span class="font-editorial text-lg text-[#58141c]">+</span>
              <div class="w-12 h-12 rounded-full overflow-hidden border-2 border-[#58141c]/40 shadow">${imgTag(P.slide11.timelinePartner2, p2.name)}</div>
              <span class="font-editorial text-lg text-[#58141c]">=</span>
              <div class="w-12 h-12 rounded-full overflow-hidden border-2 border-[#8e1b29] shadow">${imgTag(P.slide11.timelineLove, "Love")}</div>
            </div>
            <p class="font-letter text-xs sm:text-sm text-[#4a1820] leading-relaxed">
              ...and now <span class="font-editorial font-bold text-[#58141c]">"us"</span> became my favorite thing ever.
            </p>
          </div>
          ${numBadge}
        </div>
      `;

    /* PAGE 12: Our First Date — 2 Photostrips inside Translucent Plastic Pouch + Date Night Doodles */
    case 11:
      return `
        <div class="w-full h-full paper-maroon text-[#f8f4ec] p-5 sm:p-6 flex items-center justify-center relative overflow-hidden">
          <!-- Top-Left Retro Camera Doodle -->
          <svg class="absolute top-3.5 left-3.5 w-14 h-14 pointer-events-none -rotate-12 z-10 opacity-90" viewBox="0 0 64 64" fill="none">
            <rect x="10" y="20" width="44" height="30" rx="5" fill="#f8f4ec" fill-opacity="0.16" stroke="#f8f4ec" stroke-width="1.8"/>
            <path d="M22 20 L25 14 L39 14 L42 20" stroke="#f8f4ec" stroke-width="1.8" stroke-linejoin="round"/>
            <circle cx="32" cy="35" r="8" stroke="#d8b068" stroke-width="1.8"/>
            <circle cx="32" cy="35" r="3" fill="#d8b068" opacity="0.8"/>
            <circle cx="46" cy="26" r="1.8" fill="#d98b96"/>
            <path d="M12 10 L13.2 13.2 L16.5 14.5 L13.2 15.8 L12 19 L10.8 15.8 L7.5 14.5 L10.8 13.2 Z" fill="#d8b068"/>
          </svg>

          <!-- Top-Right Sparkles & Mini Heart -->
          <svg class="absolute top-4 right-4 w-12 h-12 pointer-events-none z-10 opacity-85" viewBox="0 0 56 56" fill="none">
            <path d="M36 16 C33 12 27 13.5 27 18 C27 22 33 26 36 28.5 C39 26 45 22 45 18 C45 13.5 39 12 36 16 Z" fill="#d98b96" opacity="0.8" transform="rotate(14 36 20)"/>
            <path d="M16 30 L17.4 33.6 L21 35 L17.4 36.4 L16 40 L14.6 36.4 L11 35 L14.6 33.6 Z" fill="#d8b068"/>
          </svg>

          <!-- Bottom-Left Vintage Date Ticket Stub -->
          <svg class="absolute bottom-3.5 left-3.5 w-16 h-12 pointer-events-none -rotate-12 z-10 opacity-90 drop-shadow" viewBox="0 0 76 48" fill="none">
            <path d="M6 8 H70 V18 A4 4 0 0 0 70 30 V40 H6 V30 A4 4 0 0 0 6 18 Z" fill="#f8f4ec" stroke="#d8b068" stroke-width="1.4"/>
            <line x1="22" y1="10" x2="22" y2="38" stroke="#58141c" stroke-width="1" stroke-dasharray="2.5 2" opacity="0.45"/>
            <text x="46" y="23" text-anchor="middle" font-size="7" font-weight="bold" fill="#58141c" font-family="serif" letter-spacing="0.8">FIRST DATE</text>
            <text x="46" y="33" text-anchor="middle" font-size="6" fill="#8e1b29" font-family="sans-serif">ADMIT TWO ♥</text>
          </svg>

          <!-- Bottom-Right Double Sparkles -->
          <svg class="absolute bottom-5 right-4 w-12 h-12 pointer-events-none z-10 opacity-85" viewBox="0 0 56 56" fill="none">
            <path d="M36 26 L37.8 31.2 L43 33 L37.8 34.8 L36 40 L34.2 34.8 L29 33 L34.2 31.2 Z" fill="#d8b068"/>
            <path d="M18 36 L19 39 L22 40 L19 41 L18 44 L17 41 L14 40 L17 39 Z" fill="#f8f4ec" opacity="0.8"/>
          </svg>

          <div class="w-full max-w-[260px] rounded-xl overflow-hidden shadow-2xl border border-white/25 bg-[#f8f4ec]/10 relative z-20">
            <!-- White Paper Barcode Header -->
            <div class="bg-[#f8f4ec] px-4 py-2.5 text-center border-b border-[#58141c]/15">
              <div class="mx-auto w-24 h-4 mb-1 opacity-70" style="background: repeating-linear-gradient(90deg, #4a1820 0px, #4a1820 1.5px, transparent 1.5px, transparent 3.5px, #4a1820 3.5px, #4a1820 4.5px, transparent 4.5px, transparent 7px);"></div>
              <p class="font-script text-2xl sm:text-3xl text-[#58141c] leading-none">Our first date</p>
            </div>

            <!-- Translucent Plastic Pouch Holding Two 3-Frame Photostrips -->
            <div class="plastic-pouch p-3.5 sm:p-4 flex items-center justify-center gap-3 relative">
              <div class="bg-[#fffdf9] p-1.5 pb-3 shadow-lg -rotate-3 w-[46%] flex flex-col gap-1.5">
                <div class="aspect-[4/3] overflow-hidden">${imgTag(P.slide12.booth1, "First Date 1")}</div>
                <div class="aspect-[4/3] overflow-hidden">${imgTag(P.slide12.booth2, "First Date 2")}</div>
                <div class="aspect-[4/3] overflow-hidden">${imgTag(P.slide12.booth3, "First Date 3")}</div>
                <span class="text-[8px] font-editorial text-center text-[#58141c]/60 tracking-widest">${CONFIG.SPECIAL_DATE}</span>
              </div>
              <div class="bg-[#fffdf9] p-1.5 pb-3 shadow-lg rotate-3 w-[46%] flex flex-col gap-1.5">
                <div class="aspect-[4/3] overflow-hidden">${imgTag(P.slide12.booth4, "First Date 4")}</div>
                <div class="aspect-[4/3] overflow-hidden">${imgTag(P.slide12.booth5, "First Date 5")}</div>
                <div class="aspect-[4/3] overflow-hidden">${imgTag(P.slide12.booth6, "First Date 6")}</div>
                <span class="text-[8px] font-editorial text-center text-[#58141c]/60 tracking-widest">you &amp; me ♡</span>
              </div>
            </div>
          </div>
          ${numBadge}
        </div>
      `;

    /* PAGE 13: Stacked LOVE + Cursive Overlay + 2 Tilted Polaroids */
    case 12:
      return `
        <div class="w-full h-full paper-maroon text-[#f8f4ec] p-4 sm:p-5 flex flex-col items-center justify-center relative overflow-hidden">
          <!-- Top-Left Circular Wax Seal / Love Stamp -->
          <svg class="absolute top-4 left-4 w-14 h-14 pointer-events-none -rotate-12 z-10 opacity-80" viewBox="0 0 64 64" fill="none">
            <circle cx="32" cy="32" r="24" stroke="#d8b068" stroke-width="1.3" stroke-dasharray="3 2.5"/>
            <circle cx="32" cy="32" r="18" stroke="#f8f4ec" stroke-width="0.9" opacity="0.5"/>
            <path d="M32 25 C29.5 21.5 24 23 24 27 C24 30.5 29.5 34.5 32 37 C34.5 34.5 40 30.5 40 27 C40 23 34.5 21.5 32 25 Z" fill="#d98b96" opacity="0.85"/>
            <text x="32" y="45" text-anchor="middle" font-size="5.5" fill="#d8b068" font-family="serif" letter-spacing="1.2">FOREVER</text>
          </svg>

          <!-- Bottom-Right Dried Rosebud Sprig & Sparkles -->
          <svg class="absolute bottom-4 right-4 w-16 h-16 pointer-events-none z-10 opacity-85" viewBox="0 0 70 70" fill="none">
            <path d="M18 56 Q32 42 46 22" stroke="#9eb88c" stroke-width="1.6" stroke-linecap="round"/>
            <ellipse cx="28" cy="44" rx="5.5" ry="2.6" fill="#9eb88c" opacity="0.7" transform="rotate(-35 28 44)"/>
            <ellipse cx="38" cy="36" rx="5.5" ry="2.6" fill="#9eb88c" opacity="0.7" transform="rotate(30 38 36)"/>
            <path d="M46 22 C42 15 47 10 52 14 C57 10 61 16 55 22 C52 25 48 25 46 22 Z" fill="#d98b96"/>
            <path d="M48 18 C50 15 53 16 52 19" stroke="#f8f4ec" stroke-width="1" stroke-linecap="round" opacity="0.7"/>
            <path d="M22 22 L23.2 25.2 L26.5 26.5 L23.2 27.8 L22 31 L20.8 27.8 L17.5 26.5 L20.8 25.2 Z" fill="#d8b068"/>
          </svg>

          <!-- Stacked LOVE Typography -->
          <div class="relative flex flex-col items-center justify-center select-none leading-[0.88] tracking-wider font-sans font-extrabold text-[66px] sm:text-[78px] text-[#f8f4ec] z-10">
            <span>LOVE</span>
            <span>LOVE</span>
            <span>LOVE</span>
            <span>LOVE</span>

            <!-- Golden Cursive Script Overlay -->
            <div class="absolute inset-0 flex flex-col items-center justify-center pointer-events-none -rotate-6 z-20">
              <span class="font-script text-4xl sm:text-5xl text-[#e5b56e] drop-shadow-[0_2px_6px_rgba(40,8,12,0.85)] leading-none">
                My favorite
              </span>
              <span class="font-script text-3xl sm:text-4xl text-[#e5b56e] drop-shadow-[0_2px_6px_rgba(40,8,12,0.85)] leading-none mt-1">
                place to be
              </span>
            </div>

            <!-- Top-Right Tilted Polaroid + Tape -->
            <div class="absolute -top-3 -right-6 sm:-right-8 w-24 sm:w-28 bg-[#fffdf9] p-1.5 pb-4 shadow-xl rotate-12 z-30 border border-[#e6dcd2]">
              <div class="absolute -top-2 left-1/2 -translate-x-1/2 w-8 h-3 bg-[#f8f4ec]/65 -rotate-6 shadow-sm pointer-events-none"></div>
              <div class="aspect-square overflow-hidden bg-[#58141c]/10">${imgTag(P.slide13.love1, "Love 1")}</div>
            </div>

            <!-- Bottom-Left Tilted Polaroid + Tape -->
            <div class="absolute -bottom-3 -left-6 sm:-left-8 w-24 sm:w-28 bg-[#fffdf9] p-1.5 pb-4 shadow-xl -rotate-12 z-30 border border-[#e6dcd2]">
              <div class="absolute -top-2 left-1/2 -translate-x-1/2 w-8 h-3 bg-[#f8f4ec]/65 rotate-6 shadow-sm pointer-events-none"></div>
              <div class="aspect-square overflow-hidden bg-[#58141c]/10">${imgTag(P.slide13.love2, "Love 2")}</div>
            </div>
          </div>
          ${numBadge}
        </div>
      `;

    /* PAGE 14: Month Header + Tic-Tac-Toe Hearts Date Grid */
    case 13: {
      const dayStr = String(CONFIG.CALENDAR_DAY).padStart(2, "0");
      const xSvg = `
        <svg class="w-8 h-8 sm:w-9 sm:h-9 text-[#9e1c30]" viewBox="0 0 40 40" fill="none">
          <path d="M9 10 C16 17 24 24 31 31" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>
          <path d="M31 9 C24 17 16 24 9 31" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>
        </svg>
      `;
      const heartDate = (label) => `
        <div class="relative w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center drop-shadow-sm">
          <svg class="w-full h-full text-[#9e1c30]" viewBox="0 0 48 44" fill="currentColor">
            <path d="M24 41 C10 31 2 22 2 13 C2 6.5 7 2 13.5 2 C18 2 21.8 4.5 24 8.2 C26.2 4.5 30 2 34.5 2 C41 2 46 6.5 46 13 C46 22 38 31 24 41 Z"/>
          </svg>
          <span class="absolute text-[10px] sm:text-[11px] font-bold tracking-wider text-[#f8f4ec] -mt-0.5">${label}</span>
        </div>
      `;
      return `
        <div class="w-full h-full paper-cream p-5 sm:p-6 flex flex-col items-center justify-center relative overflow-hidden">
          <!-- Top-Left Delicate Garland / Swirl -->
          <svg class="absolute top-3.5 left-4 w-14 h-14 pointer-events-none z-10 opacity-85" viewBox="0 0 60 60" fill="none">
            <path d="M10 36 Q18 14 42 12" stroke="#d98b96" stroke-width="1.5" stroke-dasharray="3 2.5" stroke-linecap="round"/>
            <path d="M44 10 L45.2 13.2 L48.5 14.5 L45.2 15.8 L44 19 L42.8 15.8 L39.5 14.5 L42.8 13.2 Z" fill="#d8b068"/>
            <circle cx="14" cy="24" r="2.2" fill="#d98b96" opacity="0.7"/>
          </svg>

          <!-- Top-Right Mini Envelope with Heart Seal -->
          <svg class="absolute top-4 right-4 w-14 h-12 pointer-events-none rotate-12 z-10 opacity-85" viewBox="0 0 64 52" fill="none">
            <rect x="8" y="12" width="48" height="32" rx="4" fill="#fffaf4" stroke="#58141c" stroke-width="1.5"/>
            <path d="M8 14 L32 30 L56 14" stroke="#58141c" stroke-width="1.5" stroke-linejoin="round"/>
            <path d="M32 27 C30 24.5 26 25.5 26 28.5 C26 31 30 33.5 32 35 C34 33.5 38 31 38 28.5 C38 25.5 34 24.5 32 27 Z" fill="#9e1c30"/>
          </svg>

          <!-- Bottom-Left Cupid Arrow Doodle -->
          <svg class="absolute bottom-5 left-4 w-16 h-12 pointer-events-none -rotate-12 z-10 opacity-85" viewBox="0 0 76 48" fill="none">
            <line x1="8" y1="32" x2="64" y2="16" stroke="#8e1b29" stroke-width="1.6" stroke-linecap="round"/>
            <path d="M56 13 L66 15.5 L59 23" stroke="#8e1b29" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M8 32 L4 26 M8 32 L12 37 M14 30 L10 24 M14 30 L18 35" stroke="#d8b068" stroke-width="1.4" stroke-linecap="round"/>
          </svg>

          <!-- Bottom-Right Sparkling Confetti Hearts -->
          <svg class="absolute bottom-4 right-4 w-14 h-14 pointer-events-none z-10 opacity-85" viewBox="0 0 60 60" fill="none">
            <path d="M40 32 C37.5 29 33 30 33 33.5 C33 36.5 37.5 39.5 40 41.5 C42.5 39.5 47 36.5 47 33.5 C47 30 42.5 29 40 32 Z" fill="#d98b96" transform="rotate(15 40 35)"/>
            <path d="M22 40 L23.3 43.7 L27 45 L23.3 46.3 L22 50 L20.7 46.3 L17 45 L20.7 43.7 Z" fill="#d8b068"/>
          </svg>

          <!-- Month Header -->
          <div class="text-center mb-4 sm:mb-5 z-10">
            <h2 class="font-sans font-extrabold text-xl sm:text-2xl tracking-[0.12em] text-[#3a1218] uppercase leading-none">
              ${CONFIG.CALENDAR_MONTH}
            </h2>
            <p class="text-[11px] font-letter text-[#58141c]/75 mt-1">Our special month</p>
          </div>

          <!-- 3x3 Tic-Tac-Toe Grid -->
          <div class="relative w-full max-w-[232px] sm:max-w-[252px] aspect-square grid grid-cols-3 grid-rows-3 z-10">
            <!-- Hand-drawn Grid Lines -->
            <div class="pointer-events-none absolute inset-0">
              <div class="absolute left-1/3 top-0 bottom-0 w-[1.8px] bg-[#9e1c30]/75 rounded-full"></div>
              <div class="absolute left-2/3 top-0 bottom-0 w-[1.8px] bg-[#9e1c30]/75 rounded-full"></div>
              <div class="absolute top-1/3 left-0 right-0 h-[1.8px] bg-[#9e1c30]/75 rounded-full"></div>
              <div class="absolute top-2/3 left-0 right-0 h-[1.8px] bg-[#9e1c30]/75 rounded-full"></div>
              <!-- Subtle Gold Winning Line Behind Row 2 Hearts -->
              <div class="absolute top-1/2 left-3 right-3 h-[2px] -translate-y-1/2 bg-[#d8b068]/50 rounded-full"></div>
            </div>

            <!-- Row 1 -->
            <div class="flex items-center justify-center">${xSvg}</div>
            <div class="flex items-center justify-center text-center px-1">
              <p class="text-[10px] sm:text-[11px] font-sans font-semibold leading-tight text-[#3a1218]">
                Loving you<br/>is still
              </p>
            </div>
            <div class="flex items-center justify-center">${xSvg}</div>

            <!-- Row 2 (Winning Row of 3 Hearts: Day / Month / Year) -->
            <div class="flex items-center justify-center relative z-10">${heartDate(dayStr)}</div>
            <div class="flex items-center justify-center relative z-10">${heartDate("12")}</div>
            <div class="flex items-center justify-center relative z-10">${heartDate("25")}</div>

            <!-- Row 3 -->
            <div class="flex items-center justify-center"></div>
            <div class="flex items-center justify-center text-center px-1">
              <p class="text-[10px] sm:text-[11px] font-sans font-semibold leading-tight text-[#3a1218]">
                My best<br/>decision
              </p>
            </div>
            <div class="flex items-center justify-center">${xSvg}</div>
          </div>

          <p class="mt-4 text-[10px] font-letter italic text-[#58141c]/75 z-10">you won my heart ♡</p>
          ${numBadge}
        </div>
      `;
    }

    /* PAGE 15: Cream Paper Center Sticker ("You're / the / of / my life.") */
    case 14:
      return `
        <div class="w-full h-full paper-cream text-[#58141c] p-6 flex flex-col items-center justify-between relative">
          <p class="font-editorial italic text-xs tracking-widest text-[#58141c] mt-2 relative z-20">You're</p>
          <div class="w-full flex items-center justify-center gap-2 sm:gap-3 my-auto relative z-20">
            <span class="font-editorial italic text-xs text-[#58141c] shrink-0">the</span>
            <div class="w-44 h-44 sm:w-48 sm:h-48 flex items-center justify-center pointer-events-none shrink-0">
              <svg class="w-full h-full overflow-visible" style="filter: drop-shadow(0 6px 12px rgba(88, 20, 28, 0.22));" viewBox="-8 -8 156 156" fill="none">
                <!-- Die-Cut White Sticker Backing Layer -->
                <g stroke="#ffffff" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" fill="#ffffff">
                  <!-- Floating Heart Halo -->
                  <path d="M70 10 C66.5 5.5 60 7 60 12 C60 16 66.5 20.5 70 23 C73.5 20.5 80 16 80 12 C80 7 73.5 5.5 70 10 Z"/>
                  <!-- Left Character Halo -->
                  <path d="M18 130 L24 94 C11 86 8 64 16 48 C24 32 45 27 61 36 C75 44 79 64 73 82 L68 130 Z"/>
                  <!-- Right Character Halo -->
                  <path d="M68 130 L70 84 C65 68 67 45 81 36 C96 27 116 32 125 48 C134 64 130 86 116 95 L122 130 Z"/>
                </g>

                <!-- Floating Crimson Heart Above + Tiny Motion Lines -->
                <path d="M70 10 C66.5 5.5 60 7 60 12 C60 16 66.5 20.5 70 23 C73.5 20.5 80 16 80 12 C80 7 73.5 5.5 70 10 Z" fill="#c41e3a" stroke="#1e181a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M66 28 L72 25 M68 31 L73 29" stroke="#1e181a" stroke-width="1.6" stroke-linecap="round"/>

                <!-- Right Character (Round Eyes + Happy Open Mouth) -->
                <path d="M68 130 L70 84 C65 68 67 45 81 36 C96 27 116 32 125 48 C134 64 130 86 116 95 L122 130 Z" fill="#ffffff"/>
                <path d="M68 130 L70 84 C65 68 67 45 81 36 C96 27 116 32 125 48 C134 64 130 86 116 95 L122 130" stroke="#1e181a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
                <!-- Right Character Eyes & Mouth -->
                <circle cx="91" cy="60" r="3.6" fill="#1e181a"/>
                <circle cx="108" cy="60" r="3.6" fill="#1e181a"/>
                <path d="M95 68 Q99.5 67 104 68 Q103.5 77 99.5 77 Q95.5 77 95 68 Z" fill="#f08ca4" stroke="#1e181a" stroke-width="2.1" stroke-linejoin="round"/>
                <!-- Right Character Pink Blush -->
                <ellipse cx="83" cy="70" rx="5.2" ry="3.8" fill="#f4a6b8" opacity="0.82"/>
                <ellipse cx="115" cy="70" rx="5.2" ry="3.8" fill="#f4a6b8" opacity="0.82"/>

                <!-- Left Character (> < Eyes + Happy Open Mouth) -->
                <path d="M18 130 L24 94 C11 86 8 64 16 48 C24 32 45 27 61 36 C75 44 79 64 73 82 L68 130 Z" fill="#ffffff"/>
                <path d="M18 130 L24 94 C11 86 8 64 16 48 C24 32 45 27 61 36 C75 44 79 64 73 82 L68 130" stroke="#1e181a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
                <!-- Left Character > < Happy Eyes -->
                <path d="M27 56 L36 60 L27 64" stroke="#1e181a" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M58 56 L49 60 L58 64" stroke="#1e181a" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
                <!-- Left Character Open Mouth -->
                <path d="M38 68 Q42.5 67 47 68 Q46.5 77 42.5 77 Q38.5 77 38 68 Z" fill="#f08ca4" stroke="#1e181a" stroke-width="2.1" stroke-linejoin="round"/>
                <!-- Left Character Pink Blush -->
                <ellipse cx="26" cy="70" rx="5.2" ry="3.8" fill="#f4a6b8" opacity="0.82"/>
                <ellipse cx="57" cy="70" rx="5.2" ry="3.8" fill="#f4a6b8" opacity="0.82"/>

                <!-- Center Dividing Line & Arms Holding Pink Heart -->
                <path d="M68 92 L68 122" stroke="#1e181a" stroke-width="2.3" stroke-linecap="round"/>
                <!-- Left Arm Reaching Right -->
                <path d="M35 100 C43 102 51 103 58 103 C62 103 63 108 58 110 C51 111 43 109 35 107" fill="#ffffff" stroke="#1e181a" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
                <!-- Right Arm Reaching Left -->
                <path d="M101 100 C93 102 85 103 78 103 C74 103 73 108 78 110 C85 111 93 109 101 107" fill="#ffffff" stroke="#1e181a" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
                <!-- Shared Pink Heart Held in Center -->
                <path d="M68 102 C64.5 97 58 98.5 58 104 C58 108.5 64.5 113 68 116 C71.5 113 78 108.5 78 104 C78 98.5 71.5 97 68 102 Z" fill="#e673a8" stroke="#1e181a" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </div>
            <span class="font-editorial italic text-xs text-[#58141c] shrink-0">of</span>
          </div>
          <p class="font-editorial italic text-xs tracking-widest text-[#58141c] mb-2 relative z-20">my life.</p>
          ${numBadge}
        </div>
      `;

    /* PAGE 16: Dark Maroon Polka Dot Giant Beautiful Sunflower */
    case 15:
      return `
        <div class="w-full h-full paper-maroon-polka p-5 flex flex-col items-center justify-center relative overflow-hidden">
          <!-- Soft Warm Golden Aura Behind Sunflower -->
          <div class="absolute w-64 h-64 rounded-full pointer-events-none"
            style="background: radial-gradient(circle, rgba(242, 195, 82, 0.22) 0%, rgba(216, 176, 104, 0.08) 50%, transparent 72%);"></div>

          <!-- Decorative Corner Golden Sparkles -->
          <svg class="absolute top-6 left-6 w-5 h-5 text-[#f2c968] pointer-events-none opacity-85" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2L14 9.8L22 12L14 14.2L12 22L10 14.2L2 12L10 9.8L12 2Z"/>
          </svg>
          <svg class="absolute top-10 right-8 w-4 h-4 text-[#f8f4ec] pointer-events-none opacity-75" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2L14 9.8L22 12L14 14.2L12 22L10 14.2L2 12L10 9.8L12 2Z"/>
          </svg>
          <svg class="absolute bottom-14 left-8 w-4 h-4 text-[#f8f4ec] pointer-events-none opacity-70" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2L14 9.8L22 12L14 14.2L12 22L10 14.2L2 12L10 9.8L12 2Z"/>
          </svg>
          <svg class="absolute bottom-10 right-7 w-5 h-5 text-[#f2c968] pointer-events-none opacity-85" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2L14 9.8L22 12L14 14.2L12 22L10 14.2L2 12L10 9.8L12 2Z"/>
          </svg>

          <!-- Giant Detailed Sunflower Illustration -->
          <div class="relative z-10 flex flex-col items-center justify-center my-auto">
            <svg class="w-56 h-64 sm:w-64 sm:h-72 drop-shadow-2xl overflow-visible" viewBox="0 0 220 260" fill="none">
              <defs>
                <linearGradient id="${uidPrefix}StemGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stop-color="#4e7844"/>
                  <stop offset="50%" stop-color="#6fa05d"/>
                  <stop offset="100%" stop-color="#3d6134"/>
                </linearGradient>
                <radialGradient id="${uidPrefix}CenterGrad" cx="45%" cy="42%" r="58%">
                  <stop offset="0%" stop-color="#6b3222"/>
                  <stop offset="65%" stop-color="#461b14"/>
                  <stop offset="100%" stop-color="#2c0e0c"/>
                </radialGradient>
                <linearGradient id="${uidPrefix}PetalBack" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stop-color="#e59424"/>
                  <stop offset="100%" stop-color="#b86814"/>
                </linearGradient>
                <linearGradient id="${uidPrefix}PetalFront" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stop-color="#ffe169"/>
                  <stop offset="55%" stop-color="#f7b92c"/>
                  <stop offset="100%" stop-color="#d88218"/>
                </linearGradient>
              </defs>

              <!-- Curved Green Stem -->
              <path d="M110 120 Q105 185 112 248" stroke="url(#${uidPrefix}StemGrad)" stroke-width="8" stroke-linecap="round"/>

              <!-- Left & Right Lush Leaves -->
              <path d="M108 188 C80 172 52 178 46 198 C66 212 94 206 108 194 Z" fill="#5e8f4f" stroke="#3d6134" stroke-width="1.6"/>
              <path d="M104 190 Q78 189 56 196" stroke="#85b772" stroke-width="1.4" stroke-linecap="round" opacity="0.75"/>

              <path d="M110 212 C138 194 168 198 176 218 C156 234 126 230 110 218 Z" fill="#6fa05d" stroke="#3d6134" stroke-width="1.6"/>
              <path d="M114 214 Q142 211 166 217" stroke="#96c882" stroke-width="1.4" stroke-linecap="round" opacity="0.75"/>

              <!-- Sunflower Head -->
              <g transform="translate(110 105)">
                <!-- Back Layer Petals (18 Petals) -->
                ${Array.from({ length: 18 }, (_, i) => i * 20 + 10).map(deg => `
                  <path d="M0 -84 C11 -62 12 -38 0 -22 C-12 -38 -11 -62 0 -84 Z" fill="url(#${uidPrefix}PetalBack)" transform="rotate(${deg})"/>
                `).join("")}

                <!-- Front Layer Petals (18 Petals) -->
                ${Array.from({ length: 18 }, (_, i) => i * 20).map(deg => `
                  <path d="M0 -80 C12 -58 13 -35 0 -20 C-13 -35 -12 -58 0 -80 Z" fill="url(#${uidPrefix}PetalFront)" stroke="#e0941c" stroke-width="0.6" transform="rotate(${deg})"/>
                `).join("")}

                <!-- Inner Golden Halo Ring -->
                <circle cx="0" cy="0" r="33" fill="#c97416" opacity="0.55"/>

                <!-- Rich Textured Center Disc -->
                <circle cx="0" cy="0" r="30" fill="url(#${uidPrefix}CenterGrad)" stroke="#d8b068" stroke-width="1.8" stroke-dasharray="3 2.5"/>
                <circle cx="0" cy="0" r="24" fill="none" stroke="#8c482c" stroke-width="1" opacity="0.55"/>

                <!-- Golden Seed / Pollen Dots Spiral -->
                ${Array.from({ length: 12 }, (_, i) => i * 30).map(deg => `
                  <circle cx="0" cy="-19" r="1.7" fill="#f3c55b" opacity="0.85" transform="rotate(${deg})"/>
                `).join("")}
                ${Array.from({ length: 8 }, (_, i) => i * 45 + 22).map(deg => `
                  <circle cx="0" cy="-11" r="1.5" fill="#e5a93c" opacity="0.8" transform="rotate(${deg})"/>
                `).join("")}
                <circle cx="0" cy="0" r="2.2" fill="#f3c55b" opacity="0.9"/>
              </g>
            </svg>

            <p class="font-script text-2xl sm:text-3xl text-[#f8f4ec] mt-1 drop-shadow">you are my sunshine ♡</p>
          </div>
          ${numBadge}
        </div>
      `;

    /* PAGE 17: Our Favorite Songs — Clickable Spinning Vinyl + Metallic Tonearm + 5 Songs */
    case 16: {
      const isSpinning = state.musicPlaying && state.needleDropped;
      return `
        <div class="w-full h-full paper-maroon text-[#f8f4ec] flex flex-col justify-between relative overflow-hidden py-3">
          <!-- Decorative Floral & Leaf Accent (Top-Left) -->
          <svg class="absolute top-3 left-3 w-14 h-14 pointer-events-none z-10 opacity-85 -rotate-12" viewBox="0 0 64 64" fill="none">
            <path d="M18 42 C14 32 18 22 26 20" stroke="#9eb88c" stroke-width="1.6" stroke-linecap="round"/>
            <ellipse cx="14" cy="30" rx="5" ry="2.6" fill="#9eb88c" opacity="0.7" transform="rotate(-35 14 30)"/>
            <ellipse cx="22" cy="36" rx="5" ry="2.6" fill="#9eb88c" opacity="0.7" transform="rotate(25 22 36)"/>
            <g transform="translate(26 20)">
              ${[0, 60, 120, 180, 240, 300].map(deg => `
                <ellipse cx="0" cy="-7" rx="3.4" ry="5.5" fill="#f3b6c2" opacity="0.9" transform="rotate(${deg})"/>
              `).join("")}
              <circle cx="0" cy="0" r="3.2" fill="#d8b068"/>
            </g>
            <path d="M44 12 L45.2 15.2 L48.5 16.5 L45.2 17.8 L44 21 L42.8 17.8 L39.5 16.5 L42.8 15.2 Z" fill="#d8b068" opacity="0.85"/>
          </svg>

          <!-- Decorative Floral Vine (Top-Right) -->
          <svg class="absolute top-2.5 right-3 w-16 h-16 pointer-events-none z-10 opacity-90" viewBox="0 0 72 72" fill="none">
            <path d="M54 14 C44 14 36 20 32 28" stroke="#9eb88c" stroke-width="1.6" stroke-linecap="round"/>
            <ellipse cx="43" cy="14" rx="5.5" ry="2.8" fill="#9eb88c" opacity="0.75" transform="rotate(-10 43 14)"/>
            <ellipse cx="36" cy="24" rx="5" ry="2.6" fill="#9eb88c" opacity="0.7" transform="rotate(40 36 24)"/>
            <g transform="translate(52 22)">
              ${[0, 72, 144, 216, 288].map(deg => `
                <ellipse cx="0" cy="-8" rx="4" ry="6.2" fill="#f8f4ec" opacity="0.92" transform="rotate(${deg})"/>
              `).join("")}
              <circle cx="0" cy="0" r="3.6" fill="#d8b068"/>
            </g>
            <g transform="translate(30 14)">
              ${[0, 72, 144, 216, 288].map(deg => `
                <ellipse cx="0" cy="-5" rx="2.5" ry="4" fill="#d98b96" opacity="0.9" transform="rotate(${deg})"/>
              `).join("")}
              <circle cx="0" cy="0" r="2.2" fill="#f8e3ae"/>
            </g>
          </svg>

          <!-- Decorative Mini Flower & Sparkles (Bottom-Left) -->
          <svg class="absolute bottom-3 left-3.5 w-14 h-14 pointer-events-none z-10 opacity-85" viewBox="0 0 64 64" fill="none">
            <g transform="translate(22 40)">
              ${[0, 72, 144, 216, 288].map(deg => `
                <ellipse cx="0" cy="-7" rx="3.4" ry="5.5" fill="#f8f4ec" opacity="0.88" transform="rotate(${deg})"/>
              `).join("")}
              <circle cx="0" cy="0" r="3.2" fill="#d8b068"/>
            </g>
            <ellipse cx="33" cy="45" rx="5" ry="2.5" fill="#9eb88c" opacity="0.7" transform="rotate(-20 33 45)"/>
            <path d="M14 18 L15.2 21.2 L18.5 22.5 L15.2 23.8 L14 27 L12.8 23.8 L9.5 22.5 L12.8 21.2 Z" fill="#d8b068" opacity="0.85"/>
          </svg>

          <!-- Decorative Floral Cluster (Bottom-Right) -->
          <svg class="absolute bottom-3 right-3.5 w-16 h-16 pointer-events-none z-10 opacity-90" viewBox="0 0 72 72" fill="none">
            <path d="M22 54 C32 54 42 48 48 38" stroke="#9eb88c" stroke-width="1.6" stroke-linecap="round"/>
            <ellipse cx="34" cy="53" rx="5.5" ry="2.8" fill="#9eb88c" opacity="0.75" transform="rotate(-12 34 53)"/>
            <ellipse cx="48" cy="42" rx="5" ry="2.6" fill="#9eb88c" opacity="0.7" transform="rotate(45 48 42)"/>
            <g transform="translate(46 50)">
              ${[0, 60, 120, 180, 240, 300].map(deg => `
                <ellipse cx="0" cy="-7.5" rx="3.6" ry="5.8" fill="#f3b6c2" opacity="0.92" transform="rotate(${deg})"/>
              `).join("")}
              <circle cx="0" cy="0" r="3.4" fill="#d8b068"/>
            </g>
            <path d="M24 26 L25.2 29.2 L28.5 30.5 L25.2 31.8 L24 35 L22.8 31.8 L19.5 30.5 L22.8 29.2 Z" fill="#d8b068" opacity="0.85"/>
          </svg>
          <div class="flex-1 flex items-center relative px-4">
            <!-- Interactive Turntable Stage (Spinning Vinyl + Swing Tonearm) -->
            <div class="relative w-56 h-60 sm:w-64 sm:h-68 -ml-32 sm:-ml-36 shrink-0 flex items-center justify-center">
              <!-- Vinyl Platter Shadow -->
              <div class="w-56 h-56 sm:w-64 sm:h-64 rounded-full relative flex items-center justify-center shadow-2xl">
                <!-- Interactive Spinning Vinyl Record -->
                <button id="vinyl-disc" type="button" title="Klik piringan untuk putar / matikan musik"
                  class="w-full h-full rounded-full relative z-20 cursor-pointer focus:outline-none ${isSpinning ? "vinyl-spinning" : "vinyl-paused"}"
                  style="background:
                    conic-gradient(from 35deg, transparent 0deg, rgba(255,255,255,0.09) 28deg, transparent 58deg, transparent 180deg, rgba(255,255,255,0.08) 208deg, transparent 238deg),
                    repeating-radial-gradient(#121212 0, #121212 3.5px, #262626 4.5px, #121212 6.5px);
                    border: 2.5px solid rgba(255,255,255,0.16);">
                  <!-- Center Record Label -->
                  <div class="absolute inset-0 m-auto w-20 h-20 rounded-full bg-gradient-to-br from-[#e29ba6] to-[#c77582] border-4 border-[#58141c] flex flex-col items-center justify-center shadow-inner">
                    <span class="text-[7px] font-editorial uppercase tracking-widest text-[#420d14]/80 mb-0.5">Pages of Us</span>
                    <div class="w-3.5 h-3.5 rounded-full bg-[#380b10] border border-[#f8f4ec]/40"></div>
                  </div>
                </button>

                <!-- Resting Holder Post on Plinth -->
                <div class="absolute bottom-9 right-2 w-2.5 h-2.5 rounded-full bg-[#b8924c] border border-[#380b10] shadow z-25 pointer-events-none"></div>

                <!-- Metallic Gold/Chrome Tonearm Assembly -->
                <div id="tonearm-assembly" role="button" tabindex="0" title="Klik tonearm untuk putar / matikan musik"
                  class="tonearm-assembly ${state.musicPlaying ? "is-playing" : ""}">
                  <svg viewBox="0 0 60 195" class="w-full h-full overflow-visible drop-shadow-[0_6px_8px_rgba(0,0,0,0.65)]">
                    <defs>
                      <linearGradient id="goldPivotGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stop-color="#f7e2a8"/>
                        <stop offset="50%" stop-color="#c99a49"/>
                        <stop offset="100%" stop-color="#7c561b"/>
                      </linearGradient>
                      <linearGradient id="chromeArmGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stop-color="#d6d3ce"/>
                        <stop offset="45%" stop-color="#ffffff"/>
                        <stop offset="100%" stop-color="#9e9991"/>
                      </linearGradient>
                    </defs>

                    <!-- Counterweight at Top -->
                    <rect x="22" y="2" width="16" height="12" rx="3" fill="url(#goldPivotGrad)" stroke="#4a2e0b" stroke-width="0.8"/>

                    <!-- Circular Gold Pivot Base -->
                    <circle cx="30" cy="28" r="14" fill="url(#goldPivotGrad)" stroke="#4a2e0b" stroke-width="1.2"/>
                    <circle cx="30" cy="28" r="8.5" fill="#2d0a0f" stroke="#f3d898" stroke-width="1"/>
                    <circle cx="30" cy="28" r="3.5" fill="url(#chromeArmGrad)"/>

                    <!-- S-Curved Metallic Tonearm Tube -->
                    <path d="M30 42 L30 96 C30 112 20 120 20 136 L20 156"
                      fill="none" stroke="url(#chromeArmGrad)" stroke-width="4.4" stroke-linecap="round"/>

                    <!-- Gold Collar Joint -->
                    <rect x="16.5" y="150" width="7" height="7" rx="1.5" fill="url(#goldPivotGrad)"/>

                    <!-- Angled Headshell & Cartridge -->
                    <g transform="translate(20, 157) rotate(16)">
                      <path d="M-4.5 0 L4.5 0 L6 18 L-6 18 Z" fill="#2b090e" stroke="#d8b068" stroke-width="1.1"/>
                      <!-- Finger Lift Hook -->
                      <path d="M5 7 Q12 7 13 12" fill="none" stroke="url(#goldPivotGrad)" stroke-width="1.6" stroke-linecap="round"/>
                      <!-- Ruby Stylus / Needle Tip -->
                      <polygon points="-2,18 2,18 0,23" fill="#f5d996"/>
                    </g>
                  </svg>
                </div>
              </div>
            </div>

            <!-- 5 Numbered Favorite Songs -->
            <div class="flex-1 pl-4 relative z-20">
              <h2 class="font-script text-3xl sm:text-4xl text-[#f8f4ec] mb-1">Our favorite songs</h2>
              <p id="vinyl-status" class="text-[9.5px] text-[#f8f4ec]/70 mb-3">
                ${state.musicPlaying ? "Sedang diputar • Klik vinyl / jarum untuk matikan" : "Klik piringan / jarum untuk putar"}
              </p>
              <ul class="space-y-2">
                ${CONFIG.SONGS.map((s, idx) => `
                  <li>
                    <button type="button" data-song-idx="${idx}" class="song-btn w-full text-left px-2.5 py-1.5 rounded-lg transition flex items-center justify-between gap-2 cursor-pointer ${state.activeSongIndex === idx ? "bg-[#f8f4ec]/18 border border-[#d8b068]/55" : "hover:bg-white/10"}">
                      <div>
                        <span class="font-script text-xl sm:text-2xl leading-none block">${idx + 1}. ${s.title}</span>
                        <span class="text-[9px] text-[#f8f4ec]/65">${s.artist}</span>
                      </div>
                      <span class="song-icon text-[11px] opacity-80">${state.activeSongIndex === idx && state.musicPlaying ? "🎵" : "♪"}</span>
                    </button>
                  </li>
                `).join("")}
              </ul>
            </div>
          </div>
          ${numBadge}
        </div>
      `;
    }

    /* PAGE 18: Vintage Lined Cream Notebook Paper Letter */
    case 17:
      return `
        <div class="w-full h-full paper-lined p-6 sm:p-8 flex flex-col justify-center relative">
          <div class="border-l-2 border-[#d98b96]/55 pl-4 space-y-3.5 font-letter text-xs sm:text-[13px] leading-[26px] text-[#4a1820]">
            <p>
              As we celebrate another chapter together, we couldn't leave these songs behind. They've been part of so many memories throughout this journey, making every ordinary moment feel a little more magical.
            </p>
            <p>
              Every time we listen to them, we're reminded of the laughter, the midnight drives, and all the little moments we've shared. Whenever these melodies play in the future, may they always bring us right back to this feeling.
            </p>
            <p class="italic text-[#58141c] font-semibold">
              Here's to many more memories, and many more songs to add to our story. ♡
            </p>
          </div>

          <!-- Cute Bunny Doodle Below the Letter -->
          <div class="mt-4 flex justify-center pointer-events-none">
            <svg class="w-28 h-24 sm:w-32 sm:h-28 drop-shadow-sm" viewBox="0 0 140 120" fill="none">
              <!-- Floating Maroon Heart -->
              <path d="M104 20 C100 15 93 17 93 22 C93 26 100 31 104 34 C108 31 115 26 115 22 C115 17 108 15 104 20 Z" fill="#8e1b29" transform="rotate(8 104 24)"/>

              <!-- Little Motion Lines (Left & Right) -->
              <path d="M14 58 L22 63 M11 68 L19 71" stroke="#3a2024" stroke-width="2" stroke-linecap="round"/>
              <path d="M122 58 L114 63 M125 68 L117 71" stroke="#3a2024" stroke-width="2" stroke-linecap="round"/>

              <!-- Left & Right Tall Ears -->
              <path d="M51 54 C46 28 49 14 58 14 C66 14 67 30 66 50" fill="#fffaf7" stroke="#3a2024" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M74 50 C73 30 74 14 82 14 C91 14 94 28 89 54" fill="#fffaf7" stroke="#3a2024" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>

              <!-- Pink Inner Ears -->
              <ellipse cx="58" cy="34" rx="4.2" ry="12" fill="#f4a7b9" transform="rotate(-4 58 34)"/>
              <ellipse cx="82" cy="34" rx="4.2" ry="12" fill="#f4a7b9" transform="rotate(4 82 34)"/>

              <!-- Chubby Round Head/Cheeks -->
              <path d="M40 99 C26 98 22 86 24 75 C26 63 38 56 50 56 C58 51 82 51 90 56 C102 56 114 63 116 75 C118 86 114 98 100 99 Z" fill="#fffaf7" stroke="#3a2024" stroke-width="2.6" stroke-linejoin="round"/>

              <!-- Rosy Blush Cheeks -->
              <ellipse cx="42" cy="83" rx="7.5" ry="5" fill="#f6b8c6" opacity="0.8"/>
              <ellipse cx="98" cy="83" rx="7.5" ry="5" fill="#f6b8c6" opacity="0.8"/>

              <!-- Eyes -->
              <ellipse cx="60" cy="70" rx="3.8" ry="6.2" fill="#2c1a1d"/>
              <ellipse cx="80" cy="70" rx="3.8" ry="6.2" fill="#2c1a1d"/>

              <!-- Happy Open Mouth -->
              <path d="M64 81 Q70 80 76 81 Q75 91 70 91 Q65 91 64 81 Z" fill="#f08ca4" stroke="#2c1a1d" stroke-width="2.2" stroke-linejoin="round"/>

              <!-- Little Paws Resting on Line -->
              <path d="M37 99 C36 92 40 88 46 88 C52 88 55 92 54 99 Z" fill="#fffaf7" stroke="#3a2024" stroke-width="2.3" stroke-linejoin="round"/>
              <path d="M43 99 L43 95 M48 99 L48 95" stroke="#3a2024" stroke-width="1.6" stroke-linecap="round"/>

              <path d="M86 99 C85 92 88 88 94 88 C100 88 104 92 103 99 Z" fill="#fffaf7" stroke="#3a2024" stroke-width="2.3" stroke-linejoin="round"/>
              <path d="M92 99 L92 95 M97 99 L97 95" stroke="#3a2024" stroke-width="1.6" stroke-linecap="round"/>

              <!-- Bottom Resting Line -->
              <line x1="12" y1="99" x2="128" y2="99" stroke="#3a2024" stroke-width="2.6" stroke-linecap="round"/>
            </svg>
          </div>
          ${numBadge}
        </div>
      `;

    /* PAGE 19: SPECIAL INTERACTIVE CAKE & NUMBER "1" CANDLE (BLOW VIA MIC OR CLICK) */
    case 18:
      return `
        <div class="w-full h-full paper-blush p-4 sm:p-5 flex flex-col items-center justify-between relative overflow-hidden">
          <!-- Confetti Burst Canvas -->
          <canvas id="confetti-canvas"></canvas>

          <!-- Subtle Twinkling Sparkles -->
          <svg class="absolute top-6 left-6 w-5 h-5 text-[#d8b068] star-twinkle pointer-events-none" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z"/></svg>
          <svg class="absolute top-12 right-8 w-4 h-4 text-[#d98b96] star-twinkle pointer-events-none" style="animation-delay: 0.9s" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z"/></svg>
          <svg class="absolute bottom-24 left-8 w-3.5 h-3.5 text-[#d8b068] star-twinkle pointer-events-none" style="animation-delay: 1.6s" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z"/></svg>

          <!-- 3-Line Diagonal Stepped Script Header & Wish Message Above the Cake -->
          <div class="w-full flex flex-col items-center z-20 mt-1">
            <div class="relative w-[178px] sm:w-[205px] flex flex-col select-none">
              <span class="self-start font-script text-[40px] sm:text-[46px] text-[#58141c] leading-[0.88] relative z-30 drop-shadow-[0_1px_0_rgba(255,255,255,0.85)]">
                Make
              </span>
              <span class="self-center font-script text-[32px] sm:text-[36px] text-[#58141c] leading-[0.82] -mt-1.5 mb-0.5 relative z-20 drop-shadow-[0_1px_0_rgba(255,255,255,0.85)]">
                a
              </span>
              <span class="self-end font-script text-[40px] sm:text-[46px] text-[#58141c] leading-[0.88] mt-0.5 relative z-10 drop-shadow-[0_1px_0_rgba(255,255,255,0.85)]">
                Wish
              </span>
            </div>

            <p class="text-[10.5px] sm:text-[11px] font-letter italic text-[#58141c]/75 mt-2.5 text-center">
              Tutup mata, buat harapan, lalu tiup lilinnya ♡
            </p>

            <!-- Sweet Wish Message Revealed Right Above the Cake When Blown Out -->
            <div class="h-8 mt-1 flex items-center justify-center z-30">
              <div id="wish-reveal" class="text-center bg-white/85 backdrop-blur-sm border border-[#d98b96]/55 rounded-full px-4 py-1 shadow-sm ${state.candleLit ? "hidden" : ""}">
                <p class="text-[11px] sm:text-xs font-letter italic font-medium text-[#58141c]">Yay! Semoga semua harapan kita terkabul! ✨</p>
              </div>
            </div>
          </div>

          <!-- Illustrated Cake + Number "1" Interactive Candle -->
          <div class="relative flex flex-col items-center justify-center mt-2 mb-1 z-20">
            <!-- Candle Wrapper Resting Directly on Cake Frosting -->
            <div class="relative flex flex-col items-center -mb-7 z-20">
              <!-- Warm Candle Glow Halo -->
              <div id="candle-halo" class="candle-halo ${state.candleLit ? "" : "extinguished"}"></div>

              <!-- Rising Smoke Puffs When Blown Out -->
              <div id="smoke-1" class="smoke-puff" style="--drift: 14px;"></div>
              <div id="smoke-2" class="smoke-puff" style="--drift: -16px;"></div>
              <div id="smoke-3" class="smoke-puff" style="--drift: 10px;"></div>

              <!-- Interactive Flickering Flame -->
              <div id="candle-flame" title="Klik api lilin untuk meniup 💨" class="candle-flame-wrap ${state.candleLit ? "" : "extinguished"}">
                <svg viewBox="0 0 32 46" class="w-full h-full overflow-visible">
                  <defs>
                    <radialGradient id="${uidPrefix}FlameOuter" cx="50%" cy="68%" r="55%">
                      <stop offset="0%" stop-color="#fff8cc"/>
                      <stop offset="45%" stop-color="#ffb830"/>
                      <stop offset="100%" stop-color="#e8521a" stop-opacity="0.9"/>
                    </radialGradient>
                    <radialGradient id="${uidPrefix}FlameInner" cx="50%" cy="72%" r="50%">
                      <stop offset="0%" stop-color="#ffffff"/>
                      <stop offset="70%" stop-color="#ffe885"/>
                      <stop offset="100%" stop-color="#ffaa22" stop-opacity="0"/>
                    </radialGradient>
                  </defs>
                  <!-- Outer Teardrop Flame -->
                  <path d="M16 2 C22 12 28 21 28 30 C28 38 22.8 44 16 44 C9.2 44 4 38 4 30 C4 21 10 12 16 2 Z" fill="url(#${uidPrefix}FlameOuter)"/>
                  <!-- Bright Inner Core -->
                  <path d="M16 14 C19.5 21 22.5 26 22.5 32 C22.5 36.8 19.6 40 16 40 C12.4 40 9.5 36.8 9.5 32 C9.5 26 12.5 21 16 14 Z" fill="url(#${uidPrefix}FlameInner)"/>
                </svg>
              </div>

              <!-- Number "1" Sculpted Candle SVG -->
              <svg class="w-12 h-16 sm:w-14 sm:h-[72px] drop-shadow-md overflow-visible" viewBox="0 0 50 66">
                <defs>
                  <linearGradient id="${uidPrefix}NumOneWax" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stop-color="#fffaf5"/>
                    <stop offset="55%" stop-color="#fce5ea"/>
                    <stop offset="100%" stop-color="#ecc0ca"/>
                  </linearGradient>
                  <pattern id="${uidPrefix}NumOneStripes" width="8" height="8" patternTransform="rotate(35)" patternUnits="userSpaceOnUse">
                    <rect width="8" height="8" fill="url(#${uidPrefix}NumOneWax)"/>
                    <rect x="0" y="0" width="3.5" height="8" fill="#d98b96" opacity="0.45"/>
                  </pattern>
                </defs>

                <!-- Candle Wick -->
                <path d="M25 8 Q25 3 26.2 0" stroke="#3b1d1e" stroke-width="2.2" stroke-linecap="round" fill="none"/>

                <!-- 3D Extruded Back Edge of Number "1" -->
                <path d="M13 15 L23 7 L31 7 L31 51 L38 51 L38 60 L12 60 L12 51 L19 51 L19 20 L13 24 Z"
                  fill="#b86b79" transform="translate(2.2, 1.8)"/>

                <!-- Main Front Body of Number "1" -->
                <path d="M13 15 L23 7 L31 7 L31 51 L38 51 L38 60 L12 60 L12 51 L19 51 L19 20 L13 24 Z"
                  fill="url(#${uidPrefix}NumOneStripes)" stroke="#d8b068" stroke-width="1.6" stroke-linejoin="round"/>

                <!-- Soft Inner Gloss Highlight -->
                <path d="M22 10 L22 53" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" opacity="0.65"/>

                <!-- Little Gold/Cream Holder Peg Resting Directly on Cake Frosting -->
                <ellipse cx="25" cy="61.5" rx="14" ry="3.2" fill="#f8e3ae" stroke="#b3833a" stroke-width="1"/>
              </svg>
            </div>

            <!-- Two-Tier Cream & Strawberry Anniversary Cake -->
            <svg class="w-52 h-36 sm:w-60 sm:h-40 drop-shadow-xl" viewBox="0 0 240 160">
              <ellipse cx="120" cy="144" rx="104" ry="12" fill="#e5d5d8"/>
              <ellipse cx="120" cy="141" rx="92" ry="8" fill="#fffaf8"/>
              <rect x="38" y="88" width="164" height="52" rx="12" fill="#f5e1d8"/>
              <rect x="38" y="112" width="164" height="7" fill="#a83244"/>
              <rect x="60" y="42" width="120" height="50" rx="10" fill="#fceee6"/>
              <rect x="60" y="65" width="120" height="5" fill="#d98b96"/>
              <path d="M38 96 Q38 86 50 86 L190 86 Q202 86 202 96 L202 102 Q192 108 184 99 Q175 92 167 104 Q158 112 150 100 Q140 93 132 105 Q122 113 113 100 Q103 93 95 105 Q85 111 77 99 Q67 92 59 103 Q48 109 38 100 Z" fill="#fffaf7"/>
              <path d="M60 50 Q60 40 72 40 L168 40 Q180 40 180 50 L180 56 Q172 64 164 55 Q156 48 148 60 Q140 67 132 55 Q124 49 116 61 Q108 66 100 55 Q92 49 84 60 Q74 65 60 54 Z" fill="#e494a3"/>
              <circle cx="80" cy="40" r="6" fill="#8e1b29"/>
              <circle cx="96" cy="39" r="5" fill="#b8293b"/>
              <circle cx="144" cy="39" r="5" fill="#b8293b"/>
              <circle cx="160" cy="40" r="6" fill="#8e1b29"/>
              <rect x="75" y="75" width="6" height="2.2" rx="1" fill="#d8b068" transform="rotate(20 75 75)"/>
              <rect x="115" y="78" width="6" height="2.2" rx="1" fill="#d8b068" transform="rotate(-15 115 78)"/>
              <rect x="155" y="74" width="6" height="2.2" rx="1" fill="#d8b068" transform="rotate(30 155 74)"/>
              <rect x="65" y="124" width="7" height="2.4" rx="1" fill="#d8b068" transform="rotate(-25 65 124)"/>
              <rect x="120" y="128" width="7" height="2.4" rx="1" fill="#d8b068" transform="rotate(15 120 128)"/>
              <rect x="170" y="125" width="7" height="2.4" rx="1" fill="#d8b068" transform="rotate(-10 170 125)"/>
            </svg>
          </div>

          <!-- Minimal Blow-Intensity Bar (Visible when Mic active) -->
          <div id="blow-meter-wrap" class="w-full max-w-[220px] z-20 ${state.micActive && state.candleLit ? "" : "hidden"}">
            <div class="flex justify-between text-[10px] text-[#58141c]/75 mb-1">
              <span>Kekuatan Tiupan 💨</span>
              <span>Tiup lebih kencang!</span>
            </div>
            <div class="w-full h-2 bg-[#58141c]/12 rounded-full overflow-hidden border border-[#58141c]/20">
              <div id="blow-meter-fill" class="h-full bg-gradient-to-r from-[#d98b96] via-[#d8b068] to-[#8e1b29] transition-all duration-75" style="width: 4%;"></div>
            </div>
          </div>

          <!-- Action Controls -->
          <div id="cake-controls-lit" class="flex flex-wrap items-center justify-center gap-2 z-20 mb-2 ${state.candleLit ? "" : "hidden"}">
            <button id="btn-mic-blow" type="button" class="px-4 py-2 rounded-full bg-[#58141c] hover:bg-[#6e1d27] text-[#f8f4ec] text-xs font-semibold flex items-center gap-1.5 shadow-md transition active:scale-95 ${state.micActive ? "btn-blow-active" : ""}">
              <span>💨</span>
              <span>Tiup Lilin ke layar</span>
            </button>
          </div>

          <div id="cake-controls-out" class="z-20 mb-2 ${state.candleLit ? "hidden" : ""}">
            <button id="btn-relight" type="button" class="px-4 py-2 rounded-full bg-[#58141c] hover:bg-[#6e1d27] text-[#f8f4ec] text-xs font-semibold flex items-center gap-1.5 shadow-md transition active:scale-95">
              <span>Nyalakan Lagi</span>
            </button>
          </div>
          ${numBadge}
        </div>
      `;

    /* PAGE 20: MY ONLY LOVE — 11-PHOTO HEART MOSAIC COLLAGE */
    case 19:
      return `
        <div class="w-full h-full relative overflow-hidden flex flex-col items-center justify-between p-4 sm:p-5 text-[#58141c]"
          style="background: radial-gradient(circle at 50% 44%, #fbe4ec 0%, #fdf2f6 52%, #fffcfd 100%);">

          <!-- Decorative Coquette Corner Doodles -->
          <svg class="absolute top-3 left-3 w-12 h-12 text-[#e28fa3]/75 pointer-events-none" viewBox="0 0 64 64" fill="none">
            <path d="M32 26 C22 14 10 18 14 27 C17 33 27 30 32 26 Z" stroke="currentColor" stroke-width="1.6"/>
            <path d="M32 26 C42 14 54 18 50 27 C47 33 37 30 32 26 Z" stroke="currentColor" stroke-width="1.6"/>
            <path d="M31 27 C27 37 22 45 18 51" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
            <path d="M33 27 C37 37 42 45 46 51" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
            <circle cx="32" cy="26" r="2.2" fill="currentColor"/>
            <path d="M14 10 L15 13 L18 14 L15 15 L14 18 L13 15 L10 14 L13 13 Z" fill="#d98b96" opacity="0.65"/>
          </svg>

          <svg class="absolute top-3 right-3 w-12 h-12 text-[#e28fa3]/80 pointer-events-none" viewBox="0 0 64 64" fill="none">
            <path d="M32 52 C16 41 8 30 8 20 C8 12 14 7 21 7 C26 7 30 10 32 14 C34 10 38 7 43 7 C50 7 56 12 56 20 C56 30 48 41 32 52 Z" stroke="currentColor" stroke-width="1.3" stroke-dasharray="3 2"/>
            <path d="M27 23 C23 23 21 27 23 32 C24.5 36 27 38 27 38 C27 38 29.5 36 31 32 C33 27 31 23 27 23 Z" fill="#f2849b"/>
            <path d="M23 23 L27 25 L31 23 L29 21 L27 22 L25 21 Z" fill="#8ab87a"/>
            <circle cx="25.5" cy="28" r="0.7" fill="#fff"/>
            <circle cx="28.5" cy="29" r="0.7" fill="#fff"/>
            <circle cx="27" cy="33" r="0.7" fill="#fff"/>
          </svg>

          <svg class="absolute bottom-20 left-3 sm:left-5 w-10 h-10 text-[#d97890]/80 pointer-events-none -rotate-12" viewBox="0 0 64 64" fill="none">
            <path d="M32 28 C21 17 11 21 15 29 C18 34 27 31 32 28 Z" stroke="currentColor" stroke-width="1.8"/>
            <path d="M32 28 C43 17 53 21 49 29 C46 34 37 31 32 28 Z" stroke="currentColor" stroke-width="1.8"/>
            <path d="M31 29 C26 38 22 46 19 52" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>
            <path d="M33 29 C38 38 42 46 45 52" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>
            <circle cx="32" cy="28" r="2.3" fill="currentColor"/>
          </svg>

          <svg class="absolute bottom-12 right-3 w-14 h-10 text-[#e28fa3]/70 pointer-events-none" viewBox="0 0 80 48" fill="none">
            <path d="M10 34 C22 18 34 38 46 22 C56 10 66 26 72 18" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
            <path d="M38 26 C34 19 42 15 44 22" stroke="currentColor" stroke-width="1.3"/>
            <path d="M44 22 C49 16 54 22 47 25" stroke="currentColor" stroke-width="1.3"/>
          </svg>

          <!-- Centered Header -->
          <div class="text-center z-10 pt-0.5">
            <h2 class="font-editorial text-xl sm:text-2xl font-semibold tracking-wide text-[#58141c]">My only love</h2>
            <div class="flex items-center justify-center gap-1.5 text-[11px] text-[#58141c]/75 -mt-0.5">
              <span>༄</span>
              <span class="tracking-widest">｡˚</span>
              <span>♡</span>
            </div>
          </div>

          <!-- 11-PHOTO HEART MOSAIC COLLAGE (5 ROWS) -->
          <div class="w-full max-w-[310px] sm:max-w-[345px] my-auto z-10 flex flex-col gap-1 sm:gap-1.5">
            <!-- Row 1: 2 Medium Landscape Photos -->
            <div class="grid grid-cols-6 gap-1 sm:gap-1.5">
              <div class="col-start-2 col-span-2 aspect-[4/3] bg-white rounded-[3px] shadow-sm overflow-hidden border border-white">
                <!-- FOTO HATI #1 -->
                ${imgTag(P.slide20.heart1, "Heart Photo 1", "w-full h-full object-cover", "https://placehold.co/300x225/fce7ee/58141c?text=Foto+1")}
              </div>
              <div class="col-start-4 col-span-2 aspect-[4/3] bg-white rounded-[3px] shadow-sm overflow-hidden border border-white">
                <!-- FOTO HATI #2 -->
                ${imgTag(P.slide20.heart2, "Heart Photo 2", "w-full h-full object-cover", "https://placehold.co/300x225/fce7ee/58141c?text=Foto+2")}
              </div>
            </div>

            <!-- Row 2: 3 Photos (Left, Larger Center, Right) -->
            <div class="grid grid-cols-12 gap-1 sm:gap-1.5 h-16 sm:h-[74px]">
              <div class="col-span-3 h-full bg-white rounded-[3px] shadow-sm overflow-hidden border border-white">
                <!-- FOTO HATI #3 -->
                ${imgTag(P.slide20.heart3, "Heart Photo 3", "w-full h-full object-cover", "https://placehold.co/240x240/fce7ee/58141c?text=Foto+3")}
              </div>
              <div class="col-span-6 h-full bg-white rounded-[3px] shadow-sm overflow-hidden border border-white">
                <!-- FOTO HATI #4 -->
                ${imgTag(P.slide20.heart4, "Heart Photo 4", "w-full h-full object-cover", "https://placehold.co/480x240/fce7ee/58141c?text=Foto+4")}
              </div>
              <div class="col-span-3 h-full bg-white rounded-[3px] shadow-sm overflow-hidden border border-white">
                <!-- FOTO HATI #5 -->
                ${imgTag(P.slide20.heart5, "Heart Photo 5", "w-full h-full object-cover", "https://placehold.co/240x240/fce7ee/58141c?text=Foto+5")}
              </div>
            </div>

            <!-- Row 3: 3 Smaller Landscape Photos -->
            <div class="w-[78%] mx-auto grid grid-cols-3 gap-1 sm:gap-1.5">
              <div class="aspect-[4/3] bg-white rounded-[3px] shadow-sm overflow-hidden border border-white">
                <!-- FOTO HATI #6 -->
                ${imgTag(P.slide20.heart6, "Heart Photo 6", "w-full h-full object-cover", "https://placehold.co/240x180/fce7ee/58141c?text=Foto+6")}
              </div>
              <div class="aspect-[4/3] bg-white rounded-[3px] shadow-sm overflow-hidden border border-white">
                <!-- FOTO HATI #7 -->
                ${imgTag(P.slide20.heart7, "Heart Photo 7", "w-full h-full object-cover", "https://placehold.co/240x180/fce7ee/58141c?text=Foto+7")}
              </div>
              <div class="aspect-[4/3] bg-white rounded-[3px] shadow-sm overflow-hidden border border-white">
                <!-- FOTO HATI #8 -->
                ${imgTag(P.slide20.heart8, "Heart Photo 8", "w-full h-full object-cover", "https://placehold.co/240x180/fce7ee/58141c?text=Foto+8")}
              </div>
            </div>

            <!-- Row 4: 2 Smaller Landscape Photos -->
            <div class="w-[52%] mx-auto grid grid-cols-2 gap-1 sm:gap-1.5">
              <div class="aspect-[4/3] bg-white rounded-[3px] shadow-sm overflow-hidden border border-white">
                <!-- FOTO HATI #9 -->
                ${imgTag(P.slide20.heart9, "Heart Photo 9", "w-full h-full object-cover", "https://placehold.co/240x180/fce7ee/58141c?text=Foto+9")}
              </div>
              <div class="aspect-[4/3] bg-white rounded-[3px] shadow-sm overflow-hidden border border-white">
                <!-- FOTO HATI #10 -->
                ${imgTag(P.slide20.heart10, "Heart Photo 10", "w-full h-full object-cover", "https://placehold.co/240x180/fce7ee/58141c?text=Foto+10")}
              </div>
            </div>

            <!-- Row 5: 1 Small Bottom Tip Photo -->
            <div class="w-[25%] mx-auto">
              <div class="aspect-square bg-white rounded-[3px] shadow-sm overflow-hidden border border-white">
                <!-- FOTO HATI #11 -->
                ${imgTag(P.slide20.heart11, "Heart Photo 11", "w-full h-full object-cover", "https://placehold.co/200x200/fce7ee/58141c?text=Foto+11")}
              </div>
            </div>
          </div>

          <!-- Bottom-Left Quote & Subtle Close Book Button -->
          <div class="w-full flex items-end justify-between gap-2 z-20 pb-4 pt-1">
            <p class="font-editorial text-[10px] sm:text-[11px] leading-snug text-[#58141c]/90 text-left max-w-[195px] sm:max-w-[225px]">
              I love you, I love who you are,<br/>
              and I love who you are becoming
            </p>
            <button id="btn-close-book" type="button"
              class="px-3 py-1.5 rounded-full bg-[#58141c] hover:bg-[#6e1d27] text-[#f8f4ec] border border-[#d8b068]/50 text-[10px] sm:text-[11px] font-editorial tracking-wide transition active:scale-95 shrink-0 shadow-md cursor-pointer">
              Tutup Buku ♡
            </button>
          </div>
          ${numBadge}
        </div>
      `;
  }
}

/**
 * =========================================================
 * 8. RENDER ENGINE & REALISTIC 3D PAGE CURL CONTROLLER
 * =========================================================
 */
const slotLeft = document.getElementById("slot-left");
const slotRight = document.getElementById("slot-right");
const flipSheet = document.getElementById("flip-sheet");
const flipFront = document.getElementById("flip-front");
const flipBack = document.getElementById("flip-back");
const underShadow = document.getElementById("under-shadow");
const cornerPrev = document.getElementById("corner-prev");
const cornerNext = document.getElementById("corner-next");

function attachDynamicPageListeners() {
  // Page 17: Interactive Vinyl, Tonearm & Tracklist (stopPropagation prevents swipe/curl conflicts)
  const vinylDisc = document.getElementById("vinyl-disc");
  const tonearmEl = document.getElementById("tonearm-assembly");
  if (vinylDisc) {
    vinylDisc.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleMusic();
    });
  }
  if (tonearmEl) {
    tonearmEl.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleMusic();
    });
  }
  document.querySelectorAll(".song-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const clickedIdx = Number(btn.getAttribute("data-song-idx"));
      if (state.activeSongIndex === clickedIdx && state.musicPlaying) {
        stopMusic();
      } else {
        state.activeSongIndex = clickedIdx;
        musicBoxStep = 0;
        startMusic();
      }
    });
  });

  // Page 19: Interactive Cake & Candle
  const flameEl = document.getElementById("candle-flame");
  const btnMic = document.getElementById("btn-mic-blow");
  const btnRelight = document.getElementById("btn-relight");

  if (flameEl) flameEl.addEventListener("click", extinguishCandle);
  if (btnMic) btnMic.addEventListener("click", startMicrophoneBlow);
  if (btnRelight) btnRelight.addEventListener("click", relightCandle);

  // Page 20: Close Book to Back Cover
  const btnCloseBook = document.getElementById("btn-close-book");
  if (btnCloseBook) {
    btnCloseBook.addEventListener("click", (e) => {
      e.stopPropagation();
      closeBookToBackCover();
    });
  }
}

function updatePaginationUI() {
  const jumpInput = document.getElementById("page-jump-input");
  if (state.isDesktop) {
    const spreadIdx = Math.floor(state.currentPage / 2);
    const leftNum = spreadIdx * 2 + 1;
    const rightNum = leftNum + 1;
    if (jumpInput && document.activeElement !== jumpInput) {
      jumpInput.value = `${leftNum} – ${rightNum}`;
    }
    document.getElementById("progress-fill").style.width = `${(rightNum / 20) * 100}%`;
    toggleNavDisabled(spreadIdx === 0, spreadIdx === 9);
  } else {
    if (jumpInput && document.activeElement !== jumpInput) {
      jumpInput.value = `${state.currentPage + 1}`;
    }
    document.getElementById("progress-fill").style.width = `${((state.currentPage + 1) / 20) * 100}%`;
    toggleNavDisabled(state.currentPage === 0, state.currentPage === 19);
  }
}

function toggleNavDisabled(isFirst, isLast) {
  document.getElementById("btn-prev").disabled = isFirst;
  document.getElementById("btn-prev-side").disabled = isFirst;
  document.getElementById("btn-next").disabled = isLast;
  document.getElementById("btn-next-side").disabled = isLast;
  cornerPrev.classList.toggle("is-disabled", isFirst);
  cornerNext.classList.toggle("is-disabled", isLast);
}

function renderStaticSpread() {
  state.isDesktop = window.innerWidth >= 768;

  if (state.isDesktop) {
    const spreadIdx = Math.floor(state.currentPage / 2);
    const leftIdx = spreadIdx * 2;
    const rightIdx = leftIdx + 1;
    state.currentPage = leftIdx;

    if (leftIdx !== 18 && rightIdx !== 18 && state.micActive) {
      stopMicrophone();
    }

    slotLeft.innerHTML = renderPageHTML(leftIdx, "L");
    slotRight.innerHTML = renderPageHTML(rightIdx, "R");
  } else {
    if (state.currentPage !== 18 && state.micActive) {
      stopMicrophone();
    }

    slotLeft.innerHTML = renderPageHTML(state.currentPage, "M");
    slotRight.innerHTML = "";
  }

  updatePaginationUI();
  attachDynamicPageListeners();
  updateMusicUI();
}

/**
 * Perform Realistic 3D Page Curl Animation (Desktop & Mobile)
 */
function performPageCurl(direction, customTargetPage = null) {
  if (state.isFlipping) return;
  state.isDesktop = window.innerWidth >= 768;

  if (state.isDesktop) {
    const curSpread = Math.floor(state.currentPage / 2);
    const targetSpread = customTargetPage !== null
      ? Math.floor(customTargetPage / 2)
      : (direction === "next" ? curSpread + 1 : curSpread - 1);
    if (targetSpread < 0 || targetSpread > 9 || targetSpread === curSpread) return;

    state.isFlipping = true;
    playPaperRustle();

    const oldLeft = curSpread * 2;
    const oldRight = curSpread * 2 + 1;
    const newLeft = targetSpread * 2;
    const newRight = targetSpread * 2 + 1;

    if (direction === "next") {
      // Right page peels off to left: reveal newRight underneath right slot
      slotLeft.innerHTML = renderPageHTML(oldLeft, "L");
      slotRight.innerHTML = renderPageHTML(newRight, "R");
      flipFront.innerHTML = renderPageHTML(oldRight, "FF");
      flipBack.innerHTML = renderPageHTML(newLeft, "FB");
      underShadow.style.background = "linear-gradient(to left, transparent 48%, rgba(20,4,6,0.34) 50%, transparent 72%)";
    } else {
      // Left page peels off to right: reveal newLeft underneath left slot
      slotLeft.innerHTML = renderPageHTML(newLeft, "L");
      slotRight.innerHTML = renderPageHTML(oldRight, "R");
      flipFront.innerHTML = renderPageHTML(newRight, "FF");
      flipBack.innerHTML = renderPageHTML(oldLeft, "FB");
      underShadow.style.background = "linear-gradient(to right, transparent 48%, rgba(20,4,6,0.34) 50%, transparent 72%)";
    }

    state.currentPage = newLeft;
    updatePaginationUI();

    flipSheet.style.display = "block";
    flipSheet.classList.remove("anim-curl-next", "anim-curl-prev");
    void flipSheet.offsetWidth;
    underShadow.style.opacity = "1";
    flipSheet.classList.add(direction === "next" ? "anim-curl-next" : "anim-curl-prev");

    setTimeout(() => {
      underShadow.style.opacity = "0";
      flipSheet.style.display = "none";
      flipSheet.classList.remove("anim-curl-next", "anim-curl-prev");
      flipFront.innerHTML = "";
      flipBack.innerHTML = "";
      state.isFlipping = false;
      renderStaticSpread();
    }, 680);
  } else {
    // Mobile 1-page 3D Page Curl
    const curPage = state.currentPage;
    const targetPage = customTargetPage !== null
      ? customTargetPage
      : (direction === "next" ? curPage + 1 : curPage - 1);
    if (targetPage < 0 || targetPage > 19 || targetPage === curPage) return;

    state.isFlipping = true;
    playPaperRustle();

    if (direction === "next") {
      slotLeft.innerHTML = renderPageHTML(targetPage, "M");
      flipFront.innerHTML = renderPageHTML(curPage, "FF");
      flipBack.innerHTML = `<div class="w-full h-full paper-cream opacity-95"></div>`;
      underShadow.style.background = "linear-gradient(to left, rgba(20,4,6,0.28), transparent 65%)";
    } else {
      slotLeft.innerHTML = renderPageHTML(curPage, "M");
      flipFront.innerHTML = renderPageHTML(targetPage, "FF");
      flipBack.innerHTML = `<div class="w-full h-full paper-cream opacity-95"></div>`;
      underShadow.style.background = "linear-gradient(to right, rgba(20,4,6,0.28), transparent 65%)";
    }

    state.currentPage = targetPage;
    updatePaginationUI();

    flipSheet.style.display = "block";
    flipSheet.classList.remove("anim-curl-next", "anim-curl-prev");
    void flipSheet.offsetWidth;
    underShadow.style.opacity = "1";
    flipSheet.classList.add(direction === "next" ? "anim-curl-next" : "anim-curl-prev");

    setTimeout(() => {
      underShadow.style.opacity = "0";
      flipSheet.style.display = "none";
      flipSheet.classList.remove("anim-curl-next", "anim-curl-prev");
      flipFront.innerHTML = "";
      flipBack.innerHTML = "";
      state.isFlipping = false;
      renderStaticSpread();
    }, 680);
  }
}

/**
 * =========================================================
 * 9. PHOTO LIGHTBOX (CLICK / TAP ANY PHOTO TO ZOOM & BROWSE)
 * =========================================================
 */
const lightboxState = {
  isOpen: false,
  items: [],
  index: 0
};

const lightboxEl = document.getElementById("photo-lightbox");
const lightboxImg = document.getElementById("lightbox-img");
const lightboxCaption = document.getElementById("lightbox-caption");
const lightboxCounter = document.getElementById("lightbox-counter");
const lightboxPrevBtn = document.getElementById("lightbox-prev");
const lightboxNextBtn = document.getElementById("lightbox-next");
const lightboxCloseBtn = document.getElementById("lightbox-close");

function collectVisiblePhotos() {
  const nodes = Array.from(document.querySelectorAll("#slot-left img, #slot-right img, #slot-left svg image, #slot-right svg image"));
  const items = [];
  nodes.forEach((node, idx) => {
    const isSvgImg = node.tagName.toLowerCase() === "image";
    const src = isSvgImg
      ? (node.getAttribute("href") || node.getAttribute("xlink:href") || "")
      : (node.currentSrc || node.getAttribute("src") || "");
    if (!src) return;
    const caption = isSvgImg
      ? `Memory #${idx + 1}`
      : (node.getAttribute("alt") || `Memory #${idx + 1}`);
    items.push({ node, src, caption });
  });
  return items;
}

function renderLightboxPhoto() {
  const item = lightboxState.items[lightboxState.index];
  if (!item) return;

  lightboxImg.src = item.src;
  lightboxImg.alt = item.caption;
  lightboxCaption.textContent = item.caption;

  const total = lightboxState.items.length;
  if (total > 1) {
    lightboxCounter.textContent = `${lightboxState.index + 1} / ${total}`;
    lightboxPrevBtn.classList.remove("hidden");
    lightboxNextBtn.classList.remove("hidden");
  } else {
    lightboxCounter.textContent = "";
    lightboxPrevBtn.classList.add("hidden");
    lightboxNextBtn.classList.add("hidden");
  }
}

function openLightbox(targetNode) {
  const items = collectVisiblePhotos();
  if (!items.length) return;
  const foundIdx = items.findIndex(it => it.node === targetNode);
  lightboxState.items = items;
  lightboxState.index = foundIdx >= 0 ? foundIdx : 0;
  lightboxState.isOpen = true;
  renderLightboxPhoto();
  lightboxEl.classList.add("is-open");
}

function closeLightbox() {
  if (!lightboxState.isOpen) return;
  lightboxState.isOpen = false;
  lightboxEl.classList.remove("is-open");
}

function stepLightbox(delta) {
  if (!lightboxState.isOpen || lightboxState.items.length <= 1) return;
  const total = lightboxState.items.length;
  lightboxState.index = (lightboxState.index + delta + total) % total;
  renderLightboxPhoto();
}

// Lightbox controls & backdrop dismiss
if (lightboxCloseBtn) lightboxCloseBtn.addEventListener("click", closeLightbox);
if (lightboxPrevBtn) lightboxPrevBtn.addEventListener("click", (e) => { e.stopPropagation(); stepLightbox(-1); });
if (lightboxNextBtn) lightboxNextBtn.addEventListener("click", (e) => { e.stopPropagation(); stepLightbox(1); });
if (lightboxEl) {
  lightboxEl.addEventListener("click", (e) => {
    if (e.target === lightboxEl) closeLightbox();
  });

  // Touch swipe inside Lightbox to browse photos on mobile
  let lbTouchX = 0;
  let lbTouchY = 0;
  lightboxEl.addEventListener("touchstart", (e) => {
    lbTouchX = e.changedTouches[0].clientX;
    lbTouchY = e.changedTouches[0].clientY;
  }, { passive: true });
  lightboxEl.addEventListener("touchend", (e) => {
    if (!lightboxState.isOpen) return;
    const dx = e.changedTouches[0].clientX - lbTouchX;
    const dy = e.changedTouches[0].clientY - lbTouchY;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      stepLightbox(dx < 0 ? 1 : -1);
    }
  }, { passive: true });
}

// Delegated click listener on the book to zoom any photo (<img> or SVG <image>)
document.getElementById("book-spread").addEventListener("click", (e) => {
  if (!state.isUnlocked || state.isFlipping) return;
  const target = e.target;
  const tag = target.tagName ? target.tagName.toLowerCase() : "";
  if ((tag === "img" || tag === "image") && target.closest(".page-slot")) {
    e.stopPropagation();
    openLightbox(target);
  }
});

/**
 * =========================================================
 * 10. DIRECT PAGE JUMP INPUT & NAVIGATION CONTROLS
 * =========================================================
 */
function jumpToTypedPage(rawVal) {
  const match = String(rawVal || "").match(/\d+/);
  if (!match) {
    updatePaginationUI();
    return;
  }
  const num = parseInt(match[0], 10);
  if (isNaN(num) || num < 1 || num > 20) {
    showToast("Masukkan nomor halaman antara 1 sampai 20");
    updatePaginationUI();
    return;
  }

  const targetIdx = num - 1;
  state.isDesktop = window.innerWidth >= 768;

  if (state.isDesktop) {
    const curSpread = Math.floor(state.currentPage / 2);
    const targetSpread = Math.floor(targetIdx / 2);
    if (targetSpread === curSpread) {
      updatePaginationUI();
      return;
    }
    performPageCurl(targetSpread > curSpread ? "next" : "prev", targetIdx);
  } else {
    if (targetIdx === state.currentPage) {
      updatePaginationUI();
      return;
    }
    performPageCurl(targetIdx > state.currentPage ? "next" : "prev", targetIdx);
  }
}

const pageJumpInput = document.getElementById("page-jump-input");
let skipNextBlurJump = false;

if (pageJumpInput) {
  pageJumpInput.addEventListener("focus", () => {
    pageJumpInput.value = "";
  });

  // Auto-insert " – " when typing page numbers on Desktop
  pageJumpInput.addEventListener("input", (e) => {
    const isDeleting = e.inputType && e.inputType.startsWith("delete");
    const raw = pageJumpInput.value;

    // Mobile shows 1 page at a time: keep only up to 2 digits
    if (!state.isDesktop) {
      pageJumpInput.value = raw.replace(/\D/g, "").slice(0, 2);
      return;
    }

    if (isDeleting) return;

    // Split around dash if already present
    if (raw.includes("–") || raw.includes("-")) {
      const parts = raw.split(/[–-]/);
      const leftDigits = (parts[0] || "").replace(/\D/g, "").slice(0, 2);
      const rightDigits = (parts[1] || "").replace(/\D/g, "").slice(0, 2);

      // Smart promotion for 2-digit spreads (e.g., typing "1" -> "1 – ", then typing "3" -> "13 – ")
      if (leftDigits === "1" && rightDigits.length === 1 && rightDigits !== "2") {
        pageJumpInput.value = `1${rightDigits} – `;
        return;
      }

      if (leftDigits) {
        pageJumpInput.value = `${leftDigits} – ${rightDigits}`;
      } else {
        pageJumpInput.value = "";
      }
      return;
    }

    // No dash yet: extract digits and auto-append " – "
    const digits = raw.replace(/\D/g, "").slice(0, 2);
    if (!digits) {
      pageJumpInput.value = "";
      return;
    }
    pageJumpInput.value = `${digits} – `;
  });

  pageJumpInput.addEventListener("keydown", (e) => {
    // Smooth Backspace when cursor is right after " – "
    if (e.key === "Backspace" && state.isDesktop && pageJumpInput.value.endsWith(" – ")) {
      e.preventDefault();
      const leftDigits = pageJumpInput.value.replace(/\D/g, "");
      const trimmed = leftDigits.slice(0, -1);
      pageJumpInput.value = trimmed;
      return;
    }

    if (e.key === "Enter") {
      e.preventDefault();
      const val = pageJumpInput.value;
      skipNextBlurJump = true;
      pageJumpInput.blur();
      jumpToTypedPage(val);
    } else if (e.key === "Escape") {
      skipNextBlurJump = true;
      pageJumpInput.blur();
      updatePaginationUI();
    }
  });

  pageJumpInput.addEventListener("blur", () => {
    if (skipNextBlurJump) {
      skipNextBlurJump = false;
      return;
    }
    if (pageJumpInput.value.trim() !== "") {
      jumpToTypedPage(pageJumpInput.value);
    } else {
      updatePaginationUI();
    }
  });
}

// Navigation Buttons, Corner Curls & Global Music Toggle
document.getElementById("btn-prev").addEventListener("click", () => performPageCurl("prev"));
document.getElementById("btn-prev-side").addEventListener("click", () => performPageCurl("prev"));
document.getElementById("btn-next").addEventListener("click", () => performPageCurl("next"));
document.getElementById("btn-next-side").addEventListener("click", () => performPageCurl("next"));
cornerPrev.addEventListener("click", () => performPageCurl("prev"));
cornerNext.addEventListener("click", () => performPageCurl("next"));
document.getElementById("btn-music-toggle").addEventListener("click", toggleMusic);

// Keyboard Arrows & Lightbox Shortcuts
window.addEventListener("keydown", (e) => {
  if (lightboxState.isOpen) {
    if (e.key === "Escape") closeLightbox();
    else if (e.key === "ArrowRight") stepLightbox(1);
    else if (e.key === "ArrowLeft") stepLightbox(-1);
    return;
  }
  if (!state.isUnlocked || e.target.tagName === "INPUT") return;
  if (e.key === "ArrowRight") performPageCurl("next");
  if (e.key === "ArrowLeft") performPageCurl("prev");
});

// Touch Swipe for Mobile
const bookSpreadEl = document.getElementById("book-spread");
let touchStartX = 0;
let touchStartY = 0;
bookSpreadEl.addEventListener("touchstart", (e) => {
  touchStartX = e.changedTouches[0].clientX;
  touchStartY = e.changedTouches[0].clientY;
}, { passive: true });

bookSpreadEl.addEventListener("touchend", (e) => {
  if (!state.isUnlocked || lightboxState.isOpen) return;
  const dx = e.changedTouches[0].clientX - touchStartX;
  const dy = e.changedTouches[0].clientY - touchStartY;
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
    if (dx < 0) performPageCurl("next");
    else performPageCurl("prev");
  }
}, { passive: true });

// Responsive Resize Handler
let resizeTimer;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    const nowDesktop = window.innerWidth >= 768;
    if (nowDesktop !== state.isDesktop && !state.isFlipping) {
      renderStaticSpread();
    }
  }, 120);
});

// Boot Application
window.addEventListener("DOMContentLoaded", () => {
  initAmbientParticles();
  initWelcomeScreen();
  initBackCover();
  renderStaticSpread();
  updateMusicUI();
});
