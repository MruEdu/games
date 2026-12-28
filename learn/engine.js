(function () {
  const room = window.LEARN_ROOM;
  if (!room || !window.VibePlayer) return;

  const ROUND = 5;
  const PRAISE = ["참 잘했습니다!", "최고입니다!", "멋져요!", "정답이에요!", "대단해요!"];
  const state = {
    track: "",
    grade: 0,
    round: 0,
    score: 0,
    locked: false,
    question: null,
    lastLabel: "",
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
  };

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

  function startPlay(grade) {
    state.grade = grade;
    state.round = 0;
    state.locked = false;
    const track = trackById(state.track);
    state.lastLabel = labelFor(track, grade);
    save();
    els.level.textContent = state.lastLabel;
    els.cheer.hidden = true;
    show("play");
    nextQuestion();
  }

  function nextQuestion() {
    state.locked = false;
    state.round += 1;
    state.question = room.question(state.track, state.grade);
    els.promptLabel.textContent = state.question.label;
    els.prompt.textContent = state.question.prompt;
    els.round.textContent = `${state.round} / ${ROUND}`;
    els.feedback.textContent = "맞는 답을 고르세요.";
    els.feedback.className = "feedback";
    els.choices.innerHTML = "";
    const choices = state.question.choices.slice().sort(() => Math.random() - 0.5);
    choices.forEach((choice) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "choice-btn";
      btn.textContent = choice;
      btn.addEventListener("click", () => pick(btn, choice));
      els.choices.appendChild(btn);
    });
  }

  function pick(btn, choice) {
    if (state.locked) return;
    state.locked = true;
    const right = choice === state.question.answer;
    [...els.choices.children].forEach((item) => {
      if (item.textContent === state.question.answer) item.classList.add("right");
    });
    if (right) {
      state.score += 10;
      save();
      renderScore();
      els.feedback.textContent = `${PRAISE[randInt(0, PRAISE.length - 1)]} 10점!`;
      els.feedback.className = "feedback good";
    } else {
      btn.classList.add("wrong");
      els.feedback.textContent = `아쉬워요. 답은 ${state.question.answer}입니다.`;
      els.feedback.className = "feedback bad";
    }
    window.setTimeout(() => {
      if (state.round >= ROUND) finish();
      else nextQuestion();
    }, 1100);
  }

  function finish() {
    els.cheer.hidden = false;
    els.cheerText.textContent = PRAISE[randInt(0, PRAISE.length - 1)];
    els.cheerSub.textContent = `${state.lastLabel} 한 판을 마쳤습니다.`;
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
