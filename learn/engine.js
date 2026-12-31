(function () {
  const room = window.LEARN_ROOM;
  if (!room || !window.VibePlayer) return;

  const PRAISE = ["참 잘했습니다!", "최고입니다!", "멋져요!", "정답이에요!", "대단해요!"];
  const state = {
    track: "",
    grade: 0,
    round: 0,
    score: 0,
    locked: false,
    question: null,
    lastLabel: "",
    deck: [],
    timer: 0,
  };

  const els = {
    greet: document.getElementById("player-greet"),
    score: document.getElementById("score-bar"),
    school: document.getElementById("pick-school"),
    grade: document.getElementById("pick-grade"),
    gradeGrid: document.getElementById("grade-grid"),
    gradeTitle: document.getElementById("grade-title"),
    play: document.getElementById("play-panel"),
    level: document.getElementById("level-label"),
    promptLabel: document.getElementById("problem-label"),
    prompt: document.getElementById("problem-text"),
    round: document.getElementById("round-text"),
    choices: document.getElementById("choice-grid"),
    feedback: document.getElementById("feedback"),
    cheer: document.getElementById("cheer"),
    cheerText: document.getElementById("cheer-text"),
    cheerSub: document.getElementById("cheer-sub"),
    hintBtn: document.getElementById("btn-hint"),
    explainBtn: document.getElementById("btn-explain"),
    nextBtn: document.getElementById("btn-next"),
    hintText: document.getElementById("hint-text"),
    explainBox: document.getElementById("explain-box"),
  };

  const waitsForNext = Boolean(els.hintBtn && els.explainBtn && els.nextBtn);

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function load() {
    const raw = VibePlayer.loadGame(room.id) || {};
    state.score = Number(raw.score) || 0;
    state.lastLabel = raw.lastLabel || "";
  }

  function save() {
    VibePlayer.saveGame(room.id, {
      score: state.score,
      lastLabel: state.lastLabel,
      lastTrack: state.track,
      lastGrade: state.grade,
    });
  }

  function renderScore() {
    const name = VibePlayer.currentName();
    els.score.textContent = name ? `${name} · ${state.score}점` : `${state.score}점`;
    if (els.greet) els.greet.textContent = VibePlayer.greet();
  }

  function show(name) {
    els.school.hidden = name !== "school";
    els.grade.hidden = name !== "grade";
    els.play.hidden = name !== "play";
  }

  function trackById(id) {
    return room.tracks.find((track) => track.id === id);
  }

  function labelFor(track, grade) {
    if (!track.grades) return track.name;
    return `${track.name} ${grade}학년`;
  }

  function openTrack(id) {
    const track = trackById(id);
    if (!track) return;
    state.track = id;
    if (!track.grades) {
      startPlay(0);
      return;
    }
    els.gradeTitle.textContent = `${track.name} 학년 고르기`;
    els.gradeGrid.innerHTML = "";
    track.grades.forEach((grade) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pick-btn";
      btn.textContent = `${grade}학년`;
      btn.addEventListener("click", () => startPlay(grade));
      els.gradeGrid.appendChild(btn);
    });
    show("grade");
  }

  function buildDeck() {
    const list = room.deck ? room.deck(state.track, state.grade) : [];
    return list.slice().sort(() => Math.random() - 0.5);
  }

  function startPlay(grade) {
    if (state.timer) {
      window.clearTimeout(state.timer);
      state.timer = 0;
    }
    state.grade = grade;
    state.round = 0;
    state.locked = false;
    const track = trackById(state.track);
    state.lastLabel = labelFor(track, grade);
    state.deck = buildDeck();
    save();
    els.level.textContent = state.lastLabel;
    els.cheer.hidden = true;
    show("play");
    if (!state.deck.length) {
      finish();
      return;
    }
    nextQuestion();
  }

  function hideHelpText() {
    if (els.hintText) {
      els.hintText.hidden = true;
      els.hintText.textContent = "";
    }
    if (els.explainBox) {
      els.explainBox.hidden = true;
      els.explainBox.textContent = "";
    }
  }

  function resetHelp() {
    hideHelpText();
    if (!waitsForNext) return;
    els.hintBtn.hidden = false;
    els.hintBtn.disabled = false;
    els.explainBtn.hidden = true;
    els.nextBtn.hidden = true;
  }

  function showAfterAnswer() {
    if (!waitsForNext) return;
    els.hintBtn.hidden = true;
    els.explainBtn.hidden = false;
    els.nextBtn.hidden = false;
    els.nextBtn.textContent = state.round >= state.deck.length ? "마치기" : "다음";
  }

  function goNext() {
    if (state.timer) {
      window.clearTimeout(state.timer);
      state.timer = 0;
    }
    if (state.round >= state.deck.length) finish();
    else nextQuestion();
  }

  function nextQuestion() {
    state.locked = false;
    state.round += 1;
    state.question = state.deck[state.round - 1];
    resetHelp();
    els.promptLabel.textContent = state.question.label;
    els.prompt.textContent = state.question.prompt;
    els.round.textContent = `${state.round} / ${state.deck.length}`;
    if (room.voice && state.question.speakText) {
      els.feedback.textContent = "들어 보고, 맞는 풍선을 톡 누르거나 말해 보세요.";
    } else if (room.voice) {
      els.feedback.textContent = "맞는 풍선을 톡 누르거나 말해 보세요.";
    } else {
      els.feedback.textContent = "맞는 풍선을 톡 누르세요.";
    }
    els.feedback.className = "feedback";
    renderVoice();
    if (room.voice && state.question.speakText) window.VibeVoice.speak(state.question.speakText, state.question.speakLang);
    const choices = state.question.choices.slice().sort(() => Math.random() - 0.5);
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

  function speechForButton() {
    if (!state.question) return "";
    if (state.locked) return state.question.speakAfter || state.question.speakText || "";
    return state.question.speakText || "";
  }

  function renderVoice() {
    const bar = document.getElementById("voice-bar");
    if (!bar) return;
    bar.hidden = !room.voice;
    const speakBtn = document.getElementById("btn-speak");
    const listenBtn = document.getElementById("btn-listen");
    const note = document.getElementById("voice-note");
    if (!room.voice || !window.VibeVoice) return;
    const lang = state.question && state.question.speakLang;
    const voiceOk = Boolean(lang && VibeVoice.canSpeak(lang));
    const canSpeakNow = Boolean(voiceOk && speechForButton());
    if (speakBtn) speakBtn.hidden = !canSpeakNow;
    if (listenBtn) listenBtn.hidden = !(window.SpeechRecognition || window.webkitSpeechRecognition);
    if (note) {
      if (!voiceOk) {
        note.textContent = "이 기기에는 몽골어 목소리가 없어 글자만 보여 줍니다.";
      } else if (!canSpeakNow) {
        note.textContent = "답을 고르기 전에는 뜻과 음을 읽어 주지 않습니다.";
      } else {
        note.textContent = room.betaVoice
          ? "베타: 이 기기에서 몽골어 목소리를 찾았습니다."
          : "읽어 주기를 누르면 다시 들을 수 있습니다.";
      }
    }
  }

  function pick(btn, choice) {
    if (state.locked) return;
    state.locked = true;
    const right = choice === state.question.answer;
    const answerBtn = window.VibeBalloons ? window.VibeBalloons.find(els.choices, state.question.answer) : null;
    [...els.choices.children].forEach((item) => {
      const value = (window.VibeBalloons && window.VibeBalloons.choiceOf(item)) || item.textContent;
      if (value === state.question.answer) item.classList.add("right");
    });
    if (right) {
      state.score += 10;
      save();
      renderScore();
      if (window.VibeBalloons) {
        window.VibeBalloons.popSound();
        window.VibeBalloons.burst(els.choices, btn);
        btn.classList.add("popping");
      }
      els.feedback.textContent = `${PRAISE[randInt(0, PRAISE.length - 1)]} 10점!`;
      els.feedback.className = "feedback good";
    } else {
      btn.classList.add("wrong");
      btn.classList.add("shake");
      if (answerBtn) answerBtn.classList.add("right");
      els.feedback.textContent = `아쉬워요. 답은 ${state.question.answer}입니다.`;
      els.feedback.className = "feedback bad";
      if (window.VibePlayer && VibePlayer.addWrongNote) {
        VibePlayer.addWrongNote({
          game: room.id,
          label: state.question.label,
          prompt: state.question.prompt,
          answer: state.question.answer,
          chosen: choice,
          choices: state.question.choices,
          track: state.track,
          grade: state.grade,
          roomLabel: state.lastLabel,
        });
      }
    }
    if (waitsForNext) {
      showAfterAnswer();
      renderVoice();
      return;
    }
    state.timer = window.setTimeout(() => {
      state.timer = 0;
      goNext();
    }, 1100);
  }

  function finish() {
    if (waitsForNext) {
      els.hintBtn.hidden = true;
      els.explainBtn.hidden = true;
      els.nextBtn.hidden = true;
      hideHelpText();
    }
    els.cheer.hidden = false;
    els.cheerText.textContent = PRAISE[randInt(0, PRAISE.length - 1)];
    els.cheerSub.textContent = `${state.lastLabel} 문제를 모두 마쳤습니다.`;
    els.choices.innerHTML = "";
    els.cheer.scrollIntoView({ block: "center" });
  }

  document.getElementById("school-grid").addEventListener("click", (event) => {
    const btn = event.target.closest("[data-track]");
    if (btn) openTrack(btn.getAttribute("data-track"));
  });
  document.getElementById("btn-back-school").addEventListener("click", () => show("school"));
  document.getElementById("btn-back-grade").addEventListener("click", () => {
    const track = trackById(state.track);
    if (track && track.grades) openTrack(state.track);
    else show("school");
  });
  const speakBtn = document.getElementById("btn-speak");
  const listenBtn = document.getElementById("btn-listen");
  if (speakBtn) {
    speakBtn.addEventListener("click", () => {
      if (!state.question || !window.VibeVoice) return;
      const text = speechForButton();
      if (!text) return;
      const ok = VibeVoice.speak(text, state.question.speakLang);
      if (!ok) els.feedback.textContent = "이 기기에서는 이 말을 읽어 줄 수 없습니다.";
    });
  }
  if (listenBtn) {
    listenBtn.addEventListener("click", async () => {
      if (state.locked || !state.question || !window.VibeVoice) return;
      listenBtn.textContent = "듣는 중";
      try {
        const said = await VibeVoice.listen(state.question.listenLang || "ko-KR");
        const accepted = state.question.accept || [state.question.answer];
        const hit = said.find((text) => accepted.some((answer) => VibeVoice.matches(text, answer)));
        const choice = hit || said[0] || "";
        const btn = hit
          ? (window.VibeBalloons
            ? window.VibeBalloons.find(els.choices, state.question.answer)
            : [...els.choices.children].find((item) => item.textContent === state.question.answer))
          : null;
        els.feedback.textContent = choice ? `들은 말: ${choice}` : "잘 듣지 못했어요.";
        if (btn) pick(btn, (window.VibeBalloons && window.VibeBalloons.choiceOf(btn)) || btn.textContent);
        else {
          els.feedback.textContent = choice ? `들은 말: ${choice}. 다시 말하거나 골라 보세요.` : "잘 듣지 못했어요. 다시 말하거나 골라 보세요.";
          els.feedback.className = "feedback bad";
        }
      } catch {
        els.feedback.textContent = "잘 듣지 못했어요. 다시 말하거나 골라 보세요.";
        els.feedback.className = "feedback bad";
      }
      listenBtn.textContent = "말하기";
    });
  }
  if (els.hintBtn) {
    els.hintBtn.addEventListener("click", () => {
      if (state.locked || !state.question || !els.hintText) return;
      els.hintText.hidden = false;
      els.hintText.textContent = state.question.hint || "짧은 단서가 아직 없어요.";
    });
  }
  if (els.explainBtn) {
    els.explainBtn.addEventListener("click", () => {
      if (!state.locked || !state.question || !els.explainBox) return;
      els.explainBox.hidden = false;
      els.explainBox.textContent = state.question.explain || "해설이 아직 없어요.";
    });
  }
  if (els.nextBtn) {
    els.nextBtn.addEventListener("click", () => {
      if (!state.locked) return;
      goNext();
    });
  }
  document.getElementById("btn-again").addEventListener("click", () => startPlay(state.grade));
  document.getElementById("btn-home-pick").addEventListener("click", () => show("school"));

  const schoolGrid = document.getElementById("school-grid");
  room.tracks.forEach((track) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "pick-btn";
    btn.dataset.track = track.id;
    btn.textContent = track.name;
    schoolGrid.appendChild(btn);
  });

  load();
  renderScore();
  show("school");
})();
