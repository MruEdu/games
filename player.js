(function (global) {
  const SAVE_KEY = "vibestat-save-v1";
  const OLD_NUMBERS = "vibestat-numbers-progress-v1";
  const OLD_PLATE = "vibestat-plate-progress-v3";
  function scoreOf(game) {
    const data = loadGame(game);
    return data && Number(data.score) ? Number(data.score) : 0;
  }

  function emptySave() {
    return { current: "", players: {} };
  }

  function readSave() {
    try {
      const raw = JSON.parse(localStorage.getItem(SAVE_KEY) || "null");
      if (raw && typeof raw === "object") {
        return {
          current: String(raw.current || ""),
          players: raw.players && typeof raw.players === "object" ? raw.players : {},
        };
      }
    } catch {
      return emptySave();
    }
    return emptySave();
  }

  function writeSave(save) {
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  }

  function cleanName(name) {
    return String(name || "").replace(/\s+/g, " ").trim().slice(0, 12);
  }

  function currentName() {
    return readSave().current;
  }

  function names() {
    return Object.keys(readSave().players);
  }

  function playerData(name) {
    const save = readSave();
    const key = cleanName(name || save.current);
    if (!key) return null;
    if (!save.players[key]) save.players[key] = {};
    return save.players[key];
  }

  function migrateOldProgress(name) {
    const save = readSave();
    const player = save.players[name] || {};
    if (!player.numbers) {
      try {
        const old = JSON.parse(localStorage.getItem(OLD_NUMBERS) || "null");
        if (old && old.stageProgress) player.numbers = old;
      } catch {
        /* keep going */
      }
    }
    if (!player.plate) {
      try {
        const old = JSON.parse(localStorage.getItem(OLD_PLATE) || "null");
        if (old && old.stageProgress) player.plate = old;
      } catch {
        /* keep going */
      }
    }
    save.players[name] = player;
    writeSave(save);
  }

  function setName(name) {
    const cleaned = cleanName(name);
    if (!cleaned) return "";
    const save = readSave();
    if (!save.players[cleaned]) save.players[cleaned] = {};
    save.current = cleaned;
    writeSave(save);
    migrateOldProgress(cleaned);
    return cleaned;
  }

  function greet(name) {
    const who = cleanName(name || currentName());
    return who ? `${who}님 어서오세요` : "";
  }

  function loadGame(game) {
    const name = currentName();
    if (!name) return null;
    const player = playerData(name) || {};
    return player[game] || null;
  }

  function saveGame(game, payload) {
    const name = currentName();
    if (!name) return;
    const save = readSave();
    if (!save.players[name]) save.players[name] = {};
    save.players[name][game] = payload;
    writeSave(save);
  }

  function clearedIds(data) {
    const ids = [];
    const add = (obj) => {
      Object.keys(obj || {}).forEach((id) => {
        const n = Number(id);
        if (n > 0) ids.push(n);
      });
    };
    add(data.progress && data.progress.cleared);
    add(data.cleared);
    if (data.stageProgress) {
      Object.keys(data.stageProgress).forEach((key) => add(data.stageProgress[key] && data.stageProgress[key].cleared));
    }
    return ids;
  }

  function levelText(game) {
    const data = loadGame(game);
    if (!data) return "아직 시작 전";
    if (game === "english") {
      const names = { elem: "초등", mid: "중등", high: "고등" };
      return names[data.lastLevel] || "공부 중";
    }
    if (game === "writing") {
      const names = { oreo: "초등 의견 글", tee: "조금 더 긴 글", teeel: "문단" };
      return names[data.lastLevel] || "쓰는 중";
    }
    const cleared = clearedIds(data);
    const best = cleared.length ? Math.max.apply(null, cleared) : 0;
    const stage = Number(data.lastStage) || best;
    if (!stage) return "아직 시작 전";
    return `${stage}단계`;
  }

  function scoreText(game) {
    return `${scoreOf(game)}점`;
  }

  function totalScore() {
    return scoreOf("numbers") + scoreOf("plate") + scoreOf("english") + scoreOf("writing");
  }

  function requireName(homePath) {
    if (currentName()) return true;
    location.href = homePath || "../";
    return false;
  }

  global.VibePlayer = {
    cleanName,
    currentName,
    names,
    setName,
    greet,
    loadGame,
    saveGame,
    levelText,
    scoreText,
    totalScore,
    requireName,
  };
})(window);
