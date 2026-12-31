(function () {
  const GAME_NAMES = {
    math: "수학",
    english: "영어 단어",
    hanja: "한자",
    vocab: "어휘방",
    mongolian: "몽골어 베타",
  };

  const state = {
    game: "",
    current: null,
    locked: false,
  };

  const els = {
    greet: document.getElementById("player-greet"),
    count: document.getElementById("note-count"),
    listPanel: document.getElementById("list-panel"),
    playPanel: document.getElementById("play-panel"),
    list: document.getElementById("note-list"),
    empty: document.getElementById("empty-note"),
    level: document.getElementById("level-label"),
    promptLabel: document.getElementById("problem-label"),
    prompt: document.getElementById("problem-text"),
    choices: document.getElementById("choice-grid"),
    feedback: document.getElementById("feedback"),
  };

  function notes() {
    return VibePlayer.loadWrongNotes(state.game);
  }

  function renderHead() {
    const name = VibePlayer.currentName();
    const count = VibePlayer.wrongNoteCount();
    els.greet.textContent = VibePlayer.greet();
    els.count.textContent = name ? `${name} · ${count}문제` : `${count}문제`;
  }

  function showList() {
    state.current = null;
    state.locked = false;
    els.listPanel.hidden = false;
    els.playPanel.hidden = true;
    renderHead();
    const list = notes();
    els.list.innerHTML = "";
    els.empty.hidden = list.length > 0;
    list.forEach((item) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "note-card";
      const room = GAME_NAMES[item.game] || item.game;
      const where = item.roomLabel ? `${room} · ${item.roomLabel}` : room;
      btn.innerHTML = `<p class="note-meta">${where}</p><strong></strong><p class="note-miss"></p>`;
      btn.querySelector("strong").textContent = item.prompt;
      btn.querySelector(".note-miss").textContent = item.chosen
        ? `고른 답: ${item.chosen} · 맞는 답: ${item.answer}`
        : `맞는 답: ${item.answer}`;
      btn.addEventListener("click", () => openNote(item));
      els.list.appendChild(btn);
    });
  }

  function openNote(item) {
    state.current = item;
    state.locked = false;
    els.listPanel.hidden = true;
    els.playPanel.hidden = false;
    const room = GAME_NAMES[item.game] || item.game;
    els.level.textContent = item.roomLabel ? `${room} · ${item.roomLabel}` : room;
    els.promptLabel.textContent = item.label || "맞는 답을 고르세요";
    els.prompt.textContent = item.prompt;
    els.feedback.textContent = "맞는 풍선을 다시 톡 눌러 보세요.";
    els.feedback.className = "feedback";
    const choices = (item.choices && item.choices.length ? item.choices : [item.answer]).slice();
    if (!choices.includes(item.answer)) choices.unshift(item.answer);
    choices.sort(() => Math.random() - 0.5);
    if (window.VibeBalloons) window.VibeBalloons.render(els.choices, choices, pick);
    else {
      els.choices.innerHTML = "";
      choices.forEach((choice) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "choice-btn";
        btn.textContent = choice;
        btn.addEventListener("click", () => pick(btn, choice));
        els.choices.appendChild(btn);
      });
    }
  }

  function pick(btn, choice) {
    if (state.locked || !state.current) return;
    state.locked = true;
    const right = choice === state.current.answer;
    [...els.choices.children].forEach((item) => {
      const value = (window.VibeBalloons && window.VibeBalloons.choiceOf(item)) || item.textContent;
      if (value === state.current.answer) item.classList.add("right");
    });
    if (right) {
      VibePlayer.removeWrongNote(state.current.id);
      if (window.VibeBalloons) {
        window.VibeBalloons.popSound();
        window.VibeBalloons.burst(els.choices, btn);
        btn.classList.add("popping");
      }
      els.feedback.textContent = "맞혔어요. 오답 노트에서 뺐습니다.";
      els.feedback.className = "feedback good";
    } else {
      btn.classList.add("wrong");
      btn.classList.add("shake");
      els.feedback.textContent = `아쉬워요. 답은 ${state.current.answer}입니다.`;
      els.feedback.className = "feedback bad";
    }
    window.setTimeout(showList, 1100);
  }

  document.getElementById("filter-row").addEventListener("click", (event) => {
    const btn = event.target.closest("[data-game]");
    if (!btn) return;
    state.game = btn.getAttribute("data-game") || "";
    [...document.querySelectorAll("#filter-row button")].forEach((item) => {
      item.classList.toggle("on", item === btn);
    });
    showList();
  });
  document.getElementById("btn-back-list").addEventListener("click", showList);

  showList();
})();
