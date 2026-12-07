(function (global) {
  'use strict';

  const HB = (global.HB = global.HB || {});

  class Game {
    constructor() {
      this.canvas = document.getElementById('gameCanvas');
      this.gameState = new HB.GameState();
      this.levelManager = new HB.LevelManager();
      this.audio = new HB.AudioManager();
      this.audio.syncSettings(this.gameState.progress);

      this.renderer = new HB.Renderer(this.canvas);
      this.engine = new HB.GameEngine(this.audio);
      this.ui = new HB.UIManager(this.gameState, this.levelManager, this.audio, {
        playCurrentOrNext: () => this.playHighestUnlocked(),
        showScreen: (state) => this.showScreen(state),
        startLevel: (id) => this.startLevel(id),
        restartLevel: () => this.startLevel(this.gameState.currentLevelId),
        nextLevel: () => this.nextLevel(),
        togglePause: () => this.togglePause(),
      });

      this.input = new HB.InputHandler(this.canvas, this.renderer, {
        onCanvasClick: (vx, vy) => {
          if (this.gameState.current === HB.STATES.PLAYING) {
            this.engine.handleCanvasClick(vx, vy);
          }
        },
        onCanvasHover: (vx, vy) => {
          if (this.gameState.current === HB.STATES.PLAYING) {
            this.engine.handleCanvasHover(vx, vy);
          }
        },
        onKeyDown: (e) => this.handleKeyDown(e),
      });

      this.lastTimestamp = 0;
      this.rafId = null;

      global.addEventListener('resize', () => this.renderer.resize());
      this.showScreen(HB.STATES.MAIN_MENU);
      this.startLoop();
    }

    playHighestUnlocked() {
      const unlocked = this.gameState.progress.unlockedLevels;
      const highest = Math.max(...unlocked);
      this.startLevel(highest);
    }

    showScreen(state, extra = {}) {
      this.gameState.setState(state);
      this.ui.renderScreenForState(state, extra);
    }

    startLevel(levelId) {
      if (!this.gameState.isLevelUnlocked(levelId)) return;
      this.gameState.currentLevelId = levelId;
      const instance = this.levelManager.buildLevelInstance(levelId);
      this.engine.loadLevel(instance);
      this.ui.initLevelHud(instance.config);
      this.showScreen(HB.STATES.PLAYING);
      this.ui.updateHud(this.engine.getHudSnapshot());
    }

    nextLevel() {
      const nextId = this.gameState.currentLevelId + 1;
      if (nextId <= this.levelManager.getTotalLevels()) {
        this.startLevel(nextId);
      } else {
        this.showScreen(HB.STATES.FINAL_VICTORY);
      }
    }

    togglePause() {
      if (this.gameState.current === HB.STATES.PLAYING) {
        this.showScreen(HB.STATES.PAUSED);
      } else if (this.gameState.current === HB.STATES.PAUSED) {
        this.showScreen(HB.STATES.PLAYING);
      }
    }

    handleKeyDown(e) {
      const state = this.gameState.current;
      const S = HB.STATES;

      if (e.code === 'Escape') {
        if (state === S.PLAYING || state === S.PAUSED) {
          e.preventDefault();
          this.togglePause();
        } else if (state !== S.MAIN_MENU) {
          this.showScreen(S.MAIN_MENU);
        }
        return;
      }

      if (e.code === 'Enter') {
        if (state === S.MAIN_MENU) {
          this.playHighestUnlocked();
        } else if (state === S.LEVEL_COMPLETE) {
          this.nextLevel();
        } else if (state === S.GAME_OVER) {
          this.startLevel(this.gameState.currentLevelId);
        } else if (state === S.FINAL_VICTORY) {
          this.startLevel(1);
        }
        return;
      }

      if (state !== S.PLAYING) return;

      if (e.code === 'Space') {
        e.preventDefault();
        this.engine.activateSelectedBladder();
      } else if (e.code === 'KeyR') {
        this.startLevel(this.gameState.currentLevelId);
      } else if (e.code === 'KeyH') {
        this.ui.toggleNextHint();
      } else if (e.code === 'KeyM') {
        this.ui.toggleQuickMute();
      } else if (e.code === 'Tab' || e.code === 'ArrowRight') {
        e.preventDefault();
        this.engine.cycleBladder(1);
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        this.engine.cycleBladder(-1);
      } else if (['Digit1', 'Digit2', 'Digit3', 'Digit4'].includes(e.code)) {
        const idx = Number(e.code.replace('Digit', '')) - 1;
        if (this.engine.level && this.engine.level.bladders[idx]) {
          this.engine.compressBladder(this.engine.level.bladders[idx]);
        }
      }
    }

    startLoop() {
      const tick = (timestamp) => {
        if (!this.lastTimestamp) this.lastTimestamp = timestamp;
        const dt = Math.min(0.05, (timestamp - this.lastTimestamp) / 1000);
        this.lastTimestamp = timestamp;

        const state = this.gameState.current;
        if (state === HB.STATES.PLAYING) {
          const result = this.engine.update(dt);
          this.audio.updateAmbience(dt, true);
          this.ui.updateHud(this.engine.getHudSnapshot());

          if (result.outcome === 'WIN') {
            const levelId = this.gameState.currentLevelId;
            this.gameState.recordLevelWin(
              levelId,
              result.score,
              result.elapsed,
              this.levelManager.getTotalLevels()
            );
            if (levelId >= this.levelManager.getTotalLevels()) {
              this.showScreen(HB.STATES.FINAL_VICTORY);
            } else {
              this.showScreen(HB.STATES.LEVEL_COMPLETE, {
                levelId,
                elapsed: result.elapsed,
                score: result.score,
              });
            }
          } else if (result.outcome === 'LOSS') {
            this.showScreen(HB.STATES.GAME_OVER, { reason: result.reason });
          }
        } else {
          this.engine.updateMenuAnimation(dt);
        }

        const isMenuVisual =
          state === HB.STATES.MAIN_MENU ||
          state === HB.STATES.LEVEL_SELECT ||
          state === HB.STATES.HOW_TO_PLAY ||
          state === HB.STATES.SOUND_SETTINGS;
        this.renderer.render(this.engine.getRenderState(isMenuVisual));

        this.rafId = global.requestAnimationFrame(tick);
      };

      this.rafId = global.requestAnimationFrame(tick);
    }
  }

  HB.Game = Game;
})(window);
