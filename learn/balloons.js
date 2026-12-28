(function (global) {
  const COLORS = ["#e76f51", "#2a9d8f", "#e9c46a", "#4d96ff", "#f28482", "#9b5de5"];

  function popSound() {
    const AudioCtx = global.AudioContext || global.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(520, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(90, ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.07, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.15);
    osc.onended = () => ctx.close();
  }

  function burst(sky, btn) {
    const skyBox = sky.getBoundingClientRect();
    const box = btn.getBoundingClientRect();
    const color = (btn.querySelector(".body") && btn.querySelector(".body").style.background) || "#e76f51";
    for (let i = 0; i < 8; i += 1) {
      const bit = document.createElement("span");
      bit.className = "burst";
      bit.style.background = color;
      bit.style.left = `${box.left - skyBox.left + box.width / 2}px`;
      bit.style.top = `${box.top - skyBox.top + 36}px`;
      bit.style.setProperty("--dx", `${Math.round(Math.random() * 92 - 46)}px`);
      bit.style.setProperty("--dy", `${Math.round(Math.random() * 80 - 50)}px`);
      sky.appendChild(bit);
    }
  }

  function render(sky, choices, onPick) {
    sky.innerHTML = "";
    sky.classList.add("sky");
    choices.forEach((choice, index) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "balloon";
      btn.dataset.choice = choice;
      btn.setAttribute("aria-label", `${choice} 풍선`);
      btn.style.animationDelay = `${index * 0.16}s`;
      const body = document.createElement("span");
      body.className = "body";
      const color = COLORS[index % COLORS.length];
      body.style.background = color;
      if (color === "#e9c46a") body.style.color = "#243140";
      body.textContent = choice;
      const string = document.createElement("span");
      string.className = "string";
      btn.appendChild(body);
      btn.appendChild(string);
      btn.addEventListener("click", () => onPick(btn, choice));
      sky.appendChild(btn);
    });
  }

  function choiceOf(btn) {
    return (btn && btn.dataset && btn.dataset.choice) || "";
  }

  function find(sky, answer) {
    return [...sky.children].find((item) => item.dataset && item.dataset.choice === answer) || null;
  }

  global.VibeBalloons = { render, popSound, burst, choiceOf, find };
})(window);
