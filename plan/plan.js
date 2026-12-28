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
    did: document.getElementById("did"),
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

  function renderMotto() {
    if (document.activeElement !== els.motto) els.motto.value = planner.motto || "";
  }

  function renderDay() {
    const day = dayOf(selected);
    els.date.value = selected;
    els.dayTitle.textContent = selected === todayKey() ? "오늘 한 공부" : `${pretty(selected)} 한 공부`;
    els.tasks.innerHTML = "";
    day.tasks.forEach((task) => {
      const card = document.createElement("article");
      card.className = "task-card";
      const title = document.createElement("h3");
      title.textContent = task.subject;
      const body = document.createElement("p");
      body.textContent = task.did;
      const score = document.createElement("p");
      score.textContent = `스스로 점수 ${task.score}점`;
      const tools = document.createElement("div");
      tools.className = "task-tools";
      const done = document.createElement("label");
      const box = document.createElement("input");
      box.type = "checkbox";
      box.checked = task.done;
      box.addEventListener("change", () => {
        task.done = box.checked;
        planner.days[selected] = day;
        persist();
        renderDay();
        renderPortfolio();
      });
      done.appendChild(box);
      done.appendChild(document.createTextNode(task.done ? " 다 했어요" : " 아직이에요"));
      done.className = task.done ? "done" : "open";
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "ghost";
      remove.textContent = "지우기";
      remove.addEventListener("click", () => {
        day.tasks = day.tasks.filter((item) => item.id !== task.id);
        planner.days[selected] = day;
        persist();
        renderDay();
        renderPortfolio();
      });
      tools.appendChild(done);
      tools.appendChild(remove);
      card.appendChild(title);
      card.appendChild(body);
      card.appendChild(score);
      card.appendChild(tools);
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
      const tasks = day.tasks.map((task) => (
        `<li><strong>${escapeHtml(task.subject)}</strong> · ${escapeHtml(task.did)} · ${task.done ? "다 함" : "아직"} · 스스로 ${task.score}점</li>`
      )).join("");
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
    const picked = els.form.querySelector("input[name='score']:checked");
    if (!picked) {
      note(els.taskNote, "스스로 점수를 1점에서 5점 사이로 고르세요.");
      return;
    }
    const day = dayOf(selected);
    day.tasks.push({
      id: `${Date.now()}`,
      subject: els.subject.value,
      did: els.did.value,
      done: false,
      score: Number(picked.value),
    });
    planner.days[selected] = day;
    persist();
    els.form.reset();
    note(els.taskNote, "이 날의 공부를 적었습니다.");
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
