(function () {
  const form = document.getElementById("name-form");
  const input = document.getElementById("name-input");
  const greet = document.getElementById("greet-text");
  const namePanel = document.getElementById("name-panel");
  const playPanel = document.getElementById("play-panel");
  const numbersLevel = document.getElementById("numbers-level");
  const plateLevel = document.getElementById("plate-level");
  const englishLevel = document.getElementById("english-level");
  const writingLevel = document.getElementById("writing-level");
  const totalScore = document.getElementById("total-score");
  const nameList = document.getElementById("name-list");
  const changeBtn = document.getElementById("btn-change-name");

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
    const ready = Boolean(name);
    namePanel.hidden = ready;
    playPanel.hidden = !ready;
    if (!ready) {
      greet.textContent = "이름을 알려 주세요";
      renderNames();
      input.focus();
      return;
    }
    greet.textContent = VibePlayer.greet(name);
    totalScore.textContent = `${name} · ${VibePlayer.totalScore()}점`;
    numbersLevel.textContent = `숫자 놀이 · ${VibePlayer.levelText("numbers")} · ${VibePlayer.scoreText("numbers")}`;
    plateLevel.textContent = `번호판 숫자 게임 · ${VibePlayer.levelText("plate")} · ${VibePlayer.scoreText("plate")}`;
    if (englishLevel) englishLevel.textContent = `영어 공부방 · ${VibePlayer.levelText("english")} · ${VibePlayer.scoreText("english")}`;
    if (writingLevel) writingLevel.textContent = `한글 글쓰기방 · ${VibePlayer.levelText("writing")} · ${VibePlayer.scoreText("writing")}`;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = VibePlayer.setName(input.value);
    if (!name) {
      input.focus();
      return;
    }
    input.value = "";
    render();
  });

  changeBtn.addEventListener("click", () => {
    namePanel.hidden = false;
    playPanel.hidden = true;
    greet.textContent = "이름을 알려 주세요";
    renderNames();
    input.value = VibePlayer.currentName();
    input.focus();
  });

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
