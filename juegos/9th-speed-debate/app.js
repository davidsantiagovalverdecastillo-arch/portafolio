/* =========================================================
   The Speed Debate Ring: Which Option Is Better?
   9th Grade EFL — Boxing Bell Audio, Speech & 3 Debate Modes
   ========================================================= */

(() => {
  'use strict';

  /* =======================================================
     1. WEB AUDIO API: BOXING BELL, BUZZER & CHAMPION SFX
     ======================================================= */
  let audioCtx = null;
  let sfxEnabled = true;

  function getCtx() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, dur, type = 'sine', vol = 0.13, delay = 0) {
    if (!sfxEnabled) return;
    const ctx = getCtx();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function ringMetallicBell(delay = 0) {
    // Metallic boxing-ring bell harmonics
    const partials = [
      { f: 880, v: 0.14, d: 0.55 },
      { f: 1324, v: 0.1, d: 0.42 },
      { f: 2112, v: 0.07, d: 0.3 },
      { f: 2948, v: 0.04, d: 0.2 },
    ];
    partials.forEach((p) => playTone(p.f, p.d, 'sine', p.v, delay));
  }

  const SFX = {
    click() {
      playTone(560, 0.06, 'triangle', 0.09);
    },
    votePop() {
      playTone(620, 0.06, 'sine', 0.11, 0);
      playTone(840, 0.08, 'sine', 0.11, 0.045);
    },
    tick() {
      playTone(940, 0.04, 'square', 0.055);
    },
    boxingBell(count = 2) {
      for (let i = 0; i < count; i++) {
        ringMetallicBell(i * 0.22);
      }
    },
    buzzer() {
      playTone(170, 0.25, 'sawtooth', 0.11, 0);
      playTone(140, 0.3, 'sawtooth', 0.11, 0.18);
    },
    championChime() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => playTone(n, 0.2, 'triangle', 0.14, idx * 0.08));
    },
  };

  /* =======================================================
     2. ENGLISH TEXT-TO-SPEECH (Web Speech API)
     ======================================================= */
  let englishVoice = null;
  let activeBtn = null;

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

  function speakEnglish(text, triggerBtn = null) {
    if (!text) return;
    if (activeBtn) {
      activeBtn.classList.remove('speaking');
      activeBtn = null;
    }

    if (!('speechSynthesis' in window)) {
      SFX.click();
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US';
      u.rate = 0.94;
      u.pitch = 1.0;
      if (englishVoice) u.voice = englishVoice;

      if (triggerBtn) {
        activeBtn = triggerBtn;
        triggerBtn.classList.add('speaking');
      }

      const done = () => {
        if (triggerBtn) triggerBtn.classList.remove('speaking');
        if (activeBtn === triggerBtn) activeBtn = null;
      };
      u.onend = done;
      u.onerror = done;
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
  let confettiPieces = [];
  let confettiAnim = null;

  function resizeConfetti() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }
  resizeConfetti();
  window.addEventListener('resize', resizeConfetti);

  function launchConfetti() {
    const colors = ['#2563EB', '#F59E0B', '#10B981', '#EF4444', '#0EA5E9'];
    for (let i = 0; i < 65; i++) {
      confettiPieces.push({
        x: window.innerWidth * (0.2 + Math.random() * 0.6),
        y: window.innerHeight * 0.25,
        vx: (Math.random() - 0.5) * 11,
        vy: -Math.random() * 9 - 2,
        size: Math.random() * 8 + 5,
        color: colors[Math.floor(Math.random() * colors.length)],
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.24,
        life: 1,
      });
    }
    if (!confettiAnim) animateConfetti();
  }

  function animateConfetti() {
    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    confettiPieces = confettiPieces.filter((p) => p.life > 0 && p.y < confettiCanvas.height + 30);
    for (const p of confettiPieces) {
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
    if (confettiPieces.length) {
      confettiAnim = requestAnimationFrame(animateConfetti);
    } else {
      confettiAnim = null;
      confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
  }

  /* =======================================================
     4. TOP NAVIGATION, SFX TOGGLE & SURVIVAL PHRASES DOCK
     ======================================================= */
  const modeTabs = document.querySelectorAll('.mode-tab');
  const gamePanels = document.querySelectorAll('.game-panel');

  modeTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      SFX.click();
      const target = tab.dataset.mode;
      modeTabs.forEach((t) => {
        const active = t.dataset.mode === target;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', String(active));
      });
      gamePanels.forEach((p) => {
        p.classList.toggle('active', p.id === `panel-${target}`);
      });
    });
  });

  const sfxToggleBtn = document.getElementById('sfx-toggle-btn');
  const sfxIcon = document.getElementById('sfx-icon');
  const sfxLabel = document.getElementById('sfx-label');

  sfxToggleBtn.addEventListener('click', () => {
    sfxEnabled = !sfxEnabled;
    sfxToggleBtn.setAttribute('aria-pressed', String(sfxEnabled));
    sfxIcon.textContent = sfxEnabled ? '🔔' : '🔇';
    sfxLabel.textContent = sfxEnabled ? 'SFX On' : 'SFX Off';
    if (sfxEnabled) SFX.click();
  });

  // Global clickable TTS elements (rules chips, formula steps, bottom survival dock)
  document.querySelectorAll('[data-speak]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      SFX.click();
      speakEnglish(el.dataset.speak, el);
    });
  });

  /* =======================================================
     5. MODE 1: GRAMMAR TRAP ALARM (8 ROUNDS)
     ======================================================= */
  const TRAP_ROUNDS = [
    {
      id: 1,
      ruleTag: 'Irregular Champion (good)',
      isTrap: true,
      before: 'Encebollado is ',
      highlight: 'MORE BETTER than',
      after: ' fast food.',
      correctPhrase: 'better than',
      correctFull: 'Encebollado is better than fast food.',
      phoneticHint: 'Phonetic: "BÉ-rer dan"',
      options: [
        { text: 'better than', phonetic: '"BÉ-rer dan"', isCorrect: true },
        { text: 'gooder than', phonetic: 'Trap!', isCorrect: false },
        { text: 'more good than', phonetic: 'Trap!', isCorrect: false },
      ],
    },
    {
      id: 2,
      ruleTag: 'Irregular Champion (bad)',
      isTrap: true,
      before: 'Sugary soda is ',
      highlight: 'BADDER than',
      after: ' water.',
      correctPhrase: 'worse than',
      correctFull: 'Sugary soda is worse than water.',
      phoneticHint: 'Phonetic: "guérs dan"',
      options: [
        { text: 'more bad than', phonetic: 'Trap!', isCorrect: false },
        { text: 'worse than', phonetic: '"guérs dan"', isCorrect: true },
        { text: 'worst than', phonetic: '"de guérst" = #1', isCorrect: false },
      ],
    },
    {
      id: 3,
      ruleTag: 'Short (-er) & -Y (-ier)',
      isTrap: false,
      before: 'Guayaquil is ',
      highlight: 'BIGGER and NOISIER',
      after: ' than Baños.',
      correctFull: 'Guayaquil is bigger and noisier than Baños.',
      validNote: '100% VALID! Short adjective "big" → bigger, and "-y" adjective "noisy" → noisier!',
    },
    {
      id: 4,
      ruleTag: 'Long Adjective (more)',
      isTrap: false,
      before: 'A laptop is ',
      highlight: 'MORE EXPENSIVE',
      after: ' than a basic tablet.',
      correctFull: 'A laptop is more expensive than a basic tablet.',
      validNote: '100% VALID! Long adjective "expensive" uses "more expensive than"!',
    },
    {
      id: 5,
      ruleTag: 'Short Superlative (-est)',
      isTrap: true,
      before: 'Baños is ',
      highlight: 'THE MOST CALM',
      after: ' city.',
      correctPhrase: 'the calmest',
      correctFull: 'Baños is the calmest city.',
      phoneticHint: '1-syllable rule: calm → the calmest',
      options: [
        { text: 'the calmest', phonetic: 'Short + -est', isCorrect: true },
        { text: 'the calmer', phonetic: 'Comparative', isCorrect: false },
        { text: 'more calmest', phonetic: 'Double trap!', isCorrect: false },
      ],
    },
    {
      id: 6,
      ruleTag: 'Irregular Superlative (bad)',
      isTrap: false,
      before: 'Sugary soda is ',
      highlight: 'THE WORST',
      after: ' drink for health.',
      correctFull: 'Sugary soda is the worst drink for health.',
      validNote: '100% VALID! Irregular superlative of "bad" is "the worst" ("de guérst")!',
    },
    {
      id: 7,
      ruleTag: 'Irregular Superlative (good)',
      isTrap: true,
      before: 'Encebollado is ',
      highlight: 'THE GOODEST',
      after: ' breakfast in Ecuador.',
      correctPhrase: 'the best',
      correctFull: 'Encebollado is the best breakfast in Ecuador.',
      phoneticHint: 'Phonetic: "de bést"',
      options: [
        { text: 'the most good', phonetic: 'Trap!', isCorrect: false },
        { text: 'the better', phonetic: '"BÉ-rer" = 2 items', isCorrect: false },
        { text: 'the best', phonetic: '"de bést"', isCorrect: true },
      ],
    },
    {
      id: 8,
      ruleTag: 'Short Adjective (-er)',
      isTrap: true,
      before: 'A tablet is ',
      highlight: 'MORE LIGHTER than',
      after: ' a laptop.',
      correctPhrase: 'lighter than',
      correctFull: 'A tablet is lighter than a laptop.',
      phoneticHint: 'Never mix "more" + "-er"!',
      options: [
        { text: 'more light than', phonetic: 'Short adj!', isCorrect: false },
        { text: 'lighter than', phonetic: 'Short + -er', isCorrect: true },
        { text: 'the lightest than', phonetic: 'Superlative', isCorrect: false },
      ],
    },
  ];

  const trapState = {
    idx: 0,
    score: 0,
    streak: 0,
    doneIds: new Set(),
    roundFinished: false,
  };

  // DOM refs Mode 1
  const trapScoreEl = document.getElementById('trap-score');
  const trapStreakEl = document.getElementById('trap-streak');
  const trapRoundDotsEl = document.getElementById('trap-round-dots');
  const trapRoundBadge = document.getElementById('trap-round-badge');
  const trapRuleTag = document.getElementById('trap-rule-tag');
  const trapListenBtn = document.getElementById('trap-listen-btn');
  const trapSentenceStage = document.getElementById('trap-sentence-stage');
  const trapSentenceText = document.getElementById('trap-sentence-text');
  const btnChooseValid = document.getElementById('btn-choose-valid');
  const btnChooseTrap = document.getElementById('btn-choose-trap');
  const trapFixPanel = document.getElementById('trap-fix-panel');
  const trapPhoneticHint = document.getElementById('trap-phonetic-hint');
  const trapFixOptions = document.getElementById('trap-fix-options');
  const trapFeedback = document.getElementById('trap-feedback');
  const trapListenCorrectBtn = document.getElementById('trap-listen-correct-btn');
  const trapNextBtn = document.getElementById('trap-next-btn');

  function renderTrapDots() {
    trapRoundDotsEl.innerHTML = '';
    TRAP_ROUNDS.forEach((r, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'round-dot';
      if (i === trapState.idx) btn.classList.add('current');
      if (trapState.doneIds.has(r.id)) btn.classList.add('done');
      btn.textContent = trapState.doneIds.has(r.id) ? `✓ R${r.id}` : `R${r.id}`;
      btn.addEventListener('click', () => {
        SFX.click();
        loadTrapRound(i);
      });
      trapRoundDotsEl.appendChild(btn);
    });
  }

  function loadTrapRound(index) {
    trapState.idx = index;
    trapState.roundFinished = false;
    const r = TRAP_ROUNDS[index];

    trapRoundBadge.textContent = `ROUND ${r.id} OF ${TRAP_ROUNDS.length}`;
    trapRuleTag.textContent = r.ruleTag;
    trapSentenceStage.className = 'sentence-stage';
    trapSentenceText.innerHTML = `"${r.before}<span class="hl-target">${r.highlight}</span>${r.after}"`;

    btnChooseValid.disabled = false;
    btnChooseTrap.disabled = false;
    trapFixPanel.classList.add('hidden');
    trapFeedback.classList.add('hidden');
    trapListenCorrectBtn.classList.add('hidden');
    trapNextBtn.classList.add('hidden');

    renderTrapDots();
  }

  function finishTrapRound(awardPoints) {
    const r = TRAP_ROUNDS[trapState.idx];
    trapState.roundFinished = true;
    btnChooseValid.disabled = true;
    btnChooseTrap.disabled = true;

    if (awardPoints && !trapState.doneIds.has(r.id)) {
      trapState.doneIds.add(r.id);
      trapState.streak += 1;
      trapState.score += 100;
    } else if (!awardPoints) {
      trapState.streak = 0;
    }

    trapScoreEl.textContent = String(trapState.score);
    trapStreakEl.textContent = `${trapState.streak} 🔥`;
    trapListenCorrectBtn.classList.remove('hidden');
    trapNextBtn.classList.remove('hidden');
    trapNextBtn.textContent =
      trapState.idx < TRAP_ROUNDS.length - 1 ? 'Next Challenge ➡️' : 'Play Again from R1 🔁';
    renderTrapDots();
  }

  function openFixChallenge(r) {
    trapSentenceStage.classList.add('stage-trap');
    trapFixPanel.classList.remove('hidden');
    trapPhoneticHint.textContent = r.phoneticHint || '';
    trapPhoneticHint.classList.toggle('hidden', !r.phoneticHint);

    trapFixOptions.innerHTML = '';
    r.options.forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'fix-option-btn';
      btn.innerHTML = `<span>${opt.text}</span><span class="opt-phonetic">${opt.phonetic}</span>`;
      btn.addEventListener('click', () => {
        if (trapState.roundFinished) return;
        if (opt.isCorrect) {
          SFX.championChime();
          launchConfetti();
          btn.classList.add('opt-correct');
          trapFixOptions.querySelectorAll('button').forEach((b) => (b.disabled = true));
          trapSentenceStage.className = 'sentence-stage stage-valid';
          trapSentenceText.innerHTML = `"${r.before}<span class="hl-fixed">${r.correctPhrase}</span>${r.after}"`;
          trapFeedback.className = 'feedback-box success';
          trapFeedback.textContent = `🏆 CHAMPION FIX! "${r.correctFull}"`;
          trapFeedback.classList.remove('hidden');
          finishTrapRound(true);
        } else {
          SFX.buzzer();
          btn.classList.add('opt-wrong');
          btn.disabled = true;
          trapState.streak = 0;
          trapStreakEl.textContent = '0 🔥';
          trapFeedback.className = 'feedback-box error';
          trapFeedback.textContent = '🚨 Buzzer! That one is still a trap — try another fix!';
          trapFeedback.classList.remove('hidden');
        }
      });
      trapFixOptions.appendChild(btn);
    });
  }

  btnChooseValid.addEventListener('click', () => {
    const r = TRAP_ROUNDS[trapState.idx];
    if (!r.isTrap) {
      SFX.championChime();
      launchConfetti();
      trapSentenceStage.classList.add('stage-valid');
      trapFeedback.className = 'feedback-box success';
      trapFeedback.textContent = `✅ ${r.validNote}`;
      trapFeedback.classList.remove('hidden');
      finishTrapRound(true);
    } else {
      SFX.buzzer();
      btnChooseValid.disabled = true;
      btnChooseTrap.disabled = true;
      trapState.streak = 0;
      trapStreakEl.textContent = '0 🔥';
      trapFeedback.className = 'feedback-box error';
      trapFeedback.textContent = '🚨 ALARM! That sentence actually has a Grammar Trap — now pick the right fix below!';
      trapFeedback.classList.remove('hidden');
      openFixChallenge(r);
    }
  });

  btnChooseTrap.addEventListener('click', () => {
    const r = TRAP_ROUNDS[trapState.idx];
    if (r.isTrap) {
      SFX.boxingBell(1);
      btnChooseValid.disabled = true;
      btnChooseTrap.disabled = true;
      trapFeedback.className = 'feedback-box success';
      trapFeedback.textContent = '🚨 SHARP EYE! You caught the Grammar Trap — now pick the Champion Fix!';
      trapFeedback.classList.remove('hidden');
      openFixChallenge(r);
    } else {
      SFX.buzzer();
      trapFeedback.className = 'feedback-box error';
      trapFeedback.textContent = `❌ Surprise! That sentence is actually VALID! ${r.validNote}`;
      trapFeedback.classList.remove('hidden');
      trapSentenceStage.classList.add('stage-valid');
      finishTrapRound(false);
    }
  });

  trapListenBtn.addEventListener('click', () => {
    const r = TRAP_ROUNDS[trapState.idx];
    speakEnglish(`${r.before}${r.highlight}${r.after}`, trapListenBtn);
  });

  trapListenCorrectBtn.addEventListener('click', () => {
    const r = TRAP_ROUNDS[trapState.idx];
    speakEnglish(r.correctFull, trapListenCorrectBtn);
  });

  trapNextBtn.addEventListener('click', () => {
    SFX.click();
    loadTrapRound((trapState.idx + 1) % TRAP_ROUNDS.length);
  });

  loadTrapRound(0);

  /* =======================================================
     6. SHARED HELPER: 30-SECOND DEBATE BELL TIMER
     ======================================================= */
  function createDebateTimer({ circleEl, secondsEl, statusEl, startBtn, resetBtn }) {
    const DURATION = 30;
    const CIRC = 2 * Math.PI * 62; // ~389.56
    let remaining = DURATION;
    let intervalId = null;

    function updateUI() {
      secondsEl.textContent = String(remaining);
      circleEl.style.strokeDashoffset = String(CIRC * (1 - remaining / DURATION));
      circleEl.classList.remove('warn', 'danger');
      if (remaining <= 5) circleEl.classList.add('danger');
      else if (remaining <= 10) circleEl.classList.add('warn');
    }

    function stop() {
      if (intervalId) {
        clearInterval(intervalId);
        intervalId = null;
      }
      startBtn.textContent = remaining === 0 ? '🔔 Ring Bell & Restart' : '🔔 Ring Bell & Start';
    }

    function reset() {
      stop();
      remaining = DURATION;
      statusEl.textContent = 'Ready in the ring!';
      updateUI();
    }

    startBtn.addEventListener('click', () => {
      if (intervalId) {
        SFX.click();
        stop();
        statusEl.textContent = 'Paused — click to resume!';
        return;
      }

      if (remaining === 0) {
        remaining = DURATION;
        updateUI();
      }

      SFX.boxingBell(2);
      startBtn.textContent = '⏸ Pause Clock';
      statusEl.textContent = '🎤 DING-DING! Debate live using the 3-Step Formula!';

      intervalId = setInterval(() => {
        remaining -= 1;
        updateUI();

        if (remaining > 0 && remaining <= 5) {
          SFX.tick();
          statusEl.textContent = '⚡ Final 5 seconds! Crown your #1 Champion!';
        }

        if (remaining <= 0) {
          stop();
          SFX.boxingBell(3);
          launchConfetti();
          statusEl.textContent = '🔔 DING-DING-DING! Time’s up! Great argument!';
        }
      }, 1000);
    });

    resetBtn.addEventListener('click', () => {
      SFX.click();
      reset();
    });

    updateUI();
    return { reset };
  }

  /* =======================================================
     7. SHARED HELPER: LIGHT-UP 3-STEP DEBATE FORMULA
     ======================================================= */
  function setupFormulaSteps(containerEl, nextBtn, resetBtn) {
    let activeStep = 0;
    const steps = Array.from(containerEl.querySelectorAll('.formula-step'));

    function render() {
      steps.forEach((el, idx) => {
        el.classList.toggle('active-step', idx === activeStep);
      });
    }

    steps.forEach((el, idx) => {
      el.addEventListener('click', () => {
        SFX.click();
        activeStep = idx;
        render();
      });
    });

    nextBtn.addEventListener('click', () => {
      SFX.click();
      activeStep = (activeStep + 1) % steps.length;
      render();
    });

    resetBtn.addEventListener('click', () => {
      SFX.click();
      activeStep = 0;
      render();
    });

    render();
    return {
      reset() {
        activeStep = 0;
        render();
      },
    };
  }

  /* =======================================================
     8. SHARED HELPER: RENDER VERSUS ARENA + TUG-OF-WAR
     ======================================================= */
  function renderBattleArena({
    contenders,
    votes,
    gridEl,
    tugBarEl,
    totalVotesEl,
    leaderLabelEl,
    onVoteChange,
  }) {
    const total = votes.reduce((a, b) => a + b, 0);
    totalVotesEl.textContent = String(total);
    const maxVotes = Math.max(...votes);

    // Contender cards
    gridEl.innerHTML = '';
    contenders.forEach((c, idx) => {
      const card = document.createElement('article');
      card.className = `contender-card accent-${c.color}`;
      if (total > 0 && votes[idx] === maxVotes) card.classList.add('leading');

      const pct = total > 0 ? Math.round((votes[idx] / total) * 100) : 0;

      card.innerHTML = `
        <span class="contender-emoji" aria-hidden="true">${c.emoji}</span>
        <h4 class="contender-name">${c.name}</h4>
        <span class="vote-count-pill">${votes[idx]} ${votes[idx] === 1 ? 'vote' : 'votes'} (${pct}%)</span>
      `;

      const row = document.createElement('div');
      row.className = 'contender-votes-row';

      const minusBtn = document.createElement('button');
      minusBtn.type = 'button';
      minusBtn.className = 'vote-minus';
      minusBtn.textContent = '−';
      minusBtn.title = `Remove 1 vote from ${c.name}`;
      minusBtn.addEventListener('click', () => {
        if (votes[idx] > 0) {
          SFX.click();
          votes[idx] -= 1;
          onVoteChange();
        }
      });

      const plusBtn = document.createElement('button');
      plusBtn.type = 'button';
      plusBtn.className = `vote-plus vp-${c.color}`;
      plusBtn.textContent = '+1 Vote';
      plusBtn.addEventListener('click', () => {
        SFX.votePop();
        votes[idx] += 1;
        onVoteChange();
      });

      row.appendChild(minusBtn);
      row.appendChild(plusBtn);
      card.appendChild(row);
      gridEl.appendChild(card);
    });

    // Tug-of-War progress bar
    tugBarEl.innerHTML = '';
    if (total === 0) {
      leaderLabelEl.textContent = 'Cast votes from the chat to start the tug-of-war!';
      contenders.forEach((c) => {
        const seg = document.createElement('div');
        seg.className = `tug-seg seg-${c.color}`;
        seg.style.width = `${100 / contenders.length}%`;
        seg.textContent = c.name;
        tugBarEl.appendChild(seg);
      });
    } else {
      const leaders = contenders.filter((_, i) => votes[i] === maxVotes);
      leaderLabelEl.textContent =
        leaders.length === 1
          ? `👑 Leading: ${leaders[0].emoji} ${leaders[0].name} (${Math.round((maxVotes / total) * 100)}%)`
          : `🤝 It's a Tie! (${leaders.map((l) => l.name).join(' & ')})`;

      contenders.forEach((c, idx) => {
        const pct = (votes[idx] / total) * 100;
        if (pct <= 0) return;
        const seg = document.createElement('div');
        seg.className = `tug-seg seg-${c.color}`;
        seg.style.width = `${pct}%`;
        seg.textContent = pct >= 14 ? `${c.emoji} ${Math.round(pct)}%` : '';
        tugBarEl.appendChild(seg);
      });
    }
  }

  /* =======================================================
     9. MODE 2: 3-ROUND SPEED DEBATE RING
     ======================================================= */
  const DEBATE_ROUNDS = [
    {
      badge: 'ROUND 1 • TECHNOLOGY',
      title: 'Laptop vs. Tablet for School',
      contenders: [
        { name: 'Laptop', emoji: '💻', color: 'blue' },
        { name: 'Tablet for School', emoji: '📱', color: 'amber' },
      ],
      clues: ['faster for coding', 'more expensive', 'lighter', 'the fastest'],
      votes: [0, 0],
    },
    {
      badge: 'ROUND 2 • ECUADORIAN CITIES',
      title: 'Guayaquil vs. Baños',
      contenders: [
        { name: 'Guayaquil', emoji: '🏙️', color: 'blue' },
        { name: 'Baños', emoji: '🌋', color: 'emerald' },
      ],
      clues: ['bigger', 'noisier', 'calmer', 'greener', 'the best for weekend trips'],
      votes: [0, 0],
    },
    {
      badge: 'ROUND 3 • ECUADORIAN CUISINE',
      title: 'Encebollado vs. Fast Food vs. Sugary Soda',
      contenders: [
        { name: 'Encebollado', emoji: '🍲', color: 'emerald' },
        { name: 'Fast Food', emoji: '🍔', color: 'amber' },
        { name: 'Sugary Soda', emoji: '🥤', color: 'blue' },
      ],
      clues: ['better than fast food', 'the best breakfast in Ecuador', 'the worst drink for health'],
      votes: [0, 0, 0],
    },
  ];

  let activeRingRound = 0;

  const ringSwitchBtns = document.querySelectorAll('.round-switch-btn');
  const ringCategoryBadge = document.getElementById('ring-category-badge');
  const ringMatchupTitle = document.getElementById('ring-matchup-title');
  const ringTotalVotes = document.getElementById('ring-total-votes');
  const ringResetVotes = document.getElementById('ring-reset-votes');
  const ringContendersGrid = document.getElementById('ring-contenders-grid');
  const ringTugBar = document.getElementById('ring-tug-bar');
  const ringLeaderLabel = document.getElementById('ring-leader-label');
  const ringCluesList = document.getElementById('ring-clues-list');

  const ringTimer = createDebateTimer({
    circleEl: document.getElementById('ring-timer-circle'),
    secondsEl: document.getElementById('ring-timer-seconds'),
    statusEl: document.getElementById('ring-timer-status'),
    startBtn: document.getElementById('ring-timer-start'),
    resetBtn: document.getElementById('ring-timer-reset'),
  });

  const ringFormula = setupFormulaSteps(
    document.getElementById('ring-formula-steps'),
    document.getElementById('ring-next-step-btn'),
    document.getElementById('ring-reset-step-btn')
  );

  function renderRingRound() {
    const r = DEBATE_ROUNDS[activeRingRound];
    ringCategoryBadge.textContent = r.badge;
    ringMatchupTitle.textContent = r.title;

    ringSwitchBtns.forEach((b) => {
      b.classList.toggle('active', Number(b.dataset.round) === activeRingRound);
    });

    renderBattleArena({
      contenders: r.contenders,
      votes: r.votes,
      gridEl: ringContendersGrid,
      tugBarEl: ringTugBar,
      totalVotesEl: ringTotalVotes,
      leaderLabelEl: ringLeaderLabel,
      onVoteChange: renderRingRound,
    });

    ringCluesList.innerHTML = '';
    r.clues.forEach((clue) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'clue-pill';
      btn.textContent = `🔊 ${clue}`;
      btn.addEventListener('click', () => speakEnglish(clue, btn));
      ringCluesList.appendChild(btn);
    });
  }

  ringSwitchBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      SFX.click();
      activeRingRound = Number(btn.dataset.round);
      ringFormula.reset();
      ringTimer.reset();
      renderRingRound();
    });
  });

  ringResetVotes.addEventListener('click', () => {
    SFX.click();
    const r = DEBATE_ROUNDS[activeRingRound];
    r.votes = r.votes.map(() => 0);
    renderRingRound();
  });

  renderRingRound();

  /* =======================================================
     10. MODE 3: BUILD YOUR OWN CHAMPION (OPEN CHALLENGE)
     ======================================================= */
  const catPills = document.querySelectorAll('.cat-pill');
  const customForm = document.getElementById('custom-battle-form');
  const customInputA = document.getElementById('custom-contender-a');
  const customInputB = document.getElementById('custom-contender-b');
  const customGeneratorCard = document.getElementById('custom-generator-card');
  const customLiveArena = document.getElementById('custom-live-arena');
  const customArenaCat = document.getElementById('custom-arena-cat');
  const customArenaTitle = document.getElementById('custom-arena-title');
  const customTotalVotes = document.getElementById('custom-total-votes');
  const customEditBtn = document.getElementById('custom-edit-btn');
  const customContendersGrid = document.getElementById('custom-contenders-grid');
  const customTugBar = document.getElementById('custom-tug-bar');
  const customLeaderLabel = document.getElementById('custom-leader-label');

  const customStep1Text = document.getElementById('custom-step1-text');
  const customStep2Text = document.getElementById('custom-step2-text');
  const customStep3Text = document.getElementById('custom-step3-text');
  const customStep1Tts = document.getElementById('custom-step1-tts');
  const customStep2Tts = document.getElementById('custom-step2-tts');
  const customStep3Tts = document.getElementById('custom-step3-tts');

  const customTimer = createDebateTimer({
    circleEl: document.getElementById('custom-timer-circle'),
    secondsEl: document.getElementById('custom-timer-seconds'),
    statusEl: document.getElementById('custom-timer-status'),
    startBtn: document.getElementById('custom-timer-start'),
    resetBtn: document.getElementById('custom-timer-reset'),
  });

  const customFormula = setupFormulaSteps(
    document.getElementById('custom-formula-steps'),
    document.getElementById('custom-next-step-btn'),
    document.getElementById('custom-reset-step-btn')
  );

  const customState = {
    category: 'Video Games',
    emojiA: '⛏️',
    emojiB: '🎮',
    contenders: [],
    votes: [0, 0],
  };

  catPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      SFX.click();
      catPills.forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      customState.category = pill.dataset.cat;
      customState.emojiA = pill.dataset.emojiA || '🔵';
      customState.emojiB = pill.dataset.emojiB || '🟠';
      customInputA.value = pill.dataset.a || '';
      customInputB.value = pill.dataset.b || '';
    });
  });

  function renderCustomArena() {
    renderBattleArena({
      contenders: customState.contenders,
      votes: customState.votes,
      gridEl: customContendersGrid,
      tugBarEl: customTugBar,
      totalVotesEl: customTotalVotes,
      leaderLabelEl: customLeaderLabel,
      onVoteChange: renderCustomArena,
    });
  }

  customForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const nameA = customInputA.value.trim();
    const nameB = customInputB.value.trim();
    if (!nameA || !nameB) return;

    SFX.boxingBell(2);
    customState.contenders = [
      { name: nameA, emoji: customState.emojiA, color: 'blue' },
      { name: nameB, emoji: customState.emojiB, color: 'amber' },
    ];
    customState.votes = [0, 0];

    customArenaCat.textContent = `LIVE CHALLENGE • ${customState.category.toUpperCase()}`;
    customArenaTitle.textContent = `${nameA} vs. ${nameB}`;

    customStep1Text.innerHTML = `"In my opinion, <span class="frame-blank">${nameA}</span> is better!"`;
    customStep2Text.innerHTML = `"<span class="frame-blank">${nameA}</span> is <span class="frame-blank">[adjective + than]</span> <span class="frame-blank">${nameB}</span>!"`;
    customStep3Text.innerHTML = `"<span class="frame-blank">${nameA}</span> is the <span class="frame-blank">[superlative]</span> of all!"`;

    customStep1Tts.onclick = () => speakEnglish(`In my opinion, ${nameA} is better!`, customStep1Tts);
    customStep2Tts.onclick = () => speakEnglish(`${nameA} is better than ${nameB}!`, customStep2Tts);
    customStep3Tts.onclick = () => speakEnglish(`${nameA} is the best of all!`, customStep3Tts);

    customGeneratorCard.classList.add('hidden');
    customLiveArena.classList.remove('hidden');
    customFormula.reset();
    customTimer.reset();
    renderCustomArena();
  });

  customEditBtn.addEventListener('click', () => {
    SFX.click();
    customTimer.reset();
    customLiveArena.classList.add('hidden');
    customGeneratorCard.classList.remove('hidden');
  });
})();
