(function () {
  const els = {
    greet: document.getElementById("player-greet"),
    motto: document.getElementById("motto"),
    mottoNote: document.getElementById("motto-note"),
    date: document.getElementById("plan-date"),
    dayTitle: document.getElementById("day-title"),
    tasks: document.getElementById("task-list"),
    taskEmpty: document.getElementById("task-empty"),
    form: document.getElementById("task-form"),
    subject: document.getElementById("subject"),
    plan: document.getElementById("plan"),
    taskNote: document.getElementById("task-note"),
    letter: document.getElementById("letter"),
    letterNote: document.getElementById("letter-note"),
    portfolio: document.getElementById("portfolio"),
    portfolioEmpty: document.getElementById("portfolio-empty"),
  };

  let planner = VibePlayer.loadPlanner();
  let selected = todayKey();

  function todayKey() {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${now.getFullYear()}-${month}-${day}`;
  }

  function shiftDate(key, days) {
    const parts = key.split("-").map(Number);
    const date = new Date(parts[0], parts[1] - 1, parts[2]);
    date.setDate(date.getDate() + days);
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${date.getFullYear()}-${month}-${day}`;
  }

  function pretty(key) {
    const parts = key.split("-");
    return `${parts[0]}년 ${Number(parts[1])}월 ${Number(parts[2])}일`;
  }

  function dayOf(key) {
    return planner.days[key] || { tasks: [], letter: "" };
  }

  function persist() {
    planner = VibePlayer.savePlanner(planner);
  }

  function note(el, text) {
    el.textContent = text;
  }

  function scoreText(task) {
    return task.score >= 1 && task.score <= 10 ? `스스로 점수 ${task.score}점` : "스스로 점수는 아직 없습니다";
  }

  function renderMotto() {
    if (document.activeElement !== els.motto) els.motto.value = planner.motto || "";
  }

  function saveDay(day) {
    planner.days[selected] = day;
    persist();
    renderDay();
    renderPortfolio();
  }

  function renderDay() {
    const day = dayOf(selected);
    els.date.value = selected;
    els.dayTitle.textContent = selected === todayKey() ? "오늘 공부" : `${pretty(selected)} 공부`;
    els.tasks.innerHTML = "";
    day.tasks.forEach((task) => {
      const card = document.createElement("article");
      card.className = "task-card";
      const title = document.createElement("h3");
      title.textContent = task.subject;

      const planLabel = document.createElement("p");
      planLabel.className = "task-label";
      planLabel.textContent = "계획";
      const planBody = document.createElement("p");
      planBody.textContent = task.plan || "계획이 적혀 있지 않습니다.";

      card.appendChild(title);
      card.appendChild(planLabel);
      card.appendChild(planBody);

      if (!task.plan) {
        const planForm = document.createElement("form");
        planForm.className = "inline-form";
        const planField = document.createElement("label");
        planField.className = "field";
        planField.textContent = "계획 적기";
        const planInput = document.createElement("input");
        planInput.maxLength = 160;
        planInput.placeholder = "예: 분수 덧셈 10문제";
        planInput.required = true;
        planField.appendChild(planInput);
        const planSave = document.createElement("button");
        planSave.type = "submit";
        planSave.className = "primary";
        planSave.textContent = "계획 저장";
        planForm.appendChild(planField);
        planForm.appendChild(planSave);
        planForm.addEventListener("submit", (event) => {
          event.preventDefault();
          task.plan = planInput.value;
          saveDay(day);
          note(els.taskNote, "이 과목의 계획을 적었습니다.");
        });
        card.appendChild(planForm);
      }

      const didLabel = document.createElement("p");
      didLabel.className = "task-label";
      didLabel.textContent = "실천한 일";
      const didBody = document.createElement("p");
      didBody.textContent = task.did || "아직 계획을 실천한 일을 적지 않았습니다.";
      card.appendChild(didLabel);
      card.appendChild(didBody);

      if (task.plan || task.did) {
        const didForm = document.createElement("form");
        didForm.className = "inline-form";
        const didField = document.createElement("label");
        didField.className = "field";
        didField.textContent = task.did ? "실천한 일 고치기" : "계획을 실천한 일";
        const didInput = document.createElement("input");
        didInput.maxLength = 160;
        didInput.placeholder = "예: 분수 덧셈 10문제를 풀었다";
        didInput.value = task.did || "";
        didInput.required = true;
        didField.appendChild(didInput);
        const didSave = document.createElement("button");
        didSave.type = "submit";
        didSave.className = "primary";
        didSave.textContent = "실천한 일 저장";
        didForm.appendChild(didField);
        didForm.appendChild(didSave);
        didForm.addEventListener("submit", (event) => {
          event.preventDefault();
          task.did = didInput.value;
          saveDay(day);
          note(els.taskNote, "계획을 실천한 일을 적었습니다.");
        });
        card.appendChild(didForm);
      }

      const tools = document.createElement("div");
      tools.className = "task-tools";
      if (task.did) {
        const done = document.createElement("label");
        const box = document.createElement("input");
        box.type = "checkbox";
        box.checked = task.done;
        box.addEventListener("change", () => {
          task.done = box.checked;
          saveDay(day);
        });
        done.appendChild(box);
        done.appendChild(document.createTextNode(task.done ? " 다 했어요" : " 아직이에요"));
        done.className = task.done ? "done" : "open";
        tools.appendChild(done);
      }

      const score = document.createElement("p");
      score.textContent = scoreText(task);
      card.appendChild(tools);
      card.appendChild(score);

      if (task.did) {
        const scoreSet = document.createElement("fieldset");
        scoreSet.className = "score-set";
        const legend = document.createElement("legend");
        legend.textContent = "스스로 점수";
        const picks = document.createElement("div");
        picks.className = "score-picks";
        for (let value = 1; value <= 10; value += 1) {
          const label = document.createElement("label");
          const radio = document.createElement("input");
          radio.type = "radio";
          radio.name = `score-${task.id}`;
          radio.value = String(value);
          radio.checked = task.score === value;
          radio.addEventListener("change", () => {
            task.score = value;
            saveDay(day);
            note(els.taskNote, "스스로 점수를 저장했습니다.");
          });
          label.appendChild(radio);
          label.appendChild(document.createTextNode(` ${value}`));
          picks.appendChild(label);
        }
        scoreSet.appendChild(legend);
        scoreSet.appendChild(picks);
        card.appendChild(scoreSet);
      }

      const removeRow = document.createElement("div");
      removeRow.className = "task-tools";
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "ghost";
      remove.textContent = "지우기";
      remove.addEventListener("click", () => {
        day.tasks = day.tasks.filter((item) => item.id !== task.id);
        saveDay(day);
      });
      removeRow.appendChild(remove);
      card.appendChild(removeRow);
      els.tasks.appendChild(card);
    });
    els.taskEmpty.hidden = day.tasks.length > 0;
    if (document.activeElement !== els.letter) els.letter.value = day.letter || "";
  }

  function renderPortfolio() {
    const dates = Object.keys(planner.days).sort().reverse();
    els.portfolio.innerHTML = "";
    dates.forEach((date) => {
      const day = planner.days[date];
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "day-card" + (date === selected ? " on" : "");
      const title = document.createElement("h3");
      title.textContent = pretty(date) + (date === todayKey() ? " · 오늘" : "");
      const summary = document.createElement("p");
      const done = day.tasks.filter((task) => task.done).length;
      summary.textContent = `공부 ${day.tasks.length}개 · 끝낸 공부 ${done}개` + (day.letter ? " · 편지 있음" : "");
      btn.appendChild(title);
      btn.appendChild(summary);
      if (day.letter) {
        const preview = document.createElement("p");
        preview.className = "letter-preview";
        preview.textContent = day.letter;
        btn.appendChild(preview);
      }
      btn.addEventListener("click", () => {
        selected = date;
        note(els.letterNote, "");
        note(els.taskNote, "");
        renderDay();
        renderPortfolio();
        els.dayTitle.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      els.portfolio.appendChild(btn);
    });
    els.portfolioEmpty.hidden = dates.length > 0;
  }

  function escapeHtml(text) {
    return String(text || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function portfolioHtml() {
    const dates = Object.keys(planner.days).sort();
    const days = dates.map((date) => {
      const day = planner.days[date];
      const tasks = day.tasks.map((task) => {
        const plan = task.plan ? escapeHtml(task.plan) : "계획이 적혀 있지 않습니다.";
        const did = task.did ? escapeHtml(task.did) : "실천한 일이 아직 없습니다.";
        const score = task.score >= 1 && task.score <= 10 ? `스스로 ${task.score}점` : "스스로 점수 없음";
        return `<li><strong>${escapeHtml(task.subject)}</strong><br>계획: ${plan}<br>실천한 일: ${did}<br>${task.done ? "다 함" : "아직"} · ${score}</li>`;
      }).join("");
      const letter = day.letter ? `<p>${escapeHtml(day.letter).replace(/\n/g, "<br>")}</p>` : "<p>편지는 없습니다.</p>";
      return `<section><h2>${escapeHtml(pretty(date))}</h2><ul>${tasks || "<li>적은 공부가 없습니다.</li>"}</ul><h3>나에게 쓴 편지</h3>${letter}</section>`;
    }).join("");
    const who = VibePlayer.currentName();
    return `<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><title>공부 포트폴리오</title></head><body><h1>${escapeHtml(who ? who + "의 공부 포트폴리오" : "공부 포트폴리오")}</h1><p>이 파일은 기기에 모아 둔 공부 기록입니다. 놀이 점수는 들어 있지 않습니다.</p><h2>내가 살아갈 말</h2><p>${escapeHtml(planner.motto || "아직 적지 않았습니다.")}</p>${days || "<p>아직 모아 둔 날이 없습니다.</p>"}</body></html>`;
  }

  function downloadPortfolio() {
    const blob = new Blob([portfolioHtml()], { type: "text/html;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `공부포트폴리오-${todayKey()}.html`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  document.getElementById("btn-motto").addEventListener("click", () => {
    planner.motto = els.motto.value;
    persist();
    renderMotto();
    note(els.mottoNote, planner.motto ? "좌우명을 이 기기에 저장했습니다." : "좌우명을 비웠습니다.");
  });

  document.getElementById("btn-prev").addEventListener("click", () => {
    selected = shiftDate(selected, -1);
    renderDay();
    renderPortfolio();
  });

  document.getElementById("btn-next").addEventListener("click", () => {
    selected = shiftDate(selected, 1);
    renderDay();
    renderPortfolio();
  });

  document.getElementById("btn-today").addEventListener("click", () => {
    selected = todayKey();
    renderDay();
    renderPortfolio();
  });

  els.date.addEventListener("change", () => {
    if (!els.date.value) return;
    selected = els.date.value;
    renderDay();
    renderPortfolio();
  });

  els.form.addEventListener("submit", (event) => {
    event.preventDefault();
    const day = dayOf(selected);
    day.tasks.push({
      id: `${Date.now()}`,
      subject: els.subject.value,
      plan: els.plan.value,
      did: "",
      done: false,
      score: 0,
    });
    planner.days[selected] = day;
    persist();
    els.form.reset();
    note(els.taskNote, "이 날의 계획을 적었습니다. 그 계획을 실천한 일과 점수를 적으세요.");
    renderDay();
    renderPortfolio();
  });

  document.getElementById("btn-letter").addEventListener("click", () => {
    const day = dayOf(selected);
    day.letter = els.letter.value;
    planner.days[selected] = day;
    persist();
    note(els.letterNote, day.letter ? "이 날의 편지를 저장했습니다." : "이 날의 편지를 비웠습니다.");
    renderPortfolio();
  });

  document.getElementById("btn-download").addEventListener("click", downloadPortfolio);

  if (window.VibePlayer) els.greet.textContent = VibePlayer.greet();
  renderMotto();
  renderDay();
  renderPortfolio();
})();
