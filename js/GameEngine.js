(function (global) {
  'use strict';

  const HB = (global.HB = global.HB || {});

  class GameEngine {
    constructor(audioManager) {
      this.audio = audioManager;
      this.level = null;
      this.timeRemaining = 0;
      this.levelElapsed = 0;
      this.stabilityTime = 0;
      this.pulses = [];
      this.particles = [];
      this.pipeStatusMap = {};
      this.globalTime = 0;
      this.victoryCelebration = 0;
      this.pendingWinDelay = 0;
      this.wasAllInTarget = false;
    }

    loadLevel(levelInstance) {
      this.level = levelInstance;
      this.timeRemaining = levelInstance.config.timeLimit;
      this.levelElapsed = 0;
      this.stabilityTime = 0;
      this.pulses = [];
      this.particles = [];
      this.pipeStatusMap = {};
      this.victoryCelebration = 0;
      this.pendingWinDelay = 0;
      this.wasAllInTarget = false;
      this.evaluatePipesAndLinks();
    }

    evaluatePipesAndLinks() {
      const map = {};
      if (!this.level) return map;

      for (const pipe of this.level.pipes) {
        let blocking = false;
        let warning = false;
        for (const coil of this.level.mainsprings) {
          for (let i = 0; i < pipe.points.length - 1; i++) {
            const p1 = pipe.points[i];
            const p2 = pipe.points[i + 1];
            const res = coil.checkSegmentStatus(p1.x, p1.y, p2.x, p2.y);
            if (res.blocking) blocking = true;
            if (res.warning) warning = true;
          }
        }
        map[pipe.id] = { blocking, warning };
      }

      this.pipeStatusMap = map;
      return map;
    }

    selectBladder(index) {
      if (!this.level || !this.level.bladders.length) return;
      const wrapped = ((index % this.level.bladders.length) + this.level.bladders.length) % this.level.bladders.length;
      this.level.bladders.forEach((b, i) => {
        b.selected = i === wrapped;
      });
    }

    cycleBladder(step = 1) {
      if (!this.level || !this.level.bladders.length) return;
      const idx = this.level.bladders.findIndex((b) => b.selected);
      this.selectBladder((idx === -1 ? 0 : idx) + step);
    }

    activateSelectedBladder() {
      if (!this.level) return;
      const selected = this.level.bladders.find((b) => b.selected) || this.level.bladders[0];
      if (selected) this.compressBladder(selected);
    }

    compressBladder(bladder) {
      if (!this.level || !bladder) return;
      this.level.bladders.forEach((b) => {
        b.selected = b.id === bladder.id;
      });

      const res = bladder.compress();
      if (!res.ok) {
        this.audio.playBlockedOrLow();
        this.spawnSparks(bladder.x, bladder.y, '#e94b4b', 8);
        return;
      }

      this.audio.playAirCompress();
      this.spawnSparks(bladder.x, bladder.y, '#55c8ed', 10);

      // Dispatch pulse(s) through active valve branch
      for (const target of bladder.targets) {
        if (target.valveId) {
          const valve = this.level.valvesById[target.valveId];
          if (valve && valve.activeBranch !== target.branch) continue;
        }
        const status = this.pipeStatusMap[target.pipeId];
        const isBlocked = Boolean(status && status.blocking);
        this.pulses.push({
          pipeId: target.pipeId,
          bellowsId: target.bellowsId,
          progress: 0,
          speed: 3.1,
          blocked: isBlocked,
        });
      }
    }

    toggleValve(valve) {
      if (!valve || !this.level) return;
      valve.activeBranch = (valve.activeBranch + 1) % valve.branches.length;
      this.audio.playValveSwitch();
      this.spawnSparks(valve.x, valve.y, '#e5b84c', 8);
    }

    handleCanvasClick(vx, vy) {
      if (!this.level) return;

      for (const valve of this.level.valves) {
        if (HB.Physics.pointInCircle(vx, vy, valve.x, valve.y, 28)) {
          this.toggleValve(valve);
          return;
        }
      }

      for (const bladder of this.level.bladders) {
        if (bladder.containsPoint(vx, vy)) {
          this.compressBladder(bladder);
          return;
        }
      }
    }

    handleCanvasHover(vx, vy) {
      if (!this.level) return;
      for (const bladder of this.level.bladders) {
        bladder.hovered = bladder.containsPoint(vx, vy);
      }
      for (const valve of this.level.valves) {
        valve.hovered = HB.Physics.pointInCircle(vx, vy, valve.x, valve.y, 28);
      }
    }

    spawnSparks(x, y, color, count = 10) {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 35 + Math.random() * 95;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 2 + Math.random() * 3,
          color,
          life: 0.35 + Math.random() * 0.3,
          maxLife: 0.65,
        });
      }
    }

    updateMenuAnimation(dt) {
      this.globalTime += dt;
    }

    update(dt) {
      this.globalTime += dt;
      if (!this.level) return { outcome: 'NONE' };

      if (this.pendingWinDelay > 0) {
        this.pendingWinDelay -= dt;
        this.victoryCelebration = Math.max(0, this.pendingWinDelay / 1.1);
        for (const gear of this.level.gears) {
          gear.angularVelocity = Math.max(gear.angularVelocity, 2.8);
          gear.update(dt, this.level.gearsById, new Set());
        }
        this.updateParticles(dt);
        if (this.pendingWinDelay <= 0) {
          return {
            outcome: 'WIN',
            elapsed: this.levelElapsed,
            score: this.computeScore(),
          };
        }
        return { outcome: 'CELEBRATING' };
      }

      this.levelElapsed += dt;
      this.timeRemaining -= dt;

      // Update mainsprings & pipe jam map
      for (const coil of this.level.mainsprings) {
        coil.update(dt);
      }
      this.evaluatePipesAndLinks();

      // Update bladders
      for (const bladder of this.level.bladders) {
        bladder.update(dt);
      }

      // Update air pulses traveling down pipes
      for (let i = this.pulses.length - 1; i >= 0; i--) {
        const pulse = this.pulses[i];
        pulse.progress += pulse.speed * dt;
        const status = this.pipeStatusMap[pulse.pipeId];
        if (status && status.blocking) pulse.blocked = true;

        if (pulse.progress >= 1) {
          const bel = this.level.bellowsById[pulse.bellowsId];
          if (bel) {
            if (pulse.blocked) {
              bel.triggerBlockedFeedback();
              this.audio.playBlockedOrLow();
              this.spawnSparks(bel.x, bel.y, '#e94b4b', 12);
            } else {
              const result = bel.activate(this.level.gearsById);
              if (!result.ok) {
                this.audio.playBlockedOrLow();
                this.spawnSparks(bel.x, bel.y, '#e94b4b', 10);
              } else {
                this.audio.playBellowsActivate();
                const gear = this.level.gearsById[bel.gearId];
                if (gear) {
                  gear.addMomentum(result.torque);
                  this.audio.playGearTick(1 + gear.angularVelocity * 0.12);
                }
                const hearthTargets = [bel.hearthId, ...(bel.extraHearthIds || [])];
                for (const hid of hearthTargets) {
                  const h = this.level.hearthsById[hid];
                  if (h) {
                    h.addHeat(result.heat);
                    this.spawnSparks(h.x, h.y, '#ff7417', 9);
                  }
                }
              }
            }
          }
          this.pulses.splice(i, 1);
        }
      }

      // Update bellows, gears, hearths
      for (const bel of this.level.bellows) {
        bel.update(dt);
      }
      const blockedLinks = new Set();
      for (const gear of this.level.gears) {
        gear.update(dt, this.level.gearsById, blockedLinks);
      }
      for (const hearth of this.level.hearths) {
        hearth.update(dt, this.level.gearsById);
        if (hearth.isOverheatedFailure()) {
          this.audio.playFailure();
          return {
            outcome: 'LOSS',
            reason: `${hearth.label} suffered critical overheat meltdown!`,
          };
        }
      }

      this.updateParticles(dt);

      // Stability check across all hearths + gear sync
      const allHearthsInTarget = this.level.hearths.every((h) => h.isInTarget());
      const allGearsSynced = this.level.gears.every((g) => g.isSynced);

      if (allHearthsInTarget && allGearsSynced) {
        if (!this.wasAllInTarget) {
          this.wasAllInTarget = true;
          this.audio.playHearthIgnite();
        }
        this.stabilityTime += dt;
        if (this.stabilityTime >= this.level.config.stabilityDuration) {
          if (this.level.config.id === 4) {
            this.audio.playFinalVictory();
            this.victoryCelebration = 1;
            this.pendingWinDelay = 1.1;
            for (const h of this.level.hearths) {
              this.spawnSparks(h.x, h.y, '#facc15', 18);
            }
            return { outcome: 'CELEBRATING' };
          }
          this.audio.playLevelComplete();
          return {
            outcome: 'WIN',
            elapsed: this.levelElapsed,
            score: this.computeScore(),
          };
        }
      } else {
        this.wasAllInTarget = false;
        this.stabilityTime = Math.max(0, this.stabilityTime - dt * 0.45);
      }

      if (this.timeRemaining <= 0) {
        this.audio.playFailure();
        return {
          outcome: 'LOSS',
          reason: 'Clockwork timer expired before all hearths stabilized.',
        };
      }

      return { outcome: 'NONE' };
    }

    updateParticles(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0) this.particles.splice(i, 1);
      }
    }

    computeScore() {
      const cfg = this.level.config;
      const base = cfg.id * 500;
      const timeBonus = Math.round(Math.max(0, this.timeRemaining) * 14);
      const syncBonus = this.level.gears.every((g) => g.angularVelocity >= g.syncThreshold) ? 250 : 100;
      return base + timeBonus + syncBonus;
    }

    getRenderState(isMenu) {
      return {
        isMenu,
        time: this.globalTime,
        level: this.level,
        levelElapsed: this.levelElapsed,
        pulses: this.pulses,
        particles: this.particles,
        pipeStatusMap: this.pipeStatusMap,
        victoryCelebration: this.victoryCelebration,
      };
    }

    getHudSnapshot() {
      return {
        timeRemaining: this.timeRemaining,
        stabilityTime: this.stabilityTime,
        stabilityDuration: this.level.config.stabilityDuration,
        hearths: this.level.hearths,
        bladders: this.level.bladders,
        gears: this.level.gears,
      };
    }
  }

  HB.GameEngine = GameEngine;
})(window);
