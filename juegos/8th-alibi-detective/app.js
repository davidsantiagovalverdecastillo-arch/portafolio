/* =========================================================
   Alibi Detective HQ: Yesterday vs. Every Day!
   8th Grade EFL — Audio, Speech, 3 Tabs & Visual Mode
   ========================================================= */

(() => {
  'use strict';

  /* =======================================================
     1. DETECTIVE SOUND EFFECTS (Web Audio API)
     ======================================================= */
  let audioCtx = null;
  let sfxEnabled = true;

  function getAudioCtx() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, dur, type = 'sine', vol = 0.14, delay = 0) {
    if (!sfxEnabled) return;
    const ctx = getAudioCtx();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  const SFX = {
    click() {
      playTone(580, 0.06, 'triangle', 0.09);
    },
    radarBeep() {
      playTone(1320, 0.14, 'sine', 0.12, 0);
      playTone(1320, 0.08, 'sine', 0.06, 0.16);
    },
    caseSolved() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => playTone(n, 0.18, 'triangle', 0.14, i * 0.08));
    },
    buzzer() {
      playTone(175, 0.24, 'sawtooth', 0.11, 0);
      playTone(145, 0.28, 'sawtooth', 0.11, 0.18);
    },
    stamp() {
      playTone(220, 0.09, 'square', 0.12, 0);
      playTone(130, 0.11, 'triangle', 0.14, 0.05);
    },
    thinkTick() {
      playTone(760, 0.04, 'sine', 0.06);
    },
  };

  /* =======================================================
     2. ENGLISH TEXT-TO-SPEECH (Web Speech API)
     ======================================================= */
  let englishVoice = null;
  let speakingBtn = null;

  function loadVoices() {
    if (!('speechSynthesis' in window)) return;
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return;

    englishVoice =
      voices.find((v) => v.lang === 'en-US' && /Google|Natural|Aria|Jenny|Samantha/i.test(v.name)) ||
      voices.find((v) => v.lang === 'en-US') ||
      voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('en')) ||
      null;
  }

  if ('speechSynthesis' in window) {
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }

  function speakEnglish(text, btn = null) {
    if (!text) return;
    if (speakingBtn) {
      speakingBtn.classList.remove('speaking');
      speakingBtn = null;
    }

    if (!('speechSynthesis' in window)) {
      SFX.click();
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US';
      u.rate = 0.93;
      u.pitch = 1.0;
      if (englishVoice) u.voice = englishVoice;

      if (btn) {
        speakingBtn = btn;
        btn.classList.add('speaking');
      }

      const cleanup = () => {
        if (btn) btn.classList.remove('speaking');
        if (speakingBtn === btn) speakingBtn = null;
      };

      u.onend = cleanup;
      u.onerror = cleanup;
      window.speechSynthesis.speak(u);
    } catch {
      SFX.click();
    }
  }

  /* =======================================================
     3. CONFETTI
     ======================================================= */
  const confettiCanvas = document.getElementById('confetti-canvas');
  const confettiCtx = confettiCanvas.getContext('2d');
  let confettiParticles = [];
  let confettiFrame = null;

  function resizeConfetti() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }
  resizeConfetti();
  window.addEventListener('resize', resizeConfetti);

  function launchConfetti() {
    const palette = ['#2563EB', '#EA580C', '#16A34A', '#FACC15', '#38BDF8'];
    for (let i = 0; i < 65; i++) {
      confettiParticles.push({
        x: window.innerWidth * (0.2 + Math.random() * 0.6),
        y: window.innerHeight * 0.25,
        vx: (Math.random() - 0.5) * 11,
        vy: -Math.random() * 9 - 2,
        size: Math.random() * 8 + 5,
        color: palette[Math.floor(Math.random() * palette.length)],
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.24,
        life: 1,
      });
    }
    if (!confettiFrame) drawConfetti();
  }

  function drawConfetti() {
    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    confettiParticles = confettiParticles.filter((p) => p.life > 0 && p.y < confettiCanvas.height + 30);

    for (const p of confettiParticles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.28;
      p.rot += p.vRot;
      p.life -= 0.013;

      confettiCtx.save();
      confettiCtx.globalAlpha = Math.max(0, p.life);
      confettiCtx.translate(p.x, p.y);
      confettiCtx.rotate(p.rot);
      confettiCtx.fillStyle = p.color;
      confettiCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
      confettiCtx.restore();
    }

    if (confettiParticles.length) {
      confettiFrame = requestAnimationFrame(drawConfetti);
    } else {
      confettiFrame = null;
      confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
  }

  /* =======================================================
     4. HEADER NAVIGATION & SFX TOGGLE
     ======================================================= */
  const navTabs = document.querySelectorAll('.nav-tab');
  const tabPanels = document.querySelectorAll('.tab-panel');

  navTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      SFX.click();
      const target = tab.dataset.tab;
      navTabs.forEach((t) => {
        const active = t.dataset.tab === target;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', String(active));
      });
      tabPanels.forEach((p) => {
        p.classList.toggle('active', p.id === `tab-${target}`);
      });
    });
  });

  const sfxToggleBtn = document.getElementById('sfx-toggle-btn');
  const sfxIcon = document.getElementById('sfx-icon');
  const sfxLabel = document.getElementById('sfx-label');

  sfxToggleBtn.addEventListener('click', () => {
    sfxEnabled = !sfxEnabled;
    sfxToggleBtn.setAttribute('aria-pressed', String(sfxEnabled));
    sfxIcon.textContent = sfxEnabled ? '🔊' : '🔇';
    sfxLabel.textContent = sfxEnabled ? 'SFX On' : 'SFX Off';
    if (sfxEnabled) SFX.click();
  });

  /* =======================================================
     5. FLOATING SURVIVAL PHRASE (3-Second Thinking Animation)
     ======================================================= */
  const survivalFab = document.getElementById('survival-fab');
  const survivalCallout = document.getElementById('survival-callout');
  const survivalCloseBtn = document.getElementById('survival-close-btn');
  const survivalReplayBtn = document.getElementById('survival-replay-btn');
  const thinkingDots = document.getElementById('thinking-dots');
  const thinkingCountdownText = document.getElementById('thinking-countdown-text');
  const thinkingBarFill = document.getElementById('thinking-bar-fill');

  let thinkingInterval = null;

  function runThinkingAnimation() {
    if (thinkingInterval) {
      clearInterval(thinkingInterval);
      thinkingInterval = null;
    }

    speakEnglish('Wait a second, let me think!', survivalReplayBtn);
    thinkingDots.classList.remove('paused');

    // Reset progress bar
    thinkingBarFill.classList.remove('animating');
    thinkingBarFill.style.width = '0%';
    void thinkingBarFill.offsetWidth;
    thinkingBarFill.classList.add('animating');

    let sec = 3;
    thinkingCountdownText.textContent = `Thinking... ${sec}s`;
    SFX.thinkTick();

    thinkingInterval = setInterval(() => {
      sec -= 1;
      if (sec > 0) {
        thinkingCountdownText.textContent = `Thinking... ${sec}s`;
        SFX.thinkTick();
      } else {
        clearInterval(thinkingInterval);
        thinkingInterval = null;
        thinkingDots.classList.add('paused');
        thinkingCountdownText.textContent = '💡 Ready to answer!';
        SFX.caseSolved();
      }
    }, 1000);
  }

  survivalFab.addEventListener('click', () => {
    const isHidden = survivalCallout.classList.contains('hidden');
    if (isHidden) {
      survivalCallout.classList.remove('hidden');
      survivalFab.setAttribute('aria-expanded', 'true');
      runThinkingAnimation();
    } else {
      survivalCallout.classList.add('hidden');
      survivalFab.setAttribute('aria-expanded', 'false');
      if (thinkingInterval) clearInterval(thinkingInterval);
    }
  });

  survivalCloseBtn.addEventListener('click', () => {
    SFX.click();
    survivalCallout.classList.add('hidden');
    survivalFab.setAttribute('aria-expanded', 'false');
    if (thinkingInterval) clearInterval(thinkingInterval);
  });

  survivalReplayBtn.addEventListener('click', runThinkingAnimation);

  /* =======================================================
     6. TAB 1: TIME MARKER RADAR (10 ROUNDS + LISTENING MODE)
     ======================================================= */
  const RADAR_ROUNDS = [
    {
      id: 1,
      type: 'past',
      aux: 'Did',
      beforeMarker: 'you visit the art museum',
      marker: 'YESTERDAY AFTERNOON',
      afterMarker: '?',
    },
    {
      id: 2,
      type: 'routine',
      aux: 'Do',
      beforeMarker: 'you drink hot chocolate',
      marker: 'EVERY MORNING',
      afterMarker: '?',
    },
    {
      id: 3,
      type: 'past',
      aux: 'Did',
      beforeMarker: 'you watch a movie',
      marker: 'LAST NIGHT',
      afterMarker: '?',
    },
    {
      id: 4,
      type: 'routine',
      aux: 'Do',
      beforeMarker: 'you walk the dog',
      marker: 'ON WEEKDAYS',
      afterMarker: '?',
    },
    {
      id: 5,
      type: 'past',
      aux: 'Did',
      beforeMarker: 'your team play soccer',
      marker: 'LAST WEEKEND',
      afterMarker: '?',
    },
    {
      id: 6,
      type: 'routine',
      aux: 'Does',
      beforeMarker: 'your sister',
      marker: 'USUALLY',
      afterMarker: ' cook dinner?',
    },
    {
      id: 7,
      type: 'past',
      aux: 'Did',
      beforeMarker: 'the trophy disappear',
      marker: 'YESTERDAY',
      afterMarker: ' at 4:00 PM?',
    },
    {
      id: 8,
      type: 'routine',
      aux: 'Do',
      beforeMarker: 'students practice English',
      marker: 'EVERY DAY',
      afterMarker: '?',
    },
    {
      id: 9,
      type: 'past',
      aux: 'Did',
      beforeMarker: 'he clean his room',
      marker: 'TWO DAYS AGO',
      afterMarker: '?',
    },
    {
      id: 10,
      type: 'routine',
      aux: 'Does',
      beforeMarker: 'your dad play basketball',
      marker: 'EVERY SATURDAY',
      afterMarker: '?',
    },
  ];

  const radarState = {
    idx: 0,
    score: 0,
    streak: 0,
    listeningOnly: false,
    textRevealed: false,
    answered: false,
    results: new Array(RADAR_ROUNDS.length).fill(null), // 'correct' | 'wrong' | null
  };

  // DOM refs Tab 1
  const listeningOnlyToggle = document.getElementById('listening-only-toggle');
  const radarScoreEl = document.getElementById('radar-score');
  const radarStreakEl = document.getElementById('radar-streak');
  const radarRoundDotsEl = document.getElementById('radar-round-dots');
  const radarRoundBadge = document.getElementById('radar-round-badge');
  const radarPlayClueBtn = document.getElementById('radar-play-clue-btn');
  const radarRevealTextBtn = document.getElementById('radar-reveal-text-btn');
  const radarSentenceText = document.getElementById('radar-sentence-text');
  const radarListeningMask = document.getElementById('radar-listening-mask');
  const radarFeedback = document.getElementById('radar-feedback');
  const radarBtnRoutine = document.getElementById('radar-btn-routine');
  const radarBtnPast = document.getElementById('radar-btn-past');
  const radarListenFullBtn = document.getElementById('radar-listen-full-btn');
  const radarNextBtn = document.getElementById('radar-next-btn');

  function getRadarFullSentence(r) {
    return `${r.aux} ${r.beforeMarker} ${r.marker.toLowerCase()}${r.afterMarker}`;
  }

  function getRadarClueSpeech(r) {
    // Speaks the part after the blank so the auxiliary isn't given away
    return `${r.beforeMarker} ${r.marker.toLowerCase()}${r.afterMarker}`;
  }

  function renderRadarDots() {
    radarRoundDotsEl.innerHTML = '';
    RADAR_ROUNDS.forEach((r, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'round-dot';
      if (i === radarState.idx) btn.classList.add('current');
      if (radarState.results[i] === 'correct') btn.classList.add('correct');
      if (radarState.results[i] === 'wrong') btn.classList.add('wrong');
      btn.textContent =
        radarState.results[i] === 'correct'
          ? `✓ ${r.id}`
          : radarState.results[i] === 'wrong'
            ? `✗ ${r.id}`
            : `#${r.id}`;
      btn.addEventListener('click', () => {
        SFX.click();
        loadRadarRound(i);
      });
      radarRoundDotsEl.appendChild(btn);
    });
  }

  function renderRadarSentence() {
    const r = RADAR_ROUNDS[radarState.idx];
    const hideText = radarState.listeningOnly && !radarState.textRevealed && !radarState.answered;

    radarSentenceText.classList.toggle('hidden', hideText);
    radarListeningMask.classList.toggle('hidden', !hideText);
    radarRevealTextBtn.classList.toggle('hidden', !hideText);

    if (radarState.answered) {
      const auxClass = r.type === 'past' ? 'filled-orange' : 'filled-blue';
      const markerClass = r.type === 'past' ? 'marker-highlight-orange' : 'marker-highlight-blue';
      radarSentenceText.innerHTML = `<span class="radar-blank ${auxClass}">${r.aux}</span> ${r.beforeMarker} <span class="${markerClass}">${r.marker}</span>${r.afterMarker}`;
    } else {
      radarSentenceText.innerHTML = `<span class="radar-blank">[___]</span> ${r.beforeMarker} <strong>${r.marker}</strong>${r.afterMarker}`;
    }
  }

  function loadRadarRound(index) {
    radarState.idx = index;
    radarState.answered = false;
    radarState.textRevealed = false;

    const r = RADAR_ROUNDS[index];
    radarRoundBadge.textContent = `SIGNAL ${r.id} OF ${RADAR_ROUNDS.length}`;
    radarFeedback.classList.add('hidden');
    radarListenFullBtn.classList.add('hidden');
    radarNextBtn.classList.add('hidden');
    radarBtnRoutine.disabled = false;
    radarBtnPast.disabled = false;

    renderRadarDots();
    renderRadarSentence();

    if (radarState.listeningOnly) {
      playRadarClue();
    }
  }

  function playRadarClue() {
    const r = RADAR_ROUNDS[radarState.idx];
    SFX.radarBeep();
    setTimeout(() => {
      speakEnglish(getRadarClueSpeech(r), radarPlayClueBtn);
    }, 220);
  }

  function handleRadarChoice(chosenType) {
    if (radarState.answered) return;
    const r = RADAR_ROUNDS[radarState.idx];
    radarState.answered = true;
    radarBtnRoutine.disabled = true;
    radarBtnPast.disabled = true;

    const isCorrect = chosenType === r.type;
    if (isCorrect) {
      radarState.results[radarState.idx] = 'correct';
      radarState.streak += 1;
      radarState.score += 100;
      SFX.caseSolved();
      launchConfetti();
      radarFeedback.className = 'radar-feedback success';
      radarFeedback.textContent =
        r.type === 'past'
          ? `✅ TARGET LOCKED! "${r.marker}" is a PAST time marker → use DID!`
          : `✅ TARGET LOCKED! "${r.marker}" is a ROUTINE time marker → use ${r.aux.toUpperCase()}!`;
    } else {
      radarState.results[radarState.idx] = 'wrong';
      radarState.streak = 0;
      SFX.buzzer();
      radarFeedback.className = 'radar-feedback error';
      radarFeedback.textContent =
        r.type === 'past'
          ? `🚨 BUZZER! Look at the time marker "${r.marker}" — that's PAST, so we use DID!`
          : `🚨 BUZZER! Look at the time marker "${r.marker}" — that's ROUTINE, so we use ${r.aux.toUpperCase()}!`;
    }

    radarScoreEl.textContent = String(radarState.score);
    radarStreakEl.textContent = `${radarState.streak} 🔥`;
    radarListenFullBtn.classList.remove('hidden');
    radarNextBtn.classList.remove('hidden');
    radarNextBtn.textContent =
      radarState.idx < RADAR_ROUNDS.length - 1 ? 'Next Radar Signal ➡️' : 'Restart Radar 🔁';

    renderRadarDots();
    renderRadarSentence();
  }

  listeningOnlyToggle.addEventListener('change', () => {
    SFX.radarBeep();
    radarState.listeningOnly = listeningOnlyToggle.checked;
    radarState.textRevealed = false;
    renderRadarSentence();
    if (radarState.listeningOnly && !radarState.answered) {
      playRadarClue();
    }
  });

  radarPlayClueBtn.addEventListener('click', playRadarClue);

  radarRevealTextBtn.addEventListener('click', () => {
    SFX.click();
    radarState.textRevealed = true;
    renderRadarSentence();
  });

  radarBtnRoutine.addEventListener('click', () => handleRadarChoice('routine'));
  radarBtnPast.addEventListener('click', () => handleRadarChoice('past'));

  radarListenFullBtn.addEventListener('click', () => {
    const r = RADAR_ROUNDS[radarState.idx];
    speakEnglish(getRadarFullSentence(r), radarListenFullBtn);
  });

  radarNextBtn.addEventListener('click', () => {
    SFX.radarBeep();
    const nextIdx = (radarState.idx + 1) % RADAR_ROUNDS.length;
    loadRadarRound(nextIdx);
  });

  loadRadarRound(0);

  /* =======================================================
     7. TAB 2: PHONETICS SOUNDBOARD & ALIBI FIXER
     ======================================================= */
  document.querySelectorAll('#tab-phonetics [data-speak]').forEach((btn) => {
    btn.addEventListener('click', () => {
      SFX.click();
      speakEnglish(btn.dataset.speak, btn);
    });
  });

  const ALIBI_TRAPS = [
    {
      id: 1,
      before: "I didn't ",
      wrong: 'attended',
      right: 'attend',
      after: ' practice.',
    },
    {
      id: 2,
      before: "She didn't ",
      wrong: 'cooked',
      right: 'cook',
      after: ' dinner.',
    },
    {
      id: 3,
      before: "He didn't ",
      wrong: 'went',
      right: 'go',
      after: ' to the park.',
    },
    {
      id: 4,
      before: "They didn't ",
      wrong: 'played',
      right: 'play',
      after: ' soccer yesterday.',
    },
    {
      id: 5,
      before: "We didn't ",
      wrong: 'visited',
      right: 'visit',
      after: ' the museum last night.',
    },
    {
      id: 6,
      before: "I didn't ",
      wrong: 'saw',
      right: 'see',
      after: ' the trophy.',
    },
  ];

  const fixedAlibiIds = new Set();
  const alibiFixerGrid = document.getElementById('alibi-fixer-grid');
  const fixerProgressBadge = document.getElementById('fixer-progress-badge');
  const fixerResetBtn = document.getElementById('fixer-reset-btn');

  function renderAlibiFixer() {
    fixerProgressBadge.textContent = `${fixedAlibiIds.size} / ${ALIBI_TRAPS.length} Alibis Fixed`;
    alibiFixerGrid.innerHTML = '';

    ALIBI_TRAPS.forEach((item) => {
      const isFixed = fixedAlibiIds.has(item.id);
      const card = document.createElement('article');
      card.className = `fixer-card ${isFixed ? 'fixed' : ''}`.trim();

      const topRow = document.createElement('div');
      topRow.className = 'fixer-top-row';

      const status = document.createElement('span');
      status.className = 'fixer-status';
      status.textContent = isFixed ? '✅ FIXED (BASE VERB!)' : '⚠️ TRAP DETECTED!';

      const ttsBtn = document.createElement('button');
      ttsBtn.type = 'button';
      ttsBtn.className = 'tts-pill';
      ttsBtn.textContent = '🔊 Listen';
      ttsBtn.addEventListener('click', () => {
        const sentence = isFixed
          ? `${item.before}${item.right}${item.after}`
          : `${item.before}${item.wrong}${item.after}`;
        speakEnglish(sentence, ttsBtn);
      });

      topRow.appendChild(status);
      topRow.appendChild(ttsBtn);

      const sentenceP = document.createElement('p');
      sentenceP.className = 'fixer-sentence';

      if (isFixed) {
        sentenceP.innerHTML = `"${item.before}<span class="fixed-verb-pill">${item.right}</span>${item.after}"`;
      } else {
        const beforeNode = document.createTextNode(`"${item.before}`);
        const verbBtn = document.createElement('button');
        verbBtn.type = 'button';
        verbBtn.className = 'trap-verb-btn';
        verbBtn.textContent = item.wrong;
        verbBtn.title = `Click to fix "${item.wrong}" to "${item.right}"`;
        verbBtn.addEventListener('click', () => {
          fixedAlibiIds.add(item.id);
          SFX.caseSolved();
          if (fixedAlibiIds.size === ALIBI_TRAPS.length) {
            launchConfetti();
          }
          renderAlibiFixer();
        });
        const afterNode = document.createTextNode(`${item.after}"`);
        sentenceP.appendChild(beforeNode);
        sentenceP.appendChild(verbBtn);
        sentenceP.appendChild(afterNode);
      }

      const hintP = document.createElement('p');
      hintP.className = 'fixer-hint';
      hintP.textContent = isFixed
        ? `Golden Rule: didn't + "${item.right}" (not "${item.wrong}")!`
        : 'Click the red trapped verb to change it to the BASE verb!';

      card.appendChild(topRow);
      card.appendChild(sentenceP);
      card.appendChild(hintP);
      alibiFixerGrid.appendChild(card);
    });
  }

  fixerResetBtn.addEventListener('click', () => {
    SFX.click();
    fixedAlibiIds.clear();
    renderAlibiFixer();
  });

  renderAlibiFixer();

  /* =======================================================
     8. TAB 3: THE GOLDEN TROPHY CASE (INTERROGATION BOARD)
     ======================================================= */
  const storyTtsBtn = document.getElementById('story-tts-btn');
  storyTtsBtn.addEventListener('click', () => {
    speakEnglish(
      'Mystery! The eighth grade soccer trophy vanished yesterday at 4:00 PM! Interrogate the suspects and find the lie!',
      storyTtsBtn
    );
  });

  const BUILDER_DATA = {
    step1: [
      'I usually play basketball',
      'I usually watch TV',
      'I usually walk the dog',
      'I usually do my homework',
      'I usually practice soccer',
    ],
    step2: [
      '...but yesterday...',
      '...but last night...',
      '...but yesterday afternoon...',
      '...but yesterday at 4:00 PM...',
    ],
    step3: [
      "I didn't attend practice!",
      'I visited the museum!',
      'I cooked dinner!',
      'I cleaned my room!',
      'I walked to the park!',
    ],
  };

  const builderState = {
    s1: 0,
    s2: 0,
    s3: 0,
  };

  const step1Container = document.getElementById('builder-step1-chips');
  const step2Container = document.getElementById('builder-step2-chips');
  const step3Container = document.getElementById('builder-step3-chips');
  const assembledAlibiText = document.getElementById('assembled-alibi-text');
  const speakAlibiBtn = document.getElementById('speak-alibi-btn');
  const randomAlibiBtn = document.getElementById('random-alibi-btn');

  function renderBuilder() {
    const renderCol = (container, items, stateKey) => {
      container.innerHTML = '';
      items.forEach((text, i) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `builder-chip ${builderState[stateKey] === i ? 'active' : ''}`.trim();
        btn.textContent = text;
        btn.addEventListener('click', () => {
          SFX.click();
          builderState[stateKey] = i;
          renderBuilder();
        });
        container.appendChild(btn);
      });
    };

    renderCol(step1Container, BUILDER_DATA.step1, 's1');
    renderCol(step2Container, BUILDER_DATA.step2, 's2');
    renderCol(step3Container, BUILDER_DATA.step3, 's3');

    const p1 = BUILDER_DATA.step1[builderState.s1];
    const p2 = BUILDER_DATA.step2[builderState.s2];
    const p3 = BUILDER_DATA.step3[builderState.s3];

    assembledAlibiText.innerHTML = `<span class="alibi-part-blue">${p1}</span> <span class="alibi-part-link">${p2}</span> <span class="alibi-part-orange">${p3}</span>`;
  }

  speakAlibiBtn.addEventListener('click', () => {
    const p1 = BUILDER_DATA.step1[builderState.s1];
    const p2 = BUILDER_DATA.step2[builderState.s2].replace(/\.\.\./g, ' ');
    const p3 = BUILDER_DATA.step3[builderState.s3];
    speakEnglish(`${p1}, ${p2} ${p3}`, speakAlibiBtn);
  });

  randomAlibiBtn.addEventListener('click', () => {
    SFX.click();
    builderState.s1 = Math.floor(Math.random() * BUILDER_DATA.step1.length);
    builderState.s2 = Math.floor(Math.random() * BUILDER_DATA.step2.length);
    builderState.s3 = Math.floor(Math.random() * BUILDER_DATA.step3.length);
    renderBuilder();
  });

  renderBuilder();

  /* --- Suspect Comparison Checklist --- */
  const INTERROGATION_QUESTIONS = [
    { id: 1, text: 'Where did you go yesterday at 4:00 PM?' },
    { id: 2, text: 'What do you usually do after school?' },
    { id: 3, text: 'Did you touch the 8th Grade Soccer Trophy?' },
  ];

  // values: 'match' | 'lie' | null
  const checklistState = {
    A: [null, null, null],
    B: [null, null, null],
  };

  const interrogationList = document.getElementById('interrogation-list');
  const suspectANameInput = document.getElementById('suspect-a-name');
  const suspectBNameInput = document.getElementById('suspect-b-name');
  const verdictABadge = document.getElementById('verdict-a-badge');
  const verdictBBadge = document.getElementById('verdict-b-badge');
  const checklistResetBtn = document.getElementById('checklist-reset-btn');

  function updateVerdictBadge(suspectKey, badgeEl) {
    const stamps = checklistState[suspectKey];
    const lies = stamps.filter((s) => s === 'lie').length;
    const matches = stamps.filter((s) => s === 'match').length;

    badgeEl.className = 'verdict-pill';
    if (lies > 0) {
      badgeEl.classList.add('verdict-guilty');
      badgeEl.textContent = `🚨 GUILTY! (${lies} ${lies === 1 ? 'Lie' : 'Lies'})`;
    } else if (matches === INTERROGATION_QUESTIONS.length) {
      badgeEl.classList.add('verdict-innocent');
      badgeEl.textContent = '✅ INNOCENT! (All Match)';
    } else if (matches > 0) {
      badgeEl.classList.add('verdict-innocent');
      badgeEl.textContent = `✅ ${matches}/3 Match`;
    } else {
      badgeEl.classList.add('verdict-pending');
      badgeEl.textContent = 'Pending';
    }
  }

  function renderChecklist() {
    const nameA = suspectANameInput.value.trim() || 'Suspect A';
    const nameB = suspectBNameInput.value.trim() || 'Suspect B';

    updateVerdictBadge('A', verdictABadge);
    updateVerdictBadge('B', verdictBBadge);

    interrogationList.innerHTML = '';

    INTERROGATION_QUESTIONS.forEach((q, idx) => {
      const row = document.createElement('div');
      row.className = 'interrogation-row';

      // Question column
      const qCol = document.createElement('div');
      qCol.className = 'q-col';

      const qTop = document.createElement('div');
      qTop.style.display = 'flex';
      qTop.style.alignItems = 'center';
      qTop.style.gap = '8px';

      const qLabel = document.createElement('span');
      qLabel.className = 'q-label';
      qLabel.textContent = `QUESTION ${q.id}`;

      const qTts = document.createElement('button');
      qTts.type = 'button';
      qTts.className = 'tts-pill';
      qTts.textContent = '🔊 Ask';
      qTts.addEventListener('click', () => speakEnglish(q.text, qTts));

      qTop.appendChild(qLabel);
      qTop.appendChild(qTts);

      const qText = document.createElement('p');
      qText.className = 'q-text';
      qText.textContent = `"${q.text}"`;

      qCol.appendChild(qTop);
      qCol.appendChild(qText);
      row.appendChild(qCol);

      // Helper to build suspect stamp group
      const buildSuspectGroup = (key, displayName) => {
        const group = document.createElement('div');
        group.className = 'suspect-stamp-group';

        const lbl = document.createElement('span');
        lbl.className = 'suspect-mini-label';
        lbl.textContent = displayName;

        const pair = document.createElement('div');
        pair.className = 'stamp-btn-pair';

        const matchBtn = document.createElement('button');
        matchBtn.type = 'button';
        matchBtn.className = `mini-stamp-btn ${checklistState[key][idx] === 'match' ? 'active-match' : ''}`.trim();
        matchBtn.textContent = '✅ MATCH';
        matchBtn.addEventListener('click', () => {
          SFX.stamp();
          checklistState[key][idx] = checklistState[key][idx] === 'match' ? null : 'match';
          renderChecklist();
        });

        const lieBtn = document.createElement('button');
        lieBtn.type = 'button';
        lieBtn.className = `mini-stamp-btn ${checklistState[key][idx] === 'lie' ? 'active-lie' : ''}`.trim();
        lieBtn.textContent = '❌ LIE';
        lieBtn.addEventListener('click', () => {
          SFX.buzzer();
          checklistState[key][idx] = checklistState[key][idx] === 'lie' ? null : 'lie';
          renderChecklist();
        });

        pair.appendChild(matchBtn);
        pair.appendChild(lieBtn);
        group.appendChild(lbl);
        group.appendChild(pair);
        return group;
      };

      row.appendChild(buildSuspectGroup('A', nameA));
      row.appendChild(buildSuspectGroup('B', nameB));
      interrogationList.appendChild(row);
    });
  }

  suspectANameInput.addEventListener('input', renderChecklist);
  suspectBNameInput.addEventListener('input', renderChecklist);
  checklistResetBtn.addEventListener('click', () => {
    SFX.click();
    checklistState.A = [null, null, null];
    checklistState.B = [null, null, null];
    renderChecklist();
  });

  renderChecklist();

  /* =======================================================
     9. ACCESSIBILITY OVERLAY: CHIEF DETECTIVE VISUAL MODE
     ======================================================= */
  const visualModeToggle = document.getElementById('visual-mode-toggle');
  const visualModeOverlay = document.getElementById('visual-mode-overlay');
  const visualModeExit = document.getElementById('visual-mode-exit');

  const vmPastPills = document.querySelectorAll('#vm-past-pills .vm-pill');
  const vmPastQuestion = document.getElementById('vm-past-question');
  const vmPastListen = document.getElementById('vm-past-listen');

  const vmRoutinePills = document.querySelectorAll('#vm-routine-pills .vm-pill');
  const vmRoutineQuestion = document.getElementById('vm-routine-question');
  const vmRoutineListen = document.getElementById('vm-routine-listen');

  const vmStampMatch = document.getElementById('vm-stamp-match');
  const vmStampLie = document.getElementById('vm-stamp-lie');
  const vmStampDisplay = document.getElementById('vm-stamp-display');

  let vmPastActivity = 'play soccer';
  let vmRoutineActivity = 'drink water';

  function setVisualMode(open) {
    visualModeOverlay.classList.toggle('hidden', !open);
    visualModeToggle.setAttribute('aria-pressed', String(open));
    document.body.classList.toggle('modal-open', open);
    SFX.click();
  }

  visualModeToggle.addEventListener('click', () => {
    const isCurrentlyOpen = !visualModeOverlay.classList.contains('hidden');
    setVisualMode(!isCurrentlyOpen);
  });

  visualModeExit.addEventListener('click', () => setVisualMode(false));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !visualModeOverlay.classList.contains('hidden')) {
      setVisualMode(false);
    }
  });

  vmPastPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      SFX.click();
      vmPastPills.forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      vmPastActivity = pill.dataset.activity;
      vmPastQuestion.innerHTML = `<span class="vm-aux-orange">DID</span> you <u>${vmPastActivity}</u>?`;
    });
  });

  vmPastListen.addEventListener('click', () => {
    speakEnglish(`Yesterday. Did you ${vmPastActivity}?`, vmPastListen);
  });

  vmRoutinePills.forEach((pill) => {
    pill.addEventListener('click', () => {
      SFX.click();
      vmRoutinePills.forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      vmRoutineActivity = pill.dataset.activity;
      vmRoutineQuestion.innerHTML = `<span class="vm-aux-blue">DO</span> you <u>${vmRoutineActivity}</u>?`;
    });
  });

  vmRoutineListen.addEventListener('click', () => {
    speakEnglish(`Every day. Do you ${vmRoutineActivity}?`, vmRoutineListen);
  });

  document.querySelectorAll('.vm-huge-ans').forEach((btn) => {
    btn.addEventListener('click', () => {
      SFX.click();
      speakEnglish(btn.dataset.speak, btn);
    });
  });

  vmStampMatch.addEventListener('click', () => {
    SFX.caseSolved();
    launchConfetti();
    vmStampDisplay.textContent = '✅ STAMPED: MATCH — INNOCENT!';
    vmStampDisplay.className = 'vm-stamp-display is-match';
    speakEnglish('Match! Innocent!', vmStampMatch);
  });

  vmStampLie.addEventListener('click', () => {
    SFX.buzzer();
    vmStampDisplay.textContent = '🚨 STAMPED: LIE — GUILTY!';
    vmStampDisplay.className = 'vm-stamp-display is-lie';
    speakEnglish('Lie! Guilty!', vmStampLie);
  });
})();
