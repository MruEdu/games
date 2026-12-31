(function () {
  const form = document.getElementById("name-form");
  const input = document.getElementById("name-input");
  const greet = document.getElementById("greet-text");
  const namePanel = document.getElementById("name-panel");
  const playPanel = document.getElementById("play-panel");
  const mathLevel = document.getElementById("math-level");
  const plateLevel = document.getElementById("plate-level");
  const englishLevel = document.getElementById("english-level");
  const hanjaLevel = document.getElementById("hanja-level");
  const vocabLevel = document.getElementById("vocab-level");
  const statsLevel = document.getElementById("stats-level");
  const mongolianLevel = document.getElementById("mongolian-level");
  const writingLevel = document.getElementById("writing-level");
  const notesCount = document.getElementById("notes-count");
  const planToday = document.getElementById("plan-today");
  const totalScore = document.getElementById("total-score");
  const nameList = document.getElementById("name-list");
  const changeBtn = document.getElementById("btn-change-name");
  const nameStatus = document.getElementById("name-status");

  function renderNames() {
    const current = VibePlayer.currentName();
    const list = VibePlayer.names();
    nameList.innerHTML = "";
    list.forEach((name) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "name-chip" + (name === current ? " on" : "");
      btn.textContent = name;
      btn.addEventListener("click", () => {
        VibePlayer.setName(name);
        render();
      });
      nameList.appendChild(btn);
    });
    nameList.hidden = list.length === 0;
  }

  function render() {
    const name = VibePlayer.currentName();
    if (namePanel) namePanel.hidden = false;
    if (playPanel) playPanel.hidden = false;
    greet.textContent = VibePlayer.greet(name);
    totalScore.textContent = name ? `${name} · ${VibePlayer.totalScore()}점` : `${VibePlayer.totalScore()}점`;
    if (mathLevel) mathLevel.textContent = `수학 · ${VibePlayer.levelText("math")} · ${VibePlayer.scoreText("math")}`;
    if (englishLevel) englishLevel.textContent = `영어 단어 · ${VibePlayer.levelText("english")} · ${VibePlayer.scoreText("english")}`;
    if (hanjaLevel) hanjaLevel.textContent = `한자 · ${VibePlayer.levelText("hanja")} · ${VibePlayer.scoreText("hanja")}`;
    if (vocabLevel) vocabLevel.textContent = `어휘방 · ${VibePlayer.levelText("vocab")} · ${VibePlayer.scoreText("vocab")}`;
    if (statsLevel) statsLevel.textContent = `통계학습방 · ${VibePlayer.levelText("stats")} · ${VibePlayer.scoreText("stats")}`;
    if (mongolianLevel) mongolianLevel.textContent = `몽골어 베타 · ${VibePlayer.levelText("mongolian")} · ${VibePlayer.scoreText("mongolian")}`;
    if (writingLevel) writingLevel.textContent = `한글 글쓰기방 · ${VibePlayer.levelText("writing")} · ${VibePlayer.scoreText("writing")}`;
    plateLevel.textContent = `번호판 숫자 게임 · ${VibePlayer.levelText("plate")} · ${VibePlayer.scoreText("plate")}`;
    if (notesCount) {
      const count = VibePlayer.wrongNoteCount();
      notesCount.textContent = count ? `다시 볼 문제 ${count}개` : "아직 틀린 문제가 없습니다.";
    }
    if (planToday && VibePlayer.loadPlanner) {
      const planner = VibePlayer.loadPlanner();
      const now = new Date();
      const key = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
      const day = planner.days[key];
      const tasks = day && day.tasks ? day.tasks.length : 0;
      const letter = day && day.letter ? " · 편지 있음" : "";
      const practiced = day && day.tasks ? day.tasks.filter((task) => task.did).length : 0;
      const marks = day && Array.isArray(day.checks) ? day.checks : [];
      const checked = marks.length === 5 && marks.every((mark) => mark === true || mark === false) && day.focusMin != null;
      const check = checked ? " · 확인 함" : (day && (marks.some((mark) => mark === true || mark === false) || day.focusMin != null || day.phoneMin != null || day.goal || day.look) ? " · 확인 중" : "");
      const studied = day && day.studied ? " · 오늘 한 공부 있음" : "";
      planToday.textContent = tasks || letter || check || studied
        ? `오늘 계획 ${tasks}개 · 실천한 공부 ${practiced}개${studied}${check}${letter}`
        : (planner.motto ? `좌우명: ${planner.motto}` : "오늘 기록은 아직 없습니다.");
    }
    if (nameStatus) {
      nameStatus.textContent = name
        ? `${name} 이름으로 점수와 단계가 이어집니다.`
        : "이름을 넣으면 점수와 단계가 이어집니다.";
    }
    if (changeBtn) changeBtn.hidden = !name;
    if (input && name && document.activeElement !== input) input.value = name;
    renderNames();
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = VibePlayer.setName(input.value);
    if (!name) {
      input.focus();
      return;
    }
    render();
  });

  if (changeBtn) {
    changeBtn.addEventListener("click", () => {
      if (namePanel) namePanel.hidden = false;
      if (playPanel) playPanel.hidden = false;
      input.value = VibePlayer.currentName();
      input.focus();
    });
  }

  setupInstallGuide();
  render();

  function setupInstallGuide() {
    const card = document.getElementById("install-card");
    const installBtn = document.getElementById("btn-install");
    const installDone = document.getElementById("install-done");
    const kakaoNote = document.getElementById("kakao-note");
    if (!card) return;

    const standalone = window.matchMedia("(display-mode: standalone)").matches
      || window.navigator.standalone === true;
    if (standalone) {
      card.hidden = true;
      return;
    }

    if (/KAKAOTALK/i.test(navigator.userAgent) && kakaoNote) {
      kakaoNote.hidden = false;
    }

    let deferredPrompt = null;
    window.addEventListener("beforeinstallprompt", (event) => {
      event.preventDefault();
      deferredPrompt = event;
      if (installBtn) installBtn.hidden = false;
    });

    if (installBtn) {
      installBtn.addEventListener("click", async () => {
        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        await deferredPrompt.userChoice;
        deferredPrompt = null;
        installBtn.hidden = true;
      });
    }

    window.addEventListener("appinstalled", () => {
      if (installBtn) installBtn.hidden = true;
      if (installDone) installDone.hidden = false;
    });
  }
})();
