(function (global) {
  'use strict';

  const HB = (global.HB = global.HB || {});

  class LevelManager {
    constructor() {
      this.levelIds = [1, 2, 3, 4];
    }

    getAllLevels() {
      return this.levelIds.map((id) => HB.LEVELS[id]).filter(Boolean);
    }

    getTotalLevels() {
      return this.levelIds.length;
    }

    getLevelConfig(levelId) {
      return HB.LEVELS[levelId] || HB.LEVELS[1];
    }

    buildLevelInstance(levelId) {
      const cfg = this.getLevelConfig(levelId);
      const bladders = cfg.bladders.map((b) => new HB.AirBladder(b));
      if (bladders.length > 0) bladders[0].selected = true;

      const bellows = cfg.bellows.map((bel) => new HB.Bellows(bel));
      const gears = cfg.gears.map((g) => new HB.Gear(g));
      const hearths = cfg.hearths.map((h) => new HB.Hearth(h));
      const mainsprings = cfg.mainsprings.map((m) => new HB.Mainspring(m));
      const valves = (cfg.valves || []).map((v) => ({ ...v }));
      const pipes = (cfg.pipes || []).map((p) => ({
        ...p,
        points: p.points.map((pt) => ({ ...pt })),
      }));

      return {
        config: cfg,
        bladders,
        bellows,
        gears,
        hearths,
        mainsprings,
        valves,
        pipes,
        bladdersById: Object.fromEntries(bladders.map((x) => [x.id, x])),
        bellowsById: Object.fromEntries(bellows.map((x) => [x.id, x])),
        gearsById: Object.fromEntries(gears.map((x) => [x.id, x])),
        hearthsById: Object.fromEntries(hearths.map((x) => [x.id, x])),
        valvesById: Object.fromEntries(valves.map((x) => [x.id, x])),
        pipesById: Object.fromEntries(pipes.map((x) => [x.id, x])),
      };
    }
  }

  HB.LevelManager = LevelManager;
})(window);
