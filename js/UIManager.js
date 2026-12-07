(function (global) {
  'use strict';

  const HB = (global.HB = global.HB || {});

  class UIManager {
    constructor(gameState, levelManager, audioManager, actions) {
      this.gameState = gameState;
      this.levelManager = levelManager;
      this.audio = audioManager;
      this.actions = actions;
      this.hintIndex = 0;

      this.cacheElements();
      this.bindEvents();
      this.syncSoundInputs();
    }

    cacheElements() {
      this.el = {
        hudOverlay: document.getElementById('hudOverlay'),
        hudLevelBadge: document.getElementById('hudLevelBadge'),
        hudLevelName: document.getElementById('hudLevelName'),
        hudObjective: document.getElementById('hudObjective'),
        hudTimer: document.getElementById('hudTimer'),
        hudSyncStatus: document.getElementById('hudSyncStatus'),
        hudStabilityFill: document.getElementById('hudStabilityFill'),
        hudStabilityText: document.getElementById('hudStabilityText'),
        hudHearthStrip: document.getElementById('hudHearthStrip'),
        hudPressureStrip: document.getElementById('hudPressureStrip'),
        hintBanner: document.getElementById('hintBanner'),
        hintText: document.getElementById('hintText'),

        screenMainMenu: document.getElementById('screenMainMenu'),
        screenLevelSelect: document.getElementById('screenLevelSelect'),
        screenHowToPlay: document.getElementById('screenHowToPlay'),
        screenSoundSettings: document.getElementById('screenSoundSettings'),
        screenPause: document.getElementById('screenPause'),
        screenLevelComplete: document.getElementById('screenLevelComplete'),
        screenGameOver: document.getElementById('screenGameOver'),
        screenFinalVictory: document.getElementById('screenFinalVictory'),

        menuProgressSummary: document.getElementById('menuProgressSummary'),
        levelCardsGrid: document.getElementById('levelCardsGrid'),
        pauseLevelInfo: document.getElementById('pauseLevelInfo'),
        completeTitle: document.getElementById('completeTitle'),
        completeTime: document.getElementById('completeTime'),
        completeScore: document.getElementById('completeScore'),
        gameOverReason: document.getElementById('gameOverReason'),
        victorySummaryList: document.getElementById('victorySummaryList'),
        victoryTotalScore: document.getElementById('victoryTotalScore'),

        chkSoundEnabled: document.getElementById('chkSoundEnabled'),
        rngSfxVolume: document.getElementById('rngSfxVolume'),
        chkAmbienceEnabled: document.getElementById('chkAmbienceEnabled'),
        btnHudMute: document.getElementById('btnHudMute'),
        btnNextLevel: document.getElementById('btnNextLevel'),
      };
    }

    bindEvents() {
      const click = (id, fn) => {
        const node = document.getElementById(id);
        if (!node) return;
        node.addEventListener('click', () => {
          this.audio.playClick();
          fn();
        });
      };

      click('btnPlayGame', () => this.actions.playCurrentOrNext());
      click('btnLevelSelect', () => this.actions.showScreen(HB.STATES.LEVEL_SELECT));
      click('btnHowToPlay', () => this.actions.showScreen(HB.STATES.HOW_TO_PLAY));
      click('btnSoundSettings', () => this.actions.showScreen(HB.STATES.SOUND_SETTINGS));

      click('btnBackFromLevels', () => this.actions.showScreen(HB.STATES.MAIN_MENU));
      click('btnBackFromHelp', () => this.actions.showScreen(HB.STATES.MAIN_MENU));
      click('btnBackFromSound', () => this.actions.showScreen(HB.STATES.MAIN_MENU));

      click('btnPause', () => this.actions.togglePause());
      click('btnRestart', () => this.actions.restartLevel());
      click('btnHint', () => this.toggleNextHint());
      click('btnCloseHint', () => this.el.hintBanner.classList.add('hidden'));
      click('btnHudMute', () => this.toggleQuickMute());

      click('btnResume', () => this.actions.togglePause());
      click('btnPauseRestart', () => this.actions.restartLevel());
      click('btnPauseMainMenu', () => this.actions.showScreen(HB.STATES.MAIN_MENU));

      click('btnNextLevel', () => this.actions.nextLevel());
      click('btnCompleteLevelSelect', () => this.actions.showScreen(HB.STATES.LEVEL_SELECT));
      click('btnCompleteReplay', () => this.actions.restartLevel());

      click('btnRetryLevel', () => this.actions.restartLevel());
      click('btnGameOverMainMenu', () => this.actions.showScreen(HB.STATES.MAIN_MENU));

      click('btnPlayAgain', () => this.actions.startLevel(1));
      click('btnVictoryLevelSelect', () => this.actions.showScreen(HB.STATES.LEVEL_SELECT));
      click('btnVictoryMainMenu', () => this.actions.showScreen(HB.STATES.MAIN_MENU));

      this.el.chkSoundEnabled.addEventListener('change', (e) => {
        this.gameState.progress.soundEnabled = e.target.checked;
        this.gameState.saveProgress();
        this.audio.syncSettings(this.gameState.progress);
        this.updateMuteButton();
      });

      this.el.rngSfxVolume.addEventListener('input', (e) => {
        this.gameState.progress.sfxVolume = Number(e.target.value) / 100;
        this.gameState.saveProgress();
        this.audio.syncSettings(this.gameState.progress);
      });

      this.el.chkAmbienceEnabled.addEventListener('change', (e) => {
        this.gameState.progress.ambienceEnabled = e.target.checked;
        this.gameState.saveProgress();
        this.audio.syncSettings(this.gameState.progress);
      });
    }

    syncSoundInputs() {
      const p = this.gameState.progress;
      this.el.chkSoundEnabled.checked = Boolean(p.soundEnabled);
      this.el.rngSfxVolume.value = Math.round((p.sfxVolume ?? 0.75) * 100);
      this.el.chkAmbienceEnabled.checked = Boolean(p.ambienceEnabled);
      this.updateMuteButton();
    }

    toggleQuickMute() {
      this.gameState.progress.soundEnabled = !this.gameState.progress.soundEnabled;
      this.gameState.saveProgress();
      this.audio.syncSettings(this.gameState.progress);
      this.syncSoundInputs();
    }

    updateMuteButton() {
      this.el.btnHudMute.textContent = this.gameState.progress.soundEnabled ? '🔊' : '🔇';
    }

    hideAllScreens() {
      const screens = [
        this.el.screenMainMenu,
        this.el.screenLevelSelect,
        this.el.screenHowToPlay,
        this.el.screenSoundSettings,
        this.el.screenPause,
        this.el.screenLevelComplete,
        this.el.screenGameOver,
        this.el.screenFinalVictory,
      ];
      screens.forEach((s) => s.classList.add('hidden'));
    }

    renderScreenForState(state, extra = {}) {
      this.hideAllScreens();
      const S = HB.STATES;

      if (state === S.PLAYING) {
        this.el.hudOverlay.classList.remove('hidden');
      } else {
        this.el.hudOverlay.classList.add('hidden');
      }

      if (state === S.MAIN_MENU) {
        const unlockedCount = this.gameState.progress.unlockedLevels.length;
        this.el.menuProgressSummary.textContent = `Unlocked: ${unlockedCount} / ${this.levelManager.getTotalLevels()} Chambers`;
        this.el.screenMainMenu.classList.remove('hidden');
      } else if (state === S.LEVEL_SELECT) {
        this.populateLevelCards();
        this.el.screenLevelSelect.classList.remove('hidden');
      } else if (state === S.HOW_TO_PLAY) {
        this.el.screenHowToPlay.classList.remove('hidden');
      } else if (state === S.SOUND_SETTINGS) {
        this.syncSoundInputs();
        this.el.screenSoundSettings.classList.remove('hidden');
      } else if (state === S.PAUSED) {
        this.el.hudOverlay.classList.remove('hidden');
        const cfg = this.levelManager.getLevelConfig(this.gameState.currentLevelId);
        this.el.pauseLevelInfo.textContent = `Chamber ${cfg.id}: ${cfg.name}`;
        this.el.screenPause.classList.remove('hidden');
      } else if (state === S.LEVEL_COMPLETE) {
        this.el.completeTitle.textContent = `Chamber ${extra.levelId} Complete!`;
        this.el.completeTime.textContent = this.formatTime(extra.elapsed || 0);
        this.el.completeScore.textContent = String(extra.score || 0);
        this.el.btnNextLevel.classList.toggle(
          'hidden',
          extra.levelId >= this.levelManager.getTotalLevels()
        );
        this.el.screenLevelComplete.classList.remove('hidden');
      } else if (state === S.GAME_OVER) {
        this.el.gameOverReason.textContent =
          extra.reason || 'Time expired before all hearths stabilized.';
        this.el.screenGameOver.classList.remove('hidden');
      } else if (state === S.FINAL_VICTORY) {
        this.populateVictorySummary();
        this.el.screenFinalVictory.classList.remove('hidden');
      }
    }

    populateLevelCards() {
      this.el.levelCardsGrid.innerHTML = '';
      const levels = this.levelManager.getAllLevels();

      for (const lvl of levels) {
        const unlocked = this.gameState.isLevelUnlocked(lvl.id);
        const completed = this.gameState.isLevelCompleted(lvl.id);
        const bestScore = this.gameState.progress.bestScores[lvl.id];

        const card = document.createElement('div');
        card.className = `level-card ${unlocked ? 'unlocked' : 'locked'}`;
        card.innerHTML = `
          <div>
            <div class="level-card-top">
              <span class="level-num">CHAMBER ${lvl.id}</span>
              <span class="difficulty-pill">${lvl.difficulty}</span>
            </div>
            <h3>${lvl.name}</h3>
            <p>${lvl.description}</p>
          </div>
          <div class="level-card-meta">
            <span>${completed ? '✓ Completed' : unlocked ? 'Unlocked' : '🔒 Locked'}</span>
            <span>${bestScore ? `Best: ${bestScore}` : `${lvl.hearths.length} Hearths`}</span>
          </div>
        `;

        const btn = document.createElement('button');
        btn.className = unlocked ? 'btn btn-primary' : 'btn btn-ghost';
        btn.disabled = !unlocked;
        btn.textContent = unlocked ? (completed ? 'Replay Chamber' : 'Enter Chamber') : 'Locked';
        if (unlocked) {
          btn.addEventListener('click', () => {
            this.audio.playClick();
            this.actions.startLevel(lvl.id);
          });
        }
        card.appendChild(btn);
        this.el.levelCardsGrid.appendChild(card);
      }
    }

    populateVictorySummary() {
      this.el.victorySummaryList.innerHTML = '';
      const levels = this.levelManager.getAllLevels();
      for (const lvl of levels) {
        const score = this.gameState.progress.bestScores[lvl.id] || 0;
        const bestTime = this.gameState.progress.bestTimes[lvl.id];
        const row = document.createElement('div');
        row.className = 'victory-row';
        row.innerHTML = `
          <span><strong>Lvl ${lvl.id}:</strong> ${lvl.name}</span>
          <span>${score} pts${bestTime ? ` (${bestTime}s)` : ''}</span>
        `;
        this.el.victorySummaryList.appendChild(row);
      }
      this.el.victoryTotalScore.textContent = String(this.gameState.getTotalCampaignScore());
    }

    initLevelHud(levelConfig) {
      this.hintIndex = 0;
      this.el.hintBanner.classList.add('hidden');
      this.el.hudLevelBadge.textContent = `LVL ${levelConfig.id}`;
      this.el.hudLevelName.textContent = levelConfig.name;
      this.el.hudObjective.textContent = levelConfig.objective;
    }

    toggleNextHint() {
      const cfg = this.levelManager.getLevelConfig(this.gameState.currentLevelId);
      const hints = cfg.hints || [];
      if (hints.length === 0) return;

      if (this.el.hintBanner.classList.contains('hidden')) {
        this.el.hintText.textContent = hints[this.hintIndex % hints.length];
        this.el.hintBanner.classList.remove('hidden');
      } else {
        this.hintIndex = (this.hintIndex + 1) % hints.length;
        this.el.hintText.textContent = hints[this.hintIndex];
      }
    }

    updateHud(snapshot) {
      const { timeRemaining, stabilityTime, stabilityDuration, hearths, bladders, gears } = snapshot;

      this.el.hudTimer.textContent = this.formatTime(Math.max(0, timeRemaining));
      this.el.hudTimer.style.color = timeRemaining <= 15 ? '#e94b4b' : '#f3efe6';

      const stabPct = HB.Physics.clamp((stabilityTime / stabilityDuration) * 100, 0, 100);
      this.el.hudStabilityFill.style.width = `${stabPct.toFixed(1)}%`;
      this.el.hudStabilityText.textContent = `${stabilityTime.toFixed(1)}s / ${stabilityDuration.toFixed(1)}s`;

      const lockedCount = gears.filter((g) => !g.isSynced).length;
      const activeCount = gears.filter((g) => g.angularVelocity >= g.syncThreshold).length;
      if (lockedCount > 0) {
        this.el.hudSyncStatus.textContent = `${activeCount}/${gears.length} SYNC`;
        this.el.hudSyncStatus.style.color = '#e94b4b';
      } else if (activeCount === gears.length) {
        this.el.hudSyncStatus.textContent = 'LOCKED IN';
        this.el.hudSyncStatus.style.color = '#facc15';
      } else {
        this.el.hudSyncStatus.textContent = `${activeCount}/${gears.length} SPIN`;
        this.el.hudSyncStatus.style.color = '#55c8ed';
      }

      // Compact Hearth summary strip
      this.el.hudHearthStrip.innerHTML = hearths
        .map((h) => {
          const info = h.getStateInfo();
          const pct = Math.round(HB.Physics.clamp((h.temperature / h.maxTemp) * 100, 0, 100));
          return `
            <div class="mini-pill">
              <span>${h.label}</span>
              <div class="mini-pill-bar">
                <div class="mini-pill-fill" style="width:${pct}%;background:${info.color}"></div>
              </div>
              <strong style="color:${info.color}">${Math.round(h.temperature)}°</strong>
            </div>
          `;
        })
        .join('');

      // Compact Pressure summary strip
      this.el.hudPressureStrip.innerHTML = bladders
        .map((b) => {
          const pct = Math.round((b.pressure / b.maxPressure) * 100);
          const color = b.canCompress() ? '#55c8ed' : '#e94b4b';
          return `
            <div class="mini-pill">
              <span>[${b.hotkey}]</span>
              <div class="mini-pill-bar">
                <div class="mini-pill-fill" style="width:${pct}%;background:${color}"></div>
              </div>
              <strong style="color:${color}">${Math.round(b.pressure)}</strong>
            </div>
          `;
        })
        .join('');
    }

    formatTime(seconds) {
      const total = Math.max(0, Math.ceil(seconds));
      const m = Math.floor(total / 60);
      const s = total % 60;
      return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }
  }

  HB.UIManager = UIManager;
})(window);
