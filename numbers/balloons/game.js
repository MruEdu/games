(function () {
  const STORE_KEY = "vibestat-numbers-progress-v1";
  const PRAISE = ["참 잘했습니다!", "최고입니다!", "멋져요!", "팡! 정답이에요!", "대단해요!"];
  const COLORS = ["#e76f51", "#2a9d8f", "#e9c46a", "#4d96ff", "#f28482", "#9b5de5"];
  const STAGES = [
    { id: 1, title: "1단계", name: "같은 숫자", rule: "큰 숫자와 같은 풍선을 톡 누르세요.", kind: "match", max: 5, count: 4 },
    { id: 2, title: "2단계", name: "더하기 5까지", rule: "식을 보고, 답이 적힌 풍선을 톡 누르세요.", kind: "add", max: 5, count: 4 },
    { id: 3, title: "3단계", name: "더하기 10까지", rule: "식을 보고, 답이 적힌 풍선을 톡 누르세요.", kind: "add", max: 10, count: 5 },
    { id: 4, title: "4단계", name: "빼기 10까지", rule: "식을 보고, 답이 적힌 풍선을 톡 누르세요.", kind: "sub", max: 10, count: 5 },
    { id: 5, title: "5단계", name: "섞어서 20까지", rule: "더하기와 빼기를 보고, 답 풍선을 톡 누르세요.", kind: "mix", max: 20, count: 6 },
  ];
  const ROUND = 5;

  const state = {
    stage: null,
    answer: 0,
    round: 0,
    locked: false,
    score: 0,
    balloons: { cleared: {}, lastStage: 0 },
  };

  const els = {
    home: document.getElementById("home-panel"),
    play: document.getElementById("play-panel"),
    grid: document.getElementById("stage-grid"),
    greet: document.getElementById("player-greet"),
    score: document.getElementById("score-bar"),
    level: document.getElementById("level-label"),
    problemLabel: document.getElementById("problem-label"),
    problem: document.getElementById("problem-text"),
    round: document.getElementById("round-text"),
    sky: document.getElementById("sky"),
    feedback: document.getElementById("feedback"),
    cheer: document.getElementById("cheer"),
    cheerText: document.getElementById("cheer-text"),
    cheerSub: document.getElementById("cheer-sub"),
    again: document.getElementById("btn-again"),
    nextStage: document.getElementById("btn-next-stage"),
  };

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function readSave() {
    try {
      return (window.VibePlayer && VibePlayer.loadGame("numbers")) || JSON.parse(localStorage.getItem(STORE_KEY) || "{}") || {};
    } catch {
      return {};
    }
  }

  function writeSave(payload) {
    if (window.VibePlayer) VibePlayer.saveGame("numbers", payload);
    localStorage.setItem(STORE_KEY, JSON.stringify(payload));
  }

  function loadProgress() {
    const raw = readSave();
    state.score = Number(raw.score) || 0;
    const balloons = raw.balloons && typeof raw.balloons === "object" ? raw.balloons : {};
    state.balloons = {
      cleared: balloons.cleared && typeof balloons.cleared === "object" ? balloons.cleared : {},
      lastStage: Number(balloons.lastStage) || 0,
    };
  }

  function saveProgress() {
    const raw = readSave();
    const payload = {
      progress: raw.progress || { unlocked: 99, cleared: raw.cleared || {} },
      cleared: raw.cleared || (raw.progress && raw.progress.cleared) || {},
      lastStage: Number(raw.lastStage) || 0,
      score: state.score || 0,
      balloons: state.balloons,
    };
    writeSave(payload);
  }

  function renderScore() {
    const name = window.VibePlayer ? VibePlayer.currentName() : "";
    els.score.textContent = name ? `${name} · ${state.score}점` : `${state.score}점`;
    if (els.greet && window.VibePlayer) els.greet.textContent = VibePlayer.greet();
  }

  function renderStages() {
    els.grid.innerHTML = "";
    STAGES.forEach((stage) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "level-btn" + (state.balloons.cleared[stage.id] ? " cleared" : "");
      btn.innerHTML = `<strong>${stage.title} · ${stage.name}</strong><span>${stage.rule}</span>`;
      btn.addEventListener("click", () => startStage(stage.id));
      els.grid.appendChild(btn);
    });
  }

  function showHome() {
    state.stage = null;
    state.locked = false;
    els.home.hidden = false;
    els.play.hidden = true;
    els.cheer.hidden = true;
    els.sky.hidden = false;
    renderStages();
    renderScore();
  }

  function startStage(id) {
    state.stage = STAGES.find((stage) => stage.id === id) || STAGES[0];
    state.round = 0;
    state.balloons.lastStage = state.stage.id;
    saveProgress();
    els.home.hidden = true;
    els.play.hidden = false;
    els.cheer.hidden = true;
    els.sky.hidden = false;
    els.level.textContent = `${state.stage.title} · ${state.stage.name}`;
    nextRound();
  }

  function makeProblem(stage) {
    if (stage.kind === "match") {
      const answer = randInt(1, stage.max);
      return { text: String(answer), label: "이 숫자와 같은 풍선", answer };
    }
    if (stage.kind === "sub" || (stage.kind === "mix" && Math.random() < 0.5)) {
      const answer = randInt(0, stage.max - 1);
      const b = randInt(1, stage.max - answer);
      const a = answer + b;
      return { text: `${a} − ${b}`, label: "이 식을 계산하세요", answer };
    }
    const a = randInt(1, stage.max - 1);
    const b = randInt(1, stage.max - a);
    return { text: `${a} + ${b}`, label: "이 식을 계산하세요", answer: a + b };
  }

  function choices(answer, count, max, min) {
    const set = new Set([answer]);
    let guard = 0;
    while (set.size < count && guard < 40) {
      guard += 1;
      const delta = randInt(-3, 3) || 1;
      const value = answer + delta;
      if (value >= min && value <= max + 1) set.add(value);
    }
    let extra = min;
    while (set.size < count) {
      if (!set.has(extra)) set.add(extra);
      extra += 1;
    }
    return Array.from(set).sort(() => Math.random() - 0.5);
  }

  function placeBalloons(values) {
    els.sky.innerHTML = "";
    const width = els.sky.clientWidth || 320;
    const height = els.sky.clientHeight || 420;
    const size = width < 420 ? 78 : 92;
    values.forEach((value, index) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "balloon";
      btn.dataset.value = String(value);
      btn.setAttribute("aria-label", `숫자 ${value} 풍선`);
      btn.style.animationDelay = `${index * 0.18}s`;
      const col = index % 3;
      const row = Math.floor(index / 3);
      const x = 12 + col * ((width - size - 24) / 2) + randInt(-6, 6);
      const y = 18 + row * 150 + randInt(0, 16);
      btn.style.left = `${Math.max(8, Math.min(width - size - 8, x))}px`;
      btn.style.top = `${Math.max(8, Math.min(height - 150, y))}px`;
      const body = document.createElement("span");
      body.className = "body";
      const color = COLORS[index % COLORS.length];
      body.style.background = color;
      if (color === "#e9c46a") body.style.color = "#243140";
      body.textContent = String(value);
      const string = document.createElement("span");
      string.className = "string";
      btn.appendChild(body);
      btn.appendChild(string);
      btn.addEventListener("click", () => tapBalloon(btn, value));
      els.sky.appendChild(btn);
    });
  }

  function nextRound() {
    state.locked = false;
    state.round += 1;
    const problem = makeProblem(state.stage);
    state.answer = problem.answer;
    els.problemLabel.textContent = problem.label;
    els.problem.textContent = problem.text;
    els.round.textContent = `${state.round} / ${ROUND}`;
    els.feedback.textContent = "맞는 풍선을 찾아 톡 누르세요.";
    els.feedback.className = "feedback";
    placeBalloons(choices(problem.answer, state.stage.count, state.stage.max, state.stage.kind === "match" ? 1 : 0));
  }

  function popSound() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(520, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(90, ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.07, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.15);
    osc.onended = () => ctx.close();
  }

  function burst(btn) {
    const skyBox = els.sky.getBoundingClientRect();
    const box = btn.getBoundingClientRect();
    const color = btn.querySelector(".body").style.background || "#e76f51";
    for (let i = 0; i < 8; i += 1) {
      const bit = document.createElement("span");
      bit.className = "burst";
      bit.style.background = color;
      bit.style.left = `${box.left - skyBox.left + box.width / 2}px`;
      bit.style.top = `${box.top - skyBox.top + 36}px`;
      bit.style.setProperty("--dx", `${randInt(-46, 46)}px`);
      bit.style.setProperty("--dy", `${randInt(-50, 30)}px`);
      els.sky.appendChild(bit);
    }
  }

  function tapBalloon(btn, value) {
    if (state.locked || !state.stage) return;
    if (value !== state.answer) {
      btn.classList.remove("shake");
      void btn.offsetWidth;
      btn.classList.add("shake");
      els.feedback.textContent = "다른 풍선이에요. 다시 찾아볼까요?";
      els.feedback.className = "feedback bad";
      return;
    }
    state.locked = true;
    popSound();
    burst(btn);
    btn.classList.add("popping");
    state.score += 10;
    saveProgress();
    renderScore();
    els.feedback.textContent = `${PRAISE[randInt(0, PRAISE.length - 1)]} 10점!`;
    els.feedback.className = "feedback good";
    window.setTimeout(() => {
      if (state.round >= ROUND) finishStage();
      else nextRound();
    }, 700);
  }

  function finishStage() {
    state.balloons.cleared[state.stage.id] = true;
    saveProgress();
    els.cheer.hidden = false;
    els.cheerText.textContent = PRAISE[randInt(0, PRAISE.length - 1)];
    els.cheerSub.textContent = `${state.stage.name} 풍선을 모두 터뜨렸어요.`;
    const next = STAGES.find((stage) => stage.id === state.stage.id + 1);
    els.nextStage.hidden = !next;
    els.sky.innerHTML = "";
    els.sky.hidden = true;
    els.cheer.scrollIntoView({ block: "center" });
  }

  document.getElementById("btn-back").addEventListener("click", showHome);
  els.again.addEventListener("click", () => startStage(state.stage.id));
  els.nextStage.addEventListener("click", () => startStage(state.stage.id + 1));

  if (!window.VibePlayer) return;
  loadProgress();
  showHome();
})();
