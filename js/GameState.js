(function (global) {
  'use strict';

  const HB = (global.HB = global.HB || {});

  const STATES = Object.freeze({
    MAIN_MENU: 'MAIN_MENU',
    LEVEL_SELECT: 'LEVEL_SELECT',
    HOW_TO_PLAY: 'HOW_TO_PLAY',
    SOUND_SETTINGS: 'SOUND_SETTINGS',
    PLAYING: 'PLAYING',
    PAUSED: 'PAUSED',
    LEVEL_COMPLETE: 'LEVEL_COMPLETE',
    GAME_OVER: 'GAME_OVER',
    FINAL_VICTORY: 'FINAL_VICTORY',
  });

  const STORAGE_KEY = 'g1505_horology_bellows_save_v1';

  class GameState {
    constructor() {
      this.current = STATES.MAIN_MENU;
      this.previousMenu = STATES.MAIN_MENU;
      this.currentLevelId = 1;
      this.progress = this.loadProgress();
    }

    getDefaultProgress() {
      return {
        unlockedLevels: [1],
        completedLevels: [],
        bestScores: {},
        bestTimes: {},
        soundEnabled: true,
        sfxVolume: 0.75,
        ambienceEnabled: true,
      };
    }

    loadProgress() {
      try {
        const raw = global.localStorage.getItem(STORAGE_KEY);
        if (!raw) return this.getDefaultProgress();
        const parsed = JSON.parse(raw);
        const defaults = this.getDefaultProgress();
        return {
          ...defaults,
          ...parsed,
          unlockedLevels: Array.isArray(parsed.unlockedLevels) && parsed.unlockedLevels.length
            ? Array.from(new Set([1, ...parsed.unlockedLevels]))
            : [1],
          completedLevels: Array.isArray(parsed.completedLevels) ? parsed.completedLevels : [],
          bestScores: parsed.bestScores && typeof parsed.bestScores === 'object' ? parsed.bestScores : {},
          bestTimes: parsed.bestTimes && typeof parsed.bestTimes === 'object' ? parsed.bestTimes : {},
        };
      } catch (_err) {
        return this.getDefaultProgress();
      }
    }

    saveProgress() {
      try {
        global.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.progress));
      } catch (_err) {
        // Ignore storage quota errors cleanly
      }
    }

    setState(nextState) {
      this.current = nextState;
    }

    isLevelUnlocked(levelId) {
      return this.progress.unlockedLevels.includes(levelId);
    }

    isLevelCompleted(levelId) {
      return this.progress.completedLevels.includes(levelId);
    }

    recordLevelWin(levelId, score, elapsedSeconds, totalLevels) {
      if (!this.progress.completedLevels.includes(levelId)) {
        this.progress.completedLevels.push(levelId);
      }
      if (levelId < totalLevels && !this.progress.unlockedLevels.includes(levelId + 1)) {
        this.progress.unlockedLevels.push(levelId + 1);
      }

      const prevScore = this.progress.bestScores[levelId] || 0;
      if (score > prevScore) {
        this.progress.bestScores[levelId] = score;
      }

      const prevTime = this.progress.bestTimes[levelId];
      if (prevTime === undefined || elapsedSeconds < prevTime) {
        this.progress.bestTimes[levelId] = Number(elapsedSeconds.toFixed(1));
      }

      this.saveProgress();
    }

    getTotalCampaignScore() {
      return Object.values(this.progress.bestScores).reduce((sum, val) => sum + (Number(val) || 0), 0);
    }

    resetAllProgress() {
      const soundSnapshot = {
        soundEnabled: this.progress.soundEnabled,
        sfxVolume: this.progress.sfxVolume,
        ambienceEnabled: this.progress.ambienceEnabled,
      };
      this.progress = { ...this.getDefaultProgress(), ...soundSnapshot };
      this.saveProgress();
    }
  }

  HB.STATES = STATES;
  HB.GameState = GameState;
})(window);
