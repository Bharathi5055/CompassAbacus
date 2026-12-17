/* ============================================================
   COMPASS ABACUS — Main Game Controller & Loop
   ============================================================ */

(function (global) {
  'use strict';

  const STORAGE_KEY = 'compass_abacus_save_v1';
  const FIXED_TIMESTEP = 1 / 60;
  const MAX_FRAME_DELTA = 0.1;
  const LEVELS = global.CompassLevels;
  const Audio = global.CompassAudio;

  // ---------- Saved Progress State ----------
  let save = loadSave();

  function defaultSave() {
    return {
      unlockedLevel: 1,
      completedLevels: [],
      levelStars: {},
      levelBestScores: {},
      solvedGlobals: [],
      bestTotalScore: 0,
      totalSubmissions: 0,
      correctSubmissions: 0,
      fastestSolveSec: null,
      bestStreak: 0
    };
  }

  function loadSave() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultSave();
      const parsed = JSON.parse(raw);
      return Object.assign(defaultSave(), parsed);
    } catch (e) {
      return defaultSave();
    }
  }

  function persistSave() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
    } catch (e) {}
  }

  // ---------- Active Runtime Session State ----------
  const session = {
    currentLevelIdx: 0,
    currentChallengeIdx: 0,
    levelScore: 0,
    levelBaseScore: 0,
    levelBonusScore: 0,
    totalCampaignScore: 0,
    mistakesThisLevel: 0,
    mistakesThisChallenge: 0,
    streak: 0,
    steamValveUsed: false,
    pressure: 0,
    timeLeft: 90,
    timeLimit: 90,
    paused: false,
    locked: false,
    practiceMode: false,
    practiceCols: 3,
    practiceDrill: null,
    hintUsed: false,
    tickHandle: null,
    lastTickMs: 0,
    physicsAccumulator: 0,
    creepAccumulator: 0,
    stormAccumulator: 0,
    gustPending: false,
    gustCountdown: 0
  };

  // ---------- DOM Cache ----------
  const el = {
    screens: {
      home: document.getElementById('screen-home'),
      instructions: document.getElementById('screen-instructions'),
      levels: document.getElementById('screen-levels'),
      game: document.getElementById('screen-game')
    },
    globalUtilityBar: document.getElementById('global-utility-bar'),
    stormLayer: document.getElementById('storm-layer'),
    stormFlash: document.getElementById('storm-flash'),

    // Home stats
    homeProgress: document.getElementById('home-progress-text'),
    homeBestScore: document.getElementById('home-best-score'),
    homePuzzlesSolved: document.getElementById('home-puzzles-solved'),
    homeAccuracy: document.getElementById('home-accuracy'),
    homeFastestSolve: document.getElementById('home-fastest-solve'),
    homeBestStreak: document.getElementById('home-best-streak'),

    // Level select
    levelsGrid: document.getElementById('levels-grid'),

    // HUD
    hudLevelBadge: document.getElementById('hud-level-badge'),
    hudLevelTitle: document.getElementById('hud-level-title'),
    hudChallengeCounter: document.getElementById('hud-challenge-counter'),
    hudTimerBox: document.getElementById('hud-timer-box'),
    hudTimer: document.getElementById('hud-timer'),
    hudTimerBar: document.getElementById('hud-timer-bar'),
    hudScore: document.getElementById('hud-score'),
    hudStreak: document.getElementById('hud-streak'),

    // Chart / Mission
    challengeTypeBadge: document.getElementById('challenge-type-badge'),
    challengeDifficulty: document.getElementById('challenge-difficulty'),
    challengeTitle: document.getElementById('challenge-title'),
    challengePrompt: document.getElementById('challenge-prompt'),
    challengeEquationBox: document.getElementById('challenge-equation-box'),

    // Storm Card
    stormStatusCard: document.getElementById('storm-status-card'),
    stormDeclinationBadge: document.getElementById('storm-declination-badge'),
    stormStatusText: document.getElementById('storm-status-text'),
    stormGustWarning: document.getElementById('storm-gust-warning'),

    // Azimuth Compass
    compassTicks: document.getElementById('compass-ticks'),
    compassDeltaBadge: document.getElementById('compass-delta-badge'),
    compassReadout: document.getElementById('compass-readout'),
    compassLiveNeedle: document.getElementById('compass-live-needle'),
    compassTargetMarker: document.getElementById('compass-target-marker'),
    compassTargetLabel: document.getElementById('compass-target-label'),

    // Hint & Practice
    practiceControls: document.getElementById('practice-controls'),
    btnPracticeCols: document.getElementById('btn-practice-cols'),
    btnPracticeDrill: document.getElementById('btn-practice-drill'),
    btnHint: document.getElementById('btn-hint'),
    hintBanner: document.getElementById('hint-banner'),

    // Pressure & Rig Readouts
    pressureCard: document.getElementById('pressure-gauge-card'),
    pressureNeedle: document.getElementById('pressure-needle'),
    pressureValue: document.getElementById('pressure-value'),
    pressureStatusPill: document.getElementById('pressure-status-pill'),
    btnSteamValve: document.getElementById('btn-steam-valve'),
    pressureSubtext: document.getElementById('pressure-subtext'),
    rigTotalValue: document.getElementById('rig-total-value'),
    targetModeLabel: document.getElementById('target-mode-label'),
    targetModeSummary: document.getElementById('target-mode-summary'),

    // Abacus & Controls
    abacusRigEl: document.getElementById('abacus-rig'),
    feedbackBanner: document.getElementById('feedback-banner'),
    btnClearRig: document.getElementById('btn-clear-rig'),
    btnSubmitRig: document.getElementById('btn-submit-rig'),

    // Modals
    modalBriefing: document.getElementById('modal-briefing'),
    briefingKicker: document.getElementById('briefing-kicker'),
    briefingTitle: document.getElementById('briefing-title'),
    briefingDesc: document.getElementById('briefing-desc'),
    briefingChallenges: document.getElementById('briefing-challenges'),
    briefingTimer: document.getElementById('briefing-timer'),
    briefingColumns: document.getElementById('briefing-columns'),
    briefingHazard: document.getElementById('briefing-hazard'),
    briefingTip: document.getElementById('briefing-tip'),

    modalPause: document.getElementById('modal-pause'),
    modalFail: document.getElementById('modal-fail'),
    failKicker: document.getElementById('fail-kicker'),
    failTitle: document.getElementById('fail-title'),
    failReason: document.getElementById('fail-reason'),

    modalComplete: document.getElementById('modal-level-complete'),
    completeKicker: document.getElementById('complete-kicker'),
    completeTitle: document.getElementById('complete-title'),
    completeStars: document.getElementById('complete-stars'),
    completeBaseScore: document.getElementById('complete-base-score'),
    completeBonusScore: document.getElementById('complete-bonus-score'),
    completeTotalScore: document.getElementById('complete-total-score'),
    btnCompleteNext: document.getElementById('btn-complete-next'),

    modalVictory: document.getElementById('modal-victory'),
    victoryTotalScore: document.getElementById('victory-total-score'),
    modalShortcuts: document.getElementById('modal-shortcuts'),
    modalLog: document.getElementById('modal-log'),
    captainsLogBody: document.getElementById('captains-log-body'),
    modalConfirmReset: document.getElementById('modal-confirm-reset')
  };

  // Instantiate AbacusRig
  const abacus = new global.AbacusRig(el.abacusRigEl, handleRigChange);

  function applySavedContrast() {
    try {
      const hc = localStorage.getItem('compass_abacus_high_contrast') === 'true';
      document.body.classList.toggle('high-contrast', hc);
    } catch (e) {}
  }

  function toggleHighContrast() {
    const next = !document.body.classList.contains('high-contrast');
    document.body.classList.toggle('high-contrast', next);
    try {
      localStorage.setItem('compass_abacus_high_contrast', String(next));
    } catch (e) {}
  }

  // ---------- Initialization ----------
  function init() {
    applySavedContrast();
    buildCompassTicks();
    const slider = document.getElementById('volume-slider');
    const volText = document.getElementById('volume-value');
    if (slider && volText) {
      const pct = Math.round(Audio.volume * 100);
      slider.value = String(pct);
      volText.textContent = `${pct}%`;
      slider.addEventListener('input', () => {
        const val = Number(slider.value) / 100;
        Audio.setVolume(val);
        volText.textContent = `${slider.value}%`;
      });
    }
    syncSoundIcons();
    updateHomeStats();
    renderLevelGrid();
    bindEvents();
  }

  function buildCompassTicks() {
    if (!el.compassTicks) return;
    let markup = '';
    for (let deg = 0; deg < 360; deg += 10) {
      const major = deg % 30 === 0;
      const r1 = major ? 95 : 100;
      const r2 = 105;
      const rad = (deg - 90) * (Math.PI / 180);
      const x1 = 120 + r1 * Math.cos(rad);
      const y1 = 120 + r1 * Math.sin(rad);
      const x2 = 120 + r2 * Math.cos(rad);
      const y2 = 120 + r2 * Math.sin(rad);
      markup += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke-width="${major ? 2 : 1}"/>`;
    }
    el.compassTicks.innerHTML = markup;
  }

  function showScreen(name) {
    Object.keys(el.screens).forEach((key) => {
      el.screens[key].classList.toggle('active', key === name);
    });
    const isGame = name === 'game';
    el.globalUtilityBar.classList.toggle('hidden', isGame);
    if (!isGame) {
      stopLoop();
      el.stormLayer.classList.add('hidden');
      updateHomeStats();
      renderLevelGrid();
    } else {
      requestAnimationFrame(() => abacus.relayout());
    }
  }

  function hideAllModals() {
    el.modalBriefing.classList.add('hidden');
    el.modalPause.classList.add('hidden');
    el.modalFail.classList.add('hidden');
    el.modalComplete.classList.add('hidden');
    el.modalVictory.classList.add('hidden');
    if (el.modalShortcuts) el.modalShortcuts.classList.add('hidden');
    if (el.modalLog) el.modalLog.classList.add('hidden');
    if (el.modalConfirmReset) el.modalConfirmReset.classList.add('hidden');
  }

  function updateHomeStats() {
    el.homeProgress.textContent = `${save.completedLevels.length} / ${LEVELS.length} Levels`;
    el.homeBestScore.textContent = save.bestTotalScore.toLocaleString();
    el.homePuzzlesSolved.textContent = `${save.solvedGlobals.length} / 20`;
    if (el.homeAccuracy) {
      el.homeAccuracy.textContent = save.totalSubmissions > 0
        ? `${Math.round((save.correctSubmissions / save.totalSubmissions) * 100)}%`
        : '--';
    }
    if (el.homeFastestSolve) {
      el.homeFastestSolve.textContent = typeof save.fastestSolveSec === 'number'
        ? `${save.fastestSolveSec.toFixed(1)}s`
        : '--';
    }
    if (el.homeBestStreak) {
      el.homeBestStreak.textContent = String(save.bestStreak || 0);
    }
  }

  function renderCaptainsLog() {
    if (!el.captainsLogBody) return;
    el.captainsLogBody.innerHTML = LEVELS.map((lvl) => {
      const done = save.completedLevels.includes(lvl.id);
      const unlocked = lvl.id <= save.unlockedLevel;
      const stars = save.levelStars[lvl.id] || 0;
      const score = save.levelBestScores[lvl.id] || 0;
      const statusCls = done ? 'log-status-done' : unlocked ? 'log-status-open' : 'log-status-lock';
      const statusTxt = done ? 'Cleared' : unlocked ? 'Ready' : 'Locked';
      const starsTxt = done ? ('★'.repeat(stars) + '☆'.repeat(3 - stars)) : '☆☆☆';
      return `
        <tr>
          <td><strong>Lv ${lvl.id}:</strong> ${lvl.title}</td>
          <td class="${statusCls}">${statusTxt}</td>
          <td class="gold-text">${starsTxt}</td>
          <td>${score > 0 ? score.toLocaleString() : '—'}</td>
        </tr>
      `;
    }).join('');
  }

  function renderLevelGrid() {
    el.levelsGrid.innerHTML = '';
    LEVELS.forEach((lvl, idx) => {
      const unlocked = lvl.id <= save.unlockedLevel;
      const completed = save.completedLevels.includes(lvl.id);
      const starsCount = save.levelStars[lvl.id] || 0;
      const starsStr = completed
        ? '★'.repeat(starsCount) + '☆'.repeat(3 - starsCount)
        : '☆☆☆';

      const card = document.createElement('button');
      card.type = 'button';
      card.className = `level-card${unlocked ? '' : ' locked'}${completed ? ' completed' : ''}`;
      card.disabled = !unlocked;

      const c1Solved = save.solvedGlobals.includes(lvl.challenges[0].globalId);
      const c2Solved = save.solvedGlobals.includes(lvl.challenges[1].globalId);
      const solvedCount = (c1Solved ? 1 : 0) + (c2Solved ? 1 : 0);

      card.innerHTML = `
        <div class="level-card-top">
          <span class="level-num-pill">LEVEL ${lvl.id}</span>
          <span class="level-stars">${unlocked ? starsStr : '🔒'}</span>
        </div>
        <div>
          <h3 class="level-card-title">${lvl.title}</h3>
          <p class="level-card-desc">${lvl.shortDesc}</p>
        </div>
        <div class="level-card-footer">
          <span>${unlocked ? `${solvedCount}/2 Puzzles` : 'Locked'}</span>
          <span>${unlocked ? (completed ? 'Replay →' : 'Sail →') : `Clear Lv ${lvl.id - 1}`}</span>
        </div>
      `;

      if (unlocked) {
        card.addEventListener('click', () => {
          Audio.playClick();
          openLevelBriefing(idx);
        });
      }
      el.levelsGrid.appendChild(card);
    });
  }

  // ---------- Level Briefing & Start ----------
  function openLevelBriefing(levelIdx) {
    const lvl = LEVELS[levelIdx];
    session.currentLevelIdx = levelIdx;
    session.currentChallengeIdx = 0;

    el.briefingKicker.textContent = lvl.kicker;
    el.briefingTitle.textContent = `Level ${lvl.id}: ${lvl.title}`;
    el.briefingDesc.textContent = lvl.briefing;
    el.briefingChallenges.textContent = `${lvl.challenges.length} Puzzles`;
    el.briefingTimer.textContent = `${lvl.timeLimit}s / puzzle`;
    el.briefingColumns.textContent = `${lvl.columns} Rods`;
    el.briefingHazard.textContent = lvl.hazard;
    el.briefingTip.textContent = lvl.tip;

    hideAllModals();
    showScreen('game');
    // Prepare rig behind briefing so layout is ready
    abacus.configure(lvl.columns, null);
    abacus.setLocked(true);
    el.modalBriefing.classList.remove('hidden');
  }

  function startPracticeMode(cols) {
    hideAllModals();
    stopLoop();
    session.practiceMode = true;
    session.practiceCols = cols === 4 ? 4 : 3;
    session.paused = false;
    session.locked = false;
    session.pressure = 0;
    loadPracticeDrill();
    showScreen('game');
  }

  function loadPracticeDrill() {
    const cols = session.practiceCols;
    const maxVal = cols === 4 ? 4999 : 499;
    const a = Math.floor(Math.random() * maxVal) + 12;
    const b = Math.floor(Math.random() * (maxVal - 10)) + 10;
    const isAdd = Math.random() >= 0.4;
    const answer = isAdd ? a + b : Math.max(a, b) - Math.min(a, b);
    const expr = isAdd ? `${a} + ${b} = ?` : `${Math.max(a, b)} − ${Math.min(a, b)} = ?`;
    const targetDeg = ((answer % 360) + 360) % 360;

    session.practiceDrill = {
      globalId: 0,
      mode: 'total',
      targetTotal: answer,
      azimuthTarget: targetDeg,
      hint: `Target value is ${answer.toLocaleString()}. Set each rod from left to right to match ${answer}.`
    };
    session.currentTargetDeg = targetDeg;
    session.hintUsed = false;

    el.hudLevelBadge.textContent = 'FREE-PLAY SANDBOX';
    el.hudLevelTitle.textContent = `Practice Rig (${cols} Rods)`;
    el.hudChallengeCounter.textContent = 'Untimed Drill';
    el.hudTimer.textContent = '∞ FREE';
    el.hudTimerBar.style.width = '100%';
    el.hudTimerBox.classList.remove('urgent');
    el.hudScore.textContent = save.bestTotalScore.toLocaleString();

    el.challengeTypeBadge.textContent = 'PRACTICE DRILL';
    el.challengeDifficulty.textContent = cols === 4 ? '4 RODS' : '3 RODS';
    el.challengeTitle.textContent = 'Free-Play Arithmetic Drill';
    el.challengePrompt.textContent = 'Experiment freely with beads or solve the drill below with zero pressure penalty.';
    el.challengeEquationBox.textContent = expr;
    el.targetModeLabel.textContent = 'TARGET MODE';
    el.targetModeSummary.textContent = 'Practice Drill';

    el.practiceControls.classList.remove('hidden');
    el.stormLayer.classList.add('hidden');
    el.stormStatusCard.classList.add('hidden');
    el.hintBanner.classList.add('hidden');
    el.btnHint.disabled = false;
    el.pressureSubtext.textContent = 'Sandbox mode: no pressure surge or timer lockout.';
    el.compassTargetMarker.setAttribute('transform', `rotate(${targetDeg} 120 120)`);
    el.compassTargetLabel.innerHTML = `<i class="dot-teal"></i> Target: ${String(targetDeg).padStart(3, '0')}°`;

    abacus.configure(cols, null);
    abacus.setLocked(false);
    updatePressureUI();
    setFeedback('Practice mode active — slide beads freely or solve the drill!', 'neutral');
  }

  function startLevelSession() {
    session.practiceMode = false;
    if (el.practiceControls) el.practiceControls.classList.add('hidden');
    const lvl = LEVELS[session.currentLevelIdx];
    hideAllModals();
    session.currentChallengeIdx = 0;
    session.levelScore = 0;
    session.levelBaseScore = 0;
    session.levelBonusScore = 0;
    session.mistakesThisLevel = 0;
    session.mistakesThisChallenge = 0;
    session.steamValveUsed = false;
    session.pressure = lvl.startPressure || 0;
    updateStreakUI();
    loadChallenge(0);
  }

  function loadChallenge(challengeIdx) {
    const lvl = LEVELS[session.currentLevelIdx];
    const ch = lvl.challenges[challengeIdx];
    session.currentChallengeIdx = challengeIdx;
    session.timeLimit = lvl.timeLimit;
    session.timeLeft = lvl.timeLimit;
    session.paused = false;
    session.locked = false;
    session.hintUsed = false;
    session.mistakesThisChallenge = 0;
    session.creepAccumulator = 0;
    session.stormAccumulator = 0;
    session.physicsAccumulator = 0;
    session.gustPending = false;
    session.gustCountdown = 0;

    // HUD
    el.hudLevelBadge.textContent = `LEVEL ${lvl.id} OF ${LEVELS.length}`;
    el.hudLevelTitle.textContent = lvl.title;
    el.hudChallengeCounter.textContent = `${challengeIdx + 1} / ${lvl.challenges.length} (Puzzle ${ch.globalId}/20)`;
    el.hudScore.textContent = (session.totalCampaignScore + session.levelScore).toLocaleString();

    // Mission Scroll
    el.challengeTypeBadge.textContent = `PUZZLE #${ch.globalId}`;
    el.challengeDifficulty.textContent = '★'.repeat(lvl.difficulty) + '☆'.repeat(5 - lvl.difficulty);
    el.challengeTitle.textContent = ch.title;
    el.challengePrompt.textContent = ch.prompt;
    el.challengeEquationBox.textContent = ch.equation;

    // Goal summary
    if (ch.mode === 'columns') {
      el.targetModeLabel.textContent = 'COLUMN BALANCE';
      el.targetModeSummary.textContent = `Match All ${lvl.columns} Rods`;
    } else {
      el.targetModeLabel.textContent = 'TARGET MODE';
      el.targetModeSummary.textContent = 'Match Exact Value';
    }

    // Hint reset
    el.hintBanner.classList.add('hidden');
    el.hintBanner.textContent = '';
    el.btnHint.disabled = false;

    // Storm visuals & card
    el.stormLayer.classList.toggle('hidden', !lvl.storm);
    el.stormGustWarning.classList.add('hidden');
    if (lvl.storm) {
      el.stormStatusCard.classList.remove('hidden');
      el.stormDeclinationBadge.textContent = ch.declinationLabel || 'STORM';
      el.stormStatusText.textContent = ch.mode === 'columns'
        ? 'Squall gusts active! Gusts may nudge a bead after a 3-second warning.'
        : `Magnetic variation ${ch.declinationLabel || ''} active. Watch for squall gusts!`;
    } else {
      el.stormStatusCard.classList.add('hidden');
    }

    // Pressure subtext
    el.pressureSubtext.textContent = lvl.pressureCreep > 0
      ? `Mistakes +${lvl.mistakePressure} PSI · Boiler creeps +${lvl.pressureCreep} PSI/5s`
      : `Mistakes surge +${lvl.mistakePressure} PSI. 100 PSI triggers lockout!`;

    // Compass target marker
    const targetDeg = ((ch.azimuthTarget % 360) + 360) % 360;
    session.currentTargetDeg = targetDeg;
    el.compassTargetMarker.setAttribute('transform', `rotate(${targetDeg} 120 120)`);
    el.compassTargetLabel.innerHTML = `<i class="dot-teal"></i> Target: ${String(targetDeg).padStart(3, '0')}°`;

    // Configure Abacus
    abacus.configure(lvl.columns, ch.mode === 'columns' ? ch.targetColumns : null);
    abacus.setLocked(false);

    setFeedback('Slide or click beads to calculate, then lock your bearing.', 'neutral');
    updatePressureUI();
    updateTimerUI();
    startLoop();
  }

  // ---------- Live Rig & Gauge Updates ----------
  function handleRigChange(rigState) {
    el.rigTotalValue.textContent = rigState.total.toLocaleString();
    const deg = ((rigState.total % 360) + 360) % 360;
    el.compassReadout.textContent = `${String(deg).padStart(3, '0')}°`;
    el.compassLiveNeedle.setAttribute('transform', `rotate(${deg} 120 120)`);

    if (el.compassDeltaBadge && typeof session.currentTargetDeg === 'number') {
      let diff = (session.currentTargetDeg - deg + 540) % 360 - 180;
      if (diff === 0) {
        el.compassDeltaBadge.textContent = '✓ ALIGNED';
        el.compassDeltaBadge.classList.add('aligned');
      } else {
        el.compassDeltaBadge.classList.remove('aligned');
        el.compassDeltaBadge.textContent = diff > 0 ? `+${diff}° CW` : `${Math.abs(diff)}° CCW`;
      }
    }
  }

  function updatePressureUI() {
    const p = Math.max(0, Math.min(100, Math.round(session.pressure)));
    session.pressure = p;
    const angle = -90 + (p / 100) * 180;
    el.pressureNeedle.setAttribute('transform', `rotate(${angle} 100 108)`);
    el.pressureValue.textContent = `${p} PSI`;

    el.pressureCard.classList.remove('warning', 'critical');
    el.pressureStatusPill.classList.remove('safe', 'warn', 'crit');

    if (p >= 75) {
      el.pressureCard.classList.add('critical');
      el.pressureStatusPill.classList.add('crit');
      el.pressureStatusPill.textContent = 'CRITICAL';
    } else if (p >= 45) {
      el.pressureCard.classList.add('warning');
      el.pressureStatusPill.classList.add('warn');
      el.pressureStatusPill.textContent = 'ELEVATED';
    } else {
      el.pressureStatusPill.classList.add('safe');
      el.pressureStatusPill.textContent = 'NOMINAL';
    }

    if (el.btnSteamValve) {
      el.btnSteamValve.disabled = session.steamValveUsed || p <= 0;
      el.btnSteamValve.textContent = session.steamValveUsed ? '💨 Valve Used' : '💨 Vent −25 PSI';
    }
  }

  function updateTimerUI() {
    const sec = Math.max(0, Math.ceil(session.timeLeft));
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    el.hudTimer.textContent = `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
    const pct = Math.max(0, Math.min(100, (session.timeLeft / session.timeLimit) * 100));
    el.hudTimerBar.style.width = `${pct}%`;
    el.hudTimerBox.classList.toggle('urgent', sec <= 15);
  }

  function setFeedback(message, type) {
    el.feedbackBanner.textContent = message;
    el.feedbackBanner.classList.remove('success', 'error');
    if (type === 'success') el.feedbackBanner.classList.add('success');
    if (type === 'error') el.feedbackBanner.classList.add('error');
  }

  // ---------- Game Loop (Fixed-Timestep Physics: Timer, Pressure Creep, Storm Gusts) ----------
  function startLoop() {
    stopLoop();
    session.lastTickMs = performance.now();
    session.physicsAccumulator = 0;
    const frame = (now) => {
      onFrame(now);
      if (session.tickHandle !== null) {
        session.tickHandle = requestAnimationFrame(frame);
      }
    };
    session.tickHandle = requestAnimationFrame(frame);
  }

  function stopLoop() {
    if (session.tickHandle !== null) {
      cancelAnimationFrame(session.tickHandle);
      session.tickHandle = null;
    }
  }

  function onFrame(now) {
    if (session.paused || session.locked) {
      session.lastTickMs = now;
      return;
    }

    const frameDt = Math.min(MAX_FRAME_DELTA, Math.max(0, (now - session.lastTickMs) / 1000));
    session.lastTickMs = now;
    session.physicsAccumulator += frameDt;

    while (session.physicsAccumulator >= FIXED_TIMESTEP) {
      session.physicsAccumulator -= FIXED_TIMESTEP;
      const alive = stepPhysics(FIXED_TIMESTEP);
      if (!alive) {
        return;
      }
    }
    updateTimerUI();
  }

  function stepPhysics(dt) {
    const lvl = LEVELS[session.currentLevelIdx];

    // 1. Ledger Timer
    session.timeLeft -= dt;
    if (session.timeLeft <= 0) {
      session.timeLeft = 0;
      updateTimerUI();
      triggerFail('LEDGER TIMER EXPIRED', 'Time Ran Out!', 'The ship’s ledger closed before the bearing was locked. Reset and try this challenge again.');
      return false;
    }

    // 2. Pressure Creep (Levels 7, 9, 10)
    if (lvl.pressureCreep > 0) {
      session.creepAccumulator += dt;
      if (session.creepAccumulator >= 5) {
        session.creepAccumulator -= 5;
        session.pressure += lvl.pressureCreep;
        updatePressureUI();
        if (session.pressure >= 100) {
          triggerFail('BOILER OVERPRESSURE', 'Rig Locked at 100 PSI!', 'Steam pressure reached 100 PSI! Solve swiftly and avoid errors to keep pressure down.');
          return false;
        }
      }
    }

    // 3. Declination Storm Gusts (Levels 8–10)
    if (lvl.storm) {
      session.stormAccumulator += dt;

      // Occasional ambient lightning flash (~once every ~10s on average)
      if (Math.random() < 0.1 * dt) {
        triggerLightning();
      }

      if (!session.gustPending && session.stormAccumulator >= 14) {
        session.stormAccumulator = 0;
        session.gustPending = true;
        session.gustCountdown = 3.0;
        el.stormGustWarning.classList.remove('hidden');
        Audio.playStormGust();
      } else if (session.gustPending) {
        session.gustCountdown -= dt;
        if (session.gustCountdown <= 0) {
          session.gustPending = false;
          el.stormGustWarning.classList.add('hidden');
          triggerLightning();
          abacus.nudgeRandomEarthBead();
          setFeedback('⚡ Storm gust nudged a bead! Verify your rig digits before locking.', 'error');
        }
      }
    }
    return true;
  }

  function triggerLightning() {
    el.stormFlash.classList.add('active');
    setTimeout(() => el.stormFlash.classList.remove('active'), 110);
  }

  // ---------- Submission & Answer Validation ----------
  function submitAnswer() {
    if (session.locked || session.paused) return;

    if (session.practiceMode) {
      const ch = session.practiceDrill;
      if (!ch) return;
      if (abacus.getTotal() === ch.targetTotal) {
        Audio.playSuccess();
        setFeedback(`✓ Correct! ${ch.targetTotal.toLocaleString()} matched! Generating a new drill...`, 'success');
        setTimeout(() => {
          if (session.practiceMode) loadPracticeDrill();
        }, 900);
      } else {
        Audio.playError();
        abacus.shake();
        setFeedback(`Rig reads ${abacus.getTotal().toLocaleString()}. Keep adjusting (no penalty in Practice Mode).`, 'error');
      }
      return;
    }

    const lvl = LEVELS[session.currentLevelIdx];
    const ch = lvl.challenges[session.currentChallengeIdx];
    const currentTotal = abacus.getTotal();
    const currentDigits = abacus.getColumnDigits();
    save.totalSubmissions = (save.totalSubmissions || 0) + 1;

    let isCorrect = false;
    if (ch.mode === 'columns') {
      isCorrect = ch.targetColumns.every((val, i) => currentDigits[i] === val);
    } else {
      isCorrect = currentTotal === ch.targetTotal;
    }

    if (isCorrect) {
      handleCorrect(lvl, ch);
    } else {
      handleIncorrect(lvl, ch, currentTotal, currentDigits);
    }
  }

  function handleCorrect(lvl, ch) {
    session.locked = true;
    stopLoop();
    abacus.setLocked(true);
    el.stormGustWarning.classList.add('hidden');
    Audio.playSuccess();

    const basePts = 500 + lvl.id * 50;
    if (session.mistakesThisChallenge === 0) {
      session.streak += 1;
    } else {
      session.streak = 0;
    }
    const mult = getStreakMultiplier(session.streak);
    updateStreakUI();

    const timeBonus = Math.round(session.timeLeft * 5);
    const hintPenalty = session.hintUsed ? 50 : 0;
    const earnedBase = Math.round(Math.max(100, basePts - hintPenalty) * mult);

    session.levelBaseScore += earnedBase;
    session.levelBonusScore += timeBonus;
    session.levelScore = session.levelBaseScore + session.levelBonusScore;
    el.hudScore.textContent = (session.totalCampaignScore + session.levelScore).toLocaleString();

    // Vent boiler pressure on success
    session.pressure = Math.max(0, session.pressure - 20);
    updatePressureUI();

    if (!save.solvedGlobals.includes(ch.globalId)) {
      save.solvedGlobals.push(ch.globalId);
    }
    save.correctSubmissions = (save.correctSubmissions || 0) + 1;
    save.bestStreak = Math.max(save.bestStreak || 0, session.streak);
    const solveElapsed = Math.max(0.1, session.timeLimit - session.timeLeft);
    if (typeof save.fastestSolveSec !== 'number' || solveElapsed < save.fastestSolveSec) {
      save.fastestSolveSec = Number(solveElapsed.toFixed(1));
    }
    persistSave();

    setFeedback(`✓ BEARING LOCKED! +${earnedBase + timeBonus} pts (${mult}x streak · Pressure vented -20 PSI)`, 'success');

    setTimeout(() => {
      const nextIdx = session.currentChallengeIdx + 1;
      if (nextIdx < lvl.challenges.length) {
        loadChallenge(nextIdx);
      } else {
        completeLevel(lvl);
      }
    }, 1150);
  }

  function getStreakMultiplier(streak) {
    if (streak >= 5) return 2.0;
    if (streak >= 3) return 1.5;
    if (streak >= 2) return 1.25;
    return 1.0;
  }

  function updateStreakUI() {
    if (!el.hudStreak) return;
    const mult = getStreakMultiplier(session.streak);
    el.hudStreak.textContent = `${session.streak} (${mult.toFixed(mult % 1 === 0 ? 1 : 2)}x)`;
  }

  function handleIncorrect(lvl, ch, currentTotal, currentDigits) {
    session.mistakesThisLevel += 1;
    session.mistakesThisChallenge += 1;
    session.streak = 0;
    updateStreakUI();
    session.pressure += lvl.mistakePressure;
    Audio.playError();
    abacus.shake();
    updatePressureUI();

    if (session.pressure >= 100) {
      triggerFail('BOILER OVERPRESSURE', 'Rig Locked at 100 PSI!', 'Too many bearing errors overpressurized the central boiler. Reset pressure and retry this challenge!');
      return;
    }

    if (ch.mode === 'columns') {
      const labels = lvl.columns === 4 ? ['1000s', '100s', '10s', '1s'] : ['100s', '10s', '1s'];
      const wrongCols = ch.targetColumns
        .map((t, idx) => (currentDigits[idx] !== t ? labels[idx] : null))
        .filter(Boolean);
      setFeedback(`✕ Column mismatch in ${wrongCols.join(', ')}! Pressure surged +${lvl.mistakePressure} PSI.`, 'error');
    } else {
      const diff = currentTotal > ch.targetTotal ? 'too high' : 'too low';
      setFeedback(`✕ Rig reads ${currentTotal.toLocaleString()} (${diff}). Pressure surged +${lvl.mistakePressure} PSI!`, 'error');
    }
  }

  function triggerFail(kicker, title, reason) {
    session.locked = true;
    stopLoop();
    abacus.setLocked(true);
    Audio.playError();
    el.stormGustWarning.classList.add('hidden');

    el.failKicker.textContent = kicker;
    el.failTitle.textContent = title;
    el.failReason.textContent = reason;
    el.modalFail.classList.remove('hidden');
  }

  function completeLevel(lvl) {
    stopLoop();
    Audio.playFanfare();

    // Extra low-pressure bonus
    const pressureBonus = Math.max(0, Math.round((100 - session.pressure) * 3));
    session.levelBonusScore += pressureBonus;
    session.levelScore = session.levelBaseScore + session.levelBonusScore;
    session.totalCampaignScore += session.levelScore;

    // Stars calculation
    let stars = 3;
    if (session.mistakesThisLevel >= 3) stars = 1;
    else if (session.mistakesThisLevel >= 1) stars = 2;

    if (!save.completedLevels.includes(lvl.id)) {
      save.completedLevels.push(lvl.id);
    }
    if (lvl.id >= save.unlockedLevel && lvl.id < LEVELS.length) {
      save.unlockedLevel = lvl.id + 1;
    }
    save.levelStars[lvl.id] = Math.max(save.levelStars[lvl.id] || 0, stars);
    save.levelBestScores[lvl.id] = Math.max(save.levelBestScores[lvl.id] || 0, session.levelScore);

    const sumBest = Object.values(save.levelBestScores).reduce((a, b) => a + b, 0);
    save.bestTotalScore = Math.max(save.bestTotalScore, sumBest, session.totalCampaignScore);
    persistSave();

    // Show Victory Screen if Level 10 completed!
    if (lvl.id === LEVELS.length) {
      el.victoryTotalScore.textContent = Math.max(session.totalCampaignScore, save.bestTotalScore).toLocaleString();
      el.modalVictory.classList.remove('hidden');
      return;
    }

    el.completeKicker.textContent = `LEVEL ${lvl.id} COMPLETE`;
    el.completeTitle.textContent = `${lvl.title} Cleared!`;
    el.completeStars.textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
    el.completeBaseScore.textContent = session.levelBaseScore.toLocaleString();
    el.completeBonusScore.textContent = `+${session.levelBonusScore.toLocaleString()}`;
    el.completeTotalScore.textContent = session.levelScore.toLocaleString();
    el.modalComplete.classList.remove('hidden');
  }

  // ---------- Pause / Restart / Hint / Sound / Fullscreen ----------
  function pauseGame() {
    if (session.locked) return;
    session.paused = true;
    abacus.setLocked(true);
    el.modalPause.classList.remove('hidden');
  }

  function resumeGame() {
    session.paused = false;
    session.lastTickMs = performance.now();
    session.physicsAccumulator = 0;
    abacus.setLocked(false);
    el.modalPause.classList.add('hidden');
  }

  function syncSoundIcons() {
    const muted = Audio.muted;
    document.querySelectorAll('.icon-sound-on').forEach((n) => n.classList.toggle('hidden', muted));
    document.querySelectorAll('.icon-sound-off').forEach((n) => n.classList.toggle('hidden', !muted));
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  }

  // ---------- Event Wiring ----------
  function bindEvents() {
    // Home buttons
    document.getElementById('btn-play').addEventListener('click', () => {
      Audio.playClick();
      const targetIdx = Math.min(LEVELS.length - 1, Math.max(0, save.unlockedLevel - 1));
      openLevelBriefing(targetIdx);
    });

    document.getElementById('btn-level-select').addEventListener('click', () => {
      Audio.playClick();
      showScreen('levels');
    });

    document.getElementById('btn-practice').addEventListener('click', () => {
      Audio.playClick();
      startPracticeMode(3);
    });

    if (el.btnPracticeCols) {
      el.btnPracticeCols.addEventListener('click', () => {
        Audio.playClick();
        startPracticeMode(session.practiceCols === 3 ? 4 : 3);
      });
    }
    if (el.btnPracticeDrill) {
      el.btnPracticeDrill.addEventListener('click', () => {
        Audio.playClick();
        loadPracticeDrill();
      });
    }

    document.getElementById('btn-instructions').addEventListener('click', () => {
      Audio.playClick();
      showScreen('instructions');
    });

    // Instructions navigation
    document.getElementById('btn-back-from-instructions').addEventListener('click', () => {
      Audio.playClick();
      showScreen('home');
    });
    document.getElementById('btn-start-from-instructions').addEventListener('click', () => {
      Audio.playClick();
      showScreen('levels');
    });

    // Level Select navigation
    document.getElementById('btn-back-from-levels').addEventListener('click', () => {
      Audio.playClick();
      showScreen('home');
    });
    document.getElementById('btn-reset-progress').addEventListener('click', () => {
      Audio.playClick();
      if (el.modalConfirmReset) {
        el.modalConfirmReset.classList.remove('hidden');
      }
    });
    document.getElementById('btn-reset-cancel').addEventListener('click', () => {
      Audio.playClick();
      el.modalConfirmReset.classList.add('hidden');
    });
    document.getElementById('btn-reset-confirm').addEventListener('click', () => {
      Audio.playClick();
      save = defaultSave();
      session.totalCampaignScore = 0;
      persistSave();
      updateHomeStats();
      renderLevelGrid();
      el.modalConfirmReset.classList.add('hidden');
    });

    // Sound & Fullscreen (Global + HUD)
    [document.getElementById('btn-sound-global'), document.getElementById('btn-sound-hud')].forEach((btn) => {
      btn.addEventListener('click', () => {
        Audio.toggleMute();
        syncSoundIcons();
        if (!Audio.muted) Audio.playClick();
      });
    });

    [document.getElementById('btn-fullscreen-global'), document.getElementById('btn-fullscreen-hud')].forEach((btn) => {
      btn.addEventListener('click', () => {
        Audio.playClick();
        toggleFullscreen();
      });
    });

    [document.getElementById('btn-contrast-global'), document.getElementById('btn-contrast-hud')].forEach((btn) => {
      if (!btn) return;
      btn.addEventListener('click', () => {
        Audio.playClick();
        toggleHighContrast();
      });
    });

    // HUD controls
    document.getElementById('btn-hud-map').addEventListener('click', () => {
      Audio.playClick();
      hideAllModals();
      showScreen('levels');
    });
    document.getElementById('btn-pause').addEventListener('click', () => {
      Audio.playClick();
      pauseGame();
    });
    document.getElementById('btn-restart-challenge').addEventListener('click', () => {
      Audio.playClick();
      if (session.practiceMode) {
        loadPracticeDrill();
      } else {
        startLevelSession();
      }
    });

    // Rig action buttons
    el.btnClearRig.addEventListener('click', () => {
      if (session.locked || session.paused) return;
      Audio.playBead(false);
      abacus.reset();
    });
    el.btnSubmitRig.addEventListener('click', submitAnswer);

    if (el.btnSteamValve) {
      el.btnSteamValve.addEventListener('click', () => {
        if (session.locked || session.paused || session.steamValveUsed || session.pressure <= 0) return;
        session.steamValveUsed = true;
        session.pressure = Math.max(0, session.pressure - 25);
        Audio.playSteamVent();
        updatePressureUI();
        setFeedback('💨 Emergency Steam Valve released! Boiler pressure dropped by 25 PSI.', 'success');
      });
    }

    el.btnHint.addEventListener('click', () => {
      if (session.locked || session.paused || session.hintUsed) return;
      Audio.playClick();
      const ch = session.practiceMode
        ? session.practiceDrill
        : LEVELS[session.currentLevelIdx].challenges[session.currentChallengeIdx];
      session.hintUsed = true;
      el.btnHint.disabled = true;
      el.hintBanner.textContent = `💡 ${ch.hint}`;
      el.hintBanner.classList.remove('hidden');

      const targetCols = ch.mode === 'columns'
        ? ch.targetColumns
        : String(ch.targetTotal).padStart(abacus.columnCount, '0').split('').map(Number);
      abacus.highlightTargetDiff(targetCols);
    });

    // Briefing Modal
    document.getElementById('btn-briefing-back').addEventListener('click', () => {
      Audio.playClick();
      hideAllModals();
      showScreen('levels');
    });
    document.getElementById('btn-briefing-start').addEventListener('click', () => {
      Audio.playClick();
      startLevelSession();
    });

    // Pause Modal
    document.getElementById('btn-resume').addEventListener('click', () => {
      Audio.playClick();
      resumeGame();
    });
    document.getElementById('btn-pause-restart').addEventListener('click', () => {
      Audio.playClick();
      startLevelSession();
    });
    document.getElementById('btn-pause-manual').addEventListener('click', () => {
      Audio.playClick();
      hideAllModals();
      showScreen('instructions');
    });
    document.getElementById('btn-pause-map').addEventListener('click', () => {
      Audio.playClick();
      hideAllModals();
      showScreen('levels');
    });

    // Fail Modal
    document.getElementById('btn-fail-map').addEventListener('click', () => {
      Audio.playClick();
      hideAllModals();
      showScreen('levels');
    });
    document.getElementById('btn-fail-retry').addEventListener('click', () => {
      Audio.playClick();
      hideAllModals();
      const lvl = LEVELS[session.currentLevelIdx];
      session.pressure = lvl.startPressure || 0;
      loadChallenge(session.currentChallengeIdx);
    });

    // Level Complete Modal
    document.getElementById('btn-complete-replay').addEventListener('click', () => {
      Audio.playClick();
      startLevelSession();
    });
    document.getElementById('btn-complete-map').addEventListener('click', () => {
      Audio.playClick();
      hideAllModals();
      showScreen('levels');
    });
    el.btnCompleteNext.addEventListener('click', () => {
      Audio.playClick();
      const nextLvlIdx = session.currentLevelIdx + 1;
      if (nextLvlIdx < LEVELS.length) {
        openLevelBriefing(nextLvlIdx);
      } else {
        hideAllModals();
        showScreen('levels');
      }
    });

    // Victory Modal
    document.getElementById('btn-victory-map').addEventListener('click', () => {
      Audio.playClick();
      hideAllModals();
      showScreen('levels');
    });
    document.getElementById('btn-victory-replay').addEventListener('click', () => {
      Audio.playClick();
      session.totalCampaignScore = 0;
      openLevelBriefing(0);
    });

    // Shortcuts modal
    document.getElementById('btn-shortcuts-hud').addEventListener('click', () => {
      Audio.playClick();
      el.modalShortcuts.classList.remove('hidden');
    });
    document.getElementById('btn-shortcuts-close').addEventListener('click', () => {
      Audio.playClick();
      el.modalShortcuts.classList.add('hidden');
    });

    // Captain's Log modal
    document.getElementById('btn-captains-log').addEventListener('click', () => {
      Audio.playClick();
      renderCaptainsLog();
      el.modalLog.classList.remove('hidden');
    });
    document.getElementById('btn-log-close').addEventListener('click', () => {
      Audio.playClick();
      el.modalLog.classList.add('hidden');
    });

    // Keyboard shortcuts: Enter submits, Escape pauses/resumes, rods 1-4 + arrows
    window.addEventListener('keydown', (e) => {
      if (!el.screens.game.classList.contains('active')) return;
      if (!el.modalBriefing.classList.contains('hidden')) return;
      if (!el.modalFail.classList.contains('hidden')) return;
      if (!el.modalComplete.classList.contains('hidden')) return;
      if (!el.modalVictory.classList.contains('hidden')) return;

      if (e.key === '?') {
        el.modalShortcuts.classList.toggle('hidden');
        return;
      }
      if (!el.modalShortcuts.classList.contains('hidden')) {
        if (e.key === 'Escape') el.modalShortcuts.classList.add('hidden');
        return;
      }

      if (e.key === 'Escape') {
        if (session.paused) resumeGame();
        else pauseGame();
        return;
      }
      if (session.paused || session.locked) return;

      if (e.key === 'Enter' && document.activeElement?.tagName !== 'BUTTON') {
        submitAnswer();
      } else if (e.key >= '1' && e.key <= '4') {
        const idx = Number(e.key) - 1;
        if (idx < abacus.columnCount) {
          abacus.selectColumn(idx);
          Audio.playClick();
        }
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        abacus.selectColumn(Math.max(0, abacus.selectedCol - 1));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        abacus.selectColumn(Math.min(abacus.columnCount - 1, abacus.selectedCol + 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        abacus.adjustColumn(abacus.selectedCol, 1);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        abacus.adjustColumn(abacus.selectedCol, -1);
      } else if (e.key === '5') {
        abacus.toggleColumnHeaven(abacus.selectedCol);
      } else if (e.key === 'c' || e.key === 'C' || e.key === 'Backspace') {
        e.preventDefault();
        Audio.playBead(false);
        abacus.reset();
      } else if ((e.key === 'h' || e.key === 'H') && !el.btnHint.disabled) {
        el.btnHint.click();
      }
    });
  }

  // Expose minimal read-only debug hooks for automated verification
  global.CompassAbacusApp = {
    getLevels: () => LEVELS,
    getAbacus: () => abacus,
    getSession: () => session
  };

  document.addEventListener('DOMContentLoaded', init);
})(window);
