(function () {
  const HANGUL = ["가", "나", "다", "라", "마", "거", "너", "더", "러", "머", "버", "서", "어", "저", "고", "노", "도", "로", "모", "보", "소", "오", "조", "구", "누", "두", "루", "무", "부", "수", "우", "주"];
  const OUTDOOR_OPS = ["+", "−", "×", "÷"];
  const STORE_KEY = "vibestat-plate-progress-v3";
  const PRAISE = ["참 잘했습니다!", "최고입니다!", "멋져요!", "대단해요!", "정확해요!", "훌륭합니다!"];
  const RETRY = ["괜찮아요. 다시 한번 해볼까요?", "천천히 다시 생각해 보세요.", "거의 다 왔어요. 한 번 더!"];
  const ALL_OPS = ["+", "−", "×", "÷", "(", ")", ",", "²", "^", "√", "!", "P", "C", "평균", "abs", "log", "ln", "sin", "cos", "tan", "π"];
  const STAGES = [
    { id: 1, title: "1단계", name: "두 수 더하기", rule: "숫자 두 개를 더해서 목표 수를 만드세요.", ops: ["+"], useAll: true, maxConcat: 1, kind: "indoor", sourceId: 1 },
    { id: 2, title: "2단계", name: "더하기와 빼기", rule: "숫자 두 개와 더하기·빼기로 목표 수를 만드세요.", ops: ["+", "−"], useAll: true, maxConcat: 1, kind: "indoor", sourceId: 2 },
    { id: 3, title: "3단계", name: "세 수 계산", rule: "숫자 세 개를 모두 써서 목표 수를 만드세요.", ops: ["+", "−"], useAll: true, maxConcat: 1, kind: "indoor", sourceId: 3 },
    { id: 4, title: "4단계", name: "곱하기", rule: "곱하기를 써서 목표 수를 만드세요.", ops: ["+", "−", "×"], useAll: true, maxConcat: 1, kind: "indoor", sourceId: 5 },
    { id: 5, title: "5단계", name: "나누기", rule: "나누기를 써서 목표 수를 만드세요.", ops: ["+", "−", "×", "÷"], useAll: true, maxConcat: 1, kind: "indoor", sourceId: 6 },
    { id: 6, title: "6단계", name: "두 자리 수", rule: "숫자 두 개를 붙여 두 자리 수를 만들 수 있습니다.", ops: ["+", "−"], useAll: false, maxConcat: 2, kind: "indoor", sourceId: 4 },
    { id: 7, title: "7단계", name: "번호판", rule: "뒤 숫자를 보이는 순서대로, 한 자리 또는 두 자리로 읽어 앞 숫자를 만드세요.", ops: ["+", "−", "×", "÷"], useAll: true, maxConcat: 2, kind: "plate", outdoorLike: true },
    { id: 8, title: "8단계", name: "괄호", rule: "목표 수를 만드세요. 여기 있는 연산자는 어느 것을 이용해도 됩니다.", ops: ["+", "−", "×", "÷", "(", ")"], useAll: true, maxConcat: 1, kind: "pick", puzzles: [
      { nums: [4, 3, 6, 5], target: 8, hint: "6×(5−3)−4" },
      { nums: [9, 7, 6, 8], target: 10, hint: "(6×(7+8))÷9" },
      { nums: [2, 3, 4, 5], target: 14, hint: "5×4−3×2" },
      { nums: [8, 2, 3, 1], target: 18, hint: "(8−2)×3" },
      { nums: [7, 5, 2, 4], target: 18, hint: "(7+2)×(5−3)" },
    ] },
    { id: 9, title: "9단계", name: "제곱", rule: "목표 수를 만드세요. 여기 있는 연산자는 어느 것을 이용해도 됩니다.", ops: ["+", "−", "×", "÷", "(", ")", "²"], useAll: true, maxConcat: 1, kind: "pick", puzzles: [
      { nums: [3, 2, 1], target: 12, hint: "3²+2+1" },
      { nums: [4, 2, 2], target: 20, hint: "4²+2+2" },
      { nums: [5, 1, 1], target: 27, hint: "5²+1+1" },
      { nums: [6, 2, 1], target: 39, hint: "6²+2+1" },
      { nums: [4, 3, 1], target: 20, hint: "4²+3+1" },
    ] },
    { id: 10, title: "10단계", name: "괄호와 제곱", rule: "목표 수를 만드세요. 여기 있는 연산자는 어느 것을 이용해도 됩니다.", ops: ["+", "−", "×", "÷", "(", ")", "²"], useAll: true, maxConcat: 1, kind: "pick", puzzles: [
      { nums: [3, 2, 1], target: 24, hint: "(3+2)²−1" },
      { nums: [4, 1, 2], target: 23, hint: "(4+1)²−2" },
      { nums: [2, 3, 1], target: 24, hint: "(2+3)²−1" },
      { nums: [5, 1, 2], target: 34, hint: "(5+1)²−2" },
      { nums: [4, 2, 1], target: 35, hint: "(4+2)²−1" },
    ] },
    { id: 11, title: "11단계", name: "제곱근", rule: "목표 수를 만드세요. 여기 있는 연산자는 어느 것을 이용해도 됩니다.", ops: ["+", "−", "×", "÷", "(", ")", "√"], useAll: true, maxConcat: 1, kind: "pick", puzzles: [
      { nums: [9, 4, 1, 2], target: 6, hint: "√9+√4+2−1" },
      { nums: [4, 4, 1, 1], target: 5, hint: "√4+√4+1×1" },
      { nums: [9, 1, 2, 2], target: 8, hint: "√9+2×2+1" },
      { nums: [9, 4, 2, 1], target: 6, hint: "√9+√4+1" },
      { nums: [4, 1, 2, 2], target: 7, hint: "√4+1+2+2" },
    ] },
    { id: 12, title: "12단계", name: "팩토리얼", rule: "목표 수를 만드세요. 여기 있는 연산자는 어느 것을 이용해도 됩니다.", ops: ["+", "−", "×", "÷", "(", ")", "√", "!"], useAll: true, maxConcat: 1, kind: "pick", puzzles: [
      { nums: [3, 2, 1], target: 9, hint: "3!+2+1" },
      { nums: [4, 2, 1], target: 12, hint: "4!÷2×1" },
      { nums: [3, 3, 1], target: 18, hint: "3!×3×1" },
      { nums: [4, 1, 1], target: 25, hint: "4!+1×1" },
      { nums: [3, 2, 2], target: 10, hint: "3!+2+2" },
    ] },
    { id: 13, title: "13단계", name: "조합", rule: "목표 수를 만드세요. 여기 있는 연산자는 어느 것을 이용해도 됩니다.", ops: ["+", "−", "×", "÷", "(", ")", "√", "!", "C"], useAll: true, maxConcat: 1, kind: "pick", puzzles: [
      { nums: [5, 2, 1], target: 11, hint: "5C2+1" },
      { nums: [6, 2, 3], target: 18, hint: "6C2+3" },
      { nums: [4, 2, 2], target: 8, hint: "4C2+2" },
      { nums: [5, 2, 3], target: 13, hint: "5C2+3" },
      { nums: [6, 2, 1], target: 16, hint: "6C2+1" },
    ] },
    { id: 14, title: "14단계", name: "평균", rule: "목표 수를 만드세요. 여기 있는 연산자는 어느 것을 이용해도 됩니다.", ops: ["+", "−", "×", "÷", "(", ")", ",", "√", "!", "C", "평균"], useAll: true, maxConcat: 1, kind: "pick", puzzles: [
      { nums: [2, 4, 6], target: 4, hint: "평균(2,4,6)" },
      { nums: [3, 5, 7], target: 5, hint: "평균(3,5,7)" },
      { nums: [1, 3, 8], target: 4, hint: "평균(1,3,8)" },
      { nums: [2, 6, 7], target: 5, hint: "평균(2,6,7)" },
      { nums: [4, 5, 9], target: 6, hint: "평균(4,5,9)" },
    ] },
    { id: 15, title: "15단계", name: "거듭제곱", rule: "목표 수를 만드세요. 여기 있는 연산자는 어느 것을 이용해도 됩니다.", ops: ["+", "−", "×", "÷", "(", ")", "^"], useAll: true, maxConcat: 1, kind: "pick", puzzles: [
      { nums: [2, 3, 1], target: 9, hint: "2^3+1" },
      { nums: [3, 2, 1], target: 10, hint: "3^2+1" },
      { nums: [2, 4, 1], target: 17, hint: "2^4+1" },
      { nums: [3, 3, 1], target: 28, hint: "3^3+1" },
      { nums: [2, 5, 1], target: 33, hint: "2^5+1" },
    ] },
    { id: 16, title: "16단계", name: "로그", rule: "목표 수를 만드세요. 여기 있는 연산자는 어느 것을 이용해도 됩니다.", ops: ["+", "−", "×", "÷", "(", ")", "^", "log"], useAll: true, maxConcat: 2, kind: "pick", puzzles: [
      { nums: [1, 0, 2], target: 3, hint: "log(10)+2" },
      { nums: [1, 0, 0], target: 2, hint: "log(100)" },
      { nums: [1, 0, 5], target: 6, hint: "log(10)+5" },
      { nums: [1, 0, 1], target: 2, hint: "log(10)+1" },
      { nums: [1, 0, 8], target: 9, hint: "log(10)+8" },
    ] },
    { id: 17, title: "17단계", name: "삼각함수", rule: "목표 수를 만드세요. 여기 있는 연산자는 어느 것을 이용해도 됩니다. 삼각함수는 도 단위입니다.", ops: ["+", "−", "×", "÷", "(", ")", "^", "log", "sin", "cos"], useAll: false, maxConcat: 2, kind: "pick", puzzles: [
      { nums: [3, 0, 1], target: 0.5, hint: "sin(30)" },
      { nums: [6, 0, 2], target: 0.5, hint: "cos(60)" },
      { nums: [9, 0, 1], target: 1, hint: "sin(90)" },
      { nums: [0, 1, 2], target: 1, hint: "cos(0)" },
      { nums: [3, 0, 2], target: 0.5, hint: "sin(30)" },
    ] },
    { id: 18, title: "18단계", name: "절댓값", rule: "목표 수를 만드세요. 여기 있는 연산자는 어느 것을 이용해도 됩니다.", ops: ["+", "−", "×", "÷", "(", ")", "^", "log", "sin", "cos", "abs"], useAll: true, maxConcat: 1, kind: "pick", puzzles: [
      { nums: [3, 8, 2], target: 7, hint: "abs(3−8)+2" },
      { nums: [2, 9, 1], target: 8, hint: "abs(2−9)+1" },
      { nums: [4, 1, 5], target: 8, hint: "abs(4−1)+5" },
      { nums: [1, 6, 2], target: 7, hint: "abs(1−6)+2" },
      { nums: [5, 9, 3], target: 7, hint: "abs(5−9)+3" },
    ] },
    { id: 19, title: "19단계", name: "번호판", rule: "번호판 숫자로 앞 숫자를 만드세요. 여기 있는 연산자는 어느 것을 이용해도 됩니다.", ops: ALL_OPS, useAll: true, maxConcat: 2, kind: "plate", outdoorLike: true },
  ];

  const INDOOR_LEVELS = [
    { id: 1, title: "1단계", name: "두 수 더하기", rule: "숫자 두 개를 더해서 목표 수를 만드세요.", ops: ["+"], useAll: true, maxConcat: 1 },
    { id: 2, title: "2단계", name: "더하기와 빼기", rule: "숫자 두 개와 더하기·빼기로 목표 수를 만드세요.", ops: ["+", "−"], useAll: true, maxConcat: 1 },
    { id: 3, title: "3단계", name: "세 수 계산", rule: "숫자 세 개를 모두 써서 목표 수를 만드세요.", ops: ["+", "−"], useAll: true, maxConcat: 1 },
    { id: 4, title: "4단계", name: "두 자리 수", rule: "숫자 두 개를 붙여 두 자리 수를 만들 수 있습니다. 예: 2와 4로 24.", ops: ["+", "−"], useAll: false, maxConcat: 2 },
    { id: 5, title: "5단계", name: "곱하기", rule: "곱하기를 써서 목표 수를 만드세요.", ops: ["+", "−", "×"], useAll: true, maxConcat: 1 },
    { id: 6, title: "6단계", name: "나누기", rule: "나누기를 써서 목표 수를 만드세요. 나누어떨어지는 문제만 나옵니다.", ops: ["+", "−", "×", "÷"], useAll: true, maxConcat: 1 },
    { id: 7, title: "7단계", name: "번호판 맛보기", rule: "뒤 숫자를 보이는 순서대로, 한 자리 또는 두 자리로 읽어 앞 숫자를 만드세요.", ops: OUTDOOR_OPS, useAll: true, maxConcat: 2, outdoorLike: true },
  ];

  const ADVANCED_LEVELS = [
    { id: 1, title: "고급 1", name: "괄호", rule: "괄호로 계산 순서를 바꿔 목표 수를 만드세요.", ops: ["+", "−", "×", "÷", "(", ")"], useAll: true, maxConcat: 1 },
    { id: 2, title: "고급 2", name: "세 자리 수", rule: "숫자를 붙여 두 자리·세 자리 수를 만들 수 있습니다.", ops: ["+", "−", "×", "÷", "(", ")"], useAll: false, maxConcat: 3 },
    { id: 3, title: "고급 3", name: "제곱근", rule: "제곱근 기호 √ 를 쓸 수 있습니다. 예: √9 = 3.", ops: ["+", "−", "×", "÷", "(", ")", "√"], useAll: true, maxConcat: 1 },
    { id: 4, title: "고급 4", name: "섞어서 만들기", rule: "두 자리 수, 괄호, 제곱근을 함께 써서 목표 수를 만드세요.", ops: ["+", "−", "×", "÷", "(", ")", "√"], useAll: false, maxConcat: 3 },
  ];

  const state = {
    progress: { unlocked: 99, cleared: {} },
    track: "home",
    outdoorMode: "back",
    playKind: "",
    answerMode: "expr",
    level: null,
    puzzle: null,
    tokens: [],
    streak: 0,
    solved: false,
    nextTimer: 0,
    lastStage: 0,
    score: 0,
  };

  const els = {
    home: document.getElementById("home-panel"),
    indoor: document.getElementById("indoor-panel"),
    advanced: document.getElementById("advanced-panel"),
    play: document.getElementById("play-panel"),
    indoorGrid: document.getElementById("indoor-grid"),
    advancedGrid: document.getElementById("advanced-grid"),
    outdoorTools: document.getElementById("outdoor-tools"),
    levelLabel: document.getElementById("level-label"),
    plateFront: document.getElementById("plate-front"),
    plateHangul: document.getElementById("plate-hangul"),
    plateBack: document.getElementById("plate-back"),
    plateBoard: document.getElementById("plate-board"),
    mentalBoard: document.getElementById("mental-board"),
    mentalExpr: document.getElementById("mental-expr"),
    goalLine: document.getElementById("goal-line"),
    modePick: document.getElementById("mode-pick"),
    stagePick: document.getElementById("stage-pick"),
    outdoorWrap: document.getElementById("outdoor-wrap"),
    gameTitle: document.getElementById("game-title"),
    gameLead: document.getElementById("game-lead"),
    target: document.getElementById("target-num"),
    rule: document.getElementById("rule-text"),
    tiles: document.getElementById("number-tiles"),
    ops: document.getElementById("op-pad"),
    expr: document.getElementById("expr-view"),
    value: document.getElementById("expr-value"),
    feedback: document.getElementById("feedback"),
    next: document.getElementById("btn-next"),
    plateInput: document.getElementById("plate-input"),
    modeBack: document.getElementById("btn-mode-back"),
    modeAll: document.getElementById("btn-mode-all"),
    answerForm: document.getElementById("answer-form"),
    answerInput: document.getElementById("answer-input"),
    builder: document.getElementById("builder"),
    playGuide: document.getElementById("play-guide"),
    groupPad: document.getElementById("group-pad"),
    remain: document.getElementById("remain-text"),
    takeOne: document.getElementById("btn-take-one"),
    takeTwo: document.getElementById("btn-take-two"),
    schoolNote: document.getElementById("school-note"),
    guideExamples: document.getElementById("guide-examples"),
    stageGrid: document.getElementById("stage-grid"),
    stageHeading: document.getElementById("stage-heading"),
    scoreBar: document.getElementById("score-bar"),
    cheer: document.getElementById("cheer"),
    cheerText: document.getElementById("cheer-text"),
    cheerSub: document.getElementById("cheer-sub"),
    homeStreak: document.getElementById("home-streak"),
    playStreak: document.getElementById("play-streak"),
  };

  function mergeCleared(raw) {
    const cleared = {};
    const add = (obj) => {
      Object.keys(obj || {}).forEach((id) => {
        if (obj[id]) cleared[id] = true;
      });
    };
    add(raw.progress && raw.progress.cleared);
    add(raw.cleared);
    if (raw.stageProgress) {
      Object.keys(raw.stageProgress).forEach((key) => add(raw.stageProgress[key] && raw.stageProgress[key].cleared));
    }
    return cleared;
  }

  function loadProgress() {
    try {
      const raw = (window.VibePlayer && VibePlayer.loadGame("plate")) || JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
      state.progress = {
        unlocked: 99,
        cleared: mergeCleared(raw || {}),
      };
      if (raw.lastStage) state.lastStage = Number(raw.lastStage) || 0;
      state.score = Number(raw.score) || 0;
    } catch {
      state.progress = { unlocked: 99, cleared: {} };
      state.score = 0;
    }
  }

  function saveProgress() {
    const payload = {
      progress: state.progress,
      cleared: state.progress.cleared,
      lastStage: state.lastStage || 0,
      score: state.score || 0,
    };
    if (window.VibePlayer) VibePlayer.saveGame("plate", payload);
    localStorage.setItem(STORE_KEY, JSON.stringify(payload));
  }

  function renderScore() {
    const name = window.VibePlayer ? VibePlayer.currentName() : "";
    const text = name ? `${name} · ${state.score}점` : `${state.score}점`;
    if (els.scoreBar) els.scoreBar.textContent = text;
  }

  function currentScoreValue() {
    if (state.track === "outdoor") return 70;
    if (state.level && state.level.id) return state.level.id * 10;
    return 10;
  }

  function clearNextTimer() {
    if (state.nextTimer) {
      clearTimeout(state.nextTimer);
      state.nextTimer = 0;
    }
  }

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function pick(list) {
    return list[randInt(0, list.length - 1)];
  }

  function showPanel(name) {
    els.home.hidden = name !== "home";
    els.indoor.hidden = name !== "indoor";
    els.advanced.hidden = name !== "advanced";
    els.play.hidden = name !== "play";
    document.body.classList.toggle("is-play", name === "play");
  }

  function parsePlate(text) {
    const cleaned = String(text || "").replace(/\s+/g, "");
    const match = cleaned.match(/^(\d{1,3})([가-힣])(\d{3,4})$/);
    if (!match) return null;
    return {
      front: match[1],
      hangul: match[2],
      back: match[3],
    };
  }

  function frontTarget(front) {
    return Number(front);
  }

  function plateDigits(plate) {
    return (plate.front + plate.back).split("").map(Number);
  }

  function backDigits(plate) {
    return plate.back.split("").map(Number);
  }

  function formatFront(front, width) {
    return String(front).padStart(width, "0");
  }

  function makePlateObject(front, hangul, back) {
    return { front: String(front), hangul, back: String(back) };
  }

  function uniquePermutations(digits) {
    const out = [];
    const used = Array(digits.length).fill(false);
    const cur = [];
    function rec() {
      if (cur.length === digits.length) {
        out.push(cur.slice());
        return;
      }
      const seen = new Set();
      for (let i = 0; i < digits.length; i += 1) {
        if (used[i] || seen.has(digits[i])) continue;
        seen.add(digits[i]);
        used[i] = true;
        cur.push(digits[i]);
        rec();
        cur.pop();
        used[i] = false;
      }
    }
    rec();
    return out;
  }

  function splitPatterns(n, maxLen) {
    const out = [];
    function rec(left, acc) {
      if (left === 0) {
        out.push(acc.slice());
        return;
      }
      for (let len = 1; len <= Math.min(maxLen, left); len += 1) {
        acc.push(len);
        rec(left - len, acc);
        acc.pop();
      }
    }
    rec(n, []);
    return out;
  }

  function applyOp(a, b, op) {
    if (op === "+") return a + b;
    if (op === "−" || op === "-") return a - b;
    if (op === "×" || op === "*") return a * b;
    if (b === 0) return null;
    return a / b;
  }

  function evalPlain(expr) {
    try {
      const value = parseExpression(
        expr.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-"),
      );
      return Number.isFinite(value) ? value : null;
    } catch {
      return null;
    }
  }

  function expressionsForDigits(digits, maxConcat, ops) {
    const found = [];
    const perms = uniquePermutations(digits.map(String));
    const patterns = splitPatterns(digits.length, maxConcat);
    perms.forEach((perm) => {
      patterns.forEach((pattern) => {
        const parts = [];
        let i = 0;
        pattern.forEach((len) => {
          parts.push(perm.slice(i, i + len).join(""));
          i += len;
        });
        if (parts.length === 1) {
          found.push({ expr: parts[0], value: Number(parts[0]) });
          return;
        }
        const opCount = parts.length - 1;
        const total = ops.length ** opCount;
        for (let n = 0; n < total; n += 1) {
          let x = n;
          const chosen = [];
          for (let k = 0; k < opCount; k += 1) {
            chosen.push(ops[x % ops.length]);
            x = Math.floor(x / ops.length);
          }
          let expr = parts[0];
          chosen.forEach((op, idx) => {
            expr += op + parts[idx + 1];
          });
          const value = evalPlain(expr);
          if (value !== null) found.push({ expr, value });
        }
      });
    });
    return found;
  }

  function subsetsOf(digits) {
    const out = [];
    const n = digits.length;
    for (let mask = 1; mask < 1 << n; mask += 1) {
      const sub = [];
      for (let i = 0; i < n; i += 1) {
        if (mask & (1 << i)) sub.push(digits[i]);
      }
      out.push(sub);
    }
    out.sort((a, b) => a.length - b.length);
    return out;
  }

  function findSolution(digits, target, options) {
    const maxConcat = options.maxConcat || 1;
    const ops = options.ops || OUTDOOR_OPS;
    const useAll = Boolean(options.useAll);
    const pools = useAll ? [digits] : subsetsOf(digits);
    for (const pool of pools) {
      if (!pool.length) continue;
      if (!useAll && pool.length > 4) continue;
      const exprs = expressionsForDigits(pool, Math.min(maxConcat, pool.length), ops);
      for (const item of exprs) {
        if (Math.abs(item.value - target) < 1e-8) return item.expr;
      }
    }
    return null;
  }

  function expressionsOrdered(digitStr, ops) {
    const found = [];
    function walk(index, parts) {
      if (index === digitStr.length) {
        if (parts.length === 1) {
          found.push({ expr: parts[0], value: Number(parts[0]) });
          return;
        }
        const opCount = parts.length - 1;
        const total = ops.length ** opCount;
        for (let n = 0; n < total; n += 1) {
          let x = n;
          const chosen = [];
          for (let k = 0; k < opCount; k += 1) {
            chosen.push(ops[x % ops.length]);
            x = Math.floor(x / ops.length);
          }
          let expr = parts[0];
          chosen.forEach((op, idx) => {
            expr += op + parts[idx + 1];
          });
          const value = evalPlain(expr);
          if (value !== null) found.push({ expr, value });
        }
        return;
      }
      parts.push(digitStr.slice(index, index + 1));
      walk(index + 1, parts);
      parts.pop();
      if (index + 2 <= digitStr.length) {
        parts.push(digitStr.slice(index, index + 2));
        walk(index + 2, parts);
        parts.pop();
      }
    }
    walk(0, []);
    return found;
  }

  function findOrderedSolution(digitStr, target, ops) {
    const exprs = expressionsOrdered(digitStr, ops || OUTDOOR_OPS);
    for (const item of exprs) {
      if (Math.abs(item.value - target) < 1e-8) return item.expr;
    }
    return null;
  }

  function reachableFronts(back, width) {
    const exprs = expressionsOrdered(String(back), OUTDOOR_OPS);
    const map = new Map();
    exprs.forEach((item) => {
      if (Math.abs(item.value - Math.round(item.value)) > 1e-8) return;
      const value = Math.round(item.value);
      if (width === 2 && value >= 1 && value <= 99 && !map.has(value)) map.set(value, item.expr);
      if (width === 3 && value >= 100 && value <= 999 && !map.has(value)) map.set(value, item.expr);
    });
    return map;
  }

  function randomBack() {
    return String(randInt(0, 9)) + String(randInt(0, 9)) + String(randInt(0, 9)) + String(randInt(0, 9));
  }

  function makeOutdoorPuzzle(forcedPlate) {
    let plate = forcedPlate;
    let hint = null;
    if (!plate) {
      for (let attempt = 0; attempt < 60; attempt += 1) {
        const width = Math.random() < 0.45 ? 2 : 3;
        const back = randomBack();
        const fronts = reachableFronts(back, width);
        if (!fronts.size) continue;
        const values = Array.from(fronts.keys());
        const target = pick(values);
        plate = makePlateObject(formatFront(target, width), pick(HANGUL), back);
        hint = fronts.get(target);
        break;
      }
    }
    if (!plate) {
      plate = makePlateObject("25", "가", "2038");
      hint = findOrderedSolution("2038", 25, OUTDOOR_OPS);
    }
    return buildOutdoorPuzzle(plate, hint);
  }

  function buildOutdoorPuzzle(plate, knownHint) {
    const target = frontTarget(plate.front);
    const useBack = state.outdoorMode === "back";
    const nums = useBack ? backDigits(plate) : plateDigits(plate);
    const hint =
      knownHint && useBack
        ? knownHint
        : findOrderedSolution(useBack ? plate.back : plate.front + plate.back, target, OUTDOOR_OPS);
    return {
      plate,
      nums,
      target,
      hint,
      useAll: true,
      maxConcat: 2,
      ordered: true,
      digitStr: useBack ? plate.back : plate.front + plate.back,
      ops: OUTDOOR_OPS.slice(),
      rule: useBack
        ? "뒤 숫자를 보이는 순서대로, 한 자리 또는 두 자리로 읽어 앞 숫자를 만드세요. 03도 됩니다."
        : "앞뒤 숫자를 보이는 순서대로, 한 자리 또는 두 자리로 읽어 앞 숫자를 만드세요.",
    };
  }

  function puzzleFrom(nums, target, hint, plateText) {
    const plate = plateText ? parsePlate(plateText) : null;
    return {
      nums: nums.slice(),
      target,
      hint,
      plate: plate || fakePlate(nums),
    };
  }

  function fakePlate(nums) {
    return { front: "", hangul: "", back: nums.map(String).join(""), practice: true };
  }

  function makeIndoorPuzzle(level) {
    if (level.id === 1) {
      const a = randInt(1, 8);
      const b = randInt(1, 9);
      return puzzleFrom([a, b], a + b, `${a}+${b}`);
    }
    if (level.id === 2) {
      if (Math.random() < 0.5) {
        const a = randInt(2, 9);
        const b = randInt(1, a);
        return puzzleFrom([a, b], a - b, `${a}−${b}`);
      }
      const a = randInt(1, 8);
      const b = randInt(1, 9);
      return puzzleFrom([a, b], a + b, `${a}+${b}`);
    }
    if (level.id === 3) {
      const a = randInt(1, 6);
      const b = randInt(1, 6);
      const c = randInt(1, 6);
      return puzzleFrom([a, b, c], a + b + c, `${a}+${b}+${c}`);
    }
    if (level.id === 4) {
      const tens = randInt(1, 4);
      const ones = randInt(0, 6);
      const add = randInt(1, 8);
      const n = tens * 10 + ones;
      return puzzleFrom([tens, ones, add, randInt(1, 9)], n + add, `${tens}${ones}+${add}`);
    }
    if (level.id === 5) {
      const a = randInt(2, 6);
      const b = randInt(2, 5);
      const c = randInt(1, 6);
      return puzzleFrom([a, b, c], a * b + c, `${a}×${b}+${c}`);
    }
    if (level.id === 6) {
      const b = pick([2, 3, 4]);
      const q = randInt(2, Math.floor(9 / b));
      const a = b * q;
      const c = randInt(1, 5);
      return puzzleFrom([a, b, c], q + c, `${a}÷${b}+${c}`);
    }
    const previousMode = state.outdoorMode;
    state.outdoorMode = "back";
    const outdoor = makeOutdoorPuzzle();
    state.outdoorMode = previousMode;
    return {
      nums: backDigits(outdoor.plate),
      target: outdoor.target,
      hint: findOrderedSolution(outdoor.plate.back, outdoor.target, OUTDOOR_OPS),
      ordered: true,
      digitStr: outdoor.plate.back,
      plate: outdoor.plate,
    };
  }

  function makeAdvancedPuzzle(level) {
    if (level.id === 1) {
      const item = pick([
        { nums: [4, 3, 6, 5], target: 8, hint: "6×(5−3)−4" },
        { nums: [9, 7, 6, 8], target: 10, hint: "(6×(7+8))÷9" },
        { nums: [2, 3, 4, 5], target: 14, hint: "5×4−3×2" },
        { nums: [8, 3, 3, 1], target: 24, hint: "(8+1)×3−3" },
      ]);
      return puzzleFrom(item.nums, item.target, item.hint);
    }
    if (level.id === 2) {
      const a = randInt(1, 3);
      const b = randInt(0, 5);
      const c = randInt(1, 4);
      const n = a * 100 + b * 10 + c;
      const add = randInt(2, 9);
      return puzzleFrom([a, b, c, add], n + add, `${a}${b}${c}+${add}`);
    }
    if (level.id === 3) {
      const item = pick([
        { nums: [9, 4, 1, 2], target: 6, hint: "√9+√4+2−1" },
        { nums: [8, 8, 1, 1], target: 5, hint: "√(8+8)+1×1" },
        { nums: [4, 4, 1, 1], target: 5, hint: "√4+√4+1×1" },
        { nums: [9, 1, 2, 2], target: 8, hint: "√9+2×2+1" },
      ]);
      return puzzleFrom(item.nums, item.target, item.hint);
    }
    const item = pick([
      { nums: [3, 6, 2, 2], target: 12, hint: "√36×2" },
      { nums: [1, 6, 4, 2], target: 10, hint: "√16+4+2" },
      { nums: [8, 1, 1, 9], target: 10, hint: "√81+√1" },
      { nums: [2, 5, 2, 5], target: 10, hint: "√25+√25" },
    ]);
    return puzzleFrom(item.nums, item.target, item.hint);
  }

  function renderLevelGrid(grid, levels, unlocked, cleared, onStart) {
    grid.innerHTML = "";
    levels.forEach((level) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "level-btn" + (cleared[level.id] ? " done" : "");
      btn.disabled = false;
      const rule = state.playKind === "mental" ? "식을 보고, 계산한 값을 적으세요." : level.rule;
      btn.innerHTML = `<strong>${level.title} · ${level.name}</strong><span>${rule}</span>`;
      btn.addEventListener("click", () => onStart(level.id));
      grid.appendChild(btn);
    });
  }

  function renderIndoorLevels() {
    renderLevelGrid(els.indoorGrid, INDOOR_LEVELS, state.indoorUnlocked, state.indoorCleared, (id) => startIndoor(id));
  }

  function renderAdvancedLevels() {
    renderLevelGrid(els.advancedGrid, ADVANCED_LEVELS, state.advancedUnlocked, state.advancedCleared, (id) => startAdvanced(id));
  }

  function currentOps() {
    if (state.track === "outdoor") return OUTDOOR_OPS;
    return state.level.ops;
  }

  function currentMaxConcat() {
    if (state.track === "outdoor") return 2;
    return state.level.maxConcat || 1;
  }

  function currentUseAll() {
    if (state.track === "outdoor") return state.puzzle.useAll;
    return Boolean(state.level.useAll);
  }

  function usesOrderedGroups() {
    if (state.track === "outdoor") return true;
    return Boolean(state.level && state.level.outdoorLike);
  }

  function stageState() {
    return state.progress;
  }

  function makeSchoolPuzzle(level) {
    if (level.kind === "plate") {
      const previousMode = state.outdoorMode;
      state.outdoorMode = "back";
      const outdoor = makeOutdoorPuzzle();
      state.outdoorMode = previousMode;
      return {
        nums: backDigits(outdoor.plate),
        target: outdoor.target,
        hint: findOrderedSolution(outdoor.plate.back, outdoor.target, OUTDOOR_OPS),
        ordered: true,
        digitStr: outdoor.plate.back,
        plate: outdoor.plate,
      };
    }
    if (level.kind === "indoor") {
      return makeIndoorPuzzle({ id: level.sourceId });
    }
    const item = pick(level.puzzles);
    return puzzleFrom(item.nums, item.target, item.hint);
  }

  function renderStages() {
    const progress = stageState();
    els.stageHeading.textContent = "단계";
    renderLevelGrid(els.stageGrid, STAGES, progress.unlocked, progress.cleared, (id) => startStage(id));
  }

  function startStage(id) {
    state.answerMode = state.playKind === "mental" ? "answer" : "expr";
    state.track = "stage";
    state.level = STAGES.find((level) => level.id === id);
    state.lastStage = id;
    saveProgress();
    els.outdoorTools.hidden = true;
    els.next.textContent = "다음 문제";
    showPanel("play");
    nextPuzzle();
  }

  function digitSource() {
    if (state.puzzle && state.puzzle.digitStr) return state.puzzle.digitStr;
    return "";
  }

  function consumedDigits() {
    return state.tokens.filter((tok) => /^\d+$/.test(tok)).join("");
  }

  function remainingDigits() {
    return digitSource().slice(consumedDigits().length);
  }

  function isOpToken(tok) {
    return ["+", "−", "×", "÷", "^", "P", "C", ","].includes(tok);
  }

  function isPrefixToken(tok) {
    return ["√", "평균", "log", "ln", "sin", "cos", "tan", "abs"].includes(tok);
  }

  function isValueToken(tok) {
    return /^\d+$/.test(tok) || tok === ")" || tok === "²" || tok === "!" || tok === "π";
  }

  function canTakeGroup(last) {
    return !last || isOpToken(last) || last === "(" || isPrefixToken(last);
  }

  function factorial(n) {
    if (!Number.isInteger(n) || n < 0 || n > 20) throw new Error("팩토리얼");
    let value = 1;
    for (let i = 2; i <= n; i += 1) value *= i;
    return value;
  }

  function permutation(n, r) {
    if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0 || r > n || n > 20) {
      throw new Error("순열");
    }
    let value = 1;
    for (let i = 0; i < r; i += 1) value *= n - i;
    return value;
  }

  function combination(n, r) {
    if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0 || r > n || n > 20) {
      throw new Error("조합");
    }
    return permutation(n, r) / factorial(r);
  }

  function startOutdoor(forcedPlate) {
    const entering = state.track !== "outdoor";
    state.track = "outdoor";
    state.level = { id: 0, name: "바깥 번호판 놀이" };
    state.playKind = "expr";
    state.answerMode = "expr";
    if (!forcedPlate) state.outdoorMode = "back";
    els.outdoorTools.hidden = false;
    els.next.textContent = "다음 차";
    showPanel("play");
    state.puzzle = makeOutdoorPuzzle(forcedPlate);
    resetPlay();
  }

  function startIndoor(id) {
    if (state.track !== "indoor") state.answerMode = "expr";
    state.track = "indoor";
    state.level = INDOOR_LEVELS.find((level) => level.id === id);
    els.outdoorTools.hidden = true;
    els.next.textContent = "다음 문제";
    showPanel("play");
    nextPuzzle();
  }

  function startAdvanced(id) {
    if (state.track !== "advanced") state.answerMode = "expr";
    state.track = "advanced";
    state.level = ADVANCED_LEVELS.find((level) => level.id === id);
    els.outdoorTools.hidden = true;
    els.next.textContent = "다음 문제";
    showPanel("play");
    nextPuzzle();
  }

  function nextPuzzle() {
    clearNextTimer();
    if (state.track === "outdoor") {
      state.puzzle = makeOutdoorPuzzle();
    } else if (state.track === "stage") {
      state.puzzle = makeSchoolPuzzle(state.level);
      if (state.playKind === "mental") {
        for (let i = 0; i < 8 && !state.puzzle.hint; i += 1) {
          state.puzzle = makeSchoolPuzzle(state.level);
        }
      }
    } else if (state.track === "indoor") {
      state.puzzle = makeIndoorPuzzle(state.level);
    } else {
      state.puzzle = makeAdvancedPuzzle(state.level);
    }
    resetPlay();
  }

  function resetPlay() {
    state.tokens = [];
    state.solved = false;
    const mental = state.playKind === "mental" && state.track !== "outdoor";
    if (state.track === "outdoor") {
      els.levelLabel.textContent = state.outdoorMode === "back" ? "바깥 놀이 · 뒤 숫자" : "바깥 놀이 · 전체 숫자";
      els.rule.textContent = state.puzzle.rule;
    } else {
      els.levelLabel.textContent = `${state.level.title} · ${state.level.name}`;
      els.rule.textContent = mental ? "식을 보고, 계산한 값만 적으세요." : state.level.rule;
    }
    renderPlate(state.puzzle.plate);
    els.target.textContent = String(state.puzzle.target);
    if (els.plateBoard) els.plateBoard.hidden = mental;
    if (els.goalLine) els.goalLine.hidden = mental;
    if (els.mentalBoard) els.mentalBoard.hidden = !mental;
    if (els.mentalExpr) els.mentalExpr.textContent = state.puzzle.hint || "";
    els.feedback.textContent = "";
    els.feedback.className = "feedback";
    els.next.hidden = true;
    els.answerInput.value = "";
    if (state.track === "outdoor" && !state.puzzle.hint) {
      setFeedback("이 번호는 지금 방법으로 앞 숫자를 만들기 어렵습니다. 다른 방법을 쓰거나 다른 차를 보세요.", false);
    }
    renderTiles();
    renderOps();
    renderGroups();
    renderExpr();
    syncModeButtons();
    syncAnswerMode();
    els.playGuide.hidden = mental || !usesOrderedGroups();
    hideCheer();
    renderStreak();
  }

  function syncAnswerMode() {
    const answer = state.answerMode === "answer";
    els.answerForm.hidden = !answer;
    els.builder.hidden = answer;
  }

  function renderPlate(plate) {
    if (!plate || plate.practice) {
      els.plateFront.textContent = plate && plate.back ? plate.back : "";
      els.plateHangul.textContent = "";
      els.plateBack.textContent = "";
      return;
    }
    els.plateFront.textContent = plate.front;
    els.plateHangul.textContent = plate.hangul;
    els.plateBack.textContent = plate.back;
  }

  function usedCounts() {
    const counts = {};
    state.tokens.forEach((tok) => {
      if (/^\d+$/.test(tok)) {
        tok.split("").forEach((d) => {
          counts[d] = (counts[d] || 0) + 1;
        });
      }
    });
    return counts;
  }

  function renderGroups() {
    const ordered = usesOrderedGroups();
    els.groupPad.hidden = !ordered;
    els.tiles.hidden = ordered;
    if (!ordered) return;
    const rest = remainingDigits();
    const last = lastToken();
    const canTake = canTakeGroup(last);
    els.remain.textContent = rest ? `남은 숫자 ${rest}` : "숫자를 모두 썼습니다";
    els.takeOne.disabled = !canTake || rest.length < 1;
    els.takeTwo.disabled = !canTake || rest.length < 2;
    els.takeOne.textContent = rest.length >= 1 ? `한 자리 ${rest[0]}` : "한 자리";
    els.takeTwo.textContent = rest.length >= 2 ? `두 자리 ${rest.slice(0, 2)}` : "두 자리";
  }

  function takeGroup(len) {
    if (!usesOrderedGroups()) return;
    const rest = remainingDigits();
    const last = lastToken();
    if (!canTakeGroup(last)) return;
    if (rest.length < len) return;
    state.tokens.push(rest.slice(0, len));
    afterEdit();
  }

  function renderTiles() {
    els.tiles.innerHTML = "";
    if (usesOrderedGroups()) return;
    const used = usedCounts();
    const seen = {};
    state.puzzle.nums.forEach((n, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tile";
      btn.textContent = String(n);
      const d = String(n);
      seen[d] = (seen[d] || 0) + 1;
      const pool = state.puzzle.nums.filter((x) => String(x) === d).length;
      btn.disabled = seen[d] <= (used[d] || 0) || (used[d] || 0) >= pool;
      if (btn.disabled) btn.classList.add("used");
      btn.addEventListener("click", () => addDigit(String(n)));
      btn.dataset.idx = String(idx);
      els.tiles.appendChild(btn);
    });
  }

  function renderOps() {
    els.ops.innerHTML = "";
    currentOps().forEach((op) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "op";
      btn.textContent = op;
      btn.addEventListener("click", () => addOp(op));
      els.ops.appendChild(btn);
    });
  }

  function lastToken() {
    return state.tokens[state.tokens.length - 1] || "";
  }

  function addDigit(digit) {
    const last = lastToken();
    const maxConcat = currentMaxConcat();
    if (maxConcat > 1 && /^\d+$/.test(last) && last.length < maxConcat) {
      state.tokens[state.tokens.length - 1] = last + digit;
      afterEdit();
      return;
    }
    state.tokens.push(digit);
    afterEdit();
  }

  function addOp(op) {
    if (usesOrderedGroups()) {
      const last = lastToken();
      if (op === "(" || isPrefixToken(op)) {
        if (last && !canTakeGroup(last) && last !== ")") return;
        if (last === ")") return;
      } else if (op === ")" ) {
        if (!isValueToken(last)) return;
      } else if (op === "²" || op === "!") {
        if (!isValueToken(last)) return;
      } else if (op === "π") {
        if (!canTakeGroup(last)) return;
      } else if (!isValueToken(last)) {
        return;
      } else if (remainingDigits() === "" && ["+", "−", "×", "÷", "^", "P", "C"].includes(op)) {
        return;
      }
    }
    state.tokens.push(op);
    afterEdit();
  }

  function afterEdit() {
    renderTiles();
    renderGroups();
    renderExpr();
    els.feedback.textContent = "";
    els.next.hidden = true;
  }

  function renderExpr() {
    if (!state.tokens.length) {
      els.expr.textContent = "식을 만들어 보세요";
      els.value.textContent = "";
      return;
    }
    els.expr.textContent = state.tokens.join(" ");
    const parsed = evaluateTokens(state.tokens);
    els.value.textContent = parsed.ok ? `지금 값: ${formatNum(parsed.value)}` : "";
  }

  function formatNum(n) {
    if (Math.abs(n - Math.round(n)) < 1e-9) return String(Math.round(n));
    return String(Math.round(n * 1000) / 1000);
  }

  function evaluateTokens(tokens) {
    try {
      const src = tokens
        .join("")
        .replace(/×/g, "*")
        .replace(/÷/g, "/")
        .replace(/−/g, "-");
      const value = parseExpression(src);
      if (!Number.isFinite(value)) return { ok: false };
      return { ok: true, value };
    } catch {
      return { ok: false };
    }
  }

  function parseExpression(input) {
    const s = input.replace(/\s+/g, "");
    let i = 0;

    function peek() {
      return s[i] || "";
    }
    function eat(ch) {
      if (s[i] !== ch) throw new Error("식");
      i += 1;
    }
    function parseNumber() {
      const start = i;
      while (/\d/.test(peek())) i += 1;
      if (start === i) throw new Error("숫자");
      return Number(s.slice(start, i));
    }
    function parseFactor() {
      if (peek() === "+") {
        i += 1;
        return parseFactor();
      }
      if (peek() === "-") {
        i += 1;
        return -parseFactor();
      }
      if (peek() === "π") {
        i += 1;
        return applyPostfix(Math.PI);
      }
      const fn = readFunction();
      if (fn) {
        let value;
        if (fn === "평균") {
          eat("(");
          const items = [parseAdd()];
          while (peek() === ",") {
            i += 1;
            items.push(parseAdd());
          }
          eat(")");
          value = items.reduce((sum, item) => sum + item, 0) / items.length;
        } else {
          const inner = parseFactor();
          if (fn === "√") {
            if (inner < 0) throw new Error("제곱근");
            value = Math.sqrt(inner);
          } else if (fn === "log") {
            if (inner <= 0) throw new Error("로그");
            value = Math.log10(inner);
          } else if (fn === "ln") {
            if (inner <= 0) throw new Error("로그");
            value = Math.log(inner);
          } else if (fn === "sin") value = Math.sin((inner * Math.PI) / 180);
          else if (fn === "cos") value = Math.cos((inner * Math.PI) / 180);
          else if (fn === "tan") value = Math.tan((inner * Math.PI) / 180);
          else if (fn === "abs") value = Math.abs(inner);
        }
        return applyPostfix(value);
      }
      let value;
      if (peek() === "(") {
        eat("(");
        value = parseAdd();
        eat(")");
      } else {
        value = parseNumber();
      }
      return applyPostfix(value);
    }
    function readFunction() {
      const names = ["평균", "log", "ln", "sin", "cos", "tan", "abs", "√"];
      for (const name of names) {
        if (s.startsWith(name, i)) {
          i += name.length;
          return name;
        }
      }
      return "";
    }
    function applyPostfix(value) {
      let next = value;
      while (peek() === "²" || peek() === "!") {
        const mark = peek();
        i += 1;
        next = mark === "²" ? next * next : factorial(next);
      }
      return next;
    }
    function parsePower() {
      let v = parseFactor();
      if (peek() === "^") {
        i += 1;
        const exp = parsePower();
        v = v ** exp;
      }
      return v;
    }
    function parseMul() {
      let v = parsePower();
      while (peek() === "*" || peek() === "/" || peek() === "P" || peek() === "C") {
        const op = peek();
        i += 1;
        const r = parsePower();
        if (op === "/" && r === 0) throw new Error("0");
        if (op === "*") v *= r;
        else if (op === "/") v /= r;
        else if (op === "P") v = permutation(v, r);
        else v = combination(v, r);
      }
      return v;
    }
    function parseAdd() {
      let v = parseMul();
      while (peek() === "+" || peek() === "-") {
        const op = peek();
        i += 1;
        const r = parseMul();
        v = op === "+" ? v + r : v - r;
      }
      return v;
    }

    const value = parseAdd();
    if (i !== s.length) throw new Error("남은 글자");
    return value;
  }

  function digitsInTokens(tokens) {
    return tokens.filter((t) => /^\d+$/.test(t)).join("").split("");
  }

  function sameDigits(a, b) {
    if (a.length !== b.length) return false;
    return a.slice().sort().join("") === b.slice().sort().join("");
  }

  function checkTypedAnswer() {
    if (state.solved) return;
    const raw = els.answerInput.value.trim().replace(/,/g, "");
    if (!/^-?\d+(\.\d+)?$/.test(raw)) {
      setFeedback("답을 숫자로 적어 주세요.", false);
      return;
    }
    const value = Number(raw);
    const expected = mentalAnswer();
    if (Math.abs(value - expected) < 1e-8) {
      celebrate();
      return;
    }
    miss();
  }

  function mentalAnswer() {
    if (state.puzzle && state.puzzle.hint) {
      try {
        const src = String(state.puzzle.hint)
          .replace(/×/g, "*")
          .replace(/÷/g, "/")
          .replace(/−/g, "-");
        const value = parseExpression(src);
        if (Number.isFinite(value)) return value;
      } catch {
        /* use stored target */
      }
    }
    return state.puzzle.target;
  }

  function checkAnswer() {
    if (state.solved) return;
    if (state.answerMode === "answer") {
      checkTypedAnswer();
      return;
    }
    const parsed = evaluateTokens(state.tokens);
    if (!parsed.ok) {
      setFeedback("식을 끝까지 만들어 주세요.", false);
      return;
    }
    const used = digitsInTokens(state.tokens);
    const need = state.puzzle.nums.map(String);
    if (usesOrderedGroups()) {
      const groups = state.tokens.filter((tok) => /^\d+$/.test(tok));
      const badGroup = groups.some((tok) => tok.length > 2);
      if (badGroup || consumedDigits() !== digitSource()) {
        setFeedback("숫자를 보이는 순서대로, 한 자리 또는 두 자리로 모두 써 주세요.", false);
        return;
      }
    } else if (currentUseAll() && !sameDigits(used, need)) {
      setFeedback("이번 문제는 나온 숫자를 한 번씩 모두 써야 합니다.", false);
      return;
    }
    if (!currentUseAll()) {
      const pool = need.slice();
      for (const d of used) {
        const at = pool.indexOf(d);
        if (at === -1) {
          setFeedback("번호판에 없는 숫자를 썼습니다.", false);
          return;
        }
        pool.splice(at, 1);
      }
    }
    if (Math.abs(parsed.value - state.puzzle.target) < 1e-8) {
      celebrate();
      return;
    }
    miss(`아직이에요. 지금 값은 ${formatNum(parsed.value)} 입니다.`);
  }

  function markCleared() {
    if (state.track === "stage") {
      const progress = stageState();
      progress.cleared[state.level.id] = true;
      saveProgress();
    }
    if (state.track === "indoor") {
      state.indoorCleared[state.level.id] = true;
      if (state.level.id >= state.indoorUnlocked && state.level.id < INDOOR_LEVELS.length) {
        state.indoorUnlocked = state.level.id + 1;
      }
      saveProgress();
    }
    if (state.track === "advanced") {
      state.advancedCleared[state.level.id] = true;
      if (state.level.id >= state.advancedUnlocked && state.level.id < ADVANCED_LEVELS.length) {
        state.advancedUnlocked = state.level.id + 1;
      }
      saveProgress();
    }
  }

  function setFeedback(text, ok) {
    els.feedback.textContent = text;
    els.feedback.className = "feedback " + (ok ? "ok" : "no");
    if (!ok) hideCheer();
  }

  function hideCheer() {
    if (els.cheer) els.cheer.hidden = true;
  }

  function renderStreak() {
    const text = state.streak > 0
      ? `연속 ${state.streak}문제 맞혔어요!`
      : "준비됐으면 시작해 보세요.";
    if (els.playStreak) els.playStreak.textContent = text;
    if (els.homeStreak) {
      els.homeStreak.textContent = state.streak > 0
        ? `연속 ${state.streak}문제 맞혔어요! 참 잘하고 있어요.`
        : "오늘도 한 문제씩, 천천히 해 봐요.";
    }
  }

  function praiseLine() {
    if (state.streak >= 5) return "다섯 문제 연속! 최고입니다!";
    if (state.streak >= 3) return "연속으로 맞혔어요! 참 잘했습니다!";
    return PRAISE[(state.streak - 1) % PRAISE.length];
  }

  function celebrate() {
    if (state.solved) return;
    state.solved = true;
    state.streak += 1;
    const gained = currentScoreValue();
    state.score += gained;
    markCleared();
    saveProgress();
    renderScore();
    const main = praiseLine();
    const sub = `${gained}점! 다음 문제가 나와요.`;
    if (els.cheer) {
      els.cheer.hidden = false;
      els.cheerText.textContent = main;
      els.cheerSub.textContent = sub;
    }
    setFeedback(main, true);
    renderStreak();
    els.next.hidden = true;
    clearNextTimer();
    state.nextTimer = setTimeout(() => {
      state.nextTimer = 0;
      if (state.track !== "home") nextPuzzle();
    }, 1400);
  }

  function miss(extra) {
    state.streak = 0;
    hideCheer();
    renderStreak();
    setFeedback(extra || RETRY[Math.floor(Math.random() * RETRY.length)], false);
  }

  function syncModeButtons() {
    const back = state.outdoorMode === "back";
    els.modeBack.setAttribute("aria-pressed", back ? "true" : "false");
    els.modeAll.setAttribute("aria-pressed", back ? "false" : "true");
  }

  function readPlayKind() {
    const mode = new URLSearchParams(location.search).get("mode");
    return mode === "mental" || mode === "expr" ? mode : "";
  }

  function renderHome() {
    state.playKind = readPlayKind();
    const greet = document.getElementById("player-greet");
    if (greet && window.VibePlayer) greet.textContent = VibePlayer.greet();
    const mental = state.playKind === "mental";
    const expr = state.playKind === "expr";
    if (els.modePick) els.modePick.hidden = Boolean(state.playKind);
    if (els.stagePick) els.stagePick.hidden = !state.playKind;
    if (els.outdoorWrap) els.outdoorWrap.hidden = mental;
    if (els.gameTitle) els.gameTitle.textContent = mental ? "번호판 숫자 게임 · 암산하기" : expr ? "번호판 숫자 게임 · 식 만들기" : "번호판 숫자 게임";
    if (els.gameLead) {
      els.gameLead.textContent = mental
        ? "번호판에서 읽은 식을 보고, 계산한 값만 적습니다."
        : expr
          ? "앞 숫자를 목표로 두고, 번호판 숫자로 식을 만듭니다."
          : "식 만들기와 암산하기 중에서 골라 주세요.";
    }
    if (els.schoolNote) {
      els.schoolNote.textContent = mental
        ? "쉬운 단계는 간단한 식부터 나오고, 단계가 올라갈수록 식이 어려워집니다."
        : "쉬운 단계는 사칙연산부터 시작하고, 단계가 올라갈수록 기호가 늘어납니다.";
    }
    renderScore();
    if (state.playKind) renderStages();
  }

  function goHome() {
    clearNextTimer();
    state.track = "home";
    hideCheer();
    renderHome();
    renderStreak();
    showPanel("home");
  }

  document.getElementById("btn-outdoor").addEventListener("click", () => startOutdoor());
  document.getElementById("btn-back").addEventListener("click", () => {
    goHome();
  });
  document.getElementById("btn-undo").addEventListener("click", () => {
    state.tokens.pop();
    afterEdit();
  });
  document.getElementById("btn-clear").addEventListener("click", () => {
    state.tokens = [];
    afterEdit();
  });
  document.getElementById("btn-check").addEventListener("click", checkAnswer);
  document.getElementById("btn-hint").addEventListener("click", () => {
    if (state.playKind === "mental" && state.track !== "outdoor") {
      setFeedback(`힌트: ${formatNum(mentalAnswer())}`, true);
      return;
    }
    if (state.puzzle.hint) setFeedback(`힌트: ${state.puzzle.hint}`, true);
    else setFeedback("이 번호는 힌트를 찾지 못했습니다. 다른 차를 보세요.", false);
  });
  document.getElementById("btn-next").addEventListener("click", nextPuzzle);
  document.getElementById("btn-mode-back").addEventListener("click", () => {
    if (state.track !== "outdoor") return;
    state.outdoorMode = "back";
    state.puzzle = buildOutdoorPuzzle(state.puzzle.plate);
    resetPlay();
  });
  document.getElementById("btn-mode-all").addEventListener("click", () => {
    if (state.track !== "outdoor") return;
    state.outdoorMode = "all";
    state.puzzle = buildOutdoorPuzzle(state.puzzle.plate);
    resetPlay();
  });
  document.getElementById("btn-take-one").addEventListener("click", () => takeGroup(1));
  document.getElementById("btn-take-two").addEventListener("click", () => takeGroup(2));
  document.getElementById("answer-form").addEventListener("submit", (event) => {
    event.preventDefault();
    checkTypedAnswer();
  });
  document.getElementById("plate-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const plate = parsePlate(els.plateInput.value);
    if (!plate) {
      setFeedback("번호판을 12가3456 또는 123가4567처럼 적어 주세요.", false);
      return;
    }
    startOutdoor(plate);
  });

  if (!window.VibePlayer || !VibePlayer.requireName("../")) {
    return;
  }
  loadProgress();
  renderHome();
  showPanel("home");
})();
