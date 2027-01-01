/* =========================================================
   Ecuador Holiday English Studio — 7th Grade EFL
   Interactive Game Logic: Audio, TTS, and 3 Classroom Modes
   ========================================================= */

(() => {
  'use strict';

  /* =======================================================
     1. SOUND EFFECTS ENGINE (Web Audio API)
     ======================================================= */
  let audioCtx = null;
  let sfxEnabled = true;

  function getAudioContext() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, duration, type = 'sine', volume = 0.14, delay = 0) {
    if (!sfxEnabled) return;
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  const SFX = {
    click() {
      playTone(540, 0.07, 'triangle', 0.1);
    },
    vote() {
      playTone(620, 0.06, 'sine', 0.11);
      playTone(820, 0.08, 'sine', 0.11, 0.05);
    },
    tick() {
      playTone(880, 0.035, 'square', 0.05);
    },
    error() {
      playTone(300, 0.14, 'sawtooth', 0.09, 0);
      playTone(230, 0.2, 'sawtooth', 0.09, 0.12);
    },
    success() {
      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
      notes.forEach((n, idx) => playTone(n, 0.18, 'triangle', 0.14, idx * 0.08));
    },
    reveal() {
      const notes = [440, 554.37, 659.25, 880];
      notes.forEach((n, idx) => playTone(n, 0.22, 'sine', 0.14, idx * 0.09));
    },
    timerDone() {
      playTone(784, 0.18, 'triangle', 0.16, 0);
      playTone(987.77, 0.18, 'triangle', 0.16, 0.15);
      playTone(1174.66, 0.35, 'triangle', 0.16, 0.3);
    },
    chime() {
      playTone(659.25, 0.12, 'sine', 0.11, 0);
      playTone(987.77, 0.2, 'sine', 0.11, 0.09);
    },
  };

  /* =======================================================
     2. TEXT-TO-SPEECH ENGINE (Web Speech API)
     ======================================================= */
  let preferredVoice = null;
  let activeTtsBtn = null;

  function loadEnglishVoice() {
    if (!('speechSynthesis' in window)) return;
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return;

    preferredVoice =
      voices.find((v) => v.lang === 'en-US' && /Google|Natural|Aria|Jenny|Samantha/i.test(v.name)) ||
      voices.find((v) => v.lang === 'en-US') ||
      voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('en')) ||
      null;
  }

  if ('speechSynthesis' in window) {
    loadEnglishVoice();
    window.speechSynthesis.onvoiceschanged = loadEnglishVoice;
  }

  function speakEnglish(text, triggerBtn = null) {
    if (!text) return;
    if (activeTtsBtn) {
      activeTtsBtn.classList.remove('speaking');
      activeTtsBtn = null;
    }

    if (!('speechSynthesis' in window)) {
      SFX.chime();
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = 0.92;
      utterance.pitch = 1.02;
      if (preferredVoice) utterance.voice = preferredVoice;

      if (triggerBtn) {
        activeTtsBtn = triggerBtn;
        triggerBtn.classList.add('speaking');
      }

      const clearSpeaking = () => {
        if (triggerBtn) triggerBtn.classList.remove('speaking');
        if (activeTtsBtn === triggerBtn) activeTtsBtn = null;
      };

      utterance.onend = clearSpeaking;
      utterance.onerror = clearSpeaking;

      window.speechSynthesis.speak(utterance);
    } catch {
      SFX.chime();
    }
  }

  /* =======================================================
     3. CONFETTI CELEBRATION
     ======================================================= */
  const confettiCanvas = document.getElementById('confetti-canvas');
  const confettiCtx = confettiCanvas.getContext('2d');
  let confettiPieces = [];
  let confettiAnimId = null;

  function resizeConfetti() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }
  resizeConfetti();
  window.addEventListener('resize', resizeConfetti);

  function launchConfetti() {
    const colors = ['#2563EB', '#16A34A', '#F59E0B', '#EF4444', '#8B5CF6', '#0EA5E9'];
    for (let i = 0; i < 75; i++) {
      confettiPieces.push({
        x: window.innerWidth * (0.2 + Math.random() * 0.6),
        y: window.innerHeight * 0.25 + (Math.random() * 60 - 30),
        vx: (Math.random() - 0.5) * 11,
        vy: -Math.random() * 9 - 3,
        size: Math.random() * 8 + 5,
        color: colors[Math.floor(Math.random() * colors.length)],
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.25,
        life: 1,
      });
    }
    if (!confettiAnimId) animateConfetti();
  }

  function animateConfetti() {
    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    confettiPieces = confettiPieces.filter((p) => p.life > 0 && p.y < confettiCanvas.height + 30);

    for (const p of confettiPieces) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.28;
      p.rot += p.vRot;
      p.life -= 0.012;

      confettiCtx.save();
      confettiCtx.globalAlpha = Math.max(0, p.life);
      confettiCtx.translate(p.x, p.y);
      confettiCtx.rotate(p.rot);
      confettiCtx.fillStyle = p.color;
      confettiCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
      confettiCtx.restore();
    }

    if (confettiPieces.length > 0) {
      confettiAnimId = requestAnimationFrame(animateConfetti);
    } else {
      confettiAnimId = null;
      confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
  }

  /* =======================================================
     4. TOP NAVIGATION & SFX TOGGLE
     ======================================================= */
  const modeTabs = document.querySelectorAll('.mode-tab');
  const gamePanels = document.querySelectorAll('.game-panel');

  modeTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      SFX.click();
      const targetMode = tab.dataset.mode;
      modeTabs.forEach((t) => {
        const isActive = t.dataset.mode === targetMode;
        t.classList.toggle('active', isActive);
        t.setAttribute('aria-selected', String(isActive));
      });
      gamePanels.forEach((p) => {
        p.classList.toggle('active', p.id === `panel-${targetMode}`);
      });
    });
  });

  const soundToggleBtn = document.getElementById('sound-toggle-btn');
  const soundToggleIcon = document.getElementById('sound-toggle-icon');
  const soundToggleLabel = document.getElementById('sound-toggle-label');

  soundToggleBtn.addEventListener('click', () => {
    sfxEnabled = !sfxEnabled;
    soundToggleBtn.setAttribute('aria-pressed', String(sfxEnabled));
    soundToggleIcon.textContent = sfxEnabled ? '🔊' : '🔇';
    soundToggleLabel.textContent = sfxEnabled ? 'SFX On' : 'SFX Off';
    if (sfxEnabled) SFX.click();
  });

  /* =======================================================
     5. FLOATING SURVIVAL PHRASE BUTTON
     ======================================================= */
  const survivalFab = document.getElementById('survival-fab');
  const survivalCallout = document.getElementById('survival-callout');
  const survivalCloseBtn = document.getElementById('survival-close-btn');
  const survivalReplayBtn = document.getElementById('survival-replay-btn');

  survivalFab.addEventListener('click', () => {
    const isHidden = survivalCallout.classList.contains('hidden');
    survivalCallout.classList.toggle('hidden', !isHidden);
    survivalFab.setAttribute('aria-expanded', String(isHidden));
    SFX.chime();
    speakEnglish('Can I ask a question?', survivalReplayBtn);
  });

  survivalCloseBtn.addEventListener('click', () => {
    SFX.click();
    survivalCallout.classList.add('hidden');
    survivalFab.setAttribute('aria-expanded', 'false');
  });

  survivalReplayBtn.addEventListener('click', () => {
    speakEnglish('Can I ask a question?', survivalReplayBtn);
  });

  /* =======================================================
     6. MODE 1: WORD ORDER DETECTIVE (SPOT THE TRAP!)
     ======================================================= */
  const DETECTIVE_LEVELS = [
    {
      id: 1,
      theme: '🎁 Presents',
      trap: 'We open always presents.',
      correct: 'We always open presents.',
      trappedTokens: ['We', 'open', 'always', 'presents'],
      correctTokens: ['We', 'always', 'open', 'presents'],
      hint: 'Put the adverb "always" (100%) BEFORE the verb "open"!',
    },
    {
      id: 2,
      theme: '🎆 Fireworks',
      trap: 'They watch usually fireworks.',
      correct: 'They usually watch fireworks.',
      trappedTokens: ['They', 'watch', 'usually', 'fireworks'],
      correctTokens: ['They', 'usually', 'watch', 'fireworks'],
      hint: 'Put the adverb "usually" (80%) BEFORE the verb "watch"!',
    },
    {
      id: 3,
      theme: '🍲 Warm Food',
      trap: 'She eats never cold soup.',
      correct: 'She never eats cold soup.',
      trappedTokens: ['She', 'eats', 'never', 'cold', 'soup'],
      correctTokens: ['She', 'never', 'eats', 'cold', 'soup'],
      hint: 'Put "never" (0%) BEFORE the 3rd-person verb "eats"!',
    },
    {
      id: 4,
      theme: '🎄 Christmas',
      trap: 'My family celebrates always Christmas.',
      correct: 'My family always celebrates Christmas.',
      trappedTokens: ['My', 'family', 'celebrates', 'always', 'Christmas'],
      correctTokens: ['My', 'family', 'always', 'celebrates', 'Christmas'],
      hint: 'Put "always" BEFORE the verb "celebrates"!',
    },
    {
      id: 5,
      theme: '🏖️ Carnival Trip',
      trap: 'He travels usually to the beach on Carnival.',
      correct: 'He usually travels to the beach on Carnival.',
      trappedTokens: ['He', 'travels', 'usually', 'to', 'the', 'beach', 'on', 'Carnival'],
      correctTokens: ['He', 'usually', 'travels', 'to', 'the', 'beach', 'on', 'Carnival'],
      hint: 'Put "usually" BEFORE "travels" (notice the -s on travels for "He")!',
    },
    {
      id: 6,
      theme: '🎂 Birthday Cake',
      trap: 'She always eat cake on her birthday.',
      correct: 'She always eats cake on her birthday.',
      trappedTokens: ['She', 'always', 'eat', 'cake', 'on', 'her', 'birthday'],
      correctTokens: ['She', 'always', 'eats', 'cake', 'on', 'her', 'birthday'],
      hint: '3rd Person -S Alert! Click "eats" in the yellow box so "She" matches "eats"!',
      isThirdPersonAlert: true,
      wrongVerb: 'eat',
      fixedVerb: 'eats',
    },
    {
      id: 7,
      theme: '🎈 Birthday Friends',
      trap: 'We invite always friends for birthdays.',
      correct: 'We always invite friends for birthdays.',
      trappedTokens: ['We', 'invite', 'always', 'friends', 'for', 'birthdays'],
      correctTokens: ['We', 'always', 'invite', 'friends', 'for', 'birthdays'],
      hint: 'Put "always" BEFORE the verb "invite"!',
    },
    {
      id: 8,
      theme: '🎭 New Year’s Eve',
      trap: "I wear never a costume on New Year's Eve.",
      correct: "I never wear a costume on New Year's Eve.",
      trappedTokens: ['I', 'wear', 'never', 'a', 'costume', 'on', "New Year's Eve"],
      correctTokens: ['I', 'never', 'wear', 'a', 'costume', 'on', "New Year's Eve"],
      hint: 'Put "never" (0%) BEFORE the verb "wear"!',
    },
  ];

  const detectiveState = {
    currentIndex: 0,
    score: 0,
    streak: 0,
    solvedIds: new Set(),
    bankTiles: [], // { id, text }
    answerTiles: [], // { id, text }
    verbFixed: false,
    levelSolvedNow: false,
  };

  // DOM refs for Mode 1
  const detScoreEl = document.getElementById('detective-score');
  const detStreakEl = document.getElementById('detective-streak');
  const detLevelDotsEl = document.getElementById('detective-level-dots');
  const detLevelBadge = document.getElementById('detective-level-badge');
  const detThemeBadge = document.getElementById('detective-theme-badge');
  const detAlertBadge = document.getElementById('detective-alert-badge');
  const detTrapText = document.getElementById('detective-trap-text');
  const detTrapTts = document.getElementById('detective-trap-tts');
  const detHintBtn = document.getElementById('detective-hint-btn');
  const detHintText = document.getElementById('detective-hint-text');
  const detResetBtn = document.getElementById('detective-reset-btn');
  const thirdPersonBox = document.getElementById('third-person-fix-box');
  const verbChoiceWrong = document.getElementById('verb-choice-wrong');
  const verbChoiceRight = document.getElementById('verb-choice-right');
  const detAnswerZone = document.getElementById('detective-answer-zone');
  const detBankZone = document.getElementById('detective-bank-zone');
  const detFeedback = document.getElementById('detective-feedback');
  const detCheckBtn = document.getElementById('detective-check-btn');
  const detSolvedTts = document.getElementById('detective-solved-tts');
  const detNextBtn = document.getElementById('detective-next-btn');

  function getTileClass(word, level) {
    const lower = word.toLowerCase();
    if (lower === 'always') return 'tile-adverb';
    if (lower === 'usually') return 'tile-adverb-usually';
    if (lower === 'never') return 'tile-adverb-never';
    if (level.isThirdPersonAlert && (lower === level.wrongVerb || lower === level.fixedVerb)) {
      return 'tile-verb-alert';
    }
    return '';
  }

  function renderDetectiveLevelDots() {
    detLevelDotsEl.innerHTML = '';
    DETECTIVE_LEVELS.forEach((lvl, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'level-dot-btn';
      if (idx === detectiveState.currentIndex) btn.classList.add('current');
      if (detectiveState.solvedIds.has(lvl.id)) btn.classList.add('solved');
      btn.textContent = detectiveState.solvedIds.has(lvl.id) ? `✓ L${lvl.id}` : `L${lvl.id}`;
      btn.title = `Level ${lvl.id}: ${lvl.theme}`;
      btn.addEventListener('click', () => {
        SFX.click();
        loadDetectiveLevel(idx);
      });
      detLevelDotsEl.appendChild(btn);
    });
  }

  function loadDetectiveLevel(index) {
    detectiveState.currentIndex = index;
    const lvl = DETECTIVE_LEVELS[index];
    detectiveState.verbFixed = false;
    detectiveState.levelSolvedNow = false;

    detectiveState.bankTiles = lvl.trappedTokens.map((text, idx) => ({
      id: `tile-${lvl.id}-${idx}`,
      text,
    }));
    detectiveState.answerTiles = [];

    detLevelBadge.textContent = `Level ${lvl.id} of ${DETECTIVE_LEVELS.length}`;
    detThemeBadge.textContent = lvl.theme;
    detTrapText.textContent = `"${lvl.trap}"`;
    detHintText.textContent = `💡 Hint: ${lvl.hint}`;
    detHintText.classList.add('hidden');

    // Special 3rd person -s alert handling (Level 6)
    const isAlert = Boolean(lvl.isThirdPersonAlert);
    detAlertBadge.classList.toggle('hidden', !isAlert);
    thirdPersonBox.classList.toggle('hidden', !isAlert);
    thirdPersonBox.classList.remove('fixed');
    verbChoiceRight.classList.remove('selected');

    detAnswerZone.classList.remove('solved-zone', 'shake');
    detFeedback.classList.add('hidden');
    detFeedback.className = 'feedback-banner hidden';
    detSolvedTts.classList.add('hidden');
    detNextBtn.classList.add('hidden');
    detCheckBtn.disabled = false;

    renderDetectiveLevelDots();
    renderDetectiveTiles();
  }

  function renderDetectiveTiles() {
    const lvl = DETECTIVE_LEVELS[detectiveState.currentIndex];

    // Render Answer Zone
    detAnswerZone.innerHTML = '';
    if (detectiveState.answerTiles.length === 0) {
      const placeholder = document.createElement('span');
      placeholder.className = 'zone-placeholder';
      placeholder.textContent = 'Click the word tiles below to build the correct sentence...';
      detAnswerZone.appendChild(placeholder);
    } else {
      detectiveState.answerTiles.forEach((tile) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `word-tile tile-in-answer ${getTileClass(tile.text, lvl)}`.trim();
        btn.textContent = tile.text;
        btn.title = 'Click to move back to Word Tiles';
        btn.addEventListener('click', () => {
          if (detectiveState.levelSolvedNow) return;
          SFX.click();
          detectiveState.answerTiles = detectiveState.answerTiles.filter((t) => t.id !== tile.id);
          detectiveState.bankTiles.push(tile);
          detFeedback.classList.add('hidden');
          renderDetectiveTiles();
        });
        detAnswerZone.appendChild(btn);
      });
    }

    // Render Bank Zone
    detBankZone.innerHTML = '';
    if (detectiveState.bankTiles.length === 0) {
      const doneMsg = document.createElement('span');
      doneMsg.className = 'zone-placeholder';
      doneMsg.textContent = 'All tiles placed! Click "Check Sentence" below.';
      detBankZone.appendChild(doneMsg);
    } else {
      detectiveState.bankTiles.forEach((tile) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `word-tile ${getTileClass(tile.text, lvl)}`.trim();
        btn.textContent = tile.text;
        btn.title = 'Click to add to your sentence';
        btn.addEventListener('click', () => {
          if (detectiveState.levelSolvedNow) return;
          SFX.click();
          detectiveState.bankTiles = detectiveState.bankTiles.filter((t) => t.id !== tile.id);
          detectiveState.answerTiles.push(tile);
          detFeedback.classList.add('hidden');
          renderDetectiveTiles();
        });
        detBankZone.appendChild(btn);
      });
    }
  }

  // Level 6: 3rd Person -S Alert fix buttons
  verbChoiceWrong.addEventListener('click', () => {
    SFX.error();
    detFeedback.textContent = '⚠️ Almost! "She" is 3rd person singular — we need to add -s to the verb!';
    detFeedback.className = 'feedback-banner error';
  });

  verbChoiceRight.addEventListener('click', () => {
    const lvl = DETECTIVE_LEVELS[detectiveState.currentIndex];
    if (!lvl.isThirdPersonAlert) return;

    detectiveState.verbFixed = true;
    SFX.chime();
    thirdPersonBox.classList.add('fixed');
    verbChoiceRight.classList.add('selected');

    // Upgrade 'eat' -> 'eats' wherever the tile currently is
    detectiveState.bankTiles.forEach((t) => {
      if (t.text === lvl.wrongVerb) t.text = lvl.fixedVerb;
    });
    detectiveState.answerTiles.forEach((t) => {
      if (t.text === lvl.wrongVerb) t.text = lvl.fixedVerb;
    });

    detFeedback.textContent = '✅ Great catch! "eat" is now "eats"! Now build the full sentence.';
    detFeedback.className = 'feedback-banner success';
    renderDetectiveTiles();
  });

  detTrapTts.addEventListener('click', () => {
    const lvl = DETECTIVE_LEVELS[detectiveState.currentIndex];
    speakEnglish(lvl.trap, detTrapTts);
  });

  detHintBtn.addEventListener('click', () => {
    SFX.click();
    detHintText.classList.toggle('hidden');
  });

  detResetBtn.addEventListener('click', () => {
    SFX.click();
    loadDetectiveLevel(detectiveState.currentIndex);
  });

  detCheckBtn.addEventListener('click', () => {
    const lvl = DETECTIVE_LEVELS[detectiveState.currentIndex];

    if (detectiveState.answerTiles.length < lvl.correctTokens.length) {
      SFX.error();
      detFeedback.textContent = '🧩 Place ALL the word tiles into your sentence first!';
      detFeedback.className = 'feedback-banner error';
      return;
    }

    const userWords = detectiveState.answerTiles.map((t) => t.text);
    const isCorrect =
      userWords.length === lvl.correctTokens.length &&
      userWords.every((w, idx) => w === lvl.correctTokens[idx]);

    if (isCorrect) {
      detectiveState.levelSolvedNow = true;
      SFX.success();
      launchConfetti();

      if (!detectiveState.solvedIds.has(lvl.id)) {
        detectiveState.solvedIds.add(lvl.id);
        detectiveState.streak += 1;
        detectiveState.score += 100 + (detectiveState.streak > 1 ? 25 : 0);
      }

      detScoreEl.textContent = String(detectiveState.score);
      detStreakEl.textContent = String(detectiveState.streak);

      detAnswerZone.classList.add('solved-zone');
      detFeedback.textContent = `🎉 Awesome Detective Work! "${lvl.correct}"`;
      detFeedback.className = 'feedback-banner success';
      detSolvedTts.classList.remove('hidden');
      detNextBtn.classList.remove('hidden');
      detNextBtn.textContent =
        detectiveState.currentIndex < DETECTIVE_LEVELS.length - 1
          ? 'Next Level ➡️'
          : 'Play Again from Level 1 🔁';
      detCheckBtn.disabled = true;
      renderDetectiveLevelDots();
    } else {
      SFX.error();
      detectiveState.streak = 0;
      detStreakEl.textContent = '0';
      detAnswerZone.classList.remove('shake');
      void detAnswerZone.offsetWidth;
      detAnswerZone.classList.add('shake');

      if (lvl.isThirdPersonAlert && !detectiveState.verbFixed) {
        detFeedback.textContent = '🚨 3rd Person -S Alert! Click "eats" in the yellow box to fix the verb!';
      } else {
        detFeedback.textContent = '❌ Oops! Watch out for the trap — remember: Adverb BEFORE Verb!';
      }
      detFeedback.className = 'feedback-banner error';
    }
  });

  detSolvedTts.addEventListener('click', () => {
    const lvl = DETECTIVE_LEVELS[detectiveState.currentIndex];
    speakEnglish(lvl.correct, detSolvedTts);
  });

  detNextBtn.addEventListener('click', () => {
    SFX.click();
    const nextIdx = (detectiveState.currentIndex + 1) % DETECTIVE_LEVELS.length;
    loadDetectiveLevel(nextIdx);
  });

  loadDetectiveLevel(0);

  /* =======================================================
     7. MODE 2: ECUADORIAN HOLIDAY TALK SHOW SPINNER
     ======================================================= */
  const HOLIDAY_SEGMENTS = [
    {
      label: 'Christmas',
      shortLabel: 'Christmas',
      phonetic: '"KRÍS-mas" — Silent T!',
      emoji: '🎄',
      color: '#EF4444',
      textColor: '#FFFFFF',
    },
    {
      label: "New Year's Eve",
      shortLabel: "New Year's",
      phonetic: '"nú YÍRS ív"',
      emoji: '🎆',
      color: '#8B5CF6',
      textColor: '#FFFFFF',
    },
    {
      label: 'Carnival',
      shortLabel: 'Carnival',
      phonetic: '"KÁR-ni-vol"',
      emoji: '🎭',
      color: '#F59E0B',
      textColor: '#FFFFFF',
    },
    {
      label: 'Birthday',
      shortLabel: 'Birthday',
      phonetic: '"BÉRZ-dei"',
      emoji: '🎂',
      color: '#0EA5E9',
      textColor: '#FFFFFF',
    },
  ];

  const FREQUENCY_SEGMENTS = [
    {
      label: '100% ALWAYS',
      shortLabel: '100% ALWAYS',
      adverb: 'always',
      percent: '100%',
      emoji: '🟢',
      color: '#16A34A',
      textColor: '#FFFFFF',
      pillClass: 'freq-always',
    },
    {
      label: '80% USUALLY',
      shortLabel: '80% USUALLY',
      adverb: 'usually',
      percent: '80%',
      emoji: '🔵',
      color: '#2563EB',
      textColor: '#FFFFFF',
      pillClass: 'freq-usually',
    },
    {
      label: '0% NEVER',
      shortLabel: '0% NEVER',
      adverb: 'never',
      percent: '0%',
      emoji: '🔴',
      color: '#DC2626',
      textColor: '#FFFFFF',
      pillClass: 'freq-never',
    },
  ];

  const holidayCanvas = document.getElementById('holiday-wheel-canvas');
  const freqCanvas = document.getElementById('freq-wheel-canvas');

  const wheelState = {
    holidayAngle: 0,
    freqAngle: 0,
    spinningHoliday: false,
    spinningFreq: false,
    selectedHoliday: null,
    selectedFreq: null,
  };

  function drawWheel(canvas, segments, rotation) {
    const ctx = canvas.getContext('2d');
    const size = canvas.width;
    const center = size / 2;
    const radius = center - 8;
    const slice = (Math.PI * 2) / segments.length;

    ctx.clearRect(0, 0, size, size);

    // Outer white rim
    ctx.beginPath();
    ctx.arc(center, center, radius + 6, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();

    segments.forEach((seg, i) => {
      const start = rotation + i * slice;
      const end = start + slice;

      ctx.beginPath();
      ctx.moveTo(center, center);
      ctx.arc(center, center, radius, start, end);
      ctx.closePath();
      ctx.fillStyle = seg.color;
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#FFFFFF';
      ctx.stroke();

      // Label & emoji inside slice
      ctx.save();
      ctx.translate(center, center);
      ctx.rotate(start + slice / 2);
      ctx.textAlign = 'right';
      ctx.fillStyle = seg.textColor;
      ctx.font = 'bold 21px Fredoka, Nunito, sans-serif';
      ctx.fillText(seg.shortLabel, radius - 20, 7);
      ctx.font = '24px sans-serif';
      ctx.fillText(seg.emoji, radius - 22, -16);
      ctx.restore();
    });

    // Center hub
    ctx.beginPath();
    ctx.arc(center, center, 28, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#0F172A';
    ctx.stroke();

    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 18px Fredoka, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('GO', center, center + 1);
  }

  function getWinnerIndex(rotation, count) {
    const slice = (Math.PI * 2) / count;
    const pointerAngle = -Math.PI / 2; // Top pointer
    const normalized = (((pointerAngle - rotation) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    return Math.floor(normalized / slice) % count;
  }

  function spinSingleWheel(which, onDone) {
    const isHoliday = which === 'holiday';
    if (isHoliday && wheelState.spinningHoliday) return;
    if (!isHoliday && wheelState.spinningFreq) return;

    if (isHoliday) wheelState.spinningHoliday = true;
    else wheelState.spinningFreq = true;

    const canvas = isHoliday ? holidayCanvas : freqCanvas;
    const segments = isHoliday ? HOLIDAY_SEGMENTS : FREQUENCY_SEGMENTS;
    const startAngle = isHoliday ? wheelState.holidayAngle : wheelState.freqAngle;
    const extraSpins = 4 + Math.random() * 2.5;
    const targetAngle = startAngle + extraSpins * Math.PI * 2 + Math.random() * Math.PI * 2;
    const duration = isHoliday ? 2400 : 2750;
    const startTime = performance.now();
    let lastTickIdx = getWinnerIndex(startAngle, segments.length);

    function frame(now) {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - t, 3);
      const currentAngle = startAngle + (targetAngle - startAngle) * eased;

      if (isHoliday) wheelState.holidayAngle = currentAngle;
      else wheelState.freqAngle = currentAngle;

      drawWheel(canvas, segments, currentAngle);

      const currentIdx = getWinnerIndex(currentAngle, segments.length);
      if (currentIdx !== lastTickIdx) {
        lastTickIdx = currentIdx;
        SFX.tick();
      }

      if (t < 1) {
        requestAnimationFrame(frame);
      } else {
        if (isHoliday) {
          wheelState.spinningHoliday = false;
          wheelState.selectedHoliday = segments[currentIdx];
        } else {
          wheelState.spinningFreq = false;
          wheelState.selectedFreq = segments[currentIdx];
        }
        SFX.chime();
        updateTalkShowUI();
        if (onDone) onDone();
      }
    }

    requestAnimationFrame(frame);
  }

  // DOM refs for Mode 2
  const spinBothBtn = document.getElementById('spin-both-btn');
  const spinHolidayBtn = document.getElementById('spin-holiday-btn');
  const spinFreqBtn = document.getElementById('spin-freq-btn');

  const holidayResultEmoji = document.getElementById('holiday-result-emoji');
  const holidayResultName = document.getElementById('holiday-result-name');
  const holidayResultPhonetic = document.getElementById('holiday-result-phonetic');
  const holidayResultTts = document.getElementById('holiday-result-tts');

  const freqResultEmoji = document.getElementById('freq-result-emoji');
  const freqResultName = document.getElementById('freq-result-name');
  const freqResultSub = document.getElementById('freq-result-sub');
  const freqResultTts = document.getElementById('freq-result-tts');

  const flowComboBadge = document.getElementById('flow-combo-badge');
  const flowQuestionText = document.getElementById('flow-question-text');
  const flowStarterText = document.getElementById('flow-starter-text');
  const flowFollowupText = document.getElementById('flow-followup-text');
  const flowQTts = document.getElementById('flow-q-tts');
  const flowStarterTts = document.getElementById('flow-starter-tts');
  const flowFollowupTts = document.getElementById('flow-followup-tts');

  function updateTalkShowUI() {
    const h = wheelState.selectedHoliday;
    const f = wheelState.selectedFreq;

    if (h) {
      holidayResultEmoji.textContent = h.emoji;
      holidayResultName.textContent = h.label;
      holidayResultPhonetic.textContent = h.phonetic;
      holidayResultPhonetic.classList.remove('hidden');
      holidayResultTts.classList.remove('hidden');
    }

    if (f) {
      freqResultEmoji.textContent = f.emoji;
      freqResultName.textContent = f.label;
      freqResultSub.textContent = `Adverb: "${f.adverb}" (${f.percent})`;
      freqResultSub.classList.remove('hidden');
      freqResultTts.classList.remove('hidden');
    }

    const holidayName = h ? h.label : '[Holiday]';
    const adverbWord = f ? f.adverb : '[adverb]';
    const freqClass = f ? f.pillClass : '';

    if (h && f) {
      flowComboBadge.textContent = `${h.emoji} ${h.label} + ${f.emoji} ${f.label}`;
      flowComboBadge.classList.remove('hidden');
    }

    flowQuestionText.innerHTML = `How does your family celebrate <span class="blank-pill">${holidayName}</span>?`;
    flowStarterText.innerHTML = `We <span class="blank-pill ${freqClass}">${adverbWord}</span> <span class="blank-line">______</span> on <span class="blank-pill">${holidayName}</span>!`;
  }

  spinHolidayBtn.addEventListener('click', () => spinSingleWheel('holiday'));
  spinFreqBtn.addEventListener('click', () => spinSingleWheel('freq'));
  spinBothBtn.addEventListener('click', () => {
    spinSingleWheel('holiday');
    spinSingleWheel('freq');
  });

  holidayResultTts.addEventListener('click', () => {
    if (wheelState.selectedHoliday) {
      speakEnglish(wheelState.selectedHoliday.label, holidayResultTts);
    }
  });

  freqResultTts.addEventListener('click', () => {
    if (wheelState.selectedFreq) {
      speakEnglish(wheelState.selectedFreq.adverb, freqResultTts);
    }
  });

  flowQTts.addEventListener('click', () => {
    const h = wheelState.selectedHoliday ? wheelState.selectedHoliday.label : 'this holiday';
    speakEnglish(`How does your family celebrate ${h}?`, flowQTts);
  });

  flowStarterTts.addEventListener('click', () => {
    const h = wheelState.selectedHoliday ? wheelState.selectedHoliday.label : 'this holiday';
    const a = wheelState.selectedFreq ? wheelState.selectedFreq.adverb : 'always';
    speakEnglish(`We ${a} celebrate on ${h}!`, flowStarterTts);
  });

  flowFollowupTts.addEventListener('click', () => {
    speakEnglish(flowFollowupText.textContent.trim(), flowFollowupTts);
  });

  // Initial wheel render
  drawWheel(holidayCanvas, HOLIDAY_SEGMENTS, wheelState.holidayAngle);
  drawWheel(freqCanvas, FREQUENCY_SEGMENTS, wheelState.freqAngle);

  /* --- 20-Second Visual Countdown Timer --- */
  const TIMER_DURATION = 20;
  const RING_CIRCUMFERENCE = 2 * Math.PI * 58; // ~364.42
  let timerRemaining = TIMER_DURATION;
  let timerInterval = null;

  const timerProgressCircle = document.getElementById('timer-progress-circle');
  const timerSecondsEl = document.getElementById('timer-seconds');
  const timerStatusMsg = document.getElementById('timer-status-msg');
  const timerStartBtn = document.getElementById('timer-start-btn');
  const timerResetBtn = document.getElementById('timer-reset-btn');

  function updateTimerDisplay() {
    timerSecondsEl.textContent = String(timerRemaining);
    const ratio = timerRemaining / TIMER_DURATION;
    timerProgressCircle.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - ratio));

    timerProgressCircle.classList.remove('warn', 'danger');
    if (timerRemaining <= 5) {
      timerProgressCircle.classList.add('danger');
    } else if (timerRemaining <= 10) {
      timerProgressCircle.classList.add('warn');
    }
  }

  function stopTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    timerStartBtn.textContent = timerRemaining === 0 ? '▶ Restart 20s' : '▶ Start 20s';
  }

  timerStartBtn.addEventListener('click', () => {
    SFX.click();
    if (timerInterval) {
      stopTimer();
      timerStatusMsg.textContent = 'Paused — click Start to continue!';
      return;
    }

    if (timerRemaining === 0) {
      timerRemaining = TIMER_DURATION;
      updateTimerDisplay();
    }

    timerStartBtn.textContent = '⏸ Pause';
    timerStatusMsg.textContent = '🎙️ Speak now! Use your starter frame!';

    timerInterval = setInterval(() => {
      timerRemaining -= 1;
      updateTimerDisplay();

      if (timerRemaining > 0 && timerRemaining <= 5) {
        SFX.tick();
        timerStatusMsg.textContent = '⚡ Almost done! Finish your sentence!';
      }

      if (timerRemaining <= 0) {
        stopTimer();
        SFX.timerDone();
        timerStatusMsg.textContent = '🎉 Time’s up! Great speaking!';
      }
    }, 1000);
  });

  timerResetBtn.addEventListener('click', () => {
    SFX.click();
    stopTimer();
    timerRemaining = TIMER_DURATION;
    timerStatusMsg.textContent = 'Ready to speak!';
    updateTimerDisplay();
  });

  updateTimerDisplay();

  /* =======================================================
     8. MODE 3: TWO HOLIDAY TRUTHS & ONE LIE
     ======================================================= */
  const truthsRounds = [
    {
      title: 'Ecuadorian Celebrations',
      statements: [
        { label: '1. Always', chipClass: 'chip-always', text: 'We always eat cake on birthdays.' },
        { label: '2. Usually', chipClass: 'chip-usually', text: 'We usually watch fireworks at midnight.' },
        { label: '3. Never', chipClass: 'chip-never', text: 'I never open presents on Christmas!' },
      ],
      lieIndex: 2,
      explanation: '🚨 #3 is the LIE! Almost everyone loves opening presents on Christmas!',
    },
    {
      title: "New Year's Eve in Ecuador",
      statements: [
        { label: '1. Always', chipClass: 'chip-always', text: "Families in Ecuador always burn the Año Viejo on New Year's Eve." },
        { label: '2. Usually', chipClass: 'chip-usually', text: 'We usually eat twelve grapes at midnight for good luck.' },
        { label: '3. Never', chipClass: 'chip-never', text: "People never celebrate New Year's Eve with music." },
      ],
      lieIndex: 2,
      explanation: "🚨 #3 is the LIE! Music and dancing are a huge part of New Year's Eve in Ecuador!",
    },
    {
      title: 'Carnival Fun!',
      statements: [
        { label: '1. Always', chipClass: 'chip-always', text: 'My cousins always play with water and foam on Carnival.' },
        { label: '2. Usually', chipClass: 'chip-usually', text: 'We usually travel to the beach or mountains during Carnival.' },
        { label: '3. Never', chipClass: 'chip-never', text: 'Students never have a holiday break for Carnival.' },
      ],
      lieIndex: 2,
      explanation: '🚨 #3 is the LIE! Students in Ecuador get a holiday break for Carnival!',
    },
    {
      title: 'Christmas Family Traditions',
      statements: [
        { label: '1. Always', chipClass: 'chip-always', text: 'We always spend time with our family on Christmas Eve.' },
        { label: '2. Usually', chipClass: 'chip-usually', text: 'My grandma usually cooks a delicious dinner on Christmas.' },
        { label: '3. Never', chipClass: 'chip-never', text: 'We never listen to holiday songs in December.' },
      ],
      lieIndex: 2,
      explanation: '🚨 #3 is the LIE! Holiday songs play everywhere in December!',
    },
  ];

  const truthsState = {
    currentRound: 0,
    votes: [0, 0, 0],
    selectedCard: null,
    revealed: false,
  };

  // DOM refs for Mode 3
  const truthsRoundPills = document.getElementById('truths-round-pills');
  const totalVotesCount = document.getElementById('total-votes-count');
  const resetVotesBtn = document.getElementById('reset-votes-btn');
  const truthsRoundTag = document.getElementById('truths-round-tag');
  const truthsRoundTitle = document.getElementById('truths-round-title');
  const truthsCardsGrid = document.getElementById('truths-cards-grid');
  const revealLieBtn = document.getElementById('reveal-lie-btn');
  const nextTruthsRoundBtn = document.getElementById('next-truths-round-btn');
  const truthsRevealNote = document.getElementById('truths-reveal-note');

  function renderTruthsRoundPills() {
    truthsRoundPills.innerHTML = '';
    truthsRounds.forEach((r, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'round-pill-btn';
      if (idx === truthsState.currentRound) btn.classList.add('active');
      btn.textContent = idx < 4 ? `Round ${idx + 1}` : `✨ ${r.title}`;
      btn.addEventListener('click', () => {
        SFX.click();
        loadTruthsRound(idx);
      });
      truthsRoundPills.appendChild(btn);
    });
  }

  function loadTruthsRound(idx) {
    truthsState.currentRound = idx;
    truthsState.votes = [0, 0, 0];
    truthsState.selectedCard = null;
    truthsState.revealed = false;

    const round = truthsRounds[idx];
    truthsRoundTag.textContent = `Round ${idx + 1} of ${truthsRounds.length}`;
    truthsRoundTitle.textContent = round.title;
    truthsRevealNote.classList.add('hidden');
    revealLieBtn.textContent = '🔍 Reveal the Lie!';

    renderTruthsRoundPills();
    renderTruthsCards();
  }

  function renderTruthsCards() {
    const round = truthsRounds[truthsState.currentRound];
    const totalVotes = truthsState.votes.reduce((a, b) => a + b, 0);
    totalVotesCount.textContent = String(totalVotes);

    truthsCardsGrid.innerHTML = '';

    round.statements.forEach((stmt, idx) => {
      const card = document.createElement('article');
      card.className = 'statement-card';
      if (truthsState.selectedCard === idx && !truthsState.revealed) {
        card.classList.add('selected');
      }
      if (truthsState.revealed) {
        card.classList.add(idx === round.lieIndex ? 'revealed-lie' : 'revealed-truth');
      }

      const votes = truthsState.votes[idx];
      const pct = totalVotes > 0 ? Math.round((votes / totalVotes) * 100) : 0;

      // Top row: Frequency label + TTS button
      const topRow = document.createElement('div');
      topRow.className = 'stmt-top-row';

      const chip = document.createElement('span');
      chip.className = `freq-chip ${stmt.chipClass}`;
      chip.textContent = stmt.label;

      const ttsBtn = document.createElement('button');
      ttsBtn.type = 'button';
      ttsBtn.className = 'tts-btn';
      ttsBtn.textContent = '🔊 Listen';
      ttsBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        speakEnglish(stmt.text, ttsBtn);
      });

      topRow.appendChild(chip);
      topRow.appendChild(ttsBtn);

      // Sentence text
      const sentenceP = document.createElement('p');
      sentenceP.className = 'stmt-sentence';
      sentenceP.textContent = `"${stmt.text}"`;

      card.appendChild(topRow);
      card.appendChild(sentenceP);

      // Verdict badge if revealed
      if (truthsState.revealed) {
        const verdict = document.createElement('span');
        verdict.className = `verdict-badge ${idx === round.lieIndex ? 'verdict-lie' : 'verdict-truth'}`;
        verdict.textContent = idx === round.lieIndex ? '🚨 THE LIE!' : '✅ TRUTH!';
        card.appendChild(verdict);
      }

      // Poll / Vote box
      const voteBox = document.createElement('div');
      voteBox.className = 'vote-box';
      voteBox.addEventListener('click', (e) => e.stopPropagation());

      const barTrack = document.createElement('div');
      barTrack.className = 'vote-bar-track';
      const barFill = document.createElement('div');
      barFill.className = 'vote-bar-fill';
      barFill.style.width = `${pct}%`;
      barTrack.appendChild(barFill);

      const controlsRow = document.createElement('div');
      controlsRow.className = 'vote-controls-row';

      const voteCountSpan = document.createElement('span');
      voteCountSpan.className = 'vote-count-text';
      voteCountSpan.textContent = `${votes} ${votes === 1 ? 'vote' : 'votes'} (${pct}%)`;

      const btnGroup = document.createElement('div');
      btnGroup.className = 'vote-btn-group';

      const minusBtn = document.createElement('button');
      minusBtn.type = 'button';
      minusBtn.className = 'vote-minus-btn';
      minusBtn.textContent = '−';
      minusBtn.title = 'Remove 1 vote';
      minusBtn.addEventListener('click', () => {
        if (truthsState.votes[idx] > 0) {
          SFX.click();
          truthsState.votes[idx] -= 1;
          renderTruthsCards();
        }
      });

      const plusBtn = document.createElement('button');
      plusBtn.type = 'button';
      plusBtn.className = 'vote-plus-btn';
      plusBtn.textContent = '+1 Vote';
      plusBtn.addEventListener('click', () => {
        SFX.vote();
        truthsState.votes[idx] += 1;
        renderTruthsCards();
      });

      btnGroup.appendChild(minusBtn);
      btnGroup.appendChild(plusBtn);
      controlsRow.appendChild(voteCountSpan);
      controlsRow.appendChild(btnGroup);
      voteBox.appendChild(barTrack);
      voteBox.appendChild(controlsRow);
      card.appendChild(voteBox);

      // Clicking card selects it as the class's guess
      card.addEventListener('click', () => {
        if (truthsState.revealed) return;
        SFX.click();
        truthsState.selectedCard = truthsState.selectedCard === idx ? null : idx;
        renderTruthsCards();
      });

      truthsCardsGrid.appendChild(card);
    });
  }

  resetVotesBtn.addEventListener('click', () => {
    SFX.click();
    truthsState.votes = [0, 0, 0];
    renderTruthsCards();
  });

  revealLieBtn.addEventListener('click', () => {
    const round = truthsRounds[truthsState.currentRound];
    truthsState.revealed = !truthsState.revealed;

    if (truthsState.revealed) {
      SFX.reveal();
      launchConfetti();
      revealLieBtn.textContent = '🙈 Hide Reveal';
      truthsRevealNote.textContent = round.explanation;
      truthsRevealNote.classList.remove('hidden');
    } else {
      SFX.click();
      revealLieBtn.textContent = '🔍 Reveal the Lie!';
      truthsRevealNote.classList.add('hidden');
    }

    renderTruthsCards();
  });

  nextTruthsRoundBtn.addEventListener('click', () => {
    SFX.click();
    const nextIdx = (truthsState.currentRound + 1) % truthsRounds.length;
    loadTruthsRound(nextIdx);
  });

  /* --- Custom Round Modal (<dialog>) --- */
  const customDialog = document.getElementById('custom-round-dialog');
  const customOpenBtn = document.getElementById('custom-round-open-btn');
  const customCloseBtn = document.getElementById('custom-dialog-close');
  const customCancelBtn = document.getElementById('custom-dialog-cancel');
  const customForm = document.getElementById('custom-round-form');
  const customRoundNameInput = document.getElementById('custom-round-name');
  const customStmt1Input = document.getElementById('custom-stmt-1');
  const customStmt2Input = document.getElementById('custom-stmt-2');
  const customStmt3Input = document.getElementById('custom-stmt-3');

  customOpenBtn.addEventListener('click', () => {
    SFX.click();
    customForm.reset();
    if (typeof customDialog.showModal === 'function') {
      customDialog.showModal();
    } else {
      customDialog.setAttribute('open', '');
    }
  });

  function closeCustomDialog() {
    SFX.click();
    if (typeof customDialog.close === 'function') {
      customDialog.close();
    } else {
      customDialog.removeAttribute('open');
    }
  }

  customCloseBtn.addEventListener('click', closeCustomDialog);
  customCancelBtn.addEventListener('click', closeCustomDialog);

  customDialog.addEventListener('click', (e) => {
    if (e.target === customDialog) closeCustomDialog();
  });

  customForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const s1 = customStmt1Input.value.trim();
    const s2 = customStmt2Input.value.trim();
    const s3 = customStmt3Input.value.trim();
    if (!s1 || !s2 || !s3) return;

    const selectedRadio = customForm.querySelector('input[name="custom-lie-index"]:checked');
    const lieIndex = selectedRadio ? Number(selectedRadio.value) : 2;
    const title = customRoundNameInput.value.trim() || `Student Round ${truthsRounds.length - 3}`;

    const lieNum = lieIndex + 1;
    truthsRounds.push({
      title,
      statements: [
        { label: '1. Always', chipClass: 'chip-always', text: s1 },
        { label: '2. Usually', chipClass: 'chip-usually', text: s2 },
        { label: '3. Never', chipClass: 'chip-never', text: s3 },
      ],
      lieIndex,
      explanation: `🚨 Statement #${lieNum} was the secret LIE! Great job, class!`,
    });

    closeCustomDialog();
    SFX.success();
    loadTruthsRound(truthsRounds.length - 1);
  });

  loadTruthsRound(0);
})();
