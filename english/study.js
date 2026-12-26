(function () {
  const PRAISE = ["참 잘했습니다!", "최고입니다!", "멋져요!", "대단해요!", "정확해요!", "훌륭합니다!"];
  const RETRY = ["괜찮아요. 다시 한번 적어 볼까요?", "천천히 다시 생각해 보세요.", "거의 다 왔어요. 한 번 더!"];
  const RETRY_CHOICE = ["괜찮아요. 다시 한번 골라 볼까요?", "천천히 다시 생각해 보세요.", "거의 다 왔어요. 한 번 더!"];
  const LEVELS = { elem: "초등", mid: "중등", high: "고등" };
  const KINDS = { words: "단어", sentences: "짧은 문장" };
  const WAYS = { choice: "고르기", type: "직접 쓰기" };
  const DIRS = { "en-ko": "영어 → 한글", "ko-en": "한글 → 영어" };

  const state = {
    level: "elem",
    kind: "words",
    way: "choice",
    dir: "en-ko",
    score: 0,
    streak: 0,
    missCount: 0,
    solved: false,
    item: null,
    queue: [],
    choices: [],
    nextTimer: 0,
    listening: false,
  };

  const els = {
    home: document.getElementById("home-panel"),
    play: document.getElementById("play-panel"),
    greet: document.getElementById("player-greet"),
    scoreBar: document.getElementById("score-bar"),
    homeNote: document.getElementById("home-note"),
    wayHint: document.getElementById("way-hint"),
    playStreak: document.getElementById("play-streak"),
    levelLabel: document.getElementById("level-label"),
    foldCard: document.getElementById("fold-card"),
    shownLabel: document.getElementById("shown-label"),
    shownText: document.getElementById("shown-text"),
    hiddenLabel: document.getElementById("hidden-label"),
    revealed: document.getElementById("revealed-answer"),
    choiceCard: document.getElementById("choice-card"),
    choiceShownLabel: document.getElementById("choice-shown-label"),
    choiceShownText: document.getElementById("choice-shown-text"),
    choicePrompt: document.getElementById("choice-prompt"),
    choiceGrid: document.getElementById("choice-grid"),
    choiceRevealed: document.getElementById("choice-revealed"),
    answerLabel: document.getElementById("answer-label"),
    input: document.getElementById("answer-input"),
    form: document.getElementById("answer-form"),
    mic: document.getElementById("btn-mic"),
    voiceHint: document.getElementById("voice-hint"),
    cheer: document.getElementById("cheer"),
    cheerText: document.getElementById("cheer-text"),
    cheerSub: document.getElementById("cheer-sub"),
    reveal: document.getElementById("btn-reveal"),
    next: document.getElementById("btn-next"),
    feedback: document.getElementById("feedback"),
  };

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recognizer = null;

  function isChoiceMode() {
    return state.kind === "words" && state.way === "choice";
  }

  function loadProgress() {
    const raw = (window.VibePlayer && VibePlayer.loadGame("english")) || {};
    state.score = Number(raw.score) || 0;
    if (raw.lastLevel && LEVELS[raw.lastLevel]) state.level = raw.lastLevel;
    if (raw.lastKind && KINDS[raw.lastKind]) state.kind = raw.lastKind;
    if (raw.lastWay && WAYS[raw.lastWay]) state.way = raw.lastWay;
    if (raw.lastDir && DIRS[raw.lastDir]) state.dir = raw.lastDir;
    if (state.kind === "sentences") state.way = "type";
  }

  function saveProgress() {
    const payload = {
      score: state.score || 0,
      lastLevel: state.level,
      lastKind: state.kind,
      lastWay: state.way,
      lastDir: state.dir,
    };
    if (window.VibePlayer) VibePlayer.saveGame("english", payload);
  }

  function renderScore() {
    const name = window.VibePlayer ? VibePlayer.currentName() : "";
    els.scoreBar.textContent = name ? `${name} · ${state.score}점` : `${state.score}점`;
  }

  function setFeedback(text, kind) {
    els.feedback.textContent = text || "";
    els.feedback.className = "feedback" + (kind ? ` ${kind}` : "");
  }

  function hideCheer() {
    els.cheer.hidden = true;
  }

  function clearNextTimer() {
    if (state.nextTimer) {
      clearTimeout(state.nextTimer);
      state.nextTimer = 0;
    }
  }

  function pickOn(rowId, attr, value) {
    document.querySelectorAll(`#${rowId} .chip`).forEach((btn) => {
      btn.classList.toggle("on", btn.getAttribute(attr) === value);
    });
  }

  function renderHomeChoices() {
    if (state.kind === "sentences") state.way = "type";
    pickOn("level-row", "data-level", state.level);
    pickOn("kind-row", "data-kind", state.kind);
    pickOn("way-row", "data-way", state.way);
    pickOn("dir-row", "data-dir", state.dir);
    document.querySelectorAll("#way-row .chip").forEach((btn) => {
      const way = btn.getAttribute("data-way");
      btn.disabled = state.kind === "sentences" && way === "choice";
    });
    if (els.wayHint) {
      els.wayHint.textContent = state.kind === "sentences"
        ? "짧은 문장은 직접 쓰기로 공부합니다."
        : "단어는 네 가지 중에서 고르거나, 종이를 접듯 직접 적을 수 있습니다.";
    }
    els.homeNote.textContent = `${LEVELS[state.level]} · ${KINDS[state.kind]} · ${WAYS[state.way]} · ${DIRS[state.dir]}로 시작합니다.`;
  }

  function bank() {
    const pack = (window.ENGLISH_DATA && ENGLISH_DATA[state.level]) || { words: [], sentences: [] };
    return state.kind === "sentences" ? pack.sentences.slice() : pack.words.slice();
  }

  function wordBank() {
    const pack = (window.ENGLISH_DATA && ENGLISH_DATA[state.level]) || { words: [] };
    return (pack.words || []).slice();
  }

  function shuffle(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function nextItem() {
    if (!state.queue.length) state.queue = shuffle(bank());
    state.item = state.queue.shift() || null;
  }

  function shownText() {
    if (!state.item) return "";
    if (state.kind === "words") return state.dir === "en-ko" ? state.item.en : state.item.ko[0];
    return state.dir === "en-ko" ? state.item.en : state.item.ko[0];
  }

  function modelAnswer() {
    if (!state.item) return "";
    if (state.kind === "words") {
      return state.dir === "en-ko" ? state.item.ko.join(" · ") : state.item.en;
    }
    return state.dir === "en-ko" ? state.item.ko[0] : state.item.en;
  }

  function choiceAnswer() {
    if (!state.item) return "";
    return state.dir === "en-ko" ? state.item.ko[0] : state.item.en;
  }

  function meaningKeys(item) {
    return (item.ko || []).map(normKo).filter(Boolean);
  }

  function meaningsOverlap(a, b) {
    const keys = new Set(meaningKeys(a));
    return meaningKeys(b).some((key) => keys.has(key));
  }

  function buildChoices() {
    const item = state.item;
    if (!item) return [];
    const correctLabel = choiceAnswer();
    const seen = new Set([state.dir === "en-ko" ? normKo(correctLabel) : normEn(correctLabel)]);
    const distractors = [];
    shuffle(wordBank()).forEach((word) => {
      if (distractors.length >= 3) return;
      if (!word || word.en === item.en) return;
      if (meaningsOverlap(item, word)) return;
      const label = state.dir === "en-ko" ? (word.ko && word.ko[0]) : word.en;
      if (!label) return;
      const key = state.dir === "en-ko" ? normKo(label) : normEn(label);
      if (!key || seen.has(key)) return;
      if (state.dir === "en-ko" && meaningKeys(item).indexOf(key) !== -1) return;
      seen.add(key);
      distractors.push({ label, correct: false });
    });
    return shuffle([{ label: correctLabel, correct: true }].concat(distractors));
  }

  function renderChoices() {
    els.choiceGrid.innerHTML = "";
    state.choices.forEach((choice) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "choice-btn";
      btn.textContent = choice.label;
      btn.addEventListener("click", () => pickChoice(choice, btn));
      els.choiceGrid.appendChild(btn);
    });
  }

  function lockChoices() {
    els.choiceGrid.querySelectorAll(".choice-btn").forEach((btn) => {
      btn.disabled = true;
    });
  }

  function markCorrectChoice() {
    els.choiceGrid.querySelectorAll(".choice-btn").forEach((btn) => {
      if (btn.textContent === choiceAnswer()) btn.classList.add("answer");
    });
  }

  function renderCard() {
    const enToKo = state.dir === "en-ko";
    const choiceMode = isChoiceMode();
    els.foldCard.hidden = choiceMode;
    els.choiceCard.hidden = !choiceMode;
    els.form.hidden = choiceMode;
    els.shownLabel.textContent = enToKo ? "영어" : "한글";
    els.hiddenLabel.textContent = enToKo ? "한글을 적어 보세요" : "영어를 적어 보세요";
    els.answerLabel.textContent = enToKo ? "한글 답" : "영어 답";
    els.shownText.textContent = shownText();
    els.revealed.hidden = true;
    els.revealed.textContent = "";
    els.choiceShownLabel.textContent = enToKo ? "영어" : "한글";
    els.choiceShownText.textContent = shownText();
    els.choicePrompt.textContent = enToKo ? "알맞은 뜻을 골라 보세요" : "알맞은 영어를 골라 보세요";
    els.choiceRevealed.hidden = true;
    els.choiceRevealed.textContent = "";
    els.input.value = "";
    els.input.placeholder = enToKo ? "한글 뜻을 적어 보세요" : "영어를 적어 보세요";
    els.next.hidden = true;
    els.reveal.hidden = false;
    state.solved = false;
    state.missCount = 0;
    hideCheer();
    setFeedback("");
    els.levelLabel.textContent = `${LEVELS[state.level]} · ${KINDS[state.kind]} · ${WAYS[state.way]} · ${DIRS[state.dir]}`;
    if (choiceMode) {
      state.choices = buildChoices();
      renderChoices();
      els.playStreak.textContent = state.streak > 0
        ? `연속 ${state.streak}문제 맞혔어요!`
        : "보이는 쪽을 읽고, 알맞은 답을 골라 보세요.";
    } else {
      state.choices = [];
      els.choiceGrid.innerHTML = "";
      els.playStreak.textContent = state.streak > 0
        ? `연속 ${state.streak}문제 맞혔어요!`
        : "보이는 쪽을 읽고, 접힌 쪽에 답을 적어 보세요.";
      els.input.focus();
    }
  }

  function normEn(text) {
    return String(text || "")
      .toLowerCase()
      .replace(/[’‘`]/g, "'")
      .replace(/[^a-z0-9'\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function stripArticles(text) {
    return normEn(text)
      .split(" ")
      .filter((word) => word && word !== "a" && word !== "an" && word !== "the")
      .join(" ");
  }

  function normKo(text) {
    return String(text || "")
      .replace(/\s+/g, "")
      .replace(/[.,!?;:~…·"'“”‘’]/g, "")
      .trim();
  }

  function koWordHit(answer, meanings) {
    const got = normKo(answer);
    if (!got) return false;
    return meanings.some((meaning) => {
      const want = normKo(meaning);
      if (!want) return false;
      if (got === want) return true;
      if (got === `${want}요` || got === `${want}입니다` || got === `${want}이에요` || got === `${want}예요`) return true;
      if (want.endsWith("하다") && (got === want.slice(0, -2) || got === `${want.slice(0, -2)}해요` || got === `${want.slice(0, -2)}합니다`)) return true;
      return false;
    });
  }

  function englishWordHit(answer, word) {
    return normEn(answer) === normEn(word);
  }

  function sentenceExactKo(answer, item) {
    const got = normKo(answer);
    return (item.ko || []).some((line) => normKo(line) === got);
  }

  function sentenceCloseKo(answer, item) {
    const got = normKo(answer);
    if (!got) return false;
    const keys = item.keysKo || [];
    const anyKeys = item.keysKoAny || [];
    const allHit = keys.length === 0 || keys.every((key) => got.includes(normKo(key)));
    const anyHit = anyKeys.length === 0 || anyKeys.some((key) => got.includes(normKo(key)));
    return (keys.length > 0 || anyKeys.length > 0) && allHit && anyHit;
  }

  function englishTargets(item) {
    return [item.en].concat(item.enAlt || []);
  }

  function sentenceExactEn(answer, item) {
    const got = normEn(answer);
    const loose = stripArticles(answer);
    return englishTargets(item).some((line) => normEn(line) === got || stripArticles(line) === loose);
  }

  function sentenceCloseEn(answer, item) {
    const got = stripArticles(answer);
    if (!got) return false;
    const keys = item.keysEn || [];
    return keys.length > 0 && keys.every((key) => got.split(" ").some((word) => word.indexOf(key) === 0 || key.indexOf(word) === 0));
  }

  function grade(answer) {
    const item = state.item;
    if (!item) return { result: "miss" };
    if (state.kind === "words") {
      const ok = state.dir === "en-ko" ? koWordHit(answer, item.ko) : englishWordHit(answer, item.en);
      return { result: ok ? "ok" : "miss" };
    }
    if (state.dir === "en-ko") {
      if (sentenceExactKo(answer, item)) return { result: "ok" };
      if (sentenceCloseKo(answer, item)) return { result: "close" };
      return { result: "miss" };
    }
    if (sentenceExactEn(answer, item)) return { result: "ok" };
    if (sentenceCloseEn(answer, item)) return { result: "close" };
    return { result: "miss" };
  }

  function praiseLine() {
    if (state.streak >= 5) return "다섯 문제 연속! 최고입니다!";
    if (state.streak >= 3) return "연속으로 맞혔어요! 참 잘했습니다!";
    return PRAISE[(state.streak - 1) % PRAISE.length];
  }

  function revealAnswer() {
    if (isChoiceMode()) {
      els.choiceRevealed.hidden = false;
      els.choiceRevealed.textContent = choiceAnswer();
      markCorrectChoice();
      lockChoices();
      return;
    }
    els.revealed.hidden = false;
    els.revealed.textContent = modelAnswer();
  }

  function celebrate(kind) {
    if (state.solved) return;
    state.solved = true;
    state.streak += 1;
    const gained = state.kind === "sentences" ? 15 : 10;
    state.score += gained;
    saveProgress();
    renderScore();
    revealAnswer();
    const main = praiseLine();
    const closeNote = kind === "close" ? " 뜻이 가깝습니다. 모범 답도 함께 보세요." : "";
    els.cheer.hidden = false;
    els.cheerText.textContent = main;
    els.cheerSub.textContent = `${gained}점! 다음 문제가 나와요.${closeNote}`;
    setFeedback(kind === "close" ? `가깝습니다. 모범 답: ${modelAnswer()}` : main, kind === "close" ? "close" : "ok");
    els.next.hidden = true;
    els.reveal.hidden = true;
    clearNextTimer();
    state.nextTimer = setTimeout(() => {
      state.nextTimer = 0;
      goNext();
    }, 1600);
  }

  function miss() {
    state.streak = 0;
    state.missCount += 1;
    hideCheer();
    const lines = isChoiceMode() ? RETRY_CHOICE : RETRY;
    const retry = lines[Math.floor(Math.random() * lines.length)];
    if (state.missCount >= 2) {
      revealAnswer();
      setFeedback(`${retry} 정답을 보여 두었어요.`, "no");
    } else {
      setFeedback(retry, "no");
    }
    els.playStreak.textContent = "틀려도 괜찮아요. 다시 생각하면 됩니다.";
    if (!isChoiceMode()) els.input.focus();
  }

  function pickChoice(choice, btn) {
    if (state.solved) return;
    if (choice.correct) {
      btn.classList.add("ok");
      lockChoices();
      celebrate("ok");
      return;
    }
    btn.classList.add("no");
    btn.disabled = true;
    miss();
  }

  function checkAnswer() {
    if (state.solved) return;
    const answer = els.input.value;
    if (!String(answer || "").trim()) {
      setFeedback("답을 먼저 적어 주세요.", "no");
      return;
    }
    const graded = grade(answer);
    if (graded.result === "ok" || graded.result === "close") celebrate(graded.result);
    else miss();
  }

  function goNext() {
    clearNextTimer();
    nextItem();
    renderCard();
  }

  function startStudy() {
    if (state.kind === "sentences") state.way = "type";
    saveProgress();
    state.queue = shuffle(bank());
    state.streak = 0;
    document.body.classList.add("is-play");
    els.home.hidden = true;
    els.play.hidden = false;
    goNext();
  }

  function goHomePanel() {
    clearNextTimer();
    stopListen();
    document.body.classList.remove("is-play");
    els.play.hidden = true;
    els.home.hidden = false;
    renderHomeChoices();
    renderScore();
  }

  function stopListen() {
    state.listening = false;
    els.mic.classList.remove("on");
    els.mic.textContent = "말하기";
    if (recognizer) {
      try { recognizer.stop(); } catch { /* ignore */ }
    }
  }

  function setupVoice() {
    if (!SpeechRecognition) {
      els.mic.hidden = true;
      els.voiceHint.hidden = true;
      return;
    }
    els.mic.hidden = false;
    els.voiceHint.hidden = false;
    recognizer = new SpeechRecognition();
    recognizer.interimResults = false;
    recognizer.maxAlternatives = 1;
    recognizer.addEventListener("result", (event) => {
      const said = event.results && event.results[0] && event.results[0][0]
        ? event.results[0][0].transcript
        : "";
      if (said) els.input.value = said;
      stopListen();
      els.input.focus();
    });
    recognizer.addEventListener("end", () => {
      stopListen();
    });
    recognizer.addEventListener("error", () => {
      stopListen();
      setFeedback("잘 듣지 못했어요. 다시 말하거나 직접 적어도 됩니다.", "no");
    });
    els.mic.addEventListener("click", () => {
      if (state.listening) {
        stopListen();
        return;
      }
      try {
        recognizer.lang = state.dir === "en-ko" ? "ko-KR" : "en-US";
        state.listening = true;
        els.mic.classList.add("on");
        els.mic.textContent = "듣는 중";
        recognizer.start();
      } catch {
        stopListen();
      }
    });
  }

  document.getElementById("level-row").addEventListener("click", (event) => {
    const btn = event.target.closest("[data-level]");
    if (!btn) return;
    state.level = btn.getAttribute("data-level");
    renderHomeChoices();
  });
  document.getElementById("kind-row").addEventListener("click", (event) => {
    const btn = event.target.closest("[data-kind]");
    if (!btn) return;
    state.kind = btn.getAttribute("data-kind");
    if (state.kind === "sentences") state.way = "type";
    renderHomeChoices();
  });
  document.getElementById("way-row").addEventListener("click", (event) => {
    const btn = event.target.closest("[data-way]");
    if (!btn || btn.disabled) return;
    state.way = btn.getAttribute("data-way");
    renderHomeChoices();
  });
  document.getElementById("dir-row").addEventListener("click", (event) => {
    const btn = event.target.closest("[data-dir]");
    if (!btn) return;
    state.dir = btn.getAttribute("data-dir");
    renderHomeChoices();
  });
  document.getElementById("btn-start").addEventListener("click", startStudy);
  document.getElementById("btn-back").addEventListener("click", goHomePanel);
  document.getElementById("btn-reveal").addEventListener("click", () => {
    revealAnswer();
    setFeedback(`정답: ${isChoiceMode() ? choiceAnswer() : modelAnswer()}`, "ok");
  });
  document.getElementById("btn-next").addEventListener("click", goNext);
  els.form.addEventListener("submit", (event) => {
    event.preventDefault();
    checkAnswer();
  });

  if (!window.VibePlayer || !VibePlayer.requireName("../")) {
    return;
  }
  if (els.greet) els.greet.textContent = VibePlayer.greet();
  loadProgress();
  renderScore();
  renderHomeChoices();
  setupVoice();
})();
