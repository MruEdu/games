(function () {
  const LEVELS = {
    oreo: {
      title: "초등 · 의견 글",
      hint: "OREO",
      boxes: [
        { id: "opinion", label: "의견", tip: "OREO · 의견" },
        { id: "reason", label: "이유", tip: "OREO · 이유" },
        { id: "example", label: "사례", tip: "OREO · 사례" },
        { id: "again", label: "다시 의견", tip: "OREO · 다시 의견" },
      ],
      prompts: [
        "숙제는 꼭 해야 할까요?",
        "친구와 놀 때 양보가 필요할까요?",
        "아침밥은 먹는 것이 좋을까요?",
        "학교 도서관은 필요할까요?",
      ],
    },
    tee: {
      title: "조금 더 긴 글",
      hint: "TEE",
      boxes: [
        { id: "topic", label: "주제", tip: "TEE · 주제" },
        { id: "explain", label: "설명", tip: "TEE · 설명" },
        { id: "example", label: "예시", tip: "TEE · 예시" },
      ],
      prompts: [
        "내가 좋아하는 계절을 소개해 보세요.",
        "우리 동네의 좋은 점을 써 보세요.",
        "운동이 몸에 좋은 이유를 써 보세요.",
        "책을 읽으면 좋은 점을 써 보세요.",
      ],
    },
    teeel: {
      title: "문단",
      hint: "TEEEL",
      boxes: [
        { id: "topic", label: "주제", tip: "TEEEL · 주제" },
        { id: "explain", label: "설명", tip: "TEEEL · 설명" },
        { id: "evidence", label: "근거", tip: "TEEEL · 근거" },
        { id: "example", label: "예시", tip: "TEEEL · 예시" },
        { id: "link", label: "연결/마무리", tip: "TEEEL · 연결/마무리" },
      ],
      prompts: [
        "스마트폰 사용 시간을 정하면 좋은 이유를 써 보세요.",
        "재활용을 해야 하는 까닭을 써 보세요.",
        "친구에게 먼저 인사하면 좋은 점을 써 보세요.",
        "실패해도 다시 해 보는 태도에 대해 써 보세요.",
      ],
    },
  };

  const state = {
    level: "oreo",
    promptIndex: 0,
    score: 0,
    boxes: {},
    drafts: {},
  };

  const els = {
    home: document.getElementById("home-panel"),
    play: document.getElementById("play-panel"),
    greet: document.getElementById("player-greet"),
    scoreBar: document.getElementById("score-bar"),
    levelLabel: document.getElementById("level-label"),
    prompt: document.getElementById("prompt-text"),
    frameHint: document.getElementById("frame-hint"),
    boxList: document.getElementById("box-list"),
    form: document.getElementById("write-form"),
    cheer: document.getElementById("cheer"),
    cheerText: document.getElementById("cheer-text"),
    cheerSub: document.getElementById("cheer-sub"),
    assembled: document.getElementById("assembled"),
    assembledText: document.getElementById("assembled-text"),
    feedback: document.getElementById("feedback"),
  };

  function loadProgress() {
    const raw = (window.VibePlayer && VibePlayer.loadGame("writing")) || {};
    state.score = Number(raw.score) || 0;
    state.drafts = raw.drafts && typeof raw.drafts === "object" ? raw.drafts : {};
    if (raw.lastLevel && LEVELS[raw.lastLevel]) state.level = raw.lastLevel;
  }

  function saveProgress() {
    const payload = {
      score: state.score || 0,
      lastLevel: state.level,
      drafts: state.drafts,
    };
    if (window.VibePlayer) VibePlayer.saveGame("writing", payload);
  }

  function renderScore() {
    const name = window.VibePlayer ? VibePlayer.currentName() : "";
    els.scoreBar.textContent = name ? `${name} · ${state.score}점` : `${state.score}점`;
  }

  function setFeedback(text, kind) {
    els.feedback.textContent = text || "";
    els.feedback.className = "feedback" + (kind ? ` ${kind}` : "");
  }

  function currentLevel() {
    return LEVELS[state.level];
  }

  function currentPrompt() {
    const prompts = currentLevel().prompts;
    return prompts[state.promptIndex % prompts.length];
  }

  function collectBoxes() {
    const boxes = {};
    currentLevel().boxes.forEach((box) => {
      const field = document.getElementById(`box-${box.id}`);
      boxes[box.id] = field ? field.value : "";
    });
    state.boxes = boxes;
    return boxes;
  }

  function persistDraft() {
    collectBoxes();
    state.drafts[state.level] = {
      promptIndex: state.promptIndex,
      boxes: state.boxes,
      assembled: els.assembled.hidden ? "" : els.assembledText.textContent,
    };
    saveProgress();
  }

  function restoreDraft() {
    const draft = state.drafts[state.level];
    if (!draft) {
      state.promptIndex = 0;
      state.boxes = {};
      return;
    }
    state.promptIndex = Number(draft.promptIndex) || 0;
    state.boxes = draft.boxes && typeof draft.boxes === "object" ? draft.boxes : {};
  }

  function renderBoxes() {
    const level = currentLevel();
    els.boxList.innerHTML = "";
    level.boxes.forEach((box) => {
      const wrap = document.createElement("div");
      wrap.className = "write-box";
      const label = document.createElement("label");
      label.setAttribute("for", `box-${box.id}`);
      label.innerHTML = `<span>${box.label}</span><small>${box.tip}</small>`;
      const area = document.createElement("textarea");
      area.id = `box-${box.id}`;
      area.name = box.id;
      area.maxLength = 240;
      area.placeholder = `${box.label} 칸에 적어 보세요`;
      area.value = state.boxes[box.id] || "";
      area.addEventListener("input", persistDraft);
      wrap.appendChild(label);
      wrap.appendChild(area);
      els.boxList.appendChild(wrap);
    });
  }

  function assembleText(boxes) {
    return currentLevel().boxes
      .map((box) => String(boxes[box.id] || "").trim())
      .filter(Boolean)
      .join(" ");
  }

  function startLevel(level) {
    if (!els.play.hidden) persistDraft();
    state.level = level;
    restoreDraft();
    const info = currentLevel();
    document.body.classList.add("is-play");
    els.home.hidden = true;
    els.play.hidden = false;
    els.levelLabel.textContent = `${info.title} · ${info.hint}`;
    els.prompt.textContent = currentPrompt();
    els.frameHint.textContent = `한글 칸 이름을 보고 적어 보세요. 작은 글씨 ${info.hint}는 짜임 힌트입니다.`;
    els.cheer.hidden = true;
    els.assembled.hidden = true;
    setFeedback("");
    renderBoxes();
    const draft = state.drafts[state.level];
    if (draft && draft.assembled) {
      els.assembled.hidden = false;
      els.assembledText.textContent = draft.assembled;
    }
    saveProgress();
    renderScore();
  }

  function goHomePanel() {
    persistDraft();
    document.body.classList.remove("is-play");
    els.play.hidden = true;
    els.home.hidden = false;
  }

  function otherPrompt() {
    persistDraft();
    state.promptIndex = (state.promptIndex + 1) % currentLevel().prompts.length;
    state.boxes = {};
    els.prompt.textContent = currentPrompt();
    els.cheer.hidden = true;
    els.assembled.hidden = true;
    setFeedback("새 주제가 나왔어요. 칸을 다시 채워 보세요.", "ok");
    renderBoxes();
    persistDraft();
  }

  function finishWriting(event) {
    event.preventDefault();
    const boxes = collectBoxes();
    const missing = currentLevel().boxes.find((box) => !String(boxes[box.id] || "").trim());
    if (missing) {
      els.cheer.hidden = true;
      els.assembled.hidden = true;
      setFeedback(`${missing.label} 칸에 글을 조금 적어 주세요.`, "no");
      const field = document.getElementById(`box-${missing.id}`);
      if (field) field.focus();
      return;
    }
    const text = assembleText(boxes);
    els.assembled.hidden = false;
    els.assembledText.textContent = text;
    els.cheer.hidden = false;
    els.cheerText.textContent = "참 잘했습니다!";
    els.cheerSub.textContent = "글을 끝까지 썼어요.";
    state.score += 20;
    persistDraft();
    renderScore();
    setFeedback("칸을 모두 채웠어요. 모은 글을 소리 내어 읽어 보세요.", "ok");
  }

  document.getElementById("level-list").addEventListener("click", (event) => {
    const btn = event.target.closest("[data-level]");
    if (!btn) return;
    startLevel(btn.getAttribute("data-level"));
  });
  document.getElementById("btn-back").addEventListener("click", goHomePanel);
  document.getElementById("btn-other").addEventListener("click", otherPrompt);
  els.form.addEventListener("submit", finishWriting);

  if (!window.VibePlayer || !VibePlayer.requireName("../")) {
    return;
  }
  if (els.greet) els.greet.textContent = VibePlayer.greet();
  loadProgress();
  renderScore();
})();
