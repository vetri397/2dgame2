(() => {
  "use strict";

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  const ui = {
    levelChip: document.getElementById("levelChip"),
    distance: document.getElementById("distanceReadout"),
    hudDistance: document.getElementById("hudDistanceReadout"),
    hudTarget: document.getElementById("hudTargetReadout"),
    score: document.getElementById("scoreReadout"),
    streak: document.getElementById("streakReadout"),
    timer: document.getElementById("timerReadout"),
    speed: document.getElementById("speedReadout"),
    lives: document.getElementById("livesReadout"),
    balance: document.getElementById("balanceFill"),
    balanceLabel: document.getElementById("balanceLabel"),
    balancePercent: document.getElementById("balancePercent"),
    progress: document.getElementById("progressFill"),
    targetMarker1: document.getElementById("targetMarker1"),
    targetMarker2: document.getElementById("targetMarker2"),
    objectivesHud: document.getElementById("objectivesHud"),
    objectiveCards: [
      {
        card: document.getElementById("objectiveCard1"),
        req: document.getElementById("objective1Req"),
        title: document.getElementById("objective1Title"),
        status: document.getElementById("objective1Status"),
        fill: document.getElementById("objective1Fill")
      },
      {
        card: document.getElementById("objectiveCard2"),
        req: document.getElementById("objective2Req"),
        title: document.getElementById("objective2Title"),
        status: document.getElementById("objective2Status"),
        fill: document.getElementById("objective2Fill")
      }
    ],
    tutorialTip: document.getElementById("tutorialTip"),
    tutorialBadge: document.getElementById("tutorialBadge"),
    tutorialInstruction: document.getElementById("tutorialInstruction"),
    levelList: document.getElementById("levelList"),
    playButton: document.getElementById("playButton"),
    playLabel: document.getElementById("playButtonLabel"),
    buttonHint: document.getElementById("buttonHint"),
    soundButton: document.getElementById("soundButton"),
    mainMenu: document.getElementById("mainMenu"),
    menuModal: document.getElementById("menuModal"),
    modalKicker: document.getElementById("modalKicker"),
    modalTitle: document.getElementById("modalTitle"),
    modalBody: document.getElementById("modalBody"),
    closeMenuModal: document.getElementById("closeMenuModal"),
    menuPlayButton: document.getElementById("menuPlayButton"),
    menuLevelButton: document.getElementById("menuLevelButton"),
    menuHowToButton: document.getElementById("menuHowToButton"),
    menuSoundButton: document.getElementById("menuSoundButton"),
    resultOverlay: document.getElementById("resultOverlay"),
    resultCard: document.getElementById("resultCard"),
    resultKicker: document.getElementById("resultKicker"),
    resultRating: document.getElementById("resultRating"),
    resultRatingLabel: document.getElementById("resultRatingLabel"),
    resultTitle: document.getElementById("resultTitle"),
    resultSubtitle: document.getElementById("resultSubtitle"),
    resultScore: document.getElementById("resultScore"),
    resultDistance: document.getElementById("resultDistance"),
    resultPerformance: document.getElementById("resultPerformance"),
    resultMeta: document.getElementById("resultMeta"),
    resultRetryButton: document.getElementById("resultRetryButton"),
    resultMenuButton: document.getElementById("resultMenuButton"),
    resultNextButton: document.getElementById("resultNextButton")
  };

  const WIDTH = canvas.width;
  const HEIGHT = canvas.height;
  const ROAD_TOP = 305;
  const ROAD_BOTTOM = 510;
  const WORLD_SPEED_TO_KMH = 0.36;
  const TRACK_MIN_X = 100;
  const TRACK_MAX_X = WIDTH - 100;
  const PLAYER_COLLISION_HALF_WIDTH = 29;
  const PLAYER_COLLISION_HALF_DEPTH = 14;
  const levels = [
    { name: "Skate Starter", difficulty: "Easy", speed: 210, target: 4800, time: 65, gap: [1000, 1300], balance: 0.72 },
    { name: "Obstacle Run", difficulty: "Easy to Medium", speed: 250, target: 6100, time: 45, gap: [520, 700], balance: 0.95 },
    { name: "Speed Rush", difficulty: "Medium", speed: 320, target: 6800, time: 43, gap: [460, 630], balance: 1.3 },
    { name: "Hazard Zone", difficulty: "Hard", speed: 360, target: 7400, time: 41, gap: [410, 570], balance: 1.5 },
    { name: "Ultimate Skate Challenge", difficulty: "Very Hard", championship: true, speed: 460, target: 9600, time: 36, gap: [340, 480], balance: 2.15 }
  ];
  const obstacleSpecs = {
    cone: { width: 28, depth: 22, height: 27, damage: 14, severity: 1, jumpable: true },
    box: { width: 42, depth: 34, height: 39, damage: 22, severity: 2, jumpable: true },
    barrier: { width: 66, depth: 32, height: 36, damage: 28, severity: 3, jumpable: true },
    ramp: { width: 72, depth: 56, height: 22, damage: 0, severity: 0, jumpable: true },
    roadblock: { width: 62, depth: 44, height: 54, damage: 40, severity: 4, jumpable: false }
  };
  const obstacleWeights = [
    [34, 24, 18, 18, 6],
    [28, 23, 20, 17, 12],
    [23, 22, 20, 16, 19],
    [19, 22, 21, 15, 23],
    [16, 21, 22, 15, 26]
  ];
  const obstacleKinds = ["cone", "box", "barrier", "ramp", "roadblock"];
  const starterObstacles = [
    { distance: 1250, x: 245, kind: "cone" },
    { distance: 2450, x: 520, kind: "cone" },
    { distance: 3550, x: 430, kind: "box" },
    { distance: 4350, x: 630, kind: "ramp" }
  ];
  const obstacleRunObstacles = [
    { distance: 1000, x: 300, kind: "cone" },
    { distance: 1570, x: 570, kind: "box" },
    { distance: 1790, x: 570, kind: "cone" },
    { distance: 2520, x: 380, kind: "barrier" },
    { distance: 2520, x: 660, kind: "cone" },
    { distance: 3340, x: 520, kind: "box" },
    { distance: 3560, x: 520, kind: "barrier" },
    { distance: 4340, x: 340, kind: "cone" },
    { distance: 4340, x: 635, kind: "box" },
    { distance: 5050, x: 475, kind: "box" },
    { distance: 5270, x: 475, kind: "barrier" },
    { distance: 5840, x: 300, kind: "cone" },
    { distance: 5840, x: 660, kind: "barrier" }
  ];
  const speedRushObstacles = [
    { distance: 900, x: 320, kind: "cone" },
    { distance: 1240, x: 650, kind: "box" },
    { distance: 1660, x: 465, kind: "barrier" },
    { distance: 1920, x: 465, kind: "cone" },
    { distance: 2500, x: 300, kind: "box" },
    { distance: 2500, x: 660, kind: "barrier" },
    { distance: 2860, x: 500, kind: "cone" },
    { distance: 3120, x: 500, kind: "barrier" },
    { distance: 3700, x: 500, kind: "barrier" },
    { distance: 3980, x: 500, kind: "box" },
    { distance: 4580, x: 300, kind: "cone" },
    { distance: 4580, x: 660, kind: "box" },
    { distance: 5000, x: 480, kind: "barrier" },
    { distance: 5280, x: 480, kind: "box" },
    { distance: 5560, x: 480, kind: "barrier" },
    { distance: 6250, x: 300, kind: "cone" },
    { distance: 6250, x: 660, kind: "barrier" }
  ];
  const speedRushBoostSections = [
    { start: 1450, end: 2150 },
    { start: 3450, end: 4150 },
    { start: 4900, end: 5700 }
  ];
  const narrowTrackSections = [
    { start: 2450, end: 3500 },
    { start: 4850, end: 6200 }
  ];
  const hazardZoneObstacles = [
    { distance: 1050, x: 470, kind: "barrier", motion: "sweep", amplitude: 170, period: 3.1, warningDuration: 0.72 },
    { distance: 1500, x: 450, kind: "barrier", motion: "sweep", amplitude: 160, period: 2.9, warningDuration: 0.68 },
    { distance: 1900, x: 480, kind: "barrier", motion: "swing", amplitude: 155, period: 2.8, warningDuration: 0.7 },
    { distance: 2800, x: 360, kind: "box", motion: "slide", amplitude: 180, period: 3.4, warningDuration: 0.75, direction: 1 },
    { distance: 3200, x: 610, kind: "box", motion: "slide", amplitude: 160, period: 3.1, warningDuration: 0.7, direction: -1 },
    { distance: 3650, x: 500, kind: "roadblock", motion: "patrol", amplitude: 240, period: 3.0, warningDuration: 0.8 },
    { distance: 4450, x: 480, kind: "barrier", motion: "sweep", amplitude: 190, period: 2.7, warningDuration: 0.68 },
    { distance: 4950, x: 500, kind: "barrier", motion: "sweep", amplitude: 190, period: 3.0, warningDuration: 0.72 },
    { distance: 5350, x: 500, kind: "barrier", motion: "swing", amplitude: 175, period: 2.9, warningDuration: 0.72 },
    { distance: 6050, x: 390, kind: "box", motion: "slide", amplitude: 145, period: 3.2, warningDuration: 0.75, direction: -1 },
    { distance: 6800, x: 500, kind: "roadblock", motion: "patrol", amplitude: 230, period: 2.8, warningDuration: 0.75 }
  ];
  const ultimateBoostSections = [
    { start: 1100, end: 1850 },
    { start: 4050, end: 5000 },
    { start: 7500, end: 8800 }
  ];
  const ultimateNarrowSections = [
    { start: 1850, end: 3650, inset: 145 },
    { start: 5150, end: 7150, inset: 160 },
    { start: 8000, end: 9300, inset: 140 }
  ];
  const ultimateTargetZones = [
    {
      id: 1,
      shortLabel: "TARGET 01",
      name: "NORTH APEX",
      laneHint: "LEFT",
      start: 2450,
      end: 3400,
      xMin: 265,
      xMax: 445,
      minBalance: 60,
      requiredHold: 0.42,
      color: "#65e8dc"
    },
    {
      id: 2,
      shortLabel: "TARGET 02",
      name: "SOUTH CHICANE",
      laneHint: "RIGHT",
      start: 5850,
      end: 6800,
      xMin: 505,
      xMax: 685,
      minBalance: 65,
      requiredHold: 0.42,
      color: "#ffd45c"
    }
  ];
  const ultimateChallengeObstacles = [
    { distance: 820, x: 340, kind: "cone" },
    { distance: 820, x: 620, kind: "box" },
    { distance: 1220, x: 480, kind: "barrier" },
    { distance: 1550, x: 480, kind: "cone" },
    { distance: 1680, x: 320, kind: "ramp" },
    { distance: 2050, x: 565, kind: "roadblock" },
    { distance: 2320, x: 360, kind: "barrier" },
    { distance: 2780, x: 355, kind: "cone" },
    { distance: 3150, x: 585, kind: "box" },
    { distance: 3500, x: 480, kind: "barrier", motion: "sweep", amplitude: 140, period: 2.3, warningDuration: 0.55 },
    { distance: 3950, x: 480, kind: "ramp" },
    { distance: 4150, x: 480, kind: "barrier" },
    { distance: 4420, x: 330, kind: "box" },
    { distance: 4420, x: 630, kind: "box" },
    { distance: 4680, x: 480, kind: "roadblock", motion: "patrol", amplitude: 210, period: 2.4, warningDuration: 0.6 },
    { distance: 5020, x: 420, kind: "cone" },
    { distance: 5280, x: 420, kind: "barrier" },
    { distance: 5520, x: 480, kind: "barrier", motion: "swing", amplitude: 135, period: 2.2, warningDuration: 0.55 },
    { distance: 5760, x: 355, kind: "roadblock" },
    { distance: 6080, x: 595, kind: "cone" },
    { distance: 6420, x: 595, kind: "box" },
    { distance: 6780, x: 400, kind: "box", motion: "slide", amplitude: 120, period: 2.5, warningDuration: 0.6, direction: 1 },
    { distance: 7080, x: 480, kind: "barrier" },
    { distance: 7420, x: 480, kind: "ramp" },
    { distance: 7620, x: 480, kind: "barrier" },
    { distance: 7920, x: 480, kind: "barrier", motion: "sweep", amplitude: 150, period: 2.1, warningDuration: 0.52 },
    { distance: 8280, x: 370, kind: "cone" },
    { distance: 8280, x: 590, kind: "cone" },
    { distance: 8560, x: 480, kind: "barrier" },
    { distance: 8840, x: 480, kind: "box" },
    { distance: 9120, x: 480, kind: "roadblock", motion: "patrol", amplitude: 145, period: 2.2, warningDuration: 0.55 }
  ];
  const ultimateChallengePickups = [
    { distance: 1050, x: 480 },
    { distance: 1780, x: 340 },
    { distance: 2220, x: 355 },
    { distance: 3780, x: 480 },
    { distance: 4900, x: 560 },
    { distance: 5620, x: 595 },
    { distance: 7260, x: 480 },
    { distance: 8120, x: 480 },
    { distance: 8700, x: 480 }
  ];
  const keys = new Set();
  let audioContext = null;
  let audioBus = null;
  let rollingSource = null;
  let rollingFilter = null;
  let rollingGain = null;
  let rollingGainTarget = 0;
  let rollingFilterTarget = 260;
  const soundEventTimes = Object.create(null);
  const soundCooldowns = { collision: 0.14, balanceWarning: 1.2, speedBoost: 1.2 };
  const PROGRESS_STORAGE_KEY = "skate-sprint-progress-v1";

  function loadProgress() {
    const emptyProgress = {
      completedLevels: new Set(),
      bestScores: Array(levels.length).fill(0)
    };
    try {
      const saved = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
      if (!saved) return emptyProgress;
      const progress = JSON.parse(saved);
      if (!progress || typeof progress !== "object") return emptyProgress;
      return {
        completedLevels: new Set(
          Array.isArray(progress.completedLevels)
            ? progress.completedLevels.filter(index => Number.isInteger(index) && index >= 0 && index < levels.length)
            : []
        ),
        bestScores: levels.map((_, index) => {
          const score = Array.isArray(progress.bestScores) ? progress.bestScores[index] : 0;
          return Number.isFinite(score) ? Math.max(0, Math.floor(score)) : 0;
        })
      };
    } catch (error) {
      console.warn("Skate Sprint progression could not be loaded:", error);
      return emptyProgress;
    }
  }

  const savedProgress = loadProgress();
  const state = {
    mode: "ready",
    level: 0,
    distance: 0,
    score: 0,
    levelStartScore: 0,
    speed: 0,
    timeLeft: levels[0].time,
    lives: 3,
    balance: 100,
    playerX: 245,
    playerVelocityX: 0,
    jumpTime: 0,
    jumpDuration: 0.68,
    lean: 0,
    steerInput: 0,
    bodyLean: 0,
    crouching: false,
    playerAnimation: "skating",
    playerAnimationTimer: 0,
    playerAnimationDuration: 0,
    fallDirection: 1,
    speedBoostActive: false,
    dustParticles: [],
    motionTrails: [],
    dustEmitTimer: 0,
    trailEmitTimer: 0,
    collisionKick: 0,
    hitFlash: 0,
    screenShake: 0,
    impactEffects: [],
    victoryParticles: [],
    obstacles: [],
    courseObstacleIndex: 0,
    pickups: [],
    coursePickupIndex: 0,
    targetObjectives: [],
    finishFailed: false,
    loseReason: null,
    lastClearBonus: 0,
    lastTimeBonus: 0,
    avoidStreak: 0,
    bestAvoidStreak: 0,
    successfulJumps: 0,
    clearedObstacleThisJump: false,
    scoreBreakdown: null,
    nextSpawn: 440,
    sceneryOffset: 0,
    elapsed: 0,
    invulnerable: 0,
    combo: 1,
    muted: true,
    soundVolume: 0.8,
    completedLevels: savedProgress.completedLevels,
    bestScores: savedProgress.bestScores,
    lastFrame: 0
  };
  let modalTrigger = null;

  function currentLevel() {
    return levels[state.level];
  }

  function isLevelUnlocked(index) {
    return index === 0 || state.completedLevels.has(index - 1);
  }

  function saveProgress() {
    try {
      window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify({
        completedLevels: Array.from(state.completedLevels).sort((a, b) => a - b),
        bestScores: state.bestScores
      }));
    } catch (error) {
      console.warn("Skate Sprint progression could not be saved:", error);
    }
  }

  function recordBestScore() {
    const levelScore = Math.max(0, Math.floor(state.score - state.levelStartScore));
    if (levelScore <= state.bestScores[state.level]) return false;
    state.bestScores[state.level] = levelScore;
    return true;
  }

  function bothTargetsAchieved() {
    return state.level !== 4 || state.targetObjectives.every(objective => objective.achieved);
  }

  function getMinFinishBalance() {
    return state.level === 4 ? 45 : 35;
  }

  function calculatePerformanceRating() {
    const level = currentLevel();
    if (state.mode === "gameover") {
      const progress = Math.max(0, Math.min(1, state.distance / level.target));
      if (progress >= 0.75) return { grade: "B-", label: "SO CLOSE" };
      if (progress >= 0.45) return { grade: "C", label: "GOOD EFFORT" };
      return { grade: "D", label: "WIPEOUT" };
    }
    const timeRatio = Math.min(1, Math.max(0, state.timeLeft / level.time));
    const timeScore = Math.min(35, timeRatio * 55);
    const balanceScore = (Math.max(0, Math.min(100, state.balance)) / 100) * 30;
    const livesScore = (Math.max(0, Math.min(3, state.lives)) / 3) * 25;
    const streakScore = Math.min(10, state.bestAvoidStreak * 1.5);
    const total = timeScore + balanceScore + livesScore + streakScore;
    if (total >= 85) return { grade: "S", label: "LEGENDARY" };
    if (total >= 70) return { grade: "A", label: "PRO FLOW" };
    if (total >= 52) return { grade: "B", label: "SOLID RUN" };
    return { grade: "C", label: "CLEAN CLEAR" };
  }

  function getTrackBounds(distance = state.distance) {
    if (state.level === 2) return { min: 180, max: WIDTH - 180 };
    if (state.level === 3) {
      let narrowing = 0;
      for (const section of narrowTrackSections) {
        const approach = Math.max(0, Math.min(1, (distance - (section.start - 450)) / 450));
        const exit = Math.max(0, Math.min(1, (section.end + 450 - distance) / 450));
        narrowing = Math.max(narrowing, Math.min(approach, exit));
      }
      const inset = narrowing * 140;
      return { min: TRACK_MIN_X + inset, max: TRACK_MAX_X - inset };
    }
    if (state.level === 4) {
      let inset = 0;
      for (const section of ultimateNarrowSections) {
        const approach = Math.max(0, Math.min(1, (distance - (section.start - 450)) / 450));
        const exit = Math.max(0, Math.min(1, (section.end + 450 - distance) / 450));
        inset = Math.max(inset, Math.min(approach, exit) * section.inset);
      }
      return { min: TRACK_MIN_X + inset, max: TRACK_MAX_X - inset };
    }
    return { min: TRACK_MIN_X, max: TRACK_MAX_X };
  }

  function activeSpeedRushSection(distance = state.distance) {
    if (state.level === 2) {
      return speedRushBoostSections.find(section => distance >= section.start && distance < section.end) || null;
    }
    if (state.level === 4) {
      return ultimateBoostSections.find(section => distance >= section.start && distance < section.end) || null;
    }
    return null;
  }

  function ultimateChallengeInstruction() {
    const activeObjective = state.targetObjectives.find(
      objective => !objective.achieved && state.distance >= objective.start && state.distance <= objective.end
    );
    if (activeObjective) {
      if (activeObjective.inZone && !activeObjective.balanceOk) {
        return `BALANCE LOW FOR ${activeObjective.shortLabel}: Straighten up to ${activeObjective.minBalance}% balance inside the zone!`;
      }
      if (activeObjective.inZone) {
        return `LOCKING ${activeObjective.shortLabel}: Hold steady at ${activeObjective.minBalance}%+ balance!`;
      }
      return `${activeObjective.shortLabel} ACTIVE: Move to the ${activeObjective.laneHint} zone with ${activeObjective.minBalance}%+ balance!`;
    }

    if (state.distance >= currentLevel().target - 950) {
      return bothTargetsAchieved()
        ? "CHAMPIONSHIP FINISH AHEAD: Both targets locked! Hold your line to claim the crown!"
        : "FINISH LOCKED: Both target zones must be achieved before crossing the finish!";
    }

    const upcomingObjective = state.targetObjectives.find(
      objective => !objective.achieved && state.distance < objective.start && objective.start - state.distance <= 650
    );
    if (upcomingObjective) {
      return `${upcomingObjective.shortLabel} AHEAD (${Math.floor(upcomingObjective.start / 10)}m): Align ${upcomingObjective.laneHint} and keep balance ≥ ${upcomingObjective.minBalance}%.`;
    }

    if (ultimateNarrowSections.some(section =>
      state.distance >= section.start - 400 && state.distance < section.end + 250
    )) {
      return "NARROW CHAMPIONSHIP TRACK: Tight rails, fast jumps, and moving hazards ahead!";
    }

    if (activeSpeedRushSection()) {
      return "CHAMPIONSHIP RUSH: Stay upright and balanced (>35%) for +10% overdrive speed!";
    }

    return "ULTIMATE CHALLENGE: Achieve both target zones with high balance, dodge hazards, and finish!";
  }

  function speedRushInstruction() {
    const activeSection = activeSpeedRushSection();
    if (activeSection) {
      const sectionNumber = speedRushBoostSections.indexOf(activeSection) + 1;
      return `RUSH ZONE ${sectionNumber}: Stay balanced and upright to activate the +10% speed boost.`;
    }

    const nextSection = speedRushBoostSections.find(section => state.distance < section.start);
    if (nextSection) {
      const sectionNumber = speedRushBoostSections.indexOf(nextSection) + 1;
      return `DISTANCE CHALLENGE: Rush zone ${sectionNumber} starts at ${Math.floor(nextSection.start / 10)}m. Stay on the narrow line.`;
    }

    return `FINAL SPRINT: Reach ${Math.floor(currentLevel().target / 10)}m. Land centered and hold your balance.`;
  }

  function hazardInstruction() {
    if (narrowTrackSections.some(section =>
      state.distance >= section.start - 450 && state.distance < section.end + 450
    )) {
      return "NARROW TRACK: The lane is tightening. Center up early and use small balance corrections.";
    }

    const nextHazard = hazardZoneObstacles.find(hazard => hazard.distance >= state.distance);
    if (!nextHazard) return "FINAL SPRINT: Watch each amber warning and hold your line to the finish.";

    const guidance = {
      sweep: "MOVING BARRIER: Watch the amber flash, then jump or cross after it sweeps past.",
      swing: "SWINGING HAZARD: Read the warning pulse and pass after its arc clears.",
      slide: "SLIDING BOX: Aim for the gap and jump when the warning marker flashes.",
      patrol: "MOVING ROADBLOCK: Follow its patrol and react early to the warning."
    };
    return guidance[nextHazard.motion];
  }

  function starterInstruction() {
    if (state.distance < 700) return "STEER: Hold ← / A or → / D to find your line. Release to settle.";
    if (state.distance < 1800) return "JUMP: Press SPACE as the cone gets close. A clean landing keeps your balance.";
    if (state.distance < 3000) return "BALANCE: Use gentle corrections. Riding straight restores your balance.";
    if (state.distance < 4050) return "PRACTICE: Steer around the box or hop over it with SPACE.";
    return "RAMP & FINISH: Try SPACE on the ramp, then roll through the checkered finish.";
  }

  function createScoreBreakdown() {
    return {
      distance: 0,
      avoidance: 0,
      streakBonus: 0,
      balance: 0,
      jumps: 0,
      targets: 0,
      clear: 0,
      timeBonus: 0,
      pickups: 0
    };
  }

  function addScore(points, category) {
    if (points > 0) {
      state.score += points;
      if (category && state.scoreBreakdown && Object.prototype.hasOwnProperty.call(state.scoreBreakdown, category)) {
        state.scoreBreakdown[category] += points;
      }
    } else if (points < 0) {
      state.score = Math.max(0, state.score + points);
    }
  }

  function createTargetObjectives() {
    if (state.level !== 4) return [];
    return ultimateTargetZones.map(zone => ({
      ...zone,
      progress: 0,
      achieved: false,
      missed: false,
      inZone: false,
      balanceOk: true
    }));
  }

  function resetLevel(startingSpeed = 0) {
    const level = currentLevel();
    state.distance = 0;
    state.speed = startingSpeed;
    state.timeLeft = level.time;
    state.balance = 100;
    state.playerX = state.level === 4 ? WIDTH / 2 : 245;
    state.playerVelocityX = 0;
    state.jumpTime = 0;
    state.jumpDuration = 0.68;
    state.lean = 0;
    state.steerInput = 0;
    state.bodyLean = 0;
    state.crouching = false;
    state.playerAnimation = "skating";
    state.playerAnimationTimer = 0;
    state.playerAnimationDuration = 0;
    state.fallDirection = 1;
    state.speedBoostActive = false;
    state.dustParticles = [];
    state.motionTrails = [];
    state.dustEmitTimer = 0;
    state.trailEmitTimer = 0;
    state.collisionKick = 0;
    state.hitFlash = 0;
    state.screenShake = 0;
    state.impactEffects = [];
    state.victoryParticles = [];
    state.obstacles = [];
    state.courseObstacleIndex = 0;
    state.pickups = [];
    state.coursePickupIndex = 0;
    state.targetObjectives = createTargetObjectives();
    state.finishFailed = false;
    state.loseReason = null;
    state.lastClearBonus = 0;
    state.lastTimeBonus = 0;
    state.avoidStreak = 0;
    state.bestAvoidStreak = 0;
    state.successfulJumps = 0;
    state.clearedObstacleThisJump = false;
    state.scoreBreakdown = createScoreBreakdown();
    state.nextSpawn = 440;
    state.elapsed = 0;
    state.invulnerable = 0;
    state.combo = 1;
    updateInterface();
  }

  function beginRun() {
    if (state.mode === "victory") {
      state.level = 0;
      state.score = 0;
      state.levelStartScore = 0;
      state.lives = 3;
    } else if (state.mode === "gameover") {
      state.score = state.levelStartScore;
      state.lives = 3;
    } else if (state.mode === "ready") {
      state.levelStartScore = state.score;
      if (state.lives <= 0) state.lives = 3;
    }
    state.mode = "playing";
    resetLevel();
  }

  function pauseRun() {
    if (state.mode === "playing") {
      state.mode = "paused";
      state.speed = 0;
    } else if (state.mode === "paused") {
      state.mode = "playing";
      state.speed = 0;
    } else {
      return;
    }
    updateInterface();
  }

  function updateButton() {
    if (state.mode === "playing") {
      ui.playLabel.textContent = "IN SESSION";
      ui.buttonHint.textContent = "PRESS ESC TO PAUSE";
    } else if (state.mode === "paused") {
      ui.playLabel.textContent = "RESUME RUN";
      ui.buttonHint.textContent = "PRESS ENTER TO CONTINUE";
    } else if (state.mode === "levelComplete") {
      ui.playLabel.textContent = state.level === levels.length - 1 ? "FINISH RUN" : "NEXT LEVEL";
      ui.buttonHint.textContent = "PRESS ENTER TO KEEP ROLLING";
    } else if (state.mode === "victory") {
      ui.playLabel.textContent = "RUN IT BACK";
      ui.buttonHint.textContent = "PRESS ENTER FOR A NEW RUN";
    } else if (state.mode === "gameover") {
      ui.playLabel.textContent = "TRY AGAIN";
      ui.buttonHint.textContent = "PRESS ENTER TO RETRY";
    } else {
      ui.playLabel.textContent = "START RUN";
      ui.buttonHint.textContent = "PRESS ENTER TO ROLL";
    }
  }

  function updateInterface() {
    const level = currentLevel();
    const progress = Math.min(1, state.distance / level.target);
    const balancePercent = Math.round(Math.max(0, state.balance));
    const balanceState = state.balance > 65 ? "stable" : state.balance > 30 ? "warning" : "critical";
    const balanceStatus = balanceState === "stable" ? "STABLE" : balanceState === "warning" ? "WARNING" : "CRITICAL";
    ui.levelChip.innerHTML = `LEVEL ${String(state.level + 1).padStart(2, "0")} <span>•</span> ${level.name.toUpperCase()}`;
    const coveredMeters = Math.floor(state.distance / 10);
    const targetMeters = Math.floor(level.target / 10);
    ui.distance.textContent = `${coveredMeters} / ${targetMeters} m`;
    ui.hudDistance.textContent = String(coveredMeters);
    ui.hudTarget.textContent = `/ ${targetMeters}m`;
    ui.score.textContent = String(Math.floor(state.score)).padStart(6, "0");
    const nextStreakBonus = state.avoidStreak >= 1 ? Math.min(120, state.avoidStreak * 15) : 0;
    ui.streak.textContent = state.avoidStreak > 0
      ? `STREAK ${state.avoidStreak}x (+${nextStreakBonus})`
      : "STREAK 0x";
    ui.streak.classList.toggle("is-active", state.avoidStreak >= 2);
    ui.timer.innerHTML = `${Math.max(0, state.timeLeft).toFixed(1)}<span>s</span>`;
    ui.timer.style.color = state.timeLeft < 10 ? "#ff855e" : "";
    ui.speed.textContent = String(Math.round(state.speed * WORLD_SPEED_TO_KMH));
    ui.lives.textContent = `${"♥ ".repeat(state.lives)}${"♡ ".repeat(3 - state.lives)}`.trim();
    ui.lives.setAttribute("aria-label", `${state.lives} lives remaining`);
    ui.balance.style.width = `${balancePercent}%`;
    ui.balancePercent.textContent = `${balancePercent}%`;
    ui.balancePercent.style.color = balanceState === "stable" ? "" : balanceState === "warning" ? "#ffd45c" : "#ff5e65";
    ui.balance.classList.toggle("is-stable", balanceState === "stable");
    ui.balance.classList.toggle("is-warning", balanceState === "warning");
    ui.balance.classList.toggle("is-critical", balanceState === "critical");
    ui.balance.parentElement.setAttribute("aria-valuenow", String(balancePercent));
    ui.balance.parentElement.setAttribute("aria-valuetext", `${balancePercent}% ${balanceStatus.toLowerCase()}`);
    ui.balanceLabel.textContent = balanceStatus;
    ui.balanceLabel.style.color = balanceState === "stable" ? "#71e493" : balanceState === "warning" ? "#ffd45c" : "#ff5e65";
    ui.progress.style.width = `${progress * 100}%`;
    ui.progress.parentElement.setAttribute("aria-valuenow", String(Math.round(progress * 100)));
    updateObjectivesInterface(level);
    updateResultOverlay(level);
    const showCourseTip = state.mode === "playing" && (state.level === 0 || state.level === 2 || state.level === 3 || state.level === 4);
    ui.tutorialTip.hidden = !showCourseTip;
    if (showCourseTip) {
      const instruction = state.level === 0
        ? starterInstruction()
        : state.level === 2
          ? speedRushInstruction()
          : state.level === 3 ? hazardInstruction() : ultimateChallengeInstruction();
      const badge = state.level === 0
        ? "COACH TIP"
        : state.level === 2
          ? "RUSH CHALLENGE"
          : state.level === 3 ? "HAZARD ALERT" : "CHAMPIONSHIP";
      if (ui.tutorialBadge.textContent !== badge) {
        ui.tutorialBadge.textContent = badge;
      }
      if (ui.tutorialInstruction.textContent !== instruction) {
        ui.tutorialInstruction.textContent = instruction;
      }
    }
    Array.from(ui.levelList.children).forEach((item, index) => {
      const completed = state.completedLevels.has(index);
      item.classList.toggle("is-active", index === state.level);
      item.classList.toggle("is-complete", completed);
      const label = item.querySelector(".level-state");
      label.textContent = completed ? "CLEAR" : index === state.level ? "NOW" : isLevelUnlocked(index) ? "OPEN" : "LOCKED";
    });
    updateButton();
  }

  function updateResultOverlay(level) {
    const showResult = state.mode === "levelComplete" || state.mode === "victory" || state.mode === "gameover";
    ui.resultOverlay.hidden = !showResult;
    if (!showResult) return;

    const isVictory = state.mode === "victory";
    const isWin = state.mode === "levelComplete" || isVictory;
    const isGameOver = state.mode === "gameover";
    ui.resultCard.classList.toggle("is-championship", isVictory);
    ui.resultCard.classList.toggle("is-gameover", isGameOver);

    const rating = calculatePerformanceRating();
    const coveredMeters = Math.floor(state.distance / 10);
    const targetMeters = Math.floor(level.target / 10);
    const balancePct = Math.round(Math.max(0, state.balance));

    ui.resultRating.textContent = rating.grade;
    ui.resultRatingLabel.textContent = rating.label;
    ui.resultScore.textContent = Math.floor(state.score).toLocaleString().padStart(6, "0");
    ui.resultDistance.textContent = `${coveredMeters} / ${targetMeters} m`;
    ui.resultPerformance.textContent = `${rating.grade} · ${rating.label}`;

    if (isVictory) {
      ui.resultKicker.textContent = "CHAMPIONSHIP COMPLETE · LEVEL 05";
      ui.resultTitle.textContent = "ULTIMATE CHAMPION!";
      ui.resultSubtitle.textContent = "You conquered every hazard, nailed both target zones, and finished with steady balance.";
      ui.resultMeta.textContent = `CLEAR +${state.lastClearBonus} • TIME BONUS +${state.lastTimeBonus} • BAL ${balancePct}% • STREAK ${state.bestAvoidStreak}x`;
      ui.resultRetryButton.textContent = "↻ RETRY LV 05";
      ui.resultNextButton.textContent = "NEW TOUR (LV 01) →";
      ui.resultNextButton.disabled = false;
    } else if (state.mode === "levelComplete") {
      const nextLevel = levels[state.level + 1];
      const nextName = nextLevel ? nextLevel.name : "Championship";
      ui.resultKicker.textContent = `LEVEL ${String(state.level + 1).padStart(2, "0")} COMPLETE · ${level.name.toUpperCase()}`;
      ui.resultTitle.textContent = `${level.name.toUpperCase()} CLEARED!`;
      ui.resultSubtitle.textContent = state.level === 3
        ? `Hazard Zone mastered! Level 05 (${nextName}) is now unlocked.`
        : `Clean run! Next up: ${nextName}.`;
      ui.resultMeta.textContent = `CLEAR +${state.lastClearBonus} • TIME BONUS +${state.lastTimeBonus} • BAL ${balancePct}% • STREAK ${state.bestAvoidStreak}x`;
      ui.resultRetryButton.textContent = "↻ RETRY";
      ui.resultNextButton.textContent = "NEXT LEVEL →";
      ui.resultNextButton.disabled = false;
    } else {
      const minFinishBal = getMinFinishBalance();
      ui.resultKicker.textContent = `RUN FAILED · LEVEL ${String(state.level + 1).padStart(2, "0")} (${level.name.toUpperCase()})`;
      if (state.loseReason === "timer") {
        ui.resultTitle.textContent = "TIME'S UP";
        ui.resultSubtitle.textContent = "The session timer expired before you reached the finish line.";
      } else if (state.loseReason === "targets") {
        const missed = state.targetObjectives
          .filter(objective => !objective.achieved)
          .map(objective => objective.shortLabel)
          .join(" & ");
        ui.resultTitle.textContent = "FINISH LOCKED";
        ui.resultSubtitle.textContent = `Missing ${missed || "target zones"} — complete both target objectives before finishing.`;
      } else if (state.loseReason === "finishBalance") {
        ui.resultTitle.textContent = "UNSTABLE FINISH";
        ui.resultSubtitle.textContent = `Balance (${balancePct}%) was too low at the finish line. Maintain ≥ ${minFinishBal}% balance to win.`;
      } else if (state.loseReason === "balance") {
        ui.resultTitle.textContent = "WIPEOUT — BALANCE LOST";
        ui.resultSubtitle.textContent = "Your board balance reached zero and depleted your final life.";
      } else {
        ui.resultTitle.textContent = "ALL LIVES LOST";
        ui.resultSubtitle.textContent = "Too many wipeouts ended the run. Reset your line and go again.";
      }
      ui.resultMeta.textContent = `TIME LEFT ${Math.max(0, state.timeLeft).toFixed(1)}s • BAL ${balancePct}% • BEST STREAK ${state.bestAvoidStreak}x`;
      ui.resultRetryButton.textContent = "↻ RETRY";
      const nextUnlocked = state.level < levels.length - 1 && isLevelUnlocked(state.level + 1);
      ui.resultNextButton.textContent = nextUnlocked ? "NEXT LEVEL →" : "NEXT LEVEL (LOCKED)";
      ui.resultNextButton.disabled = !nextUnlocked;
    }
  }

  function updateObjectivesInterface(level) {
    const isUltimate = state.level === 4;
    ui.objectivesHud.hidden = !isUltimate;
    const markers = [ui.targetMarker1, ui.targetMarker2];
    if (!isUltimate) {
      for (const marker of markers) marker.hidden = true;
      return;
    }

    state.targetObjectives.forEach((objective, index) => {
      const cardUi = ui.objectiveCards[index];
      const marker = markers[index];
      const midPoint = (objective.start + objective.end) / 2;
      marker.hidden = false;
      marker.style.left = `${(midPoint / level.target) * 100}%`;
      marker.classList.toggle("is-achieved", objective.achieved);
      marker.classList.toggle("is-missed", objective.missed && !objective.achieved);

      const percent = objective.achieved ? 100 : Math.round(objective.progress * 100);
      const approaching = !objective.achieved && !objective.missed &&
        state.distance < objective.start && objective.start - state.distance <= 800;
      const inWindow = !objective.achieved && state.distance >= objective.start && state.distance <= objective.end;
      const warning = inWindow && objective.inZone && !objective.balanceOk;
      const active = inWindow && (!objective.inZone || objective.balanceOk);

      cardUi.card.classList.toggle("is-achieved", objective.achieved);
      cardUi.card.classList.toggle("is-missed", objective.missed && !objective.achieved);
      cardUi.card.classList.toggle("is-warning", warning);
      cardUi.card.classList.toggle("is-active", active && !warning);

      cardUi.req.textContent = `BAL ≥ ${objective.minBalance}%`;
      cardUi.title.textContent = `${objective.laneHint} ZONE · ${Math.floor(objective.start / 10)}m–${Math.floor(objective.end / 10)}m`;
      cardUi.fill.style.width = `${percent}%`;
      cardUi.fill.parentElement.setAttribute("aria-valuenow", String(percent));

      if (objective.achieved) {
        cardUi.status.textContent = "ACHIEVED ✓";
      } else if (objective.missed) {
        cardUi.status.textContent = "MISSED ✕";
      } else if (warning) {
        cardUi.status.textContent = `LOW BAL (${Math.round(state.balance)}%)`;
      } else if (objective.inZone) {
        cardUi.status.textContent = `LOCKING ${percent}%`;
      } else if (inWindow) {
        cardUi.status.textContent = `ENTER ${objective.laneHint}!`;
      } else if (approaching) {
        cardUi.status.textContent = `IN ${Math.max(1, Math.ceil((objective.start - state.distance) / 10))}m`;
      } else {
        cardUi.status.textContent = "UPCOMING";
      }
    });
  }

  function startMenuGame() {
    ui.mainMenu.hidden = true;
    closeMenuDialog(false);
    beginRun();
  }

  function openMenuDialog(type, trigger) {
    modalTrigger = trigger;
    if (type === "levels") {
      ui.modalKicker.textContent = "CHOOSE YOUR SPOT";
      ui.modalTitle.textContent = "Level selection";
      ui.modalBody.innerHTML = `
        <p class="modal-copy">Clear each spot to unlock the next. Your best score for every level is saved here.</p>
        <div class="modal-level-grid">${levels.map((level, index) => {
          const unlocked = isLevelUnlocked(index);
          const bestScore = String(state.bestScores[index]).padStart(6, "0");
          return `
          <button class="modal-option" type="button" data-level-index="${index}" aria-pressed="${index === state.level}" aria-disabled="${!unlocked}" ${unlocked ? "" : "disabled"}>
            <span class="modal-option-number">${String(index + 1).padStart(2, "0")}</span>
            <span class="modal-option-copy">
              <span class="modal-option-name">${level.name}</span>
              <span class="modal-option-meta">${level.difficulty} · BEST ${bestScore}${state.completedLevels.has(index) ? " · CLEAR" : ""}</span>
            </span>
            <span class="modal-option-status">${unlocked ? "UNLOCKED" : "LOCKED"}</span>
          </button>`;
        }).join("")}
        </div>
        <button class="modal-primary" id="playSelectedLevel" type="button"><span>PLAY LEVEL ${String(state.level + 1).padStart(2, "0")}</span><span>→</span></button>`;
    } else if (type === "howto") {
      ui.modalKicker.textContent = "QUICK RIDER'S GUIDE";
      ui.modalTitle.textContent = "How to play";
      ui.modalBody.innerHTML = `
        <p class="modal-copy">Ride the full route before the clock runs out. Avoid blockers, collect glow tokens, and use left/right to correct your balance mid-air.</p>
        <div class="howto-list">
          <div class="howto-row"><span class="howto-keys">← / A</span><span>Lean and steer left</span></div>
          <div class="howto-row"><span class="howto-keys">→ / D</span><span>Lean and steer right</span></div>
          <div class="howto-row"><span class="howto-keys">SPACE</span><span>Jump / ollie over hazards</span></div>
          <div class="howto-row"><span class="howto-keys">↓ / S</span><span>Crouch and tuck low</span></div>
          <div class="howto-row"><span class="howto-keys">ESC</span><span>Pause or resume the session</span></div>
          <div class="howto-row"><span class="howto-keys">R</span><span>Instantly restart this level</span></div>
        </div>
        <button class="modal-primary" type="button" data-close-menu-dialog><span>GOT IT — LET'S RIDE</span><span>→</span></button>`;
    } else {
      ui.modalKicker.textContent = "MAKE IT YOUR SESSION";
      ui.modalTitle.textContent = "Sound settings";
      ui.modalBody.innerHTML = `
        <p class="modal-copy">Tune the skate session audio to your liking. Rolling ambience fades down when you stop.</p>
        <div class="sound-settings">
          <div class="setting-row">
            <span>Game audio<small>Rolling, jumps, boosts and impacts</small></span>
            <button class="setting-toggle" id="dialogSoundToggle" type="button" role="switch" aria-checked="${!state.muted}">${state.muted ? "OFF" : "ON"}</button>
          </div>
          <div class="volume-control">
            <label for="soundVolume">Master volume</label>
            <output id="soundVolumeValue">${Math.round(state.soundVolume * 100)}%</output>
            <input id="soundVolume" type="range" min="0" max="1" step="0.05" value="${state.soundVolume}" aria-label="Game audio volume">
          </div>
        </div>
        <button class="modal-primary" type="button" data-close-menu-dialog><span>DONE</span><span>✓</span></button>`;
    }
    ui.menuModal.hidden = false;
    ui.menuModal.setAttribute("aria-hidden", "false");
    ui.closeMenuModal.focus();
  }

  function closeMenuDialog(restoreFocus = true) {
    if (ui.menuModal.hidden) return;
    ui.menuModal.hidden = true;
    ui.menuModal.setAttribute("aria-hidden", "true");
    if (restoreFocus && modalTrigger) modalTrigger.focus();
    modalTrigger = null;
  }

  function selectLevel(index) {
    if (!Number.isInteger(index) || index < 0 || index >= levels.length || !isLevelUnlocked(index)) return;
    state.score = 0;
    state.level = index;
    state.mode = "ready";
    if (state.lives <= 0) state.lives = 3;
    state.levelStartScore = 0;
    resetLevel();
    ui.modalBody.querySelectorAll("[data-level-index]").forEach((button, buttonIndex) => {
      button.setAttribute("aria-pressed", String(buttonIndex === index));
    });
    const playSelected = document.getElementById("playSelectedLevel");
    if (playSelected) playSelected.querySelector("span").textContent = `PLAY LEVEL ${String(index + 1).padStart(2, "0")}`;
  }

  function setMuted(muted) {
    state.muted = muted;
    if (!muted) ensureAudioContext();
    updateAudioMix();
    updateRollingSound();
    ui.soundButton.setAttribute("aria-pressed", String(!muted));
    ui.soundButton.textContent = muted ? "SOUND OFF" : "SOUND ON";
    const toggle = document.getElementById("dialogSoundToggle");
    if (toggle) {
      toggle.setAttribute("aria-checked", String(!muted));
      toggle.textContent = muted ? "OFF" : "ON";
    }
  }

  function randomBetween(min, max) {
    return min + Math.random() * (max - min);
  }

  function projectObstacle(obstacle) {
    const depth = obstacle.distance - state.distance;
    const progress = Math.max(0, Math.min(1, 1 - depth / 950));
    return {
      x: obstacle.x,
      y: ROAD_TOP + 25 + progress * 155,
      scale: 0.55 + progress * 0.45
    };
  }

  function getPlayerJumpHeight() {
    if (state.playerAnimation !== "jumping" || state.jumpDuration <= 0) return 0;
    const progress = Math.max(0, Math.min(1, 1 - state.jumpTime / state.jumpDuration));
    return Math.sin(progress * Math.PI) * 76;
  }

  function checkObstacleContact(obstacle, previousDistance, previousPlayerX, previousJumpHeight) {
    const spec = obstacleSpecs[obstacle.kind];
    const projection = projectObstacle(obstacle);
    const previousApproach = obstacle.distance - previousDistance;
    const currentApproach = obstacle.distance - state.distance;
    const depthReach = spec.depth / 2 + PLAYER_COLLISION_HALF_DEPTH;
    const depthOverlap = previousApproach >= -depthReach && currentApproach <= depthReach;
    const angle = obstacle.angle || 0;
    const previousAngle = obstacle.previousAngle || 0;
    const rotatedWidth = candidateAngle =>
      Math.abs(Math.cos(candidateAngle)) * spec.width + Math.abs(Math.sin(candidateAngle)) * spec.height;
    const obstacleHalfWidth = Math.max(rotatedWidth(angle), rotatedWidth(previousAngle)) * projection.scale / 2;
    const previousObstacleX = typeof obstacle.previousX === "number" ? obstacle.previousX : projection.x;
    const relativeStartX = previousPlayerX - previousObstacleX;
    const relativeEndX = state.playerX - projection.x;
    const combinedHalfWidth = PLAYER_COLLISION_HALF_WIDTH + obstacleHalfWidth;
    const horizontalOverlap = Math.min(relativeStartX, relativeEndX) <= combinedHalfWidth &&
      Math.max(relativeStartX, relativeEndX) >= -combinedHalfWidth;
    const jumpHeight = Math.max(previousJumpHeight, getPlayerJumpHeight());
    const clearsObstacle = spec.jumpable && jumpHeight >= spec.height * projection.scale + 8;
    return {
      collides: depthOverlap && horizontalOverlap && !clearsObstacle,
      clearsObstacle,
      depthOverlap,
      horizontalOverlap,
      projection,
      spec
    };
  }

  function spawnImpactEffect(x, y, damage, severity, label) {
    const color = damage === 0 ? "#d7fb5b" : severity >= 3 ? "#ff5e65" : "#ffd45c";
    const particles = [];
    const count = damage === 0 ? 5 : 8;
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + randomBetween(-0.2, 0.2);
      const speed = randomBetween(38, 110) * (damage === 0 ? 0.65 : 1);
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 18,
        size: randomBetween(2, 4)
      });
    }
    state.impactEffects.push({ x, y, damage, severity, label, color, particles, elapsed: 0, duration: 0.48 });
    state.hitFlash = Math.max(state.hitFlash, damage === 0 ? 0.08 : 0.22);
    state.screenShake = Math.max(state.screenShake, damage === 0 ? 0.7 : 1.2 + severity * 0.85);
    if (damage > 0) {
      state.collisionKick = (state.playerX <= x ? -1 : 1) * (0.08 + severity * 0.025);
    }
  }

  function updateVisualEffects(dt) {
    state.hitFlash = Math.max(0, state.hitFlash - dt);
    state.screenShake *= Math.exp(-dt * 14);
    for (const effect of state.impactEffects) {
      effect.elapsed += dt;
      for (const particle of effect.particles) {
        particle.x += particle.vx * dt;
        particle.y += particle.vy * dt;
        particle.vy += 190 * dt;
      }
    }
    state.impactEffects = state.impactEffects.filter(effect => effect.elapsed < effect.duration);
  }

  function spawnDustBurst(count, intensity = 1) {
    const originX = state.playerX - 18;
    const originY = ROAD_BOTTOM - 7;
    for (let i = 0; i < count; i += 1) {
      const life = randomBetween(0.22, 0.46);
      state.dustParticles.push({
        x: originX + randomBetween(-8, 8),
        y: originY + randomBetween(-3, 2),
        vx: -randomBetween(12, 62) * intensity,
        vy: -randomBetween(18, 54) * intensity,
        size: randomBetween(1.5, 3.8) * intensity,
        life,
        maxLife: life,
        color: Math.random() < 0.35 ? "#d7fb5b" : "#c2ccc8"
      });
    }
    if (state.dustParticles.length > 48) state.dustParticles.splice(0, state.dustParticles.length - 48);
  }

  function updateSkateEffects(dt) {
    for (const particle of state.dustParticles) {
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vy += 90 * dt;
      particle.life -= dt;
    }
    state.dustParticles = state.dustParticles.filter(particle => particle.life > 0);

    for (const trail of state.motionTrails) {
      trail.x += trail.vx * dt;
      trail.life -= dt;
    }
    state.motionTrails = state.motionTrails.filter(trail => trail.life > 0);

    if (state.mode !== "playing") return;
    const grounded = state.playerAnimation !== "jumping" &&
      state.playerAnimation !== "falling" && state.jumpTime <= 0;
    if (grounded && state.speed > 35) {
      state.dustEmitTimer += dt;
      while (state.dustEmitTimer >= 0.1) {
        state.dustEmitTimer -= 0.1;
        spawnDustBurst(2, 0.55);
      }
    } else {
      state.dustEmitTimer = 0;
    }

    if (state.speedBoostActive) {
      state.trailEmitTimer += dt;
      while (state.trailEmitTimer >= 0.035) {
        state.trailEmitTimer -= 0.035;
        state.motionTrails.push({
          x: state.playerX - randomBetween(24, 34),
          y: ROAD_BOTTOM - randomBetween(8, 13),
          vx: -randomBetween(55, 105),
          length: randomBetween(12, 27),
          width: randomBetween(1, 2.4),
          life: 0.17,
          maxLife: 0.17,
          color: Math.random() < 0.7 ? "#d7fb5b" : "#ffffff"
        });
      }
      if (state.motionTrails.length > 20) state.motionTrails.splice(0, state.motionTrails.length - 20);
    } else {
      state.trailEmitTimer = 0;
    }
  }

  function drawSkateEffects() {
    ctx.save();
    for (const trail of state.motionTrails) {
      const fade = trail.life / trail.maxLife;
      ctx.globalAlpha = fade * 0.38;
      ctx.strokeStyle = trail.color;
      ctx.lineWidth = trail.width;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(trail.x, trail.y);
      ctx.lineTo(trail.x - trail.length * fade, trail.y + 1);
      ctx.stroke();
    }
    for (const particle of state.dustParticles) {
      const fade = particle.life / particle.maxLife;
      ctx.globalAlpha = fade * 0.62;
      ctx.fillStyle = particle.color;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size * fade, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function spawnObjects() {
    const level = currentLevel();
    const fixedCourse = state.level === 0
      ? starterObstacles
      : state.level === 1
        ? obstacleRunObstacles
        : state.level === 2
          ? speedRushObstacles
          : state.level === 3
            ? hazardZoneObstacles
            : state.level === 4 ? ultimateChallengeObstacles : null;
    if (fixedCourse) {
      while (
        state.courseObstacleIndex < fixedCourse.length &&
        state.distance + 900 >= fixedCourse[state.courseObstacleIndex].distance
      ) {
        const courseObstacle = fixedCourse[state.courseObstacleIndex];
        const spec = obstacleSpecs[courseObstacle.kind];
        const spawnedObstacle = {
          ...courseObstacle,
          width: spec.width,
          depth: spec.depth,
          height: spec.height,
          damage: spec.damage,
          severity: spec.severity,
          jumpable: spec.jumpable,
          hit: false
        };
        if (spawnedObstacle.motion) {
          spawnedObstacle.xBase = spawnedObstacle.x;
          spawnedObstacle.previousX = spawnedObstacle.x;
          spawnedObstacle.previousAngle = 0;
          spawnedObstacle.cycleTime = 0;
          spawnedObstacle.warning = true;
          spawnedObstacle.angle = 0;
        }
        state.obstacles.push(spawnedObstacle);
        state.courseObstacleIndex += 1;
      }
      if (state.level === 4) {
        while (
          state.coursePickupIndex < ultimateChallengePickups.length &&
          state.distance + 900 >= ultimateChallengePickups[state.coursePickupIndex].distance
        ) {
          const coursePickup = ultimateChallengePickups[state.coursePickupIndex];
          state.pickups.push({ ...coursePickup, collected: false });
          state.coursePickupIndex += 1;
        }
      }
      return;
    }

    while (state.distance + 900 >= state.nextSpawn) {
      const laneX = randomBetween(170, 790);
      const weights = obstacleWeights[state.level];
      let roll = Math.random() * 100;
      let kind = obstacleKinds[0];
      for (let i = 0; i < weights.length; i += 1) {
        roll -= weights[i];
        if (roll < 0) {
          kind = obstacleKinds[i];
          break;
        }
      }
      const spec = obstacleSpecs[kind];
      state.obstacles.push({
        distance: state.nextSpawn,
        x: laneX,
        kind,
        width: spec.width,
        depth: spec.depth,
        height: spec.height,
        damage: spec.damage,
        severity: spec.severity,
        jumpable: spec.jumpable,
        hit: false
      });
      if (Math.random() < 0.68) {
        state.pickups.push({ distance: state.nextSpawn + randomBetween(190, 310), x: randomBetween(190, 770), collected: false });
      }
      state.nextSpawn += randomBetween(level.gap[0], level.gap[1]);
    }
  }

  function updateDynamicHazards(dt) {
    for (const hazard of state.obstacles) {
      if (!hazard.motion) continue;

      hazard.previousX = hazard.x;
      hazard.previousAngle = hazard.angle || 0;
      hazard.cycleTime = (hazard.cycleTime + dt) % hazard.period;
      hazard.warning = hazard.cycleTime < hazard.warningDuration;
      hazard.angle = 0;
      const progress = hazard.warning
        ? 0
        : (hazard.cycleTime - hazard.warningDuration) / (hazard.period - hazard.warningDuration);

      if (hazard.motion === "sweep") {
        hazard.x = hazard.xBase + Math.sin(progress * Math.PI * 2) * hazard.amplitude;
      } else if (hazard.motion === "swing") {
        hazard.angle = Math.sin(progress * Math.PI * 2) * 0.8;
        hazard.x = hazard.xBase + Math.sin(hazard.angle) * hazard.amplitude;
      } else if (hazard.motion === "slide") {
        const travel = progress < 0.5 ? progress * 2 : (1 - progress) * 2;
        hazard.x = hazard.xBase + (hazard.direction || 1) * Math.sin(travel * Math.PI / 2) * hazard.amplitude;
      } else if (hazard.motion === "patrol") {
        const triangle = 1 - 4 * Math.abs(progress - 0.5);
        hazard.x = hazard.xBase + triangle * hazard.amplitude;
      }

      if (hazard.warning) {
        hazard.x = hazard.motion === "patrol"
          ? hazard.xBase - hazard.amplitude
          : hazard.xBase;
      }
    }
  }

  function setPlayerAnimation(animation, duration = 0) {
    state.playerAnimation = animation;
    state.playerAnimationTimer = duration;
    state.playerAnimationDuration = duration;
  }

  function changeBalance(amount) {
    const previousBalance = state.balance;
    state.balance = Math.max(0, Math.min(100, state.balance + amount));
    if (previousBalance > 65 && state.balance <= 65) playSfx("balanceWarning");
  }

  function updateBalance(dt, level) {
    if (state.balance <= 0 || state.playerAnimation === "falling") return;
    if (state.jumpTime > 0) {
      const wobble = Math.sin(state.elapsed * 7.5 + state.distance * 0.015) * 0.68;
      const mismatch = Math.abs(state.lean - wobble);
      if (mismatch <= 0.22) changeBalance(5 * dt);
      else changeBalance(-(mismatch - 0.22) * 14 * level.balance * dt);
      return;
    }

    const excessiveLean = Math.max(0, Math.abs(state.bodyLean) - 0.11);
    if (excessiveLean > 0) changeBalance(-excessiveLean * 48 * level.balance * dt);
    else changeBalance(8 * dt);
  }

  function updatePlayerAnimation(dt) {
    if (state.mode === "paused") return;
    if (state.mode === "playing" && state.playerAnimation === "jumping") {
      state.jumpTime = Math.max(0, state.jumpTime - dt);
      if (state.jumpTime === 0) {
        const landingPenalty = (
          Math.max(0, Math.abs(state.lean) - 0.25) * 8 +
          Math.max(0, Math.abs(state.bodyLean) - 0.12) * 16
        ) * currentLevel().balance;
        changeBalance(-landingPenalty);
        setPlayerAnimation("landing", 0.28);
        spawnDustBurst(8, 0.9);
        playSfx("landing");
        if (state.balance <= 0) {
          state.clearedObstacleThisJump = false;
          triggerWipeout();
        } else {
          state.successfulJumps += 1;
          const jumpPoints = landingPenalty < 2.5 ? 35 : 20;
          addScore(jumpPoints, "jumps");
          if (!state.clearedObstacleThisJump) {
            spawnImpactEffect(
              state.playerX,
              ROAD_BOTTOM - 32,
              0,
              0,
              landingPenalty < 2.5 ? `CLEAN JUMP +${jumpPoints}` : `LAND +${jumpPoints}`
            );
          }
          state.clearedObstacleThisJump = false;
        }
      }
      return;
    }
    if (state.playerAnimation === "landing" || state.playerAnimation === "falling") {
      state.playerAnimationTimer = Math.max(0, state.playerAnimationTimer - dt);
      if (state.playerAnimationTimer === 0) setPlayerAnimation("skating");
    }
  }

  function updateMovementAnimation() {
    if (state.playerAnimation === "jumping" || state.playerAnimation === "landing" ||
      state.playerAnimation === "falling") return;
    if (state.mode !== "playing") {
      if (state.playerAnimation === "leanLeft" || state.playerAnimation === "leanRight" ||
        state.playerAnimation === "speedBoost") {
        setPlayerAnimation("skating");
      }
      return;
    }
    const nextAnimation = state.steerInput < 0
      ? "leanLeft"
      : state.steerInput > 0
        ? "leanRight"
        : state.speedBoostActive ? "speedBoost" : "skating";
    if (nextAnimation !== state.playerAnimation) setPlayerAnimation(nextAnimation);
  }

  function triggerWipeout() {
    playSfx("collision");
    state.fallDirection = state.steerInput || Math.sign(state.lean) || 1;
    state.jumpTime = 0;
    state.clearedObstacleThisJump = false;
    setPlayerAnimation("falling", 0.72);
    spawnDustBurst(12, 1.15);
    state.playerVelocityX = 0;
    state.lives -= 1;
    state.balance = 55;
    state.invulnerable = 1.6;
    state.combo = 1;
    state.avoidStreak = 0;
    addScore(-120);
    if (state.lives <= 0) {
      state.lives = 0;
      state.loseReason = "balance";
      state.mode = "gameover";
      state.speed = 0;
      if (recordBestScore()) saveProgress();
      playSfx("gameOver");
    }
    updateInterface();
  }

  function spawnVictoryConfetti() {
    const colors = ["#d7fb5b", "#ffd45c", "#65e8dc", "#ff855e", "#ffffff"];
    state.victoryParticles = [];
    for (let i = 0; i < 72; i += 1) {
      state.victoryParticles.push({
        x: randomBetween(40, WIDTH - 40),
        y: randomBetween(-HEIGHT * 0.4, HEIGHT * 0.65),
        vx: randomBetween(-48, 48),
        vy: randomBetween(55, 145),
        size: randomBetween(4, 9),
        rotation: randomBetween(0, Math.PI * 2),
        spin: randomBetween(-5, 5),
        color: colors[i % colors.length]
      });
    }
  }

  function updateVictoryConfetti(dt) {
    for (const particle of state.victoryParticles) {
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.rotation += particle.spin * dt;
      if (particle.y > HEIGHT + 16) {
        particle.y = -12;
        particle.x = randomBetween(40, WIDTH - 40);
      }
    }
  }

  function updateTargetObjectives(dt) {
    if (state.level !== 4) return;
    for (const objective of state.targetObjectives) {
      if (objective.achieved) continue;
      if (state.distance >= objective.start && state.distance <= objective.end) {
        const inLane = state.playerX >= objective.xMin && state.playerX <= objective.xMax;
        const balanceOk = state.balance >= objective.minBalance;
        objective.inZone = inLane;
        objective.balanceOk = balanceOk;
        if (inLane && balanceOk && state.playerAnimation !== "falling") {
          objective.progress = Math.min(1, objective.progress + dt / objective.requiredHold);
          if (objective.progress >= 1) {
            objective.achieved = true;
            objective.inZone = false;
            addScore(450, "targets");
            playTone(784, 0.12, "triangle");
            spawnImpactEffect(state.playerX, ROAD_BOTTOM - 72, 0, 0, `${objective.shortLabel} +450`);
          }
        } else {
          objective.progress = Math.max(0, objective.progress - dt * 0.45);
        }
      } else {
        objective.inZone = false;
        if (state.distance > objective.end) {
          objective.missed = true;
        }
      }
    }
  }

  function triggerLose(reason) {
    playSfx("gameOver");
    state.loseReason = reason;
    state.finishFailed = reason === "targets" || reason === "finishBalance";
    state.mode = "gameover";
    state.speed = 0;
    state.jumpTime = 0;
    setPlayerAnimation("falling", 0.6);
    if (recordBestScore()) saveProgress();
    updateInterface();
  }

  function retryCurrentLevel() {
    if (recordBestScore()) saveProgress();
    state.score = state.levelStartScore;
    state.lives = 3;
    state.mode = "playing";
    resetLevel();
  }

  function returnToMainMenu() {
    if (recordBestScore()) saveProgress();
    state.mode = "ready";
    state.lives = 3;
    state.score = state.levelStartScore;
    ui.mainMenu.hidden = false;
    resetLevel();
  }

  function goToNextLevel() {
    if (state.mode === "levelComplete" && state.level < levels.length - 1) {
      const previousLevelSpeed = currentLevel().speed;
      state.level += 1;
      state.levelStartScore = state.score;
      state.mode = "playing";
      resetLevel(previousLevelSpeed);
      return;
    }
    if (state.mode === "victory") {
      state.level = 0;
      state.score = 0;
      state.levelStartScore = 0;
      state.lives = 3;
      state.mode = "playing";
      resetLevel();
      return;
    }
    if (state.mode === "gameover" && state.level < levels.length - 1 && isLevelUnlocked(state.level + 1)) {
      state.level += 1;
      state.lives = 3;
      state.levelStartScore = state.score;
      state.mode = "playing";
      resetLevel();
    }
  }

  function completeLevel() {
    const clearBonus = 300 + state.level * 100;
    const timeBonus = Math.floor(Math.max(0, state.timeLeft) * 25);
    state.lastClearBonus = clearBonus;
    state.lastTimeBonus = timeBonus;
    addScore(clearBonus, "clear");
    addScore(timeBonus, "timeBonus");
    state.completedLevels.add(state.level);
    recordBestScore();
    saveProgress();
    state.mode = state.level === levels.length - 1 ? "victory" : "levelComplete";
    state.speed = 0;
    if (state.jumpTime > 0) {
      state.jumpTime = 0;
      setPlayerAnimation("landing", 0.28);
    }
    if (state.mode === "victory") {
      spawnVictoryConfetti();
      playSfx("victory");
    }
    updateInterface();
  }

  function awardObstacleAvoidance(obstacle, x, y, jumpedOver) {
    if (obstacle.avoided) return;
    obstacle.avoided = true;
    if (obstacle.kind === "ramp") {
      if (jumpedOver) {
        addScore(35, "jumps");
        state.combo = Math.min(5, state.combo + 0.25);
        state.clearedObstacleThisJump = true;
        spawnImpactEffect(x, y, 0, 0, "RAMP CLEAR +35");
      }
      return;
    }

    state.avoidStreak += 1;
    state.bestAvoidStreak = Math.max(state.bestAvoidStreak, state.avoidStreak);
    const basePoints = jumpedOver ? 40 : 25;
    const streakBonus = state.avoidStreak >= 2 ? Math.min(120, (state.avoidStreak - 1) * 15) : 0;
    addScore(basePoints, "avoidance");
    if (streakBonus > 0) addScore(streakBonus, "streakBonus");
    state.combo = Math.min(5, state.combo + 0.25);

    if (jumpedOver) {
      state.clearedObstacleThisJump = true;
      const label = streakBonus > 0 ? `CLEAN +${basePoints} · +${streakBonus}` : `CLEAN +${basePoints}`;
      spawnImpactEffect(x, y, 0, 0, label);
    } else if (streakBonus > 0) {
      spawnImpactEffect(x, y, 0, 0, `DODGE +${basePoints} · ${state.avoidStreak}x`);
    } else {
      spawnImpactEffect(x, y, 0, 0, `DODGE +${basePoints}`);
    }
  }

  function advanceLevel() {
    if (state.mode === "levelComplete") {
      const previousLevelSpeed = currentLevel().speed;
      state.level += 1;
      state.levelStartScore = state.score;
      state.mode = "playing";
      resetLevel(previousLevelSpeed);
    } else if (state.mode === "paused") {
      state.mode = "playing";
      state.speed = 0;
    } else if (state.mode === "ready" || state.mode === "gameover" || state.mode === "victory") {
      beginRun();
    }
    updateButton();
  }

  function update(dt) {
    const previousDistance = state.distance;
    const previousPlayerX = state.playerX;
    const previousJumpHeight = getPlayerJumpHeight();
    if (state.mode !== "paused") state.elapsed += dt;
    if (state.mode === "victory") updateVictoryConfetti(dt);
    if (state.mode !== "paused") {
      updateVisualEffects(dt);
      updateSkateEffects(dt);
    }
    updatePlayerAnimation(dt);
    if (state.mode !== "playing") {
      state.speed = 0;
      state.speedBoostActive = false;
      state.playerVelocityX = 0;
      state.steerInput = 0;
      state.crouching = false;
      updateMovementAnimation();
      updateRollingSound();
      return;
    }
    const level = currentLevel();
    state.timeLeft = Math.max(0, state.timeLeft - dt);
    state.invulnerable = Math.max(0, state.invulnerable - dt);
    const recovering = state.playerAnimation === "falling";
    state.crouching = !recovering && (keys.has("arrowdown") || keys.has("s"));
    const crouchingOnGround = state.crouching && state.jumpTime <= 0;
    const levelProgress = Math.max(0, Math.min(1, state.distance / level.target));
    const easedProgress = levelProgress * levelProgress * (3 - 2 * levelProgress);
    const startingSpeed = state.level === 0
      ? level.speed * 0.72
      : Math.max(level.speed * 0.72, levels[state.level - 1].speed);
    const boostSection = activeSpeedRushSection();
    const speedRushBoostActive = boostSection !== null && state.balance > 35 &&
      !recovering && !crouchingOnGround;
    const targetSpeed = (startingSpeed + (level.speed - startingSpeed) * easedProgress) *
      (speedRushBoostActive ? 1.1 : 1) * (crouchingOnGround ? 0.82 : 1);
    const response = targetSpeed > state.speed ? 2.8 : 6;
    state.speed += (targetSpeed - state.speed) * (1 - Math.exp(-response * dt));
    const speed = state.speed;
    const wasSpeedBoostActive = state.speedBoostActive;
    state.speedBoostActive = !recovering && !crouchingOnGround && state.balance > 35 &&
      (state.level === 2 ? speedRushBoostActive : speed >= level.speed * 0.88 || speedRushBoostActive);
    if (state.speedBoostActive && !wasSpeedBoostActive) playSfx("speedBoost");
    state.distance += speed * dt;
    state.sceneryOffset = (state.sceneryOffset + speed * dt) % 150;
    addScore(speed * dt * 0.06, "distance");

    const steer = recovering ? 0 : (keys.has("arrowright") || keys.has("d") ? 1 : 0) - (keys.has("arrowleft") || keys.has("a") ? 1 : 0);
    state.steerInput = steer;
    const targetVelocity = steer * 410;
    const steeringResponse = steer === 0 ? 7 : 12;
    state.playerVelocityX += (targetVelocity - state.playerVelocityX) * Math.min(1, dt * steeringResponse);
    state.playerX += state.playerVelocityX * dt;
    const trackBounds = getTrackBounds();
    if (state.playerX < trackBounds.min || state.playerX > trackBounds.max) {
      state.playerX = Math.max(trackBounds.min, Math.min(trackBounds.max, state.playerX));
      state.playerVelocityX = 0;
    }

    const targetLean = state.jumpTime > 0 ? steer * 0.9 : 0;
    state.lean += (targetLean - state.lean) * Math.min(1, dt * 8);
    const targetBodyLean = steer * 0.2 + (state.jumpTime > 0 ? state.lean * 0.1 : 0) + (crouchingOnGround ? 0.08 : 0) + state.collisionKick;
    state.bodyLean += (targetBodyLean - state.bodyLean) * Math.min(1, dt * 10);
    state.collisionKick *= Math.exp(-dt * 5);
    updateBalance(dt, level);
    if (!recovering && state.balance >= 65) {
      const balanceRate = state.balance >= 85 ? 16 : 9;
      addScore(balanceRate * dt, "balance");
    }
    updateTargetObjectives(dt);

    spawnObjects();
    updateDynamicHazards(dt);
    for (const obstacle of state.obstacles) {
      if (obstacle.hit) continue;
      const contact = checkObstacleContact(obstacle, previousDistance, previousPlayerX, previousJumpHeight);
      if (!contact.depthOverlap || !contact.horizontalOverlap) continue;
      obstacle.hit = true;
      if (state.invulnerable > 0) continue;

      const { projection, spec } = contact;
      const effectY = projection.y - spec.height * projection.scale * 0.55;
      if (obstacle.kind === "ramp") {
        if (!contact.clearsObstacle) {
          state.jumpDuration = 0.58;
          state.jumpTime = 0.58;
          state.clearedObstacleThisJump = false;
          setPlayerAnimation("jumping", state.jumpDuration);
          changeBalance(-2);
          spawnImpactEffect(projection.x, effectY, 0, 0, "RAMP BOOST");
        } else {
          awardObstacleAvoidance(obstacle, projection.x, effectY, true);
        }
      } else if (contact.clearsObstacle) {
        awardObstacleAvoidance(obstacle, projection.x, effectY, true);
      } else {
        changeBalance(-spec.damage);
        addScore(-(40 + spec.severity * 15));
        state.combo = 1;
        state.avoidStreak = 0;
        playSfx("collision");
        spawnImpactEffect(projection.x, effectY, spec.damage, spec.severity, `-${spec.damage} BAL`);
        if (state.balance <= 0) triggerWipeout();
      }
    }
    for (const obstacle of state.obstacles) {
      if (obstacle.hit || obstacle.avoided || state.invulnerable > 0) continue;
      const spec = obstacleSpecs[obstacle.kind];
      if (state.distance - obstacle.distance > spec.depth / 2 + PLAYER_COLLISION_HALF_DEPTH) {
        const projection = projectObstacle(obstacle);
        awardObstacleAvoidance(obstacle, projection.x, projection.y - 26, false);
      }
    }
    state.obstacles = state.obstacles.filter(item => item.distance - state.distance > -80);

    for (const pickup of state.pickups) {
      const approach = pickup.distance - state.distance;
      if (!pickup.collected && Math.abs(approach) < 28 && Math.abs(state.playerX - pickup.x) < 42) {
        pickup.collected = true;
        playTone(720, 0.1, "triangle");
        addScore(100 * state.combo, "pickups");
        changeBalance(8);
      }
    }
    state.pickups = state.pickups.filter(item => !item.collected && item.distance - state.distance > -45);

    if (state.balance <= 0) triggerWipeout();
    if (state.mode === "playing" && state.lives <= 0) {
      triggerLose("lives");
    }
    if (state.mode === "playing" && state.timeLeft <= 0) {
      triggerLose("timer");
    }
    if (state.mode === "playing" && state.distance >= level.target) {
      const minFinishBalance = getMinFinishBalance();
      if (state.level === 4 && !bothTargetsAchieved()) {
        triggerLose("targets");
      } else if (state.balance < minFinishBalance) {
        triggerLose("finishBalance");
      } else {
        completeLevel();
      }
    }
    updateMovementAnimation();
    updateInterface();
    updateRollingSound();
  }

  function drawBackground() {
    const levelIndex = state.level;
    const skies = ["#f2b28f", "#e9a293", "#8d94a9", "#94b2bc", "#31466d"];
    const horizon = ["#d88479", "#ba7180", "#626d87", "#536e80", "#3b4b70"];
    const sky = ctx.createLinearGradient(0, 0, 0, ROAD_TOP);
    sky.addColorStop(0, skies[levelIndex]);
    sky.addColorStop(1, horizon[levelIndex]);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, WIDTH, ROAD_TOP + 1);

    drawClouds();
    const sunX = levelIndex === 4 ? 730 : 735;
    ctx.fillStyle = levelIndex === 4 ? "#ff7197" : "#ffe1ad";
    ctx.globalAlpha = 0.8;
    ctx.beginPath();
    ctx.arc(sunX, 112, levelIndex === 4 ? 36 : 45, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    drawSkyline();
    drawTrees();
    drawStreetLights();
    drawRamps();
    drawParkFence();

    ctx.fillStyle = "#344252";
    ctx.fillRect(0, ROAD_TOP - 3, WIDTH, 9);
    const road = ctx.createLinearGradient(0, ROAD_TOP, 0, HEIGHT);
    road.addColorStop(0, levelIndex === 4 ? "#344052" : "#45515d");
    road.addColorStop(0.55, "#303b49");
    road.addColorStop(1, "#202a38");
    ctx.fillStyle = road;
    ctx.fillRect(0, ROAD_TOP + 6, WIDTH, HEIGHT - ROAD_TOP);

    drawTrackMarkings();
    drawTrackBoundaries();
    ctx.fillStyle = "#65717b";
    ctx.fillRect(0, ROAD_BOTTOM, WIDTH, 3);
    ctx.fillStyle = "#252e3a";
    ctx.fillRect(0, ROAD_BOTTOM + 3, WIDTH, HEIGHT - ROAD_BOTTOM);
  }

  function projectRoadY(distance) {
    const depth = distance - state.distance;
    const progress = Math.max(0, Math.min(1, 1 - depth / 950));
    return {
      y: ROAD_TOP + 25 + progress * 155,
      scale: 0.55 + progress * 0.45,
      progress
    };
  }

  function drawTargetZones() {
    if (state.level !== 4 || state.mode === "ready") return;
    for (const objective of state.targetObjectives) {
      if (objective.start - state.distance > 950 || objective.end - state.distance < -60) continue;

      const farDistance = Math.min(objective.end, state.distance + 950);
      const nearDistance = Math.max(objective.start, state.distance);
      const farProj = projectRoadY(farDistance);
      const nearProj = projectRoadY(nearDistance);
      const yTop = farProj.y;
      const yBottom = Math.max(yTop + 8, nearDistance <= state.distance ? ROAD_BOTTOM : nearProj.y);
      const zoneWidth = objective.xMax - objective.xMin;
      const centerX = (objective.xMin + objective.xMax) / 2;

      const accent = objective.achieved
        ? "#71e493"
        : objective.inZone && !objective.balanceOk
          ? "#ff5e65"
          : objective.inZone
            ? "#d7fb5b"
            : objective.color;

      ctx.save();
      ctx.globalAlpha = objective.achieved ? 0.24 : objective.inZone ? 0.34 : 0.2;
      ctx.fillStyle = accent;
      ctx.fillRect(objective.xMin, yTop, zoneWidth, yBottom - yTop);

      ctx.globalAlpha = 0.88;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(objective.xMin, yTop);
      ctx.lineTo(objective.xMin, yBottom);
      ctx.moveTo(objective.xMax, yTop);
      ctx.lineTo(objective.xMax, yBottom);
      ctx.stroke();

      ctx.save();
      ctx.beginPath();
      ctx.rect(objective.xMin, yTop, zoneWidth, yBottom - yTop);
      ctx.clip();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.45;
      const chevronOffset = (state.distance * 0.65) % 28;
      for (let cy = yTop - 28 + chevronOffset; cy < yBottom + 28; cy += 28) {
        ctx.beginPath();
        ctx.moveTo(objective.xMin + 12, cy + 10);
        ctx.lineTo(centerX, cy);
        ctx.lineTo(objective.xMax - 12, cy + 10);
        ctx.stroke();
      }
      ctx.restore();

      const badgeY = Math.min(ROAD_BOTTOM - 68, Math.max(ROAD_TOP + 12, yTop + 14));
      const badgeLabel = objective.achieved
        ? `${objective.shortLabel} ACHIEVED ✓`
        : objective.inZone && !objective.balanceOk
          ? `HOLD BAL ≥ ${objective.minBalance}%!`
          : objective.inZone
            ? `LOCKING ${Math.round(objective.progress * 100)}%`
            : `${objective.shortLabel} • BAL ≥ ${objective.minBalance}%`;
      ctx.font = "700 10px 'DM Mono', monospace";
      const labelWidth = Math.max(134, ctx.measureText(badgeLabel).width + 18);
      ctx.globalAlpha = 0.92;
      ctx.fillStyle = "rgba(13, 19, 30, 0.88)";
      ctx.fillRect(centerX - labelWidth / 2, badgeY - 11, labelWidth, 22);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(centerX - labelWidth / 2, badgeY - 11, labelWidth, 22);
      ctx.fillStyle = accent;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(badgeLabel, centerX, badgeY);

      if (!objective.achieved && objective.progress > 0) {
        ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
        ctx.fillRect(centerX - labelWidth / 2 + 4, badgeY + 7, labelWidth - 8, 2.5);
        ctx.fillStyle = accent;
        ctx.fillRect(centerX - labelWidth / 2 + 4, badgeY + 7, (labelWidth - 8) * objective.progress, 2.5);
      }
      ctx.restore();
    }
  }

  function drawFinishLine() {
    if (state.mode === "ready") return;
    const level = currentLevel();
    const remaining = level.target - state.distance;
    if (remaining > 1000 || (remaining < 0 && state.mode !== "levelComplete" && state.mode !== "victory")) return;

    const progress = 1 - Math.max(0, remaining) / 1000;
    const scale = 0.55 + progress * 0.45;
    const y = ROAD_TOP + 25 + progress * 155;
    const bounds = getTrackBounds(level.target);
    const left = bounds.min;
    const right = bounds.max;
    const tileWidth = 24 * scale;
    const tileHeight = 6 * scale;
    const minFinishBalance = getMinFinishBalance();
    const targetsLocked = state.level === 4 && !bothTargetsAchieved();
    const lowBalanceLock = state.balance < minFinishBalance;
    const locked = targetsLocked || lowBalanceLock;
    const pillarColor = state.level === 4 ? (locked ? "#ff5e65" : "#ffd45c") : (locked ? "#ff855e" : "#d7fb5b");
    const finishText = targetsLocked
      ? "LOCKED · 2 TARGETS REQUIRED"
      : lowBalanceLock
        ? `KEEP BAL ≥ ${minFinishBalance}% TO FINISH`
        : state.level === 4 ? "CHAMPIONSHIP FINISH" : "FINISH";

    ctx.save();
    ctx.fillStyle = "rgba(10, 15, 23, .42)";
    ctx.fillRect(left, y - tileHeight, right - left, tileHeight * 2);
    for (let row = 0; row < 2; row += 1) {
      for (let x = left, column = 0; x < right; x += tileWidth, column += 1) {
        ctx.fillStyle = (row + column) % 2 === 0
          ? (locked ? "#ff855e" : "#f4f1e8")
          : "#202a38";
        ctx.fillRect(x, y - tileHeight + row * tileHeight, Math.min(tileWidth, right - x), tileHeight);
      }
    }

    const postHeight = (state.level === 4 ? 52 : 37) * scale;
    ctx.fillStyle = pillarColor;
    ctx.fillRect(left, y - postHeight, 5 * scale, postHeight);
    ctx.fillRect(right - 5 * scale, y - postHeight, 5 * scale, postHeight);
    if (state.level === 4) {
      ctx.fillStyle = locked ? "rgba(255, 94, 101, 0.88)" : "rgba(255, 212, 92, 0.94)";
      ctx.fillRect(left, y - postHeight, right - left, 18 * scale);
      ctx.fillStyle = "#141b28";
      ctx.font = `800 ${Math.max(8, 10.5 * scale)}px 'DM Mono', monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(finishText, (left + right) / 2, y - postHeight + 9 * scale);
    } else {
      ctx.font = `800 ${Math.max(7, 12 * scale)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#fff";
      ctx.strokeStyle = "#17202c";
      ctx.lineWidth = 3 * scale;
      ctx.strokeText(finishText, WIDTH / 2, y - 22 * scale);
      ctx.fillText(finishText, WIDTH / 2, y - 22 * scale);
    }
    ctx.restore();
  }

  function drawClouds() {
    const offset = (state.distance * 0.035) % 310;
    ctx.fillStyle = "rgba(255, 242, 222, .16)";
    for (let i = -1; i < 5; i += 1) {
      const x = i * 310 - offset + 55;
      const y = 66 + (i % 3) * 29;
      ctx.beginPath();
      ctx.ellipse(x, y, 35, 8, 0, 0, Math.PI * 2);
      ctx.ellipse(x + 21, y - 5, 23, 11, 0, 0, Math.PI * 2);
      ctx.ellipse(x + 42, y, 32, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawSkyline() {
    const speedFactor = state.level === 4 ? 0.2 : 0.13;
    const offset = (state.distance * speedFactor) % 142;
    const baseY = ROAD_TOP - 5;
    const night = state.level === 4;
    const palette = night
      ? ["#293650", "#34435c", "#25344d", "#3a3b59"]
      : ["#a46e6b", "#896c72", "#6f7a83", "#ac7d70"];
    for (let i = -1; i < 9; i += 1) {
      const x = i * 142 - offset;
      const seed = Math.abs(i * 37 + 90);
      const height = 67 + (seed % 94);
      const width = 91 + (seed % 25);
      const roofY = baseY - height;
      ctx.fillStyle = palette[seed % palette.length];
      ctx.fillRect(x, roofY, width, height);
      ctx.fillStyle = night ? "#202b42" : "#776b75";
      if (i % 3 === 0) {
        ctx.fillRect(x + 12, roofY - 13, width - 24, 13);
        ctx.fillRect(x + width * 0.58, roofY - 23, 8, 10);
      } else if (i % 3 === 1) {
        ctx.beginPath();
        ctx.moveTo(x, roofY);
        ctx.lineTo(x + width / 2, roofY - 14);
        ctx.lineTo(x + width, roofY);
        ctx.fill();
      }
      ctx.fillStyle = night ? "rgba(255, 112, 159, .62)" : "rgba(255, 226, 173, .48)";
      for (let row = 0; row < Math.floor(height / 17); row += 1) {
        for (let col = 0; col < Math.floor((width - 20) / 21); col += 1) {
          ctx.fillRect(x + 11 + col * 21, roofY + 12 + row * 17, 7, 8);
        }
      }
    }
  }

  function drawTrees() {
    const offset = (state.distance * 0.27) % 178;
    const night = state.level === 4;
    for (let i = -1; i < 7; i += 1) {
      const x = i * 178 - offset + 58;
      const base = ROAD_TOP - 8;
      const height = 37 + (i % 3) * 8;
      ctx.fillStyle = night ? "#263b42" : "#38584f";
      ctx.fillRect(x - 3, base - height * 0.42, 6, height * 0.42);
      ctx.fillStyle = night ? "#356356" : (i % 2 ? "#5d815c" : "#6f8b61");
      ctx.beginPath();
      ctx.arc(x, base - height * 0.67, height * 0.34, 0, Math.PI * 2);
      ctx.arc(x - height * 0.21, base - height * 0.53, height * 0.24, 0, Math.PI * 2);
      ctx.arc(x + height * 0.22, base - height * 0.52, height * 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = night ? "rgba(215, 251, 91, .55)" : "rgba(230, 235, 169, .36)";
      ctx.beginPath();
      ctx.arc(x - 6, base - height * 0.72, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawStreetLights() {
    const offset = (state.distance * 0.42) % 276;
    const night = state.level === 4;
    for (let i = -1; i < 5; i += 1) {
      const x = i * 276 - offset + 145;
      const top = 198 + (i % 2) * 17;
      ctx.strokeStyle = night ? "#40506b" : "#545966";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, ROAD_TOP - 5);
      ctx.lineTo(x, top);
      ctx.quadraticCurveTo(x, top - 8, x + 17, top - 8);
      ctx.stroke();
      ctx.fillStyle = night ? "#ff83a0" : "#ffe5b1";
      ctx.shadowColor = night ? "#ff6688" : "#ffe5b1";
      ctx.shadowBlur = night ? 13 : 7;
      ctx.beginPath();
      ctx.ellipse(x + 18, top - 8, 8, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  }

  function drawRamps() {
    const offset = (state.distance * 0.58) % 720;
    for (let i = -1; i < 3; i += 1) {
      const x = i * 720 - offset + 92;
      const y = ROAD_TOP - 7;
      ctx.fillStyle = state.level === 4 ? "#424461" : "#62717a";
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 15, y - 4, x + 36, y - 30);
      ctx.lineTo(x + 105, y - 30);
      ctx.lineTo(x + 105, y);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = state.level === 4 ? "#ff7794" : "#e4c47f";
      ctx.fillRect(x + 36, y - 32, 72, 3);
      ctx.strokeStyle = "rgba(235, 239, 230, .32)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 18, y - 7);
      ctx.quadraticCurveTo(x + 31, y - 17, x + 43, y - 27);
      ctx.stroke();
    }
  }

  function drawParkFence() {
    const offset = (state.distance * 0.66) % 64;
    const railY = ROAD_TOP - 18;
    ctx.strokeStyle = state.level === 4 ? "rgba(255, 118, 151, .62)" : "rgba(242, 222, 187, .68)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, railY);
    ctx.lineTo(WIDTH, railY);
    ctx.moveTo(0, railY - 10);
    ctx.lineTo(WIDTH, railY - 10);
    ctx.stroke();
    ctx.fillStyle = "#505b64";
    for (let x = -offset; x < WIDTH; x += 64) {
      ctx.fillRect(x, railY - 16, 3, 18);
    }
  }

  function drawTrackMarkings() {
    const offset = (state.distance * 0.92) % 132;
    const trim = state.level === 4
      ? "#ff6587"
      : state.level === 3 ? "#ffb454" : state.level === 2 ? "#65e8dc" : "#d7fb5b";
    ctx.fillStyle = trim;
    ctx.fillRect(0, ROAD_TOP + 3, WIDTH, 3);
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = "#d5ddd9";
    for (const y of [355, 410, 465]) {
      for (let x = -offset; x < WIDTH; x += 132) {
        ctx.fillRect(x, y, 70, 3);
      }
    }
    ctx.globalAlpha = 1;

    ctx.fillStyle = "rgba(215, 251, 91, .14)";
    ctx.fillRect(0, ROAD_TOP + 12, WIDTH, 5);
    ctx.fillRect(0, ROAD_BOTTOM - 13, WIDTH, 5);
    ctx.fillStyle = "rgba(240, 244, 238, .16)";
    for (let x = -((state.distance * 0.72) % 44); x < WIDTH; x += 44) {
      ctx.fillRect(x, ROAD_TOP + 8, 19, 2);
      ctx.fillRect(x + 17, ROAD_BOTTOM - 7, 19, 2);
    }

    ctx.save();
    ctx.globalAlpha = 0.24;
    ctx.fillStyle = "#aebac0";
    for (let x = -((state.distance * 0.48) % 96); x < WIDTH; x += 96) {
      ctx.fillRect(x, ROAD_TOP + 44, 2, 2);
      ctx.fillRect(x + 28, ROAD_TOP + 72, 2, 2);
      ctx.fillRect(x + 66, ROAD_TOP + 111, 2, 2);
    }
    ctx.restore();
  }

  function drawTrackBoundaries() {
    const top = ROAD_TOP + 6;
    const trackHeight = ROAD_BOTTOM - top;
    const bounds = getTrackBounds();
    const boundaryColor = state.level === 4
      ? "#ff6587"
      : state.level === 3 ? "#ffb454" : state.level === 2 ? "#65e8dc" : "#d7fb5b";
    ctx.fillStyle = "rgba(13, 20, 30, .42)";
    ctx.fillRect(0, top, bounds.min, trackHeight);
    ctx.fillRect(bounds.max, top, WIDTH - bounds.max, trackHeight);

    ctx.fillStyle = boundaryColor;
    ctx.globalAlpha = 0.82;
    ctx.fillRect(bounds.min, top, 3, trackHeight);
    ctx.fillRect(bounds.max - 3, top, 3, trackHeight);
    ctx.globalAlpha = 1;

    ctx.fillStyle = "rgba(238, 244, 238, .62)";
    for (let y = top + 8; y < ROAD_BOTTOM - 8; y += 24) {
      ctx.fillRect(bounds.min + 5, y, 3, 10);
      ctx.fillRect(bounds.max - 8, y, 3, 10);
    }
  }

  function drawObstacle(obstacle) {
    const projection = projectObstacle(obstacle);
    const { x, y, scale } = projection;
    if (x < -100 || x > WIDTH + 100) return;
    if (obstacle.motion && obstacle.warning) {
      const pulse = 0.72 + Math.sin(state.elapsed * 16) * 0.22;
      const warningY = y - (obstacle.height + 24) * scale;
      const radius = 11 * scale;
      ctx.save();
      ctx.globalAlpha = pulse;
      ctx.fillStyle = "#ffd45c";
      ctx.beginPath();
      ctx.moveTo(x, warningY - radius);
      ctx.lineTo(x + radius, warningY + radius * 0.7);
      ctx.lineTo(x - radius, warningY + radius * 0.7);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#28303c";
      ctx.font = `700 ${Math.max(9, 12 * scale)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("!", x, warningY + radius * 0.15);
      ctx.restore();
    }
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    if (obstacle.angle) ctx.rotate(obstacle.angle);

    ctx.fillStyle = "rgba(12, 20, 29, .3)";
    ctx.beginPath();
    ctx.ellipse(0, -1, obstacleSpecs[obstacle.kind].width * 0.48, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    if (obstacle.kind === "cone") {
      ctx.fillStyle = "#ff855e";
      ctx.beginPath();
      ctx.moveTo(-2, -obstacle.height);
      ctx.lineTo(14, -2);
      ctx.lineTo(-14, -2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#f4d0aa";
      ctx.fillRect(-9, -11, 18, 3);
      ctx.fillStyle = "#cf624e";
      ctx.fillRect(-14, -3, 28, 4);
    } else if (obstacle.kind === "box") {
      ctx.fillStyle = "#714c36";
      ctx.fillRect(-21, -obstacle.height, 42, obstacle.height);
      ctx.fillStyle = "#a96f43";
      ctx.fillRect(-18, -obstacle.height + 3, 35, obstacle.height - 6);
      ctx.strokeStyle = "rgba(67, 45, 37, .75)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-18, -obstacle.height + 4);
      ctx.lineTo(17, -4);
      ctx.moveTo(17, -obstacle.height + 4);
      ctx.lineTo(-18, -4);
      ctx.stroke();
      ctx.fillStyle = "#d1a26d";
      ctx.fillRect(-16, -obstacle.height + 7, 32, 3);
    } else if (obstacle.kind === "barrier") {
      ctx.fillStyle = "#e4d8c2";
      ctx.fillRect(-33, -obstacle.height + 5, 66, 25);
      ctx.fillStyle = "#ee795d";
      ctx.fillRect(-33, -obstacle.height + 9, 66, 13);
      ctx.save();
      ctx.beginPath();
      ctx.rect(-33, -obstacle.height + 9, 66, 13);
      ctx.clip();
      ctx.strokeStyle = "#fff0d4";
      ctx.lineWidth = 8;
      for (let stripe = -50; stripe < 70; stripe += 24) {
        ctx.beginPath();
        ctx.moveTo(stripe, -obstacle.height + 23);
        ctx.lineTo(stripe + 19, -obstacle.height + 7);
        ctx.stroke();
      }
      ctx.restore();
      ctx.fillStyle = "#d6d3c8";
      ctx.fillRect(-27, -5, 8, 8);
      ctx.fillRect(19, -5, 8, 8);
    } else if (obstacle.kind === "ramp") {
      ctx.fillStyle = "#693f35";
      ctx.beginPath();
      ctx.moveTo(-36, -2);
      ctx.lineTo(36, -2);
      ctx.lineTo(36, -10);
      ctx.lineTo(-36, -obstacle.height);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#d27b54";
      ctx.beginPath();
      ctx.moveTo(-34, -obstacle.height + 3);
      ctx.lineTo(34, -12);
      ctx.lineTo(34, -8);
      ctx.lineTo(-34, -2);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 220, 174, .72)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-25, -obstacle.height + 7);
      ctx.lineTo(25, -11);
      ctx.stroke();
    } else if (obstacle.kind === "roadblock") {
      ctx.fillStyle = "#aab2ad";
      ctx.beginPath();
      ctx.moveTo(-31, -obstacle.height);
      ctx.lineTo(31, -obstacle.height);
      ctx.lineTo(36, -4);
      ctx.lineTo(-36, -4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#d6dbd3";
      ctx.fillRect(-29, -obstacle.height + 5, 58, 15);
      ctx.save();
      ctx.beginPath();
      ctx.rect(-29, -obstacle.height + 5, 58, 15);
      ctx.clip();
      ctx.strokeStyle = "#ed7959";
      ctx.lineWidth = 10;
      for (let stripe = -45; stripe < 65; stripe += 22) {
        ctx.beginPath();
        ctx.moveTo(stripe, -obstacle.height + 22);
        ctx.lineTo(stripe + 19, -obstacle.height + 3);
        ctx.stroke();
      }
      ctx.restore();
      ctx.fillStyle = "#77818a";
      ctx.fillRect(-34, -5, 68, 4);
    }
    ctx.restore();
  }

  function drawImpactEffects() {
    for (const effect of state.impactEffects) {
      const progress = effect.elapsed / effect.duration;
      ctx.save();
      ctx.globalAlpha = 1 - progress;
      ctx.strokeStyle = effect.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(effect.x, effect.y, 8 + progress * 24, 0, Math.PI * 2);
      ctx.stroke();
      for (const particle of effect.particles) {
        ctx.fillStyle = effect.color;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size * (1 - progress * 0.35), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.font = "800 12px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineWidth = 3;
      ctx.strokeStyle = "rgba(22, 30, 40, .9)";
      const labelY = effect.y - 17 - progress * 22;
      ctx.strokeText(effect.label, effect.x, labelY);
      ctx.fillStyle = effect.color;
      ctx.fillText(effect.label, effect.x, labelY);
      ctx.restore();
    }
  }

  function drawPickup(pickup) {
    const depth = pickup.distance - state.distance;
    const x = pickup.x;
    if (x < -50 || x > WIDTH + 50) return;
    const y = ROAD_TOP + 52 + Math.max(0, Math.min(1, 1 - depth / 950)) * 78;
    const pulse = 1 + Math.sin(state.elapsed * 7 + depth) * 0.12;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = "#d7fb5b";
    ctx.shadowColor = "#d7fb5b";
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#344222";
    ctx.font = "bold 11px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("+", 0, 1);
    ctx.restore();
  }

  function drawLimb(points, color, width) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i += 1) {
      ctx.lineTo(points[i][0], points[i][1]);
    }
    ctx.stroke();
  }

  function drawSkateboard(jumpHeight, boardAngle, cycle, speedBoost, boardSlide) {
    ctx.save();
    ctx.translate(boardSlide, -jumpHeight);
    ctx.rotate(boardAngle);
    ctx.fillStyle = "#252b35";
    ctx.fillRect(-22, 8, 5, 9);
    ctx.fillRect(17, 8, 5, 9);
    ctx.strokeStyle = "#252b35";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-19, 11);
    ctx.lineTo(-19, 17);
    ctx.moveTo(19, 11);
    ctx.lineTo(19, 17);
    ctx.stroke();
    ctx.fillStyle = "#d7fb5b";
    ctx.beginPath();
    ctx.moveTo(-31, 5);
    ctx.quadraticCurveTo(-36, 5, -34, 9);
    ctx.lineTo(-29, 12);
    ctx.lineTo(29, 12);
    ctx.quadraticCurveTo(36, 12, 34, 8);
    ctx.lineTo(31, 5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#f18564";
    ctx.fillRect(-9, 7, 18, 2);
    const wheelSpin = state.distance * 0.22 + cycle * 0.08;
    for (const wheelX of [-19, 19]) {
      ctx.fillStyle = "#171e28";
      ctx.beginPath();
      ctx.arc(wheelX, 18, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#9ca7a7";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(wheelX, 18, 2.2, wheelSpin, wheelSpin + Math.PI * 1.5);
      ctx.stroke();
      ctx.globalAlpha = speedBoost ? 0.85 : Math.min(0.38, state.speed / Math.max(1, currentLevel().speed) * 0.38);
      ctx.strokeStyle = speedBoost ? "#d7fb5b" : "#e4ece9";
      ctx.lineWidth = speedBoost ? 2 : 1.2;
      ctx.beginPath();
      ctx.arc(wheelX, 18, 6, wheelSpin - 0.55, wheelSpin + 0.5);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  function drawSkater() {
    const menuIdle = state.mode === "ready" && !ui.mainMenu.hidden;
    const jumping = state.playerAnimation === "jumping";
    const landing = state.playerAnimation === "landing";
    const falling = state.playerAnimation === "falling";
    const leaningLeft = state.playerAnimation === "leanLeft";
    const leaningRight = state.playerAnimation === "leanRight";
    const speedBoost = state.playerAnimation === "speedBoost";
    const crouching = state.crouching && !jumping && !landing && !falling;
    const crouch = crouching ? 1 : speedBoost ? 0.48 : 0;
    const jumpProgress = jumping ? 1 - state.jumpTime / state.jumpDuration : 0;
    const landingProgress = landing
      ? 1 - state.playerAnimationTimer / Math.max(0.001, state.playerAnimationDuration)
      : 0;
    const fallProgress = falling
      ? 1 - state.playerAnimationTimer / Math.max(0.001, state.playerAnimationDuration)
      : 0;
    const jumpHeight = jumping ? Math.sin(jumpProgress * Math.PI) * 76 : menuIdle ? (Math.sin(state.elapsed * 2.8) + 1) * 4 : 0;
    const fallDrop = falling ? Math.sin(fallProgress * Math.PI / 2) * 18 : 0;
    const x = menuIdle ? 245 + Math.sin(state.elapsed * 0.7) * 8 : state.playerX;
    const groundY = ROAD_BOTTOM - 21;
    const flicker = state.invulnerable > 0 && !falling && Math.floor(state.elapsed * 14) % 2 === 0;
    if (flicker) return;

    const cycle = state.elapsed * (menuIdle ? 5 : 10);
    const skating = state.playerAnimation === "skating" || leaningLeft || leaningRight || speedBoost;
    const stride = skating
      ? Math.sin(cycle * (speedBoost ? 1.18 : 1)) * (crouching ? 2 : speedBoost ? 4 : 7)
      : 0;
    const tuck = jumping ? Math.sin(jumpProgress * Math.PI) : 0;
    const squash = landing ? Math.sin(landingProgress * Math.PI) * 0.18 : 0;
    const balanceSway = jumping ? Math.sin(state.elapsed * 9) * 0.045 : Math.sin(state.elapsed * 2.8) * 0.025;
    const balanceRecovery = Math.max(0, Math.min(1, (65 - state.balance) / 65));
    const balanceWobble = Math.sin(state.elapsed * (11 + balanceRecovery * 8) + state.distance * 0.012) *
      balanceRecovery * 0.17;
    const leanBias = leaningLeft ? -0.14 : leaningRight ? 0.14 : speedBoost ? 0.1 : 0;
    const bodyLean = falling
      ? state.fallDirection * fallProgress * 1.12
      : state.bodyLean + leanBias + (jumping ? state.lean * 0.05 : 0) + balanceSway + balanceWobble;

    ctx.save();
    ctx.translate(x, groundY);
    ctx.scale(1.13, 1.13);
    ctx.fillStyle = `rgba(11, 16, 23, ${Math.max(0.13, 0.34 - jumpHeight / 340)})`;
    ctx.beginPath();
    ctx.ellipse(0, 20 + jumpHeight * 0.38, 31 - jumpHeight * 0.09, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    const landingTilt = landing ? Math.sin(landingProgress * Math.PI * 2) * 0.06 : 0;
    const fallTilt = falling ? state.fallDirection * fallProgress * 0.22 : 0;
    drawSkateboard(
      jumpHeight,
      bodyLean * 0.2 + (jumping ? Math.sin(jumpProgress * Math.PI) * 0.13 : 0) + landingTilt + fallTilt,
      cycle,
      state.speedBoostActive,
      falling ? state.fallDirection * fallProgress * 15 : 0
    );

    ctx.save();
    ctx.translate(0, -jumpHeight + fallDrop);
    ctx.rotate(bodyLean);
    ctx.translate(0, crouch * 4);
    ctx.scale(1 + squash * 0.35, 1 - squash - crouch * 0.1);

    const leftKnee = falling
      ? [-17 - fallProgress * 5, -12]
      : [-10 - stride * 0.25, -10 - tuck * 7 + squash * 8 + crouch * 6];
    const leftFoot = falling
      ? [-25 - fallProgress * 7, 1]
      : [-13 + stride, 1 - tuck * 11 + squash * 11 + crouch * 2];
    const rightKnee = falling
      ? [15 + fallProgress * 5, -9]
      : [9 + stride * 0.25, -11 - tuck * 6 + squash * 8 + crouch * 6];
    const rightFoot = falling
      ? [25 + fallProgress * 7, 2]
      : [13 - stride, 2 - tuck * 10 + squash * 11 + crouch * 2];
    drawLimb([[-6, -23 + crouch * 3], leftKnee, leftFoot], "#273443", 8);
    drawLimb([[6, -23 + crouch * 3], rightKnee, rightFoot], "#273443", 8);
    ctx.fillStyle = "#ff8965";
    ctx.beginPath();
    ctx.arc(leftKnee[0], leftKnee[1], 3, 0, Math.PI * 2);
    ctx.arc(rightKnee[0], rightKnee[1], 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f3d9bd";
    ctx.beginPath();
    ctx.ellipse(leftFoot[0] - 2, leftFoot[1] + 1, 7, 3.5, -0.12, 0, Math.PI * 2);
    ctx.ellipse(rightFoot[0] + 2, rightFoot[1] + 1, 7, 3.5, 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#d7fb5b";
    ctx.fillRect(leftFoot[0] - 6, leftFoot[1] - 3, 5, 2);
    ctx.fillRect(rightFoot[0] + 1, rightFoot[1] - 3, 5, 2);

    ctx.fillStyle = "#e97f61";
    ctx.beginPath();
    ctx.moveTo(-9, -53 + crouch * 5);
    ctx.quadraticCurveTo(0, -57 + crouch * 5, 9, -52 + crouch * 5);
    ctx.lineTo(12, -25 + crouch * 3);
    ctx.quadraticCurveTo(0, -19 + crouch * 3, -12, -25 + crouch * 3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#f2c875";
    ctx.beginPath();
    ctx.moveTo(-5, -51);
    ctx.lineTo(5, -52);
    ctx.lineTo(7, -28);
    ctx.lineTo(-5, -28);
    ctx.closePath();
    ctx.fill();

    let leftArm;
    let rightArm;
    if (falling) {
      leftArm = [[-7, -47], [-19 - fallProgress * 8, -39], [-34 - fallProgress * 8, -37]];
      rightArm = [[7, -47], [19 + fallProgress * 8, -36], [34 + fallProgress * 8, -38]];
    } else if (jumping) {
      leftArm = [[-7, -48], [-18, -57 - tuck * 3], [-26, -64]];
      rightArm = [[7, -48], [17, -59 - tuck * 2], [25, -65]];
    } else if (speedBoost) {
      leftArm = [[-7, -48], [-17, -42], [-24, -39]];
      rightArm = [[7, -48], [17, -42], [24, -39]];
    } else if (leaningLeft || leaningRight) {
      const direction = leaningLeft ? -1 : 1;
      leftArm = [[-7, -48], [-18 + direction * 2, -40], [-29 + direction * 4, -34 - balanceRecovery * 8]];
      rightArm = [[7, -48], [18 + direction * 2, -43], [29 + direction * 4, -48 + balanceRecovery * 5]];
    } else {
      const armSwing = Math.sin(cycle + Math.PI / 2) * 5;
      leftArm = [[-7, -48 + crouch * 4], [-18, -42 - armSwing + crouch * 4], [-27 - balanceRecovery * 5, -47 + armSwing - balanceRecovery * 6 + crouch * 4]];
      rightArm = [[7, -48 + crouch * 4], [18, -43 + armSwing + crouch * 4], [27 + balanceRecovery * 5, -48 - armSwing - balanceRecovery * 6 + crouch * 4]];
    }
    drawLimb(leftArm, "#e97f61", 6);
    drawLimb(rightArm, "#e97f61", 6);
    for (const hand of [leftArm[2], rightArm[2]]) {
      ctx.fillStyle = "#f3d9bd";
      ctx.beginPath();
      ctx.arc(hand[0], hand[1], 3.3, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "#f3d9bd";
    ctx.beginPath();
    ctx.arc(0, -65 + crouch * 7, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#232d3a";
    ctx.beginPath();
    ctx.arc(0, -68 + crouch * 7, 10.5, Math.PI, Math.PI * 2);
    ctx.lineTo(11, -64 + crouch * 7);
    ctx.quadraticCurveTo(0, -60 + crouch * 7, -11, -64 + crouch * 7);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#d7fb5b";
    ctx.fillRect(-6, -75 + crouch * 7, 12, 2);
    ctx.fillStyle = "#344050";
    ctx.fillRect(4, -65 + crouch * 7, 2, 2);
    ctx.restore();
    ctx.restore();
  }

  function drawOverlay() {
    if (state.mode === "playing" || (state.mode === "ready" && !ui.mainMenu.hidden)) return;
    if (state.mode === "victory") {
      ctx.save();
      for (const particle of state.victoryParticles) {
        ctx.save();
        ctx.translate(particle.x, particle.y);
        ctx.rotate(particle.rotation);
        ctx.fillStyle = particle.color;
        ctx.globalAlpha = 0.9;
        ctx.fillRect(-particle.size / 2, -particle.size * 0.35, particle.size, particle.size * 0.7);
        ctx.restore();
      }
      ctx.restore();
      return;
    }
    if (state.mode === "levelComplete" || state.mode === "gameover") return;
    ctx.fillStyle = "rgba(12, 17, 27, .57)";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    let title = "READY TO ROLL?";
    let subtitle = "Dodge the blockers. Grab the glow. Stay balanced.";
    if (state.mode === "paused") {
      title = "TAKE A BREATHER";
      subtitle = "Press Enter or Esc when you're ready.";
    }
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#d7fb5b";
    ctx.font = "500 12px 'DM Mono', monospace";
    ctx.fillText(`SKATE SPRINT  /  ${String(state.level + 1).padStart(2, "0")} — ${currentLevel().name.toUpperCase()}`, WIDTH / 2, 201);
    ctx.fillStyle = "#f4f5f7";
    ctx.font = "700 36px 'Space Grotesk', sans-serif";
    ctx.fillText(title, WIDTH / 2, 248);
    ctx.fillStyle = "#c0c6d0";
    ctx.font = "14px 'Space Grotesk', sans-serif";
    ctx.fillText(subtitle, WIDTH / 2, 283);
    ctx.fillStyle = "#d7fb5b";
    ctx.font = "10px 'DM Mono', monospace";
    const prompt = state.mode === "paused"
      ? "ENTER / ESC TO CONTINUE"
      : "PRESS ENTER OR CLICK START RUN";
    ctx.fillText(prompt, WIDTH / 2, 328);
  }

  function render() {
    const shake = state.screenShake;
    ctx.save();
    if (shake > 0.05) {
      ctx.translate(Math.sin(state.elapsed * 96) * shake, Math.cos(state.elapsed * 83) * shake * 0.55);
    }
    drawBackground();
    drawTargetZones();
    drawFinishLine();
    for (const pickup of state.pickups) drawPickup(pickup);
    for (const obstacle of state.obstacles) drawObstacle(obstacle);
    drawSkateEffects();
    drawSkater();
    drawImpactEffects();
    ctx.restore();
    if (state.hitFlash > 0) {
      ctx.fillStyle = `rgba(255, 68, 78, ${state.hitFlash * 0.22})`;
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
    }
    drawOverlay();
  }

  function frame(timestamp) {
    const dt = Math.min(0.04, state.lastFrame ? (timestamp - state.lastFrame) / 1000 : 0);
    state.lastFrame = timestamp;
    update(dt);
    render();
    requestAnimationFrame(frame);
  }

  function jump() {
    if (state.mode === "playing" && state.jumpTime <= 0 && state.playerAnimation !== "falling") {
      state.jumpDuration = 0.68;
      state.jumpTime = 0.68;
      state.clearedObstacleThisJump = false;
      setPlayerAnimation("jumping", 0.68);
      playSfx("jump");
    }
  }

  function ensureAudioContext() {
    if (state.muted) return null;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    if (!audioContext) {
      audioContext = new AudioContextClass();
      audioBus = audioContext.createGain();
      audioBus.gain.value = 0;
      audioBus.connect(audioContext.destination);

      const sampleRate = audioContext.sampleRate;
      const buffer = audioContext.createBuffer(1, sampleRate, sampleRate);
      const samples = buffer.getChannelData(0);
      const fadeSamples = Math.max(1, Math.floor(sampleRate * 0.005));
      for (let i = 0; i < samples.length; i += 1) {
        const edgeFade = Math.min(1, i / fadeSamples, (samples.length - i - 1) / fadeSamples);
        samples[i] = (Math.random() * 2 - 1) * Math.max(0, edgeFade);
      }

      rollingSource = audioContext.createBufferSource();
      rollingSource.buffer = buffer;
      rollingSource.loop = true;
      rollingFilter = audioContext.createBiquadFilter();
      rollingFilter.type = "lowpass";
      rollingFilter.frequency.value = rollingFilterTarget;
      rollingGain = audioContext.createGain();
      rollingGain.gain.value = 0;
      rollingSource.connect(rollingFilter);
      rollingFilter.connect(rollingGain);
      rollingGain.connect(audioBus);
      rollingSource.start();
    }
    if (audioContext.state === "suspended") {
      const resumeRequest = audioContext.resume();
      if (resumeRequest && typeof resumeRequest.catch === "function") {
        resumeRequest.catch(error => console.warn("Skate Sprint audio could not resume:", error));
      }
    }
    return audioContext;
  }

  function updateAudioMix() {
    if (!audioContext || !audioBus) return;
    const now = audioContext.currentTime;
    const targetVolume = state.muted ? 0 : Math.max(0, Math.min(1, state.soundVolume));
    audioBus.gain.cancelScheduledValues(now);
    audioBus.gain.setValueAtTime(audioBus.gain.value, now);
    audioBus.gain.linearRampToValueAtTime(targetVolume, now + 0.07);
  }

  function updateRollingSound() {
    if (!audioContext || !rollingGain || !rollingFilter) return;
    const now = audioContext.currentTime;
    const levelSpeed = Math.max(1, currentLevel().speed);
    const speedRatio = Math.max(0, Math.min(1, state.speed / levelSpeed));
    const isRolling = !state.muted && state.mode === "playing" &&
      state.playerAnimation !== "falling" && state.speed > 20;
    const targetGain = isRolling ? 0.004 + speedRatio * 0.014 : 0;
    const targetFilter = 240 + speedRatio * 360;

    if (Math.abs(targetGain - rollingGainTarget) >= 0.001) {
      rollingGain.gain.cancelScheduledValues(now);
      rollingGain.gain.setTargetAtTime(targetGain, now, 0.12);
      rollingGainTarget = targetGain;
    }
    if (Math.abs(targetFilter - rollingFilterTarget) >= 8) {
      rollingFilter.frequency.cancelScheduledValues(now);
      rollingFilter.frequency.setTargetAtTime(targetFilter, now, 0.15);
      rollingFilterTarget = targetFilter;
    }
  }

  function playSfx(name) {
    const context = ensureAudioContext();
    if (!context || state.soundVolume <= 0) return;
    const now = context.currentTime;
    const cooldown = soundCooldowns[name] || 0;
    if (soundEventTimes[name] !== undefined && now - soundEventTimes[name] < cooldown) return;
    soundEventTimes[name] = now;

    switch (name) {
      case "jump":
        playTone(240, 0.14, "triangle", 0.055, 590);
        playTone(510, 0.09, "sine", 0.022, 760, 0.025);
        break;
      case "landing":
        playTone(165, 0.12, "triangle", 0.065, 78);
        playTone(520, 0.055, "square", 0.016, 220, 0.008);
        break;
      case "collision":
        playTone(112, 0.2, "sawtooth", 0.075, 48);
        playTone(72, 0.14, "triangle", 0.035, 52, 0.012);
        break;
      case "balanceWarning":
        playTone(760, 0.12, "sine", 0.035, 520);
        break;
      case "speedBoost":
        playTone(320, 0.22, "triangle", 0.055, 900);
        playTone(660, 0.13, "sine", 0.022, 980, 0.04);
        break;
      case "victory":
        playTone(523.25, 0.22, "triangle", 0.055, 523.25, 0);
        playTone(659.25, 0.24, "triangle", 0.055, 659.25, 0.09);
        playTone(783.99, 0.34, "triangle", 0.065, 783.99, 0.18);
        break;
      case "gameOver":
        playTone(260, 0.42, "sawtooth", 0.07, 72);
        playTone(140, 0.32, "triangle", 0.032, 52, 0.06);
        break;
      default:
        return;
    }
  }

  function playTone(frequency, duration, type, volume = 0.06, endFrequency = frequency, delay = 0) {
    const context = ensureAudioContext();
    if (!context || state.soundVolume <= 0) return;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const startAt = context.currentTime + Math.max(0, delay);
    const peak = Math.min(0.1, Math.max(0.001, volume));
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, startAt);
    if (endFrequency !== frequency) {
      oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, endFrequency), startAt + duration * 0.85);
    }
    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.exponentialRampToValueAtTime(peak, startAt + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
    oscillator.connect(gain);
    gain.connect(audioBus);
    oscillator.start(startAt);
    oscillator.stop(startAt + duration + 0.015);
  }

  function onKeyDown(event) {
    const key = event.key.toLowerCase();
    if (["arrowleft", "arrowright", "arrowdown", "arrowup", " "].includes(key)) event.preventDefault();
    keys.add(key);
    if (event.repeat) return;
    if (key === "r") {
      if (state.mode === "ready" || !ui.menuModal.hidden) return;
      event.preventDefault();
      retryCurrentLevel();
    } else if (key === "enter") {
      if (!ui.menuModal.hidden) return;
      if (state.mode === "ready" && !ui.mainMenu.hidden) startMenuGame();
      else if (state.mode !== "playing") advanceLevel();
    } else if (key === "escape") {
      if (!ui.menuModal.hidden) closeMenuDialog();
      else pauseRun();
    } else if (key === " " || key === "arrowup" || key === "w") {
      jump();
    }
  }

  function onKeyUp(event) {
    keys.delete(event.key.toLowerCase());
  }

  ui.playButton.addEventListener("click", () => {
    if (state.mode === "playing") return;
    advanceLevel();
  });
  ui.resultRetryButton.addEventListener("click", retryCurrentLevel);
  ui.resultMenuButton.addEventListener("click", returnToMainMenu);
  ui.resultNextButton.addEventListener("click", goToNextLevel);
  ui.soundButton.addEventListener("click", () => {
    setMuted(!state.muted);
  });
  ui.menuPlayButton.addEventListener("click", startMenuGame);
  ui.menuLevelButton.addEventListener("click", () => openMenuDialog("levels", ui.menuLevelButton));
  ui.menuHowToButton.addEventListener("click", () => openMenuDialog("howto", ui.menuHowToButton));
  ui.menuSoundButton.addEventListener("click", () => openMenuDialog("sound", ui.menuSoundButton));
  ui.closeMenuModal.addEventListener("click", () => closeMenuDialog());
  ui.menuModal.addEventListener("click", event => {
    if (event.target === ui.menuModal || event.target.classList.contains("modal-backdrop")) closeMenuDialog();
  });
  ui.modalBody.addEventListener("click", event => {
    const levelButton = event.target.closest("[data-level-index]");
    if (levelButton) {
      selectLevel(Number(levelButton.dataset.levelIndex));
      return;
    }
    if (event.target.closest("#playSelectedLevel")) {
      startMenuGame();
      return;
    }
    if (event.target.closest("#dialogSoundToggle")) {
      setMuted(!state.muted);
      return;
    }
    if (event.target.closest("[data-close-menu-dialog]")) closeMenuDialog();
  });
  ui.modalBody.addEventListener("input", event => {
    if (event.target.id !== "soundVolume") return;
    const volume = Number(event.target.value);
    if (!Number.isFinite(volume)) return;
    state.soundVolume = Math.max(0, Math.min(1, volume));
    updateAudioMix();
    const output = document.getElementById("soundVolumeValue");
    if (output) output.value = `${Math.round(state.soundVolume * 100)}%`;
  });
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  window.addEventListener("blur", () => keys.clear());
  updateInterface();
  requestAnimationFrame(frame);
})();
