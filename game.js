(() => {
  "use strict";

  const DIRECTIONS = [
    { name: "north", row: -1, col: 0 },
    { name: "east", row: 0, col: 1 },
    { name: "south", row: 1, col: 0 },
    { name: "west", row: 0, col: -1 },
  ];

  const LEVELS = [
    {
      name: "The First Spark",
      rows: 3,
      cols: 3,
      intro: "Your first lesson in the clockwork forge: connect the bellows to the hearth with two simple gears, then hold the airflow steady as the forge warms.",
      objective: "Pressurize the single air bladder, align the two gears, then maintain airflow at 75°C for 3 seconds. There are no active mainspring coil hazards in this lesson.",
      holdDurationSeconds: 3,
      source: [0, 1],
      target: [2, 2],
      sourceDirection: 2,
      targetDirection: 0,
      pieces: [
        { row: 1, col: 1, type: "elbow", rotation: 3, solution: 0, path: true },
        { row: 1, col: 2, type: "elbow", rotation: 1, solution: 2, path: true },
      ],
    },
    {
      name: "Gear Connections",
      intro: "A three-ring gear train drives the upper route, while a second coupled pair controls the lower branch. Bellows pressure reaches both hearths only while both routes stay aligned.",
      objective: "Pressurize the bladder. Turn either coupled train to align its gears, then connect both hearth routes. Breaking either route interrupts heating and lets the forge cool.",
      startMessage: "Pressurize the bladder. Turn a ring in each coupled train to align both routes; pressure must reach both hearths together to warm the forge.",
      completionMessage: "SUCCESS! Momentum turned the linked rings and pressure reached both hearths.",
      source: [0, 1],
      targets: [[2, 3], [4, 2]],
      sourceDirection: 2,
      targetDirection: 0,
      gearLinks: [
        [[1, 1], [1, 2]],
        [[1, 2], [1, 3]],
        [[2, 2], [3, 2]],
      ],
      pieces: [
        { row: 1, col: 1, type: "elbow", rotation: 3, solution: 0, path: true },
        { row: 1, col: 2, type: "tee", rotation: 3, solution: 2, path: true },
        { row: 1, col: 3, type: "elbow", rotation: 1, solution: 2, path: true },
        { row: 2, col: 2, type: "straight", rotation: 3, solution: 0, path: true },
        { row: 3, col: 2, type: "straight", rotation: 3, solution: 2, path: true },
      ],
    },
    {
      name: "The Burning Forge",
      intro: "Two bellows feed separate routes through the forge. Each hearth has its own temperature and target; hold both routes steady to balance the hotter and cooler chambers.",
      objective: "The air bladder drives both bellows. Hearth 1 must reach 75°C and Hearth 2 must reach 90°C. Keep both pressure paths connected and every hearth at its own target for 3 seconds; a broken route cools that hearth and resets the hold.",
      startMessage: "Pressurize the bladder and align both routes. Bring Hearth 1 to 75°C and Hearth 2 to 90°C, then keep both supplied for 3 seconds.",
      completionMessage: "SUCCESS! Both hearths held at their individual targets with steady pressure for 3 seconds.",
      sources: [[0, 1], [0, 3]],
      sourceDirections: [2, 2],
      targets: [[3, 1], [3, 3]],
      targetDirections: [1, 1],
      hearthTemperatureTargets: [75, 90],
      holdDurationSeconds: 3,
      independentHearthTemperatures: true,
      pieces: [
        { row: 1, col: 1, type: "elbow", rotation: 3, solution: 0, path: true },
        { row: 1, col: 2, type: "elbow", rotation: 1, solution: 2, path: true },
        { row: 2, col: 2, type: "straight", rotation: 1, solution: 0, path: true },
        { row: 3, col: 2, type: "elbow", rotation: 0, solution: 3, path: true },
        { row: 1, col: 3, type: "elbow", rotation: 3, solution: 0, path: true },
        { row: 1, col: 4, type: "elbow", rotation: 1, solution: 2, path: true },
        { row: 2, col: 4, type: "straight", rotation: 1, solution: 0, path: true },
        { row: 3, col: 4, type: "elbow", rotation: 0, solution: 3, path: true },
      ],
    },
    {
      name: "The Final Mechanism",
      intro: "The last chamber brings every workshop lesson together. Compress the bladder, choose which escapement-pallet bellows receives pressure, align both coupled trains, then regulate each hearth as the mainspring coils slip.",
      objective: "Stage 1: charge the bladder. Stage 2: engage both independent bellows. Stage 3: align both coupled gear trains and establish both pressure routes. Stage 4: watch the coil warnings and re-align each train after its slip. Stage 5: pulse each bellows to keep Hearth 1 within 72-92°C and Hearth 2 within 84-96°C for 3 seconds.",
      startMessage: "Charge the bladder and engage each bellows. Align both coupled trains, then watch the coil countdowns and repair each slip. Finally, pulse the bellows to hold both hearths inside their marked temperature ranges for 3 seconds.",
      completionMessage: "SUCCESS! Bladder pressure, both bellows, the coupled trains, hearth temperature ranges, and slipping coils are balanced.",
      sources: [[0, 1], [0, 3]],
      sourceDirections: [2, 2],
      targets: [[4, 1], [4, 3]],
      targetDirections: [0, 0],
      hearthTemperatureRanges: [{ min: 72, max: 92 }, { min: 84, max: 96 }],
      independentHearthTemperatures: true,
      independentBellows: true,
      holdWithoutPressure: true,
      finalMechanism: true,
      holdDurationSeconds: 3,
      gearLinks: [
        [[1, 1], [2, 1]],
        [[2, 1], [3, 1]],
        [[1, 3], [2, 3]],
        [[2, 3], [3, 3]],
      ],
      mainspringCoils: [
        { path: [[1, 1], [2, 1], [3, 1]], intervalSeconds: 12, direction: 1 },
        { path: [[1, 3], [2, 3], [3, 3]], intervalSeconds: 17, direction: -1 },
      ],
      pieces: [
        { row: 1, col: 1, type: "straight", rotation: 3, solution: 0, size: "large", path: true },
        { row: 2, col: 1, type: "straight", rotation: 1, solution: 0, size: "medium", path: true },
        { row: 3, col: 1, type: "straight", rotation: 3, solution: 0, size: "small", path: true },
        { row: 1, col: 3, type: "straight", rotation: 1, solution: 0, size: "large", path: true },
        { row: 2, col: 3, type: "straight", rotation: 3, solution: 0, size: "medium", path: true },
        { row: 3, col: 3, type: "straight", rotation: 1, solution: 0, size: "small", path: true },
      ],
    },
  ];

  const BASE_PORTS = {
    straight: [0, 2],
    elbow: [0, 1],
    tee: [0, 1, 3],
    cross: [0, 1, 2, 3],
  };
  const AMBIENT_TEMPERATURE = 20;
  const MAX_TEMPERATURE = 100;
  const HEARTH_TEMPERATURE_TARGET = 75;
  const HEATING_RATE = 8;
  const COOLING_RATE = 2;
  const HEARTH_FAILURE_SECONDS = 10;
  const DEFAULT_INTRO = "Rebalance the clockwork forge. Guide the bellows' pressure through the gears and into each linked hearth.";
  const PORT_CLASSES = ["north", "east", "south", "west"];
  const board = document.querySelector("#board");
  const boardDestinations = document.querySelector("#board-destinations");
  const legendDestinations = document.querySelector("#legend-destinations");
  const introCopy = document.querySelector("#intro-copy");
  const chamberIndex = document.querySelector("#chamber-index");
  const chamberName = document.querySelector("#chamber-name");
  const hudLevelCounter = document.querySelector("#hud-level-counter");
  const hudPressureValue = document.querySelector("#hud-pressure-value");
  const hudPressureDetail = document.querySelector("#hud-pressure-detail");
  const hudPressureTrack = document.querySelector("#hud-pressure-track");
  const hudPressureFill = document.querySelector("#hud-pressure-fill");
  const hudCampaignTrack = document.querySelector("#hud-campaign-track");
  const hudCampaignFill = document.querySelector("#hud-campaign-fill");
  const hudChallengeTitle = document.querySelector("#hud-challenge-title");
  const hudChallengeDetail = document.querySelector("#hud-challenge-detail");
  const objectiveCopy = document.querySelector("#objective-copy");
  const finalStagePanel = document.querySelector("#final-stage-panel");
  const finalStageLabel = document.querySelector("#final-stage-label");
  const finalStageCopy = document.querySelector("#final-stage-copy");
  const finalStageTrack = document.querySelector("#final-stage-track");
  const finalStageFill = document.querySelector("#final-stage-fill");
  const mainspringPanel = document.querySelector("#mainspring-panel");
  const mainspringSummary = document.querySelector("#mainspring-summary");
  const mainspringList = document.querySelector("#mainspring-list");
  const bellowsControlPanel = document.querySelector("#bellows-control-panel");
  const bellowsControlSummary = document.querySelector("#bellows-control-summary");
  const bellowsControlList = document.querySelector("#bellows-control-list");
  const statusLabel = document.querySelector("#status-label");
  const moveCount = document.querySelector("#move-count");
  const elapsedTime = document.querySelector("#elapsed-time");
  const gameMessage = document.querySelector("#game-message");
  const bladderButton = document.querySelector("#bladder-button");
  const bladderState = document.querySelector("#bladder-state");
  const bladderDescription = document.querySelector(".bladder-description");
  const feedTarget = document.querySelector("#feed-target");
  const temperaturePanel = document.querySelector("#temperature-panel");
  const temperatureMeter = document.querySelector("#temperature-meter");
  const temperatureTarget = document.querySelector("#temperature-target");
  const temperatureTargetLabel = document.querySelector("#temperature-target-label");
  const hearthTemperatureList = document.querySelector("#hearth-temperature-list");
  const temperatureLabel = document.querySelector("#temperature-label");
  const temperatureFill = document.querySelector("#temperature-fill");
  const temperatureValue = document.querySelector("#temperature-value");
  const temperatureStatus = document.querySelector("#temperature-status");
  const holdProgress = document.querySelector("#hold-progress");
  const holdLabel = document.querySelector("#hold-label");
  const holdTrack = document.querySelector("#hold-track");
  const holdFill = document.querySelector("#hold-fill");
  const holdCount = document.querySelector("#hold-count");
  const campaignProgress = document.querySelector("#campaign-progress");
  const levelList = document.querySelector("#level-list");
  const resetButton = document.querySelector("#reset-button");
  const hintButton = document.querySelector("#hint-button");
  const nextButton = document.querySelector("#next-button");
  const pauseButton = document.querySelector("#pause-button");
  const gameStateDialog = document.querySelector("#game-state-dialog");
  const gameStateEyebrow = document.querySelector("#game-state-eyebrow");
  const gameStateTitle = document.querySelector("#game-state-title");
  const gameStateCopy = document.querySelector("#game-state-copy");
  const resumeButton = document.querySelector("#resume-button");
  const restartChamberButton = document.querySelector("#restart-chamber-button");
  const nextChamberButton = document.querySelector("#next-chamber-button");
  const stateMenuButton = document.querySelector("#state-menu-button");
  const mainMenu = document.querySelector("#main-menu");
  const gameScreen = document.querySelector("#game-screen");
  const startButton = document.querySelector("#start-button");
  const menuReturnButton = document.querySelector("#menu-return");
  const homeButton = document.querySelector("#home-button");
  const levelSelectButton = document.querySelector("#level-select-button");
  const menuLevels = document.querySelector("#menu-levels");
  const storyButton = document.querySelector("#story-button");
  const storyDialog = document.querySelector("#story-dialog");
  const storyClose = document.querySelector("#story-close");
  const storyEnter = document.querySelector("#story-enter");
  const soundButton = document.querySelector("#sound-button");
  const soundLabel = document.querySelector("#sound-label");
  const instructionsButton = document.querySelector("#instructions-button");
  const gameInstructionsButton = document.querySelector("#game-instructions-button");
  const instructionsDialog = document.querySelector("#instructions-dialog");
  const instructionsClose = document.querySelector("#instructions-close");
  const instructionsDone = document.querySelector("#instructions-done");

  let currentLevel = 0;
  let pieces = [];
  let moves = 0;
  let seconds = 0;
  let completed = new Set();
  let unlockedLevels = new Set([0]);
  let timer;
  let soundEnabled = false;
  let audioContext;
  let audioResumePending = false;
  let ambientNoiseBuffer;
  let furnaceAmbience;
  let introductionSeen = false;
  let bladderActive = false;
  let selectedGear = null;
  let temperature = AMBIENT_TEMPERATURE;
  let hearthTemperatures = [];
  let warmedHearths = [];
  let hearthFailureSeconds = [];
  let mainspringStates = [];
  let bellowsStates = [];
  let bellowsUsed = [];
  let finalRoutesEstablished = false;
  let holdSeconds = 0;
  let holdStartedAt = null;
  let isPaused = false;
  let gameOver = false;
  let lostHearthIndex = -1;

  function requiredHoldSeconds() {
    return LEVELS[currentLevel].holdDurationSeconds || 0;
  }

  function setSoundUnavailable() {
    soundEnabled = false;
    soundButton.setAttribute("aria-pressed", "false");
    soundLabel.textContent = "Sound unavailable";
    stopFurnaceAmbience();
  }

  function getAudioContext() {
    if (!soundEnabled) return;
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextConstructor) {
      setSoundUnavailable();
      return null;
    }

    if (!audioContext) audioContext = new AudioContextConstructor();
    if (audioContext.state === "suspended" && !audioResumePending) {
      audioResumePending = true;
      audioContext.resume().then(() => {
        audioResumePending = false;
      }).catch(() => {
        audioResumePending = false;
        if (soundEnabled) setSoundUnavailable();
      });
    }
    return audioContext;
  }

  function playOscillator(frequency, endFrequency, duration, volume, type = "triangle", delay = 0) {
    const context = getAudioContext();
    if (!context) return;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const startsAt = context.currentTime + delay;
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, startsAt);
    if (frequency !== endFrequency) {
      oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, endFrequency), startsAt + duration);
    }
    gain.gain.setValueAtTime(Math.max(volume, 0.0001), startsAt);
    gain.gain.exponentialRampToValueAtTime(0.0001, startsAt + duration);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(startsAt);
    oscillator.stop(startsAt + duration);
  }

  function getAmbientNoiseBuffer(context) {
    if (ambientNoiseBuffer && ambientNoiseBuffer.sampleRate === context.sampleRate) return ambientNoiseBuffer;
    const length = context.sampleRate * 3;
    ambientNoiseBuffer = context.createBuffer(1, length, context.sampleRate);
    const samples = ambientNoiseBuffer.getChannelData(0);
    const fadeLength = Math.floor(context.sampleRate * 0.04);
    for (let index = 0; index < length; index += 1) {
      let envelope = 1;
      if (index < fadeLength) envelope = index / fadeLength;
      else if (index >= length - fadeLength) envelope = (length - index) / fadeLength;
      samples[index] = (Math.random() * 2 - 1) * 0.42 * envelope;
    }
    return ambientNoiseBuffer;
  }

  function playNoiseSweep(startFrequency, endFrequency, duration, volume, delay = 0) {
    const context = getAudioContext();
    if (!context) return;
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    const startsAt = context.currentTime + delay;
    source.buffer = getAmbientNoiseBuffer(context);
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(startFrequency, startsAt);
    filter.frequency.exponentialRampToValueAtTime(Math.max(1, endFrequency), startsAt + duration);
    filter.Q.setValueAtTime(0.7, startsAt);
    gain.gain.setValueAtTime(Math.max(volume, 0.0001), startsAt);
    gain.gain.exponentialRampToValueAtTime(0.0001, startsAt + duration);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(context.destination);
    source.start(startsAt);
    source.stop(startsAt + duration);
  }

  function playTone(frequency, duration = 0.08) {
    playOscillator(frequency, frequency, duration, 0.026, "sine");
  }

  function playMechanicalClick() {
    playNoiseSweep(1500, 680, 0.045, 0.009);
    playOscillator(1180, 560, 0.04, 0.008, "triangle");
  }

  function playGearSound(gearRotations) {
    gearRotations.forEach(({ gear, amount }, index) => {
      const baseFrequency = gear.size === "large" ? 175 : gear.size === "small" ? 128 : 150;
      const directionScale = amount > 0 ? 1 : 0.92;
      const delay = index * 0.045;
      playOscillator(baseFrequency * directionScale, baseFrequency * 0.68, 0.11, 0.024, "triangle", delay);
      playNoiseSweep(900 - index * 70, 510 - index * 35, 0.055, 0.012, delay);
    });
  }

  function playBellowsSound(open) {
    if (open) {
      playNoiseSweep(580, 190, 0.2, 0.025);
      playOscillator(118, 72, 0.19, 0.022, "sine");
    } else {
      playNoiseSweep(290, 760, 0.12, 0.018);
      playOscillator(102, 68, 0.12, 0.018, "triangle");
    }
  }

  function playBladderSound(pressurized) {
    playNoiseSweep(pressurized ? 210 : 480, pressurized ? 540 : 175, 0.24, 0.022);
    playOscillator(pressurized ? 92 : 154, pressurized ? 150 : 78, 0.22, 0.018, "sine");
  }

  function playCoilSlipSound() {
    playNoiseSweep(330, 75, 0.18, 0.032);
    playOscillator(105, 58, 0.2, 0.027, "triangle");
  }

  function playCompletionSound() {
    playOscillator(392, 392, 0.25, 0.026, "sine");
    playOscillator(523, 523, 0.28, 0.024, "sine", 0.12);
    playOscillator(659, 659, 0.38, 0.022, "sine", 0.25);
  }

  function startFurnaceAmbience() {
    if (!soundEnabled || gameScreen.hidden || document.hidden || isPaused || gameOver || furnaceAmbience) return;
    const context = getAudioContext();
    if (!context) return;
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const hum = context.createOscillator();
    const humLevel = context.createGain();
    const master = context.createGain();
    const startsAt = context.currentTime;

    source.buffer = getAmbientNoiseBuffer(context);
    source.loop = true;
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(360, startsAt);
    filter.Q.setValueAtTime(0.55, startsAt);
    hum.type = "sine";
    hum.frequency.setValueAtTime(48, startsAt);
    humLevel.gain.setValueAtTime(0.18, startsAt);
    master.gain.setValueAtTime(0.0001, startsAt);
    master.gain.linearRampToValueAtTime(0.008, startsAt + 0.45);
    source.connect(filter);
    filter.connect(master);
    hum.connect(humLevel);
    humLevel.connect(master);
    master.connect(context.destination);
    source.start(startsAt);
    hum.start(startsAt);
    furnaceAmbience = { source, hum, master };
  }

  function stopFurnaceAmbience() {
    if (!furnaceAmbience || !audioContext) return;
    const ambience = furnaceAmbience;
    furnaceAmbience = null;
    const stopsAt = audioContext.currentTime + 0.16;
    ambience.master.gain.cancelScheduledValues(audioContext.currentTime);
    ambience.master.gain.setValueAtTime(ambience.master.gain.value, audioContext.currentTime);
    ambience.master.gain.linearRampToValueAtTime(0.0001, stopsAt);
    ambience.source.stop(stopsAt);
    ambience.hum.stop(stopsAt);
  }

  function key(row, col) {
    return `${row},${col}`;
  }

  function portsFor(piece) {
    return BASE_PORTS[piece.type].map((port) => (port + piece.rotation) % 4);
  }

  function pieceAt(row, col) {
    return pieces.find((piece) => piece.row === row && piece.col === col);
  }

  function targetCells(level = LEVELS[currentLevel]) {
    return level.targets || [level.target];
  }

  function sourceCells(level = LEVELS[currentLevel]) {
    return level.sources || [level.source];
  }

  function layoutError(level, detail) {
    throw new Error(`${level.name} has an invalid board layout: ${detail}`);
  }

  function claimBoardCell(level, rows, cols, occupied, position, component) {
    if (!Array.isArray(position) || position.length !== 2) {
      layoutError(level, `${component} must use a row and column.`);
    }

    const [row, col] = position;
    if (!Number.isInteger(row) || !Number.isInteger(col) || row < 0 || row >= rows || col < 0 || col >= cols) {
      layoutError(level, `${component} is outside the ${rows} by ${cols} board.`);
    }

    const cellKey = key(row, col);
    if (occupied.has(cellKey)) {
      layoutError(level, `${component} overlaps ${occupied.get(cellKey)} at row ${row + 1}, column ${col + 1}.`);
    }
    occupied.set(cellKey, component);
  }

  function validateBoardState(level, statePieces) {
    const rows = level.rows === undefined ? 5 : level.rows;
    const cols = level.cols === undefined ? 5 : level.cols;
    if (!Number.isInteger(rows) || !Number.isInteger(cols) || rows < 1 || cols < 1) {
      layoutError(level, "board dimensions must be positive integers.");
    }

    const sources = sourceCells(level);
    const targets = targetCells(level);
    if (!Array.isArray(sources) || sources.length === 0 || !Array.isArray(targets) || targets.length === 0) {
      layoutError(level, "at least one source and one hearth are required.");
    }

    const occupied = new Map();
    sources.forEach((source, index) => claimBoardCell(level, rows, cols, occupied, source, `bellows ${index + 1}`));
    targets.forEach((target, index) => claimBoardCell(level, rows, cols, occupied, target, `hearth ${index + 1}`));

    if (!Array.isArray(statePieces) || statePieces.length === 0) {
      layoutError(level, "at least one gear must be placed on the board.");
    }
    statePieces.forEach((piece, index) => {
      if (!piece || !Object.prototype.hasOwnProperty.call(BASE_PORTS, piece.type)) {
        layoutError(level, `gear ${index + 1} has an unknown gear type.`);
      }
      if (!Number.isInteger(piece.rotation) || piece.rotation < 0 || piece.rotation > 3
        || !Number.isInteger(piece.solution) || piece.solution < 0 || piece.solution > 3) {
        layoutError(level, `gear ${index + 1} has an invalid rotation.`);
      }
      if (piece.size && !["large", "medium", "small"].includes(piece.size)) {
        layoutError(level, `gear ${index + 1} has an unsupported size.`);
      }
      claimBoardCell(level, rows, cols, occupied, [piece.row, piece.col], `${piece.type} gear ${index + 1}`);
    });
  }

  function validateLevelLayout(level) {
    validateBoardState(level, level.pieces);
    const sources = sourceCells(level);
    const targets = targetCells(level);
    const sourceDirections = level.sourceDirections || sources.map(() => level.sourceDirection);
    const targetDirections = level.targetDirections || targets.map(() => level.targetDirection);
    if (sourceDirections.length !== sources.length || targetDirections.length !== targets.length) {
      layoutError(level, "each pressure endpoint must have exactly one direction.");
    }
    [...sourceDirections, ...targetDirections].forEach((direction) => {
      if (!Number.isInteger(direction) || direction < 0 || direction >= DIRECTIONS.length) {
        layoutError(level, "pressure endpoints require a valid direction.");
      }
    });

    if (level.hearthTemperatureTargets !== undefined) {
      if (!Array.isArray(level.hearthTemperatureTargets) || level.hearthTemperatureTargets.length !== targets.length) {
        layoutError(level, "each hearth must have exactly one temperature target.");
      }
      level.hearthTemperatureTargets.forEach((target, index) => {
        if (!Number.isFinite(target) || target < AMBIENT_TEMPERATURE || target > MAX_TEMPERATURE) {
          layoutError(level, `hearth ${index + 1} has an invalid temperature target.`);
        }
      });
    }
    if (level.hearthTemperatureRanges !== undefined) {
      if (!Array.isArray(level.hearthTemperatureRanges) || level.hearthTemperatureRanges.length !== targets.length) {
        layoutError(level, "each hearth must have exactly one safe temperature range.");
      }
      level.hearthTemperatureRanges.forEach((range, index) => {
        if (!range || !Number.isFinite(range.min) || !Number.isFinite(range.max)
          || range.min < AMBIENT_TEMPERATURE || range.max > MAX_TEMPERATURE || range.min > range.max) {
          layoutError(level, `hearth ${index + 1} has an invalid safe temperature range.`);
        }
      });
    }
    if (level.holdDurationSeconds !== undefined
      && (!Number.isFinite(level.holdDurationSeconds) || level.holdDurationSeconds <= 0)) {
      layoutError(level, "hold duration must be a positive number of seconds.");
    }

    const gearPositions = new Set(level.pieces.map((piece) => key(piece.row, piece.col)));
    const links = level.gearLinks === undefined ? [] : level.gearLinks;
    if (!Array.isArray(links)) layoutError(level, "gear links must be stored as a list.");
    const seenLinks = new Set();
    links.forEach((link, index) => {
      if (!Array.isArray(link) || link.length !== 2
        || !link.every((position) => Array.isArray(position) && position.length === 2
          && Number.isInteger(position[0]) && Number.isInteger(position[1]))) {
        layoutError(level, `gear link ${index + 1} must connect two gears.`);
      }
      const first = key(link[0][0], link[0][1]);
      const second = key(link[1][0], link[1][1]);
      if (first === second || !gearPositions.has(first) || !gearPositions.has(second)) {
        layoutError(level, `gear link ${index + 1} references a missing or identical gear.`);
      }
      const separation = Math.abs(link[0][0] - link[1][0]) + Math.abs(link[0][1] - link[1][1]);
      if (separation !== 1) layoutError(level, `gear link ${index + 1} connects gears that cannot mesh.`);
      const linkKey = [first, second].sort().join("|");
      if (seenLinks.has(linkKey)) layoutError(level, `gear link ${index + 1} duplicates an existing connection.`);
      seenLinks.add(linkKey);
    });

    const coils = level.mainspringCoils === undefined ? [] : level.mainspringCoils;
    if (!Array.isArray(coils)) layoutError(level, "mainspring coils must be stored as a list.");
    const coilPositions = new Set();
    coils.forEach((coil, index) => {
      if (!coil || !Number.isInteger(coil.intervalSeconds) || coil.intervalSeconds < 1
        || !Number.isInteger(coil.direction) || Math.abs(coil.direction) !== 1
        || !Array.isArray(coil.path) || coil.path.length === 0) {
        layoutError(level, `mainspring coil ${index + 1} has invalid movement settings.`);
      }
      const pathPositions = new Set();
      coil.path.forEach((position, pathIndex) => {
        if (!Array.isArray(position) || position.length !== 2
          || !Number.isInteger(position[0]) || !Number.isInteger(position[1])) {
          layoutError(level, `mainspring coil ${index + 1} has an invalid position.`);
        }
        const cellKey = key(position[0], position[1]);
        if (!gearPositions.has(cellKey) || pathPositions.has(cellKey) || coilPositions.has(cellKey)) {
          layoutError(level, `mainspring coil ${index + 1} overlaps or references a missing gear.`);
        }
        if (pathIndex > 0) {
          const previous = coil.path[pathIndex - 1];
          const separation = Math.abs(position[0] - previous[0]) + Math.abs(position[1] - previous[1]);
          if (separation !== 1) layoutError(level, `mainspring coil ${index + 1} has a broken movement path.`);
        }
        pathPositions.add(cellKey);
        coilPositions.add(cellKey);
      });
    });
  }

  function independentBellows() {
    return Boolean(LEVELS[currentLevel].independentBellows);
  }

  function activeSourceCells() {
    if (!bladderActive) return [];
    return sourceCells().filter((_, index) => !independentBellows() || bellowsStates[index]);
  }

  function hearthTemperatureRange(index) {
    const ranges = LEVELS[currentLevel].hearthTemperatureRanges;
    return ranges ? ranges[index] : { min: hearthTemperatureTarget(index), max: MAX_TEMPERATURE };
  }

  function mainspringCoils() {
    return LEVELS[currentLevel].mainspringCoils || [];
  }

  function allMainspringCoilsSlipped() {
    return mainspringStates.every((state) => state.slipped);
  }

  function pieceMatchesSolution(piece) {
    return piece.type === "straight"
      ? piece.rotation % 2 === piece.solution % 2
      : piece.rotation === piece.solution;
  }

  function allPressureGearsAligned() {
    return pieces.filter((piece) => piece.path).every(pieceMatchesSolution);
  }

  function holdRequirementsMet(hearthsFed) {
    const pressureReady = LEVELS[currentLevel].holdWithoutPressure
      ? finalRoutesEstablished && allPressureGearsAligned() && allMainspringCoilsSlipped()
      : hearthsFed === targetCells().length;
    return pressureReady && everyHearthAtTarget();
  }

  function mainspringCoilAt(row, col) {
    return mainspringCoils().findIndex((coil, index) => {
      const state = mainspringStates[index];
      if (!state) return false;
      const [coilRow, coilCol] = coil.path[state.pathIndex];
      return coilRow === row && coilCol === col;
    });
  }

  function advanceMainspringCoils() {
    const slips = [];
    mainspringCoils().forEach((coil, index) => {
      const state = mainspringStates[index];
      if (state.slipped) return;
      state.secondsUntilSlip -= 1;
      if (state.secondsUntilSlip > 0) return;

      const [row, col] = coil.path[state.pathIndex];
      const piece = pieceAt(row, col);
      if (!piece) throw new Error(`Mainspring coil ${index + 1} has no gear at row ${row + 1}, column ${col + 1}.`);
      coupledGearRotations(piece, coil.direction).forEach(({ gear, amount }) => {
        gear.rotation = (gear.rotation + amount + 4) % 4;
        gear.turnAnimation = amount;
      });

      state.slippedAt = [row, col];
      state.pathIndex = Math.min(state.pathIndex + 1, coil.path.length - 1);
      state.slipped = true;
      state.moving = true;
      slips.push({
        index,
        row,
        col,
        gearLabel: `${piece.size ? `${piece.size} ` : ""}${piece.type} gear`,
        direction: coil.direction > 0 ? "clockwise" : "counterclockwise",
      });
      playCoilSlipSound();
    });
    validateBoardState(LEVELS[currentLevel], pieces);
    return slips;
  }

  function updateMainspringStatus() {
    const coils = mainspringCoils();
    mainspringPanel.hidden = coils.length === 0;
    if (!coils.length) {
      mainspringList.replaceChildren();
      mainspringSummary.textContent = "COILS IDLE";
      return;
    }

    const tensionedCount = mainspringStates.filter((state) => !state.slipped).length;
    mainspringSummary.textContent = tensionedCount
      ? `${tensionedCount} TENSIONED`
      : "COILS SLIPPED";
    const cards = coils.map((coil, index) => {
      const state = mainspringStates[index];
      const [targetRow, targetCol] = coil.path[state.pathIndex];
      const targetGear = pieceAt(targetRow, targetCol);
      const [slippedRow, slippedCol] = state.slippedAt || [];
      const slippedGear = state.slippedAt ? pieceAt(slippedRow, slippedCol) : null;
      const status = state.slipped
        ? "SLIPPED · TRAIN SHIFTED"
        : state.secondsUntilSlip <= 3
          ? `SLIP SOON · ${state.secondsUntilSlip} SEC`
          : `TENSIONED · ${state.secondsUntilSlip} SEC`;
      const card = document.createElement("div");
      card.className = `mainspring-card${state.slipped ? " is-slipped" : state.secondsUntilSlip <= 3 ? " is-warning" : ""}`;
      const heading = document.createElement("div");
      heading.className = "mainspring-card-heading";
      const label = document.createElement("span");
      label.textContent = `COIL ${index + 1}`;
      const condition = document.createElement("strong");
      condition.textContent = status;
      heading.append(label, condition);

      const track = document.createElement("div");
      track.className = "mainspring-track";
      track.setAttribute("role", "progressbar");
      track.setAttribute("aria-label", `Mainspring coil ${index + 1} slip countdown`);
      track.setAttribute("aria-valuemin", "0");
      track.setAttribute("aria-valuemax", String(coil.intervalSeconds));
      const elapsed = state.slipped ? coil.intervalSeconds : coil.intervalSeconds - state.secondsUntilSlip;
      track.setAttribute("aria-valuenow", String(elapsed));
      track.setAttribute("aria-valuetext", state.slipped
        ? "Coil slipped and is resting"
        : `${state.secondsUntilSlip} seconds until ${targetGear.size || ""} gear at row ${targetRow + 1}, column ${targetCol + 1} slips ${coil.direction > 0 ? "clockwise" : "counterclockwise"}`);
      const fill = document.createElement("span");
      fill.className = "mainspring-track-fill";
      fill.style.width = `${(elapsed / coil.intervalSeconds) * 100}%`;
      track.append(fill);

      const detail = document.createElement("span");
      detail.className = "mainspring-card-detail";
      detail.textContent = state.slipped
        ? `Slipped ${slippedGear.size || slippedGear.type} gear at row ${slippedRow + 1}, column ${slippedCol + 1}; coil is resting at row ${targetRow + 1}, column ${targetCol + 1}.`
        : `Next slip: ${targetGear.size ? `${targetGear.size} ` : ""}${targetGear.type} gear · ${coil.direction > 0 ? "clockwise" : "counterclockwise"} · row ${targetRow + 1}, column ${targetCol + 1}`;
      card.append(heading, track, detail);
      return card;
    });
    mainspringList.replaceChildren(...cards);
    mainspringStates.forEach((state, index) => {
      const marker = board.querySelector(`.mainspring-coil[data-coil-index="${index}"]`);
      if (marker) marker.classList.toggle("is-warning", !state.slipped && state.secondsUntilSlip <= 3);
    });
  }

  function updateFinalStage(hearthsFed) {
    const level = LEVELS[currentLevel];
    finalStagePanel.hidden = !level.finalMechanism;
    if (!level.finalMechanism) return;

    if (hearthsFed === targetCells().length) finalRoutesEstablished = true;
    let stage;
    let title;
    let description;
    if (completed.has(currentLevel)) {
      stage = 5;
      title = "MECHANISM RESTORED";
      description = "Every hearth held inside its safe range. The final mechanism is balanced.";
    } else if (!bladderActive) {
      stage = 1;
      title = "CHARGE THE BLADDER";
      description = "Compress the air bladder to prime both escapement-pallet bellows.";
    } else if (bellowsUsed.some((used) => !used)) {
      stage = 2;
      title = "ENGAGE BOTH BELLOWS";
      description = `${bellowsUsed.filter(Boolean).length} of ${bellowsUsed.length} bellows have been engaged. Use each control to send pressure to its hearth.`;
    } else if (!finalRoutesEstablished) {
      stage = 3;
      title = "ALIGN BOTH GEAR TRAINS";
      description = `${hearthsFed} of ${targetCells().length} hearth routes are receiving pressure. Pale gear outlines show which wheels turn together.`;
    } else if (!allMainspringCoilsSlipped() || !allPressureGearsAligned()) {
      stage = 4;
      title = "MANAGE THE COIL SLIPS";
      description = allMainspringCoilsSlipped()
        ? "Both coils have slipped. Re-align the shifted gears before balancing the hearths."
        : "Watch the coil countdowns. Each warning names a gear; repair the linked train after it slips.";
    } else {
      stage = 5;
      title = everyHearthAtTarget() ? "HOLD BOTH SAFE RANGES" : "BALANCE HEARTH TEMPERATURES";
      description = everyHearthAtTarget()
        ? `Both hearths are in range. Keep them there for ${requiredHoldSeconds()} seconds; pulse each bellows as needed.`
        : "Pulse each bellows independently. Hearth 1 must stay at 72-92°C; Hearth 2 must stay at 84-96°C.";
    }

    const completedStages = completed.has(currentLevel) ? 5 : stage - 1;
    finalStageLabel.textContent = `STAGE ${stage} / 5 · ${title}`;
    finalStageCopy.textContent = description;
    finalStageTrack.setAttribute("aria-valuenow", String(completedStages));
    finalStageTrack.setAttribute("aria-valuetext", completed.has(currentLevel)
      ? "Final mechanism restored"
      : `Stage ${stage} of 5: ${title.toLowerCase()}`);
    finalStageFill.style.width = `${(completedStages / 5) * 100}%`;
  }

  function independentHearthTemperatures() {
    return Boolean(LEVELS[currentLevel].independentHearthTemperatures);
  }

  function hearthTemperatureTarget(index) {
    const targets = LEVELS[currentLevel].hearthTemperatureTargets;
    return targets ? targets[index] : HEARTH_TEMPERATURE_TARGET;
  }

  function everyHearthAtTarget() {
    return hearthTemperatures.length === targetCells().length
      && hearthTemperatures.every((value, index) => {
        const range = hearthTemperatureRange(index);
        return value >= range.min && value <= range.max;
      });
  }

  function requiredTemperatureSummary() {
    return LEVELS[currentLevel].hearthTemperatureRanges
      ? targetCells().map((_, index) => {
        const range = hearthTemperatureRange(index);
        return `Hearth ${index + 1}: ${range.min}-${range.max}°C`;
      }).join(", ")
      : independentHearthTemperatures()
        ? targetCells().map((_, index) => `Hearth ${index + 1}: ${hearthTemperatureTarget(index)}°C`).join(", ")
      : `${HEARTH_TEMPERATURE_TARGET}°C`;
  }

  function updateHudChallenge(hearthsFed) {
    const totalHearths = targetCells().length;
    if (completed.has(currentLevel)) {
      hudChallengeTitle.textContent = "CHAMBER RESTORED";
      hudChallengeDetail.textContent = currentLevel === LEVELS.length - 1
        ? "The clockwork forge is balanced."
        : `Continue to ${LEVELS[currentLevel + 1].name}.`;
      return;
    }
    if (gameOver) {
      hudChallengeTitle.textContent = "FORGE COLLAPSE";
      hudChallengeDetail.textContent = `Hearth ${lostHearthIndex + 1} stayed below its required minimum. Restart this chamber to retry.`;
      return;
    }
    if (isPaused) {
      hudChallengeTitle.textContent = "CHAMBER PAUSED";
      hudChallengeDetail.textContent = "Resume when you are ready to continue the forge.";
      return;
    }
    const longestFailure = Math.max(...hearthFailureSeconds);
    const failingHearthIndex = longestFailure > 0 ? hearthFailureSeconds.indexOf(longestFailure) : -1;
    if (failingHearthIndex >= 0) {
      const minimum = hearthTemperatureRange(failingHearthIndex).min;
      const secondsLeft = Math.max(0, HEARTH_FAILURE_SECONDS - hearthFailureSeconds[failingHearthIndex]);
      hudChallengeTitle.textContent = "TEMPERATURE AT RISK";
      hudChallengeDetail.textContent = `Hearth ${failingHearthIndex + 1} is below ${minimum}°C. Restore heat within ${secondsLeft}s to avoid forge collapse.`;
      return;
    }

    if (LEVELS[currentLevel].finalMechanism) {
      hudChallengeTitle.textContent = finalStageLabel.textContent.replace(/^STAGE \d+ \/ \d+ · /, "");
      const nextCoilIndex = mainspringStates.findIndex((state) => !state.slipped);
      const slippedCoils = mainspringStates
        .map((state, index) => state.slipped ? index + 1 : null)
        .filter((index) => index !== null);
      if (!bladderActive) {
        hudChallengeDetail.textContent = nextCoilIndex >= 0
          ? `Prime the reservoir; coil ${nextCoilIndex + 1} slips in ${mainspringStates[nextCoilIndex].secondsUntilSlip}s.`
          : "Prime the reservoir to start the pressure routes.";
      } else if (bellowsUsed.some((used) => !used)) {
        const engagedCount = bellowsUsed.filter(Boolean).length;
        hudChallengeDetail.textContent = `${engagedCount} of ${bellowsUsed.length} bellows engaged. Open the remaining valve${bellowsUsed.length - engagedCount === 1 ? "" : "s"}.`;
      } else if (!finalRoutesEstablished) {
        hudChallengeDetail.textContent = `${hearthsFed} of ${totalHearths} hearth routes flowing. Align both linked gear trains.`;
      } else if (!allMainspringCoilsSlipped()) {
        const slippedDetail = slippedCoils.length ? `Coil ${slippedCoils.join(" and ")} slipped; re-align its train. ` : "";
        hudChallengeDetail.textContent = `${slippedDetail}Coil ${nextCoilIndex + 1} slips in ${mainspringStates[nextCoilIndex].secondsUntilSlip}s.`;
      } else if (!allPressureGearsAligned()) {
        hudChallengeDetail.textContent = "Both coils slipped. Re-align both linked gear trains.";
      } else if (!everyHearthAtTarget()) {
        const temperatures = hearthTemperatures.map((value, index) => {
          const range = hearthTemperatureRange(index);
          return `H${index + 1} ${Math.round(value)}°C (${range.min}-${range.max}°C)`;
        }).join(" · ");
        hudChallengeDetail.textContent = `${temperatures}. Pulse the valves to balance both ranges.`;
      } else {
        hudChallengeDetail.textContent = `Both safe ranges met · hold progress ${holdCount.textContent}.`;
      }
      return;
    }

    if (!bladderActive) {
      hudChallengeTitle.textContent = "PRIME THE AIR BLADDER";
      hudChallengeDetail.textContent = "Charge the reservoir to send pressure into the gear route.";
    } else if (hearthsFed < totalHearths) {
      hudChallengeTitle.textContent = `ROUTE PRESSURE · ${hearthsFed}/${totalHearths} HEARTHS`;
      hudChallengeDetail.textContent = hearthsFed
        ? "Align the remaining gear route to feed every hearth."
        : "Turn the gears until neighboring ports carry air to a hearth.";
    } else if (everyHearthAtTarget()) {
      hudChallengeTitle.textContent = requiredHoldSeconds() ? "HOLD TEMPERATURE STEADY" : "HEARTH TARGET REACHED";
      hudChallengeDetail.textContent = requiredHoldSeconds()
        ? `${holdCount.textContent} · Keep every pressure route connected.`
        : "The forge is warm; continue to the next chamber.";
    } else {
      hudChallengeTitle.textContent = "RAISE HEARTH TEMPERATURE";
      hudChallengeDetail.textContent = `Required: ${requiredTemperatureSummary()}. Keep the routes supplied.`;
    }
  }

  function connectedHearthCount(connected) {
    return targetCells().filter(([row, col]) => connected.has(key(row, col))).length;
  }

  function meshedPartners(piece) {
    const links = LEVELS[currentLevel].gearLinks || [];
    const partners = [];
    for (const [first, second] of links) {
      if (first[0] === piece.row && first[1] === piece.col) {
        const partner = pieceAt(second[0], second[1]);
        if (partner) partners.push(partner);
      } else if (second[0] === piece.row && second[1] === piece.col) {
        const partner = pieceAt(first[0], first[1]);
        if (partner) partners.push(partner);
      }
    }
    return partners;
  }

  function coupledGearRotations(piece, amount) {
    const rotations = new Map([[key(piece.row, piece.col), { gear: piece, amount }]]);
    const queue = [{ gear: piece, amount }];

    while (queue.length) {
      const current = queue.shift();
      for (const partner of meshedPartners(current.gear)) {
        const partnerKey = key(partner.row, partner.col);
        if (rotations.has(partnerKey)) continue;
        const partnerAmount = -current.amount;
        rotations.set(partnerKey, { gear: partner, amount: partnerAmount });
        queue.push({ gear: partner, amount: partnerAmount });
      }
    }

    return [...rotations.values()];
  }

  function endpointAt(row, col) {
    const level = LEVELS[currentLevel];
    if (sourceCells(level).some(([sourceRow, sourceCol]) => sourceRow === row && sourceCol === col)) return "source";
    if (targetCells(level).some(([targetRow, targetCol]) => targetRow === row && targetCol === col)) return "target";
    return null;
  }

  function endpointPorts(endpoint, row, col) {
    const level = LEVELS[currentLevel];
    if (endpoint === "source") {
      const sourceIndex = sourceCells(level).findIndex(([sourceRow, sourceCol]) => sourceRow === row && sourceCol === col);
      return [level.sourceDirections ? level.sourceDirections[sourceIndex] : level.sourceDirection];
    }
    if (endpoint === "target") {
      const targetIndex = targetCells(level).findIndex(([targetRow, targetCol]) => targetRow === row && targetCol === col);
      return [level.targetDirections ? level.targetDirections[targetIndex] : level.targetDirection];
    }
    return [];
  }

  function connectedCells() {
    const level = LEVELS[currentLevel];
    const rows = level.rows || 5;
    const cols = level.cols || 5;
    const sources = activeSourceCells();
    const visited = new Set(sources.map(([row, col]) => key(row, col)));
    if (!sources.length) return visited;
    const queue = sources.map(([row, col]) => [row, col]);

    while (queue.length) {
      const [row, col] = queue.shift();
      const here = pieceAt(row, col);
      const hereEndpoint = endpointAt(row, col);
      const openPorts = here ? portsFor(here) : endpointPorts(hereEndpoint, row, col);

      for (const direction of openPorts) {
        const nextRow = row + DIRECTIONS[direction].row;
        const nextCol = col + DIRECTIONS[direction].col;
        if (nextRow < 0 || nextRow >= rows || nextCol < 0 || nextCol >= cols) continue;

        const neighborKey = key(nextRow, nextCol);
        const neighbor = pieceAt(nextRow, nextCol);
        const neighborEndpoint = endpointAt(nextRow, nextCol);
        const neighborPorts = neighbor ? portsFor(neighbor) : endpointPorts(neighborEndpoint, nextRow, nextCol);
        if (!neighborPorts.includes((direction + 2) % 4) || visited.has(neighborKey)) continue;

        visited.add(neighborKey);
        queue.push([nextRow, nextCol]);
      }
    }

    return visited;
  }

  function renderBoard() {
    const level = LEVELS[currentLevel];
    validateBoardState(level, pieces);
    const rows = level.rows || 5;
    const cols = level.cols || 5;
    const connected = connectedCells();
    updateBladder();
    const cells = [];

    board.style.gridTemplate = `repeat(${rows}, 1fr) / repeat(${cols}, 1fr)`;
    board.setAttribute("aria-label", `${rows} by ${cols} gear puzzle board`);
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        const piece = pieceAt(row, col);
        const endpoint = endpointAt(row, col);
        const cellKey = key(row, col);
        const isConnected = bladderActive && connected.has(cellKey);
        const cell = document.createElement("div");
        cell.className = `cell${piece ? " is-gear" : endpoint ? " is-endpoint" : " is-empty"}${isConnected ? " is-powered" : ""}`;

        if (piece) {
          const isMeshed = meshedPartners(piece).length > 0;
          const gearSizeClass = piece.size ? ` is-${piece.size}` : "";
          const gearLabel = `${piece.size ? `${piece.size} ` : ""}${piece.type} gear`;
          const button = document.createElement("button");
          button.type = "button";
          const turnClass = piece.turnAnimation > 0 ? " is-turning-clockwise" : piece.turnAnimation < 0 ? " is-turning-counterclockwise" : "";
          button.className = `gear-button${gearSizeClass}${isConnected ? " is-powered" : ""}${selectedGear === cellKey ? " is-selected" : ""}${isMeshed ? " is-meshed" : ""}${turnClass}`;
          button.dataset.row = String(row);
          button.dataset.col = String(col);
          const meshDescription = isMeshed ? " Interlocked with neighboring gears; turning transfers momentum." : "";
          button.setAttribute("aria-label", `${gearLabel} at row ${row + 1}, column ${col + 1}.${meshDescription} Turn clockwise or counterclockwise.`);
          button.setAttribute("aria-pressed", String(selectedGear === cellKey));
          button.setAttribute("aria-keyshortcuts", "ArrowRight ArrowLeft Enter Space");
          button.title = isMeshed
            ? `${piece.size ? `${piece.size} gear. ` : ""}Interlocked gear train: turning transfers momentum through its connected gears`
            : "Click to turn clockwise; right-click to turn counterclockwise";
          button.disabled = completed.has(currentLevel);
          button.addEventListener("focus", () => selectGear(piece));
          button.addEventListener("click", () => rotatePiece(piece, 1));
          button.addEventListener("contextmenu", (event) => {
            event.preventDefault();
            button.focus();
            rotatePiece(piece, -1);
          });

          const wheel = document.createElement("span");
          wheel.className = "gear-wheel";
          wheel.style.setProperty("--gear-angle", `${piece.rotation * 90}deg`);
          wheel.style.transform = `rotate(${piece.rotation * 90}deg)`;
          for (const port of BASE_PORTS[piece.type]) {
            const marker = document.createElement("span");
            marker.className = `gear-port ${PORT_CLASSES[port]}`;
            marker.setAttribute("aria-hidden", "true");
            wheel.append(marker);
          }
          button.append(wheel);
          cell.append(button);
        } else if (endpoint) {
          const badge = document.createElement("div");
          const endpointIndex = (endpoint === "source" ? sourceCells() : targetCells())
            .findIndex(([endpointRow, endpointCol]) => endpointRow === row && endpointCol === col);
          const bellowsOpen = endpoint !== "source" || !independentBellows() || bellowsStates[endpointIndex];
          badge.className = `${endpoint === "target" ? "endpoint is-target" : "endpoint is-source"}${endpoint === "source" && !bellowsOpen ? " is-bellows-off" : ""}`;
          if (isConnected) badge.classList.add("is-powered");
          const endpointName = endpoint === "source" ? "Bellows" : "Hearth";
          badge.setAttribute("aria-label", endpoint === "source" && independentBellows()
            ? `Bellows ${endpointIndex + 1}, pressure source, valve ${bellowsOpen ? "open" : "closed"}`
            : targetCells().length > 1 || sourceCells().length > 1
              ? endpoint === "target"
                ? LEVELS[currentLevel].hearthTemperatureRanges
                  ? `${endpointName} ${endpointIndex + 1}, destination, safe range ${hearthTemperatureRange(endpointIndex).min} to ${hearthTemperatureRange(endpointIndex).max} degrees Celsius`
                  : `${endpointName} ${endpointIndex + 1}, destination, required temperature ${hearthTemperatureTarget(endpointIndex)} degrees Celsius`
                : `${endpointName} ${endpointIndex + 1}, pressure source`
              : endpoint === "source" ? "Bellows pressure source" : "Linked hearth destination");
          const icon = document.createElement("span");
          icon.className = endpoint === "source" ? "endpoint-icon bellows-icon" : "endpoint-icon";
          icon.setAttribute("aria-hidden", "true");
          if (endpoint === "source") {
            const leftPlate = document.createElement("span");
            leftPlate.className = "bellows-plate";
            const folds = document.createElement("span");
            folds.className = "bellows-folds";
            const rightPlate = document.createElement("span");
            rightPlate.className = "bellows-plate bellows-plate-right";
            const escapement = document.createElement("span");
            escapement.className = "escapement-wheel";
            const pallet = document.createElement("span");
            pallet.className = "escapement-pallet";
            icon.append(leftPlate, folds, rightPlate, escapement, pallet);
          } else {
            icon.textContent = "♨";
          }
          const label = document.createElement("span");
          label.className = "endpoint-label";
          const endpointCount = endpoint === "source" ? sourceCells().length : targetCells().length;
          label.textContent = `${endpointName.toUpperCase()}${endpointCount > 1 ? ` ${endpointIndex + 1}` : ""}`;
          const port = document.createElement("span");
          const direction = endpointPorts(endpoint, row, col)[0];
          port.className = `endpoint-port ${PORT_CLASSES[direction]}`;
          port.setAttribute("aria-hidden", "true");
          badge.append(icon, label, port);
          cell.append(badge);
        }

        const coilIndex = mainspringCoilAt(row, col);
        if (coilIndex >= 0) {
          const state = mainspringStates[coilIndex];
          cell.classList.add("is-coil-target");
          const marker = document.createElement("span");
          marker.className = `mainspring-coil${state.slipped ? " is-slack" : ""}${state.moving ? " is-moving" : ""}${!state.slipped && state.secondsUntilSlip <= 3 ? " is-warning" : ""}`;
          marker.dataset.coilIndex = String(coilIndex);
          marker.setAttribute("aria-hidden", "true");
          const winding = document.createElement("span");
          winding.className = "mainspring-winding";
          const springCore = document.createElement("span");
          springCore.className = "mainspring-core";
          marker.append(winding, springCore);
          cell.append(marker);
        }

        cells.push(cell);
      }
    }

    board.replaceChildren(...cells);
    pieces.forEach((piece) => {
      piece.turnAnimation = 0;
    });
    mainspringStates.forEach((state) => {
      state.moving = false;
    });
    const hearthCount = connectedHearthCount(connected);
    updateFinalStage(hearthCount);
    refreshHoldProgress(holdRequirementsMet(hearthCount));
    updateStatus(hearthCount);
    updateTemperature(hearthCount, connected);
    updateMainspringStatus();
    if (!requiredHoldSeconds() && hearthCount === targetCells().length && everyHearthAtTarget()) completeLevel();
  }

  function selectGear(piece) {
    selectedGear = key(piece.row, piece.col);
    board.querySelectorAll(".gear-button").forEach((button) => {
      const selected = Number(button.dataset.row) === piece.row && Number(button.dataset.col) === piece.col;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    gameMessage.textContent = `${piece.type} gear selected at row ${piece.row + 1}, column ${piece.col + 1}. Use an arrow key or click to turn it.`;
    gameMessage.className = "message is-interaction";
  }

  function rotatePiece(piece, amount) {
    if (completed.has(currentLevel) || gameOver || isPaused) return;
    if (!pieces.includes(piece)) throw new Error("Cannot rotate a gear outside the active chamber.");
    if (amount !== -1 && amount !== 1) throw new Error("Gear rotation must be one quarter-turn in either direction.");
    const keepFocus = document.activeElement.classList.contains("gear-button");
    const gearRotations = coupledGearRotations(piece, amount);
    selectedGear = key(piece.row, piece.col);
    gearRotations.forEach(({ gear, amount: turnAmount }) => {
      gear.rotation = (gear.rotation + turnAmount + 4) % 4;
      gear.turnAnimation = turnAmount;
    });
    moves += 1;
    playGearSound(gearRotations);
    updateStats();
    renderBoard();
    if (keepFocus) {
      const focusedGear = board.querySelector(`[data-row="${piece.row}"][data-col="${piece.col}"]`);
      if (focusedGear) focusedGear.focus();
    }
    if (!completed.has(currentLevel)) {
      const direction = amount > 0 ? "clockwise" : "counterclockwise";
      const connected = connectedCells();
      const hearthsFed = connectedHearthCount(connected);
      const allHearthsReached = hearthsFed === targetCells().length;
      const connectedGears = connected.size - sourceCells().length - hearthsFed;
      const destinationLabel = targetCells().length === 1 ? "hearth" : `${targetCells().length} hearths`;
      const flowMessage = !bladderActive
        ? "Activate the air bladder to test the pressure path."
        : allHearthsReached
          ? requiredHoldSeconds() && everyHearthAtTarget()
            ? `${independentHearthTemperatures() ? "Every hearth has met its target. Keep both pressure routes steady" : "Target reached. Hold airflow steady"} for ${requiredHoldSeconds()} seconds.`
            : `Pressure reaches the ${destinationLabel} at ${Math.round(temperature)}°C. Keep airflow steady until ${requiredTemperatureSummary()}.`
          : hearthsFed > 0
            ? `Pressure reaches ${hearthsFed} of ${targetCells().length} hearths; align the branch to feed the others.`
          : connectedGears > 0
          ? `Pressure reaches ${connectedGears} gear${connectedGears === 1 ? "" : "s"}; continue to the hearth.`
          : "No gear is receiving pressure yet; check the neighboring ports.";
      const momentumMessage = gearRotations.length > 1
        ? ` Momentum transfers through ${gearRotations.length} coupled gears, which turn in alternating directions.`
        : "";
      gameMessage.textContent = `${piece.type} gear at row ${piece.row + 1}, column ${piece.col + 1} turned ${direction}.${momentumMessage} ${flowMessage}`;
      gameMessage.className = "message is-interaction";
    }
  }

  function updateStatus(hearthsFed) {
    const totalHearths = targetCells().length;
    const allHearthsReached = hearthsFed === totalHearths;
    const hearthStatus = totalHearths === 1 ? "HEARTH" : "HEARTHS";
    const isTemperatureAtRisk = hearthFailureSeconds.some((value) => value > 0);
    statusLabel.textContent = completed.has(currentLevel)
      ? "FORGE RESTORED"
      : gameOver
        ? "FORGE COLLAPSED"
      : isPaused
        ? "CHAMBER PAUSED"
      : isTemperatureAtRisk
        ? "HEARTH WARNING"
      : allHearthsReached
        ? everyHearthAtTarget() ? `${hearthStatus} IN RANGE` : `${hearthStatus} HEATING`
        : hearthsFed > 0
          ? `${hearthsFed}/${totalHearths} HEARTHS FED`
        : bladderActive
          ? independentBellows() && !bellowsStates.some(Boolean)
            ? "BELLOWS CLOSED"
            : "AIRFLOW ACTIVE"
          : temperature > AMBIENT_TEMPERATURE
            ? "HEARTH COOLING"
            : "PRESSURE LOW";
    statusLabel.parentElement.classList.toggle("is-powered", bladderActive);
    statusLabel.parentElement.classList.toggle("is-danger", gameOver || isTemperatureAtRisk);
    updateHudChallenge(hearthsFed);
  }

  function advanceHearthFailureTimers() {
    let failedHearthIndex = -1;
    hearthTemperatures.forEach((value, index) => {
      if (value > AMBIENT_TEMPERATURE) warmedHearths[index] = true;
      const belowMinimum = warmedHearths[index] && value < hearthTemperatureRange(index).min;
      hearthFailureSeconds[index] = belowMinimum ? hearthFailureSeconds[index] + 1 : 0;
      if (failedHearthIndex < 0 && hearthFailureSeconds[index] >= HEARTH_FAILURE_SECONDS) {
        failedHearthIndex = index;
      }
    });
    return failedHearthIndex;
  }

  function updateHearthTemperatureCards(connected) {
    const showCards = independentHearthTemperatures();
    hearthTemperatureList.hidden = !showCards;
    if (!showCards) {
      hearthTemperatureList.replaceChildren();
      return;
    }

    const cards = targetCells().map(([row, col], index) => {
      const currentTemperature = hearthTemperatures[index] || AMBIENT_TEMPERATURE;
      const target = hearthTemperatureTarget(index);
      const range = hearthTemperatureRange(index);
      const hasRange = Boolean(LEVELS[currentLevel].hearthTemperatureRanges);
      const isFed = connected.has(key(row, col));
      const isAtTarget = currentTemperature >= range.min && currentTemperature <= range.max;
      const temperatureState = currentTemperature < range.min
        ? `BELOW ${range.min}°C`
        : currentTemperature > range.max ? `ABOVE ${range.max}°C` : hasRange ? "IN SAFE RANGE" : "TARGET MET";
      const state = isFed
        ? isAtTarget ? `FLOWING · ${temperatureState}` : `FLOWING · ${temperatureState}`
        : currentTemperature > AMBIENT_TEMPERATURE
          ? isAtTarget ? `COOLING · ${temperatureState}` : `COOLING · ${temperatureState}`
          : `NO PRESSURE · ${temperatureState}`;
      const card = document.createElement("div");
      card.className = `hearth-temperature-card${isFed ? " is-powered" : ""}${isAtTarget ? " is-hot" : " is-below-target"}`;
      const heading = document.createElement("div");
      heading.className = "hearth-temperature-heading";
      const label = document.createElement("span");
      label.textContent = `HEARTH ${index + 1}`;
      const value = document.createElement("strong");
      value.textContent = `${Math.round(currentTemperature)}°C`;
      heading.append(label, value);

      const meter = document.createElement("div");
      meter.className = "hearth-temperature-track";
      meter.setAttribute("role", "meter");
      meter.setAttribute("aria-label", hasRange
        ? `Hearth ${index + 1} temperature, safe range ${range.min} to ${range.max} degrees Celsius`
        : `Hearth ${index + 1} temperature, target ${target} degrees Celsius`);
      meter.setAttribute("aria-valuemin", String(AMBIENT_TEMPERATURE));
      meter.setAttribute("aria-valuemax", String(MAX_TEMPERATURE));
      meter.setAttribute("aria-valuenow", String(Math.round(currentTemperature)));
      meter.setAttribute("aria-valuetext", hasRange
        ? `${Math.round(currentTemperature)} degrees Celsius; safe range ${range.min} to ${range.max} degrees; ${state.toLowerCase()}`
        : `${Math.round(currentTemperature)} degrees Celsius; target ${target} degrees; ${state.toLowerCase()}`);
      meter.style.setProperty("--target-position", `${((range.min - AMBIENT_TEMPERATURE) / (MAX_TEMPERATURE - AMBIENT_TEMPERATURE)) * 100}%`);
      if (hasRange) {
        const safeRange = document.createElement("span");
        safeRange.className = "hearth-temperature-safe-range";
        safeRange.style.left = `${((range.min - AMBIENT_TEMPERATURE) / (MAX_TEMPERATURE - AMBIENT_TEMPERATURE)) * 100}%`;
        safeRange.style.width = `${((range.max - range.min) / (MAX_TEMPERATURE - AMBIENT_TEMPERATURE)) * 100}%`;
        safeRange.setAttribute("aria-hidden", "true");
        meter.append(safeRange);
      }
      const fill = document.createElement("span");
      fill.className = "hearth-temperature-fill";
      fill.style.width = `${Math.max(0, Math.min(100,
        ((currentTemperature - AMBIENT_TEMPERATURE) / (MAX_TEMPERATURE - AMBIENT_TEMPERATURE)) * 100,
      ))}%`;
      meter.append(fill);

      const requirement = document.createElement("span");
      requirement.className = "hearth-temperature-requirement";
      requirement.textContent = hasRange ? `SAFE RANGE ${range.min}-${range.max}°C` : `TARGET ${target}°C`;
      const stateLabel = document.createElement("span");
      stateLabel.className = "hearth-temperature-state";
      stateLabel.textContent = state;
      card.append(heading, meter, requirement, stateLabel);
      return card;
    });
    hearthTemperatureList.replaceChildren(...cards);
  }

  function updateTemperature(hearthsFed, connected) {
    const allHearthsReached = hearthsFed === targetCells().length;
    const allTargetsMet = everyHearthAtTarget();
    const roundedTemperature = Math.round(temperature);
    const fillPercent = Math.max(0, Math.min(100,
      ((temperature - AMBIENT_TEMPERATURE) / (MAX_TEMPERATURE - AMBIENT_TEMPERATURE)) * 100,
    ));
    const state = completed.has(currentLevel)
      ? "stable"
      : hearthsFed > 0 && !allHearthsReached
        ? "partial flow"
        : allHearthsReached
        ? allTargetsMet
          ? requiredHoldSeconds() > holdSeconds ? "holding" : "target reached"
          : hearthTemperatures.some((value, index) => value > hearthTemperatureRange(index).max)
            ? "overheated"
            : "heating"
        : temperature > AMBIENT_TEMPERATURE
          ? "cooling"
          : "cold";

    temperatureValue.textContent = `${roundedTemperature}°C`;
    temperatureFill.style.width = `${fillPercent}%`;
    temperatureMeter.setAttribute("aria-valuenow", String(roundedTemperature));
    temperatureMeter.setAttribute("aria-valuetext", independentHearthTemperatures()
      ? `${roundedTemperature} degrees Celsius, coolest hearth, ${state}`
      : `${roundedTemperature} degrees Celsius, ${state}`);
    temperatureStatus.textContent = state.toUpperCase();
    temperaturePanel.classList.toggle("is-heating", allHearthsReached && !allTargetsMet);
    temperaturePanel.classList.toggle("is-hot", allTargetsMet);
    updateHearthTemperatureCards(connected);
  }

  function updateHoldProgress() {
    const duration = requiredHoldSeconds();
    const displayedSeconds = Math.min(duration, holdSeconds);
    holdLabel.textContent = LEVELS[currentLevel].hearthTemperatureRanges
      ? "HOLD BOTH SAFE RANGES"
      : independentHearthTemperatures()
        ? "HOLD EVERY HEARTH AT TARGET"
      : `HOLD AT ${HEARTH_TEMPERATURE_TARGET}°C`;
    holdProgress.hidden = duration === 0;
    holdTrack.setAttribute("aria-label", LEVELS[currentLevel].hearthTemperatureRanges
      ? "Time both hearths are maintained inside their safe temperature ranges"
      : independentHearthTemperatures()
        ? "Time every hearth is maintained at its required temperature"
      : `Time held at ${HEARTH_TEMPERATURE_TARGET} degrees Celsius`);
    holdCount.textContent = `${displayedSeconds.toFixed(1)} / ${duration} SEC`;
    holdFill.style.width = `${duration ? (displayedSeconds / duration) * 100 : 0}%`;
    holdTrack.setAttribute("aria-valuemax", String(duration));
    holdTrack.setAttribute("aria-valuenow", displayedSeconds.toFixed(1));
    holdTrack.setAttribute("aria-valuetext", LEVELS[currentLevel].hearthTemperatureRanges
      ? `${displayedSeconds.toFixed(1)} of ${duration} seconds with both hearths inside their safe temperature ranges`
      : independentHearthTemperatures()
        ? `${displayedSeconds.toFixed(1)} of ${duration} seconds with every hearth at its required temperature`
      : `${displayedSeconds.toFixed(1)} of ${duration} seconds held at ${HEARTH_TEMPERATURE_TARGET} degrees Celsius`);
    holdProgress.classList.toggle("is-active", holdSeconds > 0);
  }

  function refreshHoldProgress(hearthReached) {
    const duration = requiredHoldSeconds();
    if (!duration) {
      holdStartedAt = null;
      holdSeconds = 0;
    } else if (completed.has(currentLevel)) {
      holdStartedAt = null;
      holdSeconds = duration;
    } else if (!hearthReached) {
      holdStartedAt = null;
      holdSeconds = 0;
    } else {
      if (holdStartedAt === null) holdStartedAt = performance.now();
      holdSeconds = Math.min(duration, (performance.now() - holdStartedAt) / 1000);
    }
    updateHoldProgress();
  }

  function updateBladder() {
    const bellowsCount = sourceCells().length;
    const bellowsDescription = `${bellowsCount} bellows`;
    bladderButton.setAttribute("aria-pressed", String(bladderActive));
    bladderButton.setAttribute("aria-label", bladderActive
      ? `Air bladder pressurized; output connected to ${bellowsDescription}. Activate to disconnect.`
      : "Air bladder deflated; output disconnected from bellows. Activate pressure.");
    bladderButton.disabled = completed.has(currentLevel);
    bladderState.textContent = bladderActive ? "PRESSURIZED" : "DEFLATED";
    bladderDescription.textContent = bladderActive
      ? independentBellows()
        ? "Output primed · control each bellows below"
        : `Output connected to ${bellowsDescription}`
      : `Output disconnected from ${bellowsDescription}`;
    feedTarget.textContent = bellowsCount > 1 ? `${bellowsCount} BELLOWS` : "BELLOWS";
    updateBellowsControls();
    updateHudPressure();
  }

  function updateHudPressure() {
    const totalBellows = sourceCells().length;
    const flowingBellows = activeSourceCells().length;
    const openValves = bellowsStates.filter(Boolean).length;
    if (!bladderActive) {
      hudPressureValue.textContent = "DEFLATED";
      hudPressureDetail.textContent = independentBellows() && openValves
        ? `Reservoir empty · ${openValves} valve${openValves === 1 ? "" : "s"} open`
        : "The reservoir is empty; no air is reaching the mechanism.";
    } else if (independentBellows()) {
      hudPressureValue.textContent = flowingBellows
        ? `${flowingBellows} / ${totalBellows} FLOWING`
        : "CHARGED · VALVES CLOSED";
      hudPressureDetail.textContent = flowingBellows
        ? `${flowingBellows} of ${totalBellows} bellows carrying air`
        : "Open a bellows valve to feed its pressure route.";
    } else {
      hudPressureValue.textContent = "PRESSURIZED";
      hudPressureDetail.textContent = `${totalBellows} bellows supplied from the shared air bladder.`;
    }

    hudPressureTrack.setAttribute("aria-valuemax", String(totalBellows));
    hudPressureTrack.setAttribute("aria-valuenow", String(flowingBellows));
    hudPressureTrack.setAttribute("aria-valuetext", `${flowingBellows} of ${totalBellows} bellows receiving pressure`);
    hudPressureFill.style.width = `${(flowingBellows / totalBellows) * 100}%`;
  }

  function renderBellowsControls() {
    const showControls = independentBellows();
    bellowsControlPanel.hidden = !showControls;
    bellowsControlList.replaceChildren();
    if (!showControls) return;

    sourceCells().forEach((_, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "bellows-toggle";
      button.dataset.bellowsIndex = String(index);
      button.setAttribute("aria-pressed", "false");
      button.addEventListener("click", () => toggleBellows(index));

      const symbol = document.createElement("span");
      symbol.className = "bellows-valve-symbol";
      symbol.setAttribute("aria-hidden", "true");
      symbol.append(document.createElement("span"), document.createElement("span"), document.createElement("span"));

      const copy = document.createElement("span");
      copy.className = "bellows-toggle-copy";
      const name = document.createElement("strong");
      name.textContent = `Bellows ${index + 1}`;
      const state = document.createElement("span");
      state.className = "bellows-toggle-state";
      copy.append(name, state);
      button.append(symbol, copy);
      bellowsControlList.append(button);
    });
    updateBellowsControls();
  }

  function updateBellowsControls() {
    if (!independentBellows()) return;
    const openCount = bellowsStates.filter(Boolean).length;
    bellowsControlSummary.textContent = bladderActive
      ? `${openCount} / ${bellowsStates.length} ACTIVE`
      : `${openCount} / ${bellowsStates.length} VALVES OPEN`;
    bellowsControlList.querySelectorAll(".bellows-toggle").forEach((button) => {
      const index = Number(button.dataset.bellowsIndex);
      const open = Boolean(bellowsStates[index]);
      const flowing = bladderActive && open;
      button.disabled = !bladderActive || completed.has(currentLevel);
      button.classList.toggle("is-open", open);
      button.classList.toggle("is-active", flowing);
      button.setAttribute("aria-pressed", String(open));
      button.setAttribute("aria-label", `Bellows ${index + 1} valve ${open ? "open" : "closed"}${flowing ? ", pressure flowing" : !bladderActive ? ", air bladder deflated" : ""}${open ? ", click to close valve" : ", click to open valve"}`);
      button.querySelector(".bellows-toggle-state").textContent = flowing
        ? "PRESSURE FLOWING"
        : open ? "VALVE OPEN · NO AIR" : "VALVE CLOSED";
    });
  }

  function toggleBellows(index) {
    if (!independentBellows() || !bladderActive || completed.has(currentLevel) || gameOver || isPaused) return;
    bellowsStates[index] = !bellowsStates[index];
    if (bellowsStates[index]) bellowsUsed[index] = true;
    playBellowsSound(bellowsStates[index]);
    renderBoard();
    const connected = connectedCells();
    const hearthsFed = connectedHearthCount(connected);
    gameMessage.textContent = `Bellows ${index + 1} ${bellowsStates[index] ? "engaged" : "paused"}. ${hearthsFed} of ${targetCells().length} hearth routes now receive pressure; their temperatures change independently.`;
    gameMessage.className = "message is-interaction";
  }

  function toggleBladder() {
    if (completed.has(currentLevel) || gameOver || isPaused) return;
    bladderActive = !bladderActive;
    playBladderSound(bladderActive);
    renderBoard();
    if (!completed.has(currentLevel)) {
      const connected = connectedCells();
      const hearthsFed = connectedHearthCount(connected);
      const connectedGears = connected.size - sourceCells().length - hearthsFed;
      const destinationLabel = targetCells().length === 1 ? "hearth" : `${targetCells().length} hearths`;
      gameMessage.textContent = bladderActive
        ? hearthsFed === targetCells().length
          ? requiredHoldSeconds() && everyHearthAtTarget()
            ? `${independentHearthTemperatures() ? "Every hearth has met its target. Keep both pressure routes steady" : "Target reached. Hold airflow steady"} for ${requiredHoldSeconds()} seconds.`
            : `Bellows are heating the ${destinationLabel} to ${Math.round(temperature)}°C. Keep airflow steady until ${requiredTemperatureSummary()}.`
          : hearthsFed > 0
            ? `Pressure reaches ${hearthsFed} of ${targetCells().length} hearths; align the branch to feed the others.`
          : connectedGears > 0
            ? `Air bladder pressurized. Its output reaches the bellows and feeds ${connectedGears} gear${connectedGears === 1 ? "" : "s"}.`
            : "Air bladder pressurized. Its output is feeding the bellows; align ports to carry pressure onward."
        : `Air bladder deflated. Its output is disconnected; ${targetCells().length > 1 ? "the hearths will" : "the hearth will"} cool gradually.`;
      gameMessage.className = "message is-interaction";
    }
  }

  function completeLevel() {
    if (completed.has(currentLevel) || gameOver) return;
    completed.add(currentLevel);
    if (currentLevel < LEVELS.length - 1) unlockedLevels.add(currentLevel + 1);
    window.clearInterval(timer);
    timer = null;
    holdSeconds = requiredHoldSeconds();
    holdStartedAt = null;
    gameScreen.classList.add("is-level-complete");
    gameScreen.classList.remove("is-level-lost");
    pauseButton.disabled = true;
    gameMessage.textContent = LEVELS[currentLevel].completionMessage
      || (requiredHoldSeconds()
        ? `SUCCESS! The hearth held at ${HEARTH_TEMPERATURE_TARGET}°C for ${requiredHoldSeconds()} seconds. Level complete.`
        : currentLevel === LEVELS.length - 1
          ? "The forge is balanced. Every hearth burns again."
          : "The hearth catches. Pressure steadies.");
    gameMessage.className = "message is-success";
    nextButton.hidden = currentLevel === LEVELS.length - 1;
    updateHoldProgress();
    playCompletionSound();
    renderCampaign();
    renderBoard();
    openGameStateDialog("won");
  }

  function openGameStateDialog(state) {
    gameStateDialog.dataset.state = state;
    resumeButton.hidden = state !== "paused";
    nextChamberButton.hidden = state !== "won" || currentLevel === LEVELS.length - 1;
    restartChamberButton.textContent = completed.has(currentLevel) ? "Replay chamber" : "Restart chamber";
    if (state === "paused") {
      gameStateEyebrow.textContent = "CHAMBER PAUSED";
      gameStateTitle.textContent = "The mechanism is paused.";
      gameStateCopy.textContent = "The forge and its challenge timer are stopped. Resume when you are ready.";
    } else if (state === "won") {
      gameStateEyebrow.textContent = currentLevel === LEVELS.length - 1 ? "CAMPAIGN COMPLETE" : "CHAMBER RESTORED";
      gameStateTitle.textContent = currentLevel === LEVELS.length - 1 ? "The watch is balanced." : "Chamber restored.";
      gameStateCopy.textContent = LEVELS[currentLevel].completionMessage || "The forge is steady and the hearth is warm.";
    } else {
      const minimum = hearthTemperatureRange(lostHearthIndex).min;
      gameStateEyebrow.textContent = "FORGE COLLAPSE";
      gameStateTitle.textContent = "The hearth went cold.";
      gameStateCopy.textContent = `Hearth ${lostHearthIndex + 1} stayed below ${minimum}°C for ${HEARTH_FAILURE_SECONDS} seconds after warming. Restart this chamber to try again.`;
    }
    if (!gameStateDialog.open) gameStateDialog.showModal();
  }

  function pauseGame() {
    if (isPaused || gameOver || completed.has(currentLevel)) return;
    if (holdStartedAt !== null) {
      holdSeconds = Math.min(requiredHoldSeconds(), (performance.now() - holdStartedAt) / 1000);
      holdStartedAt = null;
      updateHoldProgress();
    }
    isPaused = true;
    window.clearInterval(timer);
    timer = null;
    pauseButton.setAttribute("aria-pressed", "true");
    stopFurnaceAmbience();
    updateStatus(connectedHearthCount(connectedCells()));
    openGameStateDialog("paused");
  }

  function resumeGame() {
    if (!isPaused) return;
    isPaused = false;
    pauseButton.setAttribute("aria-pressed", "false");
    gameStateDialog.close();
    const connected = connectedCells();
    if (holdSeconds > 0 && holdRequirementsMet(connectedHearthCount(connected))) {
      holdStartedAt = performance.now() - holdSeconds * 1000;
    }
    updateStatus(connectedHearthCount(connected));
    startFurnaceAmbience();
    startTimer();
    pauseButton.focus();
  }

  function loseLevel(hearthIndex) {
    if (gameOver || completed.has(currentLevel)) return;
    gameOver = true;
    lostHearthIndex = hearthIndex;
    window.clearInterval(timer);
    timer = null;
    pauseButton.disabled = true;
    gameScreen.classList.add("is-level-lost");
    gameMessage.textContent = `FORGE COLLAPSED. Hearth ${hearthIndex + 1} stayed below ${hearthTemperatureRange(hearthIndex).min}°C for ${HEARTH_FAILURE_SECONDS} seconds. Restart the chamber to try again.`;
    gameMessage.className = "message is-defeat";
    stopFurnaceAmbience();
    updateStatus(connectedHearthCount(connectedCells()));
    openGameStateDialog("lost");
  }

  function renderMenuLevels() {
    menuLevels.replaceChildren();
    LEVELS.forEach((level, index) => {
      const unlocked = unlockedLevels.has(index);
      const button = document.createElement("button");
      button.type = "button";
      button.className = "menu-level-option";
      button.disabled = !unlocked;
      button.setAttribute("aria-current", index === currentLevel ? "step" : "false");

      const number = document.createElement("span");
      number.className = "menu-level-number";
      number.textContent = String(index + 1).padStart(2, "0");
      const name = document.createElement("span");
      name.className = "menu-level-name";
      name.textContent = level.name;
      const state = document.createElement("span");
      state.className = "menu-level-state";
      state.textContent = completed.has(index) ? "RESTORED" : unlocked ? "ENTER →" : "LOCKED";
      button.append(number, name, state);
      button.addEventListener("click", () => {
        levelSelectButton.setAttribute("aria-expanded", "false");
        menuLevels.hidden = true;
        loadLevel(index);
        showGameScreen();
      });
      menuLevels.append(button);
    });
  }

  function renderCampaign() {
    levelList.replaceChildren();
    LEVELS.forEach((level, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = `level-button${index === currentLevel ? " is-current" : ""}${completed.has(index) ? " is-complete" : ""}`;
      button.disabled = !unlockedLevels.has(index);
      button.setAttribute("aria-current", index === currentLevel ? "step" : "false");
      const number = document.createElement("span");
      number.className = "level-number";
      number.textContent = String(index + 1).padStart(2, "0");
      const name = document.createElement("span");
      name.className = "level-name";
      name.textContent = level.name;
      const mark = document.createElement("span");
      mark.className = "level-mark";
      mark.setAttribute("aria-hidden", "true");
      mark.textContent = completed.has(index) ? "✓" : "";
      button.append(number, name, mark);
      button.addEventListener("click", () => loadLevel(index));
      levelList.append(button);
    });
    campaignProgress.textContent = `${completed.size} / ${LEVELS.length} RESTORED`;
    hudCampaignTrack.setAttribute("aria-valuemax", String(LEVELS.length));
    hudCampaignTrack.setAttribute("aria-valuenow", String(completed.size));
    hudCampaignTrack.setAttribute("aria-valuetext", `${completed.size} of ${LEVELS.length} chambers restored`);
    hudCampaignFill.style.width = `${(completed.size / LEVELS.length) * 100}%`;
    renderMenuLevels();
  }

  function formatTime(value) {
    const minutes = Math.floor(value / 60).toString().padStart(2, "0");
    const remaining = (value % 60).toString().padStart(2, "0");
    return `${minutes}:${remaining}`;
  }

  function updateStats() {
    moveCount.textContent = String(moves).padStart(2, "0");
    elapsedTime.textContent = formatTime(seconds);
  }

  function startTimer() {
    window.clearInterval(timer);
    timer = null;
    if (gameScreen.hidden || isPaused || gameOver || completed.has(currentLevel)) return;
    timer = window.setInterval(() => {
      if (completed.has(currentLevel) || isPaused || gameOver || gameScreen.hidden) return;
      seconds += 1;
      const slips = advanceMainspringCoils();
      const connected = connectedCells();
      const hearthsFed = connectedHearthCount(connected);
      const allHearthsReached = hearthsFed === targetCells().length;
      const wasHolding = holdStartedAt !== null;
      if (independentHearthTemperatures()) {
        hearthTemperatures = hearthTemperatures.map((currentTemperature, index) => {
          const [row, col] = targetCells()[index];
          return connected.has(key(row, col))
            ? Math.min(MAX_TEMPERATURE, currentTemperature + HEATING_RATE)
            : Math.max(AMBIENT_TEMPERATURE, currentTemperature - COOLING_RATE);
        });
        temperature = Math.min(...hearthTemperatures);
      } else {
        temperature = allHearthsReached
          ? Math.min(MAX_TEMPERATURE, temperature + HEATING_RATE)
          : Math.max(AMBIENT_TEMPERATURE, temperature - COOLING_RATE);
        hearthTemperatures = targetCells().map(() => temperature);
      }
      const failedHearthIndex = advanceHearthFailureTimers();
      const holdDuration = requiredHoldSeconds();
      updateFinalStage(hearthsFed);
      const canHold = holdRequirementsMet(hearthsFed);
      refreshHoldProgress(canHold);
      updateStats();
      updateTemperature(hearthsFed, connected);
      updateStatus(hearthsFed);
      updateMainspringStatus();
      if (slips.length) {
        const focusedGear = document.activeElement.classList.contains("gear-button")
          ? {
            row: Number(document.activeElement.dataset.row),
            col: Number(document.activeElement.dataset.col),
          }
          : null;
        renderBoard();
        if (focusedGear) {
          const nextFocus = board.querySelector(`[data-row="${focusedGear.row}"][data-col="${focusedGear.col}"]`);
          if (nextFocus) nextFocus.focus();
        }
      }
      if (failedHearthIndex >= 0) {
        loseLevel(failedHearthIndex);
        return;
      }
      if (canHold) {
        if (holdDuration && !wasHolding) {
          gameMessage.textContent = LEVELS[currentLevel].holdWithoutPressure
            ? `Both hearths are in range. Keep them there for ${holdDuration} seconds; pulse each bellows as needed.`
            : independentHearthTemperatures()
              ? `Every hearth is at target. Maintain both pressure routes for ${holdDuration} seconds.`
            : `Target reached. Maintain steady airflow for ${holdDuration} seconds.`;
          gameMessage.className = "message is-interaction";
        }
        if (holdDuration ? holdSeconds >= holdDuration : true) completeLevel();
      }
      if (slips.length && !completed.has(currentLevel)) {
        gameMessage.textContent = slips.map((slip) => (
          `Coil ${slip.index + 1} slipped the ${slip.gearLabel} at row ${slip.row + 1}, column ${slip.col + 1} ${slip.direction}; its linked train shifted. Re-align the route.`
        )).join(" ");
        gameMessage.className = "message is-interaction";
      }
    }, 1000);
  }

  function loadLevel(index) {
    const level = LEVELS[index];
    if (!Number.isInteger(index) || !level) throw new Error(`Cannot load unknown chamber ${index}.`);
    validateLevelLayout(level);
    if (gameStateDialog.open) gameStateDialog.close();
    currentLevel = index;
    isPaused = false;
    gameOver = false;
    lostHearthIndex = -1;
    pauseButton.disabled = completed.has(index);
    pauseButton.setAttribute("aria-pressed", "false");
    bladderActive = completed.has(index);
    selectedGear = null;
    hearthTemperatures = targetCells().map((_, targetIndex) => (
      completed.has(index) ? hearthTemperatureRange(targetIndex).min : AMBIENT_TEMPERATURE
    ));
    warmedHearths = targetCells().map(() => false);
    hearthFailureSeconds = targetCells().map(() => 0);
    temperature = Math.min(...hearthTemperatures);
    holdSeconds = completed.has(index) ? requiredHoldSeconds() : 0;
    holdStartedAt = null;
    pieces = LEVELS[index].pieces.map((piece) => ({
      ...piece,
      rotation: completed.has(index) ? piece.solution : piece.rotation,
    }));
    mainspringStates = mainspringCoils().map((coil) => ({
      pathIndex: completed.has(index) ? coil.path.length - 1 : 0,
      secondsUntilSlip: completed.has(index) ? 0 : coil.intervalSeconds,
      slipped: completed.has(index),
      slippedAt: completed.has(index) ? coil.path[0] : null,
      moving: false,
    }));
    bellowsStates = sourceCells().map(() => completed.has(index));
    bellowsUsed = sourceCells().map(() => completed.has(index));
    finalRoutesEstablished = completed.has(index);
    moves = 0;
    seconds = 0;
    chamberIndex.textContent = String(index + 1).padStart(2, "0");
    chamberName.textContent = LEVELS[index].name;
    hudLevelCounter.textContent = `${String(index + 1).padStart(2, "0")} / ${String(LEVELS.length).padStart(2, "0")}`;
    boardDestinations.textContent = targetCells().length > 1 ? "HEARTHS" : "HEARTH";
    legendDestinations.textContent = targetCells().length > 1 ? "HEARTHS" : "HEARTH";
    temperatureLabel.textContent = independentHearthTemperatures()
      ? "COOLEST HEARTH TEMP"
      : targetCells().length > 1 ? "LINKED HEARTH TEMPERATURE" : "HEARTH TEMPERATURE";
    const lowestTarget = Math.min(...targetCells().map((_, targetIndex) => hearthTemperatureRange(targetIndex).min));
    temperatureTarget.style.left = `${((lowestTarget - AMBIENT_TEMPERATURE) / (MAX_TEMPERATURE - AMBIENT_TEMPERATURE)) * 100}%`;
    temperatureTargetLabel.textContent = LEVELS[index].hearthTemperatureRanges
      ? "SEE INDIVIDUAL SAFE RANGES"
      : independentHearthTemperatures()
        ? "SEE INDIVIDUAL TARGETS"
      : `${HEARTH_TEMPERATURE_TARGET}°C TO RESTORE`;
    const temperatureDescription = independentHearthTemperatures()
      ? "Coolest hearth temperature"
      : targetCells().length > 1 ? "Linked hearth temperature" : "Hearth temperature";
    temperaturePanel.setAttribute("aria-label", temperatureDescription);
    temperatureMeter.setAttribute("aria-label", temperatureDescription);
    introCopy.textContent = LEVELS[index].intro || DEFAULT_INTRO;
    objectiveCopy.textContent = LEVELS[index].objective
      || `Activate the air bladder, align the ports to feed the hearth, then keep airflow steady until it reaches ${HEARTH_TEMPERATURE_TARGET}°C.`;
    gameMessage.textContent = completed.has(index)
      ? LEVELS[index].completionMessage
        || (LEVELS[index].holdDurationSeconds
          ? `SUCCESS! The hearth held at ${HEARTH_TEMPERATURE_TARGET}°C for ${LEVELS[index].holdDurationSeconds} seconds. Level complete.`
          : "This hearth is restored.")
      : LEVELS[index].holdDurationSeconds
        ? LEVELS[index].startMessage
          || `Activate the bladder, align the pressure routes, and maintain ${requiredTemperatureSummary()} for ${LEVELS[index].holdDurationSeconds} seconds.`
        : LEVELS[index].startMessage
          || `Activate the air bladder, route pressure to the hearth, and keep it flowing until ${HEARTH_TEMPERATURE_TARGET}°C.`;
    gameMessage.className = "message";
    gameScreen.classList.toggle("is-level-complete", completed.has(index));
    gameScreen.classList.remove("is-level-lost");
    nextButton.hidden = !completed.has(index) || index === LEVELS.length - 1;
    updateStats();
    renderCampaign();
    renderBellowsControls();
    renderBoard();
    if (gameScreen.hidden) {
      window.clearInterval(timer);
      timer = null;
    } else {
      if (!completed.has(index)) startFurnaceAmbience();
      startTimer();
      if (completed.has(index)) openGameStateDialog("won");
    }
  }

  function resetLevel() {
    completed.delete(currentLevel);
    loadLevel(currentLevel);
    gameMessage.textContent = "Chamber reset. Air pressure released; reactivate the bladder to begin again.";
    gameMessage.className = "message is-interaction";
  }

  function showHint() {
    if (completed.has(currentLevel)) {
      gameMessage.textContent = "This chamber is already restored.";
      gameMessage.className = "message";
      return;
    }

    const piece = pieces.find((candidate) => {
      if (!candidate.path) return false;
      if (candidate.type === "straight") return candidate.rotation % 2 !== candidate.solution % 2;
      return candidate.rotation !== candidate.solution;
    });

    if (!piece) {
      const hearthsFed = connectedHearthCount(connectedCells());
      const allHearthsReached = hearthsFed === targetCells().length;
      const destinationLabel = targetCells().length === 1 ? "hearth" : `${targetCells().length} hearths`;
      gameMessage.textContent = allHearthsReached
        ? requiredHoldSeconds() && everyHearthAtTarget()
          ? `${independentHearthTemperatures() ? "Every hearth has met its target" : "Target reached"}: ${holdSeconds.toFixed(1)} of ${requiredHoldSeconds()} seconds held. Keep pressure steady.`
          : `Airflow is reaching the ${destinationLabel} at ${Math.round(temperature)}°C. Keep pressure steady until ${requiredTemperatureSummary()}.`
        : hearthsFed > 0
          ? `Pressure reaches ${hearthsFed} of ${targetCells().length} hearths; align the remaining branch.`
        : bladderActive
          ? "Gears are aligned, but pressure is not reaching the hearth. Check the connected path."
          : "Gears are aligned. Activate the air bladder to test the pressure path.";
      gameMessage.className = "message is-hint";
      return;
    }

    const clockwise = (piece.solution - piece.rotation + 4) % 4;
    const direction = clockwise <= 2 ? "clockwise" : "counterclockwise";
    const label = piece.type === "straight" ? "straight gear" : `${piece.type} gear`;
    gameMessage.textContent = `Try the ${label} at row ${piece.row + 1}, column ${piece.col + 1}; turn it ${direction}.`;
    gameMessage.className = "message is-hint";
  }

  function transitionScreen(update) {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (typeof document.startViewTransition !== "function" || reducedMotion) {
      update();
      return;
    }
    document.startViewTransition(update);
  }

  function showGameScreen() {
    transitionScreen(() => {
      menuLevels.hidden = true;
      levelSelectButton.setAttribute("aria-expanded", "false");
      mainMenu.hidden = true;
      gameScreen.hidden = false;
      if (!gameOver) startFurnaceAmbience();
      updateStatus(connectedHearthCount(connectedCells()));
      startTimer();
      if (gameOver) openGameStateDialog("lost");
      else if (completed.has(currentLevel)) openGameStateDialog("won");
      menuReturnButton.focus();
    });
  }

  function showMainMenu() {
    transitionScreen(() => {
      window.clearInterval(timer);
      timer = null;
      stopFurnaceAmbience();
      if (gameStateDialog.open) gameStateDialog.close();
      isPaused = false;
      pauseButton.setAttribute("aria-pressed", "false");
      if (!completed.has(currentLevel)) {
        holdStartedAt = null;
        holdSeconds = 0;
      }
      updateHoldProgress();
      updateStatus(connectedHearthCount(connectedCells()));
      gameScreen.hidden = true;
      mainMenu.hidden = false;
      startButton.focus();
    });
  }

  function showStory() {
    storyDialog.showModal();
  }

  function enterForge() {
    introductionSeen = true;
    storyDialog.close();
    showGameScreen();
  }

  resetButton.addEventListener("click", resetLevel);
  hintButton.addEventListener("click", showHint);
  bladderButton.addEventListener("click", toggleBladder);
  nextButton.addEventListener("click", () => {
    if (completed.has(currentLevel) && currentLevel < LEVELS.length - 1) loadLevel(currentLevel + 1);
  });
  pauseButton.addEventListener("click", pauseGame);
  resumeButton.addEventListener("click", resumeGame);
  restartChamberButton.addEventListener("click", () => {
    resetLevel();
    pauseButton.focus();
  });
  nextChamberButton.addEventListener("click", () => {
    if (!completed.has(currentLevel) || currentLevel >= LEVELS.length - 1) return;
    loadLevel(currentLevel + 1);
    pauseButton.focus();
  });
  stateMenuButton.addEventListener("click", showMainMenu);
  gameStateDialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    if (isPaused) resumeGame();
  });
  startButton.addEventListener("click", () => {
    if (introductionSeen) showGameScreen();
    else showStory();
  });
  menuReturnButton.addEventListener("click", showMainMenu);
  homeButton.addEventListener("click", (event) => {
    event.preventDefault();
    showMainMenu();
  });
  levelSelectButton.addEventListener("click", () => {
    const expanded = levelSelectButton.getAttribute("aria-expanded") === "true";
    levelSelectButton.setAttribute("aria-expanded", String(!expanded));
    menuLevels.hidden = expanded;
  });
  soundButton.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    soundButton.setAttribute("aria-pressed", String(soundEnabled));
    soundLabel.textContent = soundEnabled ? "Sound on" : "Sound off";
    if (soundEnabled) {
      playTone(440, 0.12);
      startFurnaceAmbience();
    } else {
      stopFurnaceAmbience();
    }
  });
  document.addEventListener("click", (event) => {
    if (!soundEnabled || !(event.target instanceof Element)) return;
    const button = event.target.closest("button");
    if (!button || button.disabled || button === soundButton || button.id === "bladder-button"
      || button.classList.contains("gear-button") || button.classList.contains("bellows-toggle")) return;
    playMechanicalClick();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopFurnaceAmbience();
    else startFurnaceAmbience();
  });
  storyButton.addEventListener("click", showStory);
  storyClose.addEventListener("click", () => storyDialog.close());
  storyEnter.addEventListener("click", enterForge);
  storyDialog.addEventListener("click", (event) => {
    if (event.target === storyDialog) storyDialog.close();
  });
  instructionsButton.addEventListener("click", () => instructionsDialog.showModal());
  gameInstructionsButton.addEventListener("click", () => instructionsDialog.showModal());
  instructionsClose.addEventListener("click", () => instructionsDialog.close());
  instructionsDone.addEventListener("click", () => instructionsDialog.close());
  instructionsDialog.addEventListener("click", (event) => {
    if (event.target === instructionsDialog) instructionsDialog.close();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    const active = document.activeElement;
    if (!active || !active.classList.contains("gear-button")) return;
    event.preventDefault();
    const rowCol = active.getAttribute("aria-label").match(/row (\d+), column (\d+)/);
    if (!rowCol) return;
    const piece = pieceAt(Number(rowCol[1]) - 1, Number(rowCol[2]) - 1);
    if (piece) rotatePiece(piece, event.key === "ArrowRight" ? 1 : -1);
  });

  LEVELS.forEach(validateLevelLayout);
  loadLevel(0);
})();
