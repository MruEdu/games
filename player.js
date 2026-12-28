(function (global) {
  const SAVE_KEY = "vibestat-save-v1";
  const OLD_NUMBERS = "vibestat-numbers-progress-v1";
  const OLD_PLATE = "vibestat-plate-progress-v3";
  const GUEST_KEY = "__guest__";
  const GAMES = ["numbers", "math", "plate", "english", "hanja", "mongolian", "writing"];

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

  function isGuestKey(key) {
    return !key || key === GUEST_KEY;
  }

  function currentName() {
    const current = cleanName(readSave().current);
    return isGuestKey(current) ? "" : current;
  }

  function names() {
    return Object.keys(readSave().players).filter((name) => !isGuestKey(name));
  }

  function activeKey() {
    return currentName() || GUEST_KEY;
  }

  function cloneData(value) {
    return JSON.parse(JSON.stringify(value || {}));
  }

  function playerHasProgress(player) {
    if (!player || typeof player !== "object") return false;
    if (Array.isArray(player.wrongNotes) && player.wrongNotes.length) return true;
    return GAMES.some((game) => player[game] && typeof player[game] === "object");
  }

  function migrateOldProgress(key) {
    const save = readSave();
    const player = save.players[key] || {};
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
    save.players[key] = player;
    writeSave(save);
  }

  function setName(name) {
    const cleaned = cleanName(name);
    if (!cleaned || isGuestKey(cleaned)) return "";
    const save = readSave();
    const wasGuest = isGuestKey(cleanName(save.current));
    const existing = save.players[cleaned];
    const existingHasProgress = playerHasProgress(existing);

    if (!existing) save.players[cleaned] = {};

    if (wasGuest && !existingHasProgress) {
      const guest = save.players[GUEST_KEY];
      if (playerHasProgress(guest)) {
        save.players[cleaned] = cloneData(guest);
      }
    }

    save.current = cleaned;
    writeSave(save);
    migrateOldProgress(cleaned);
    return cleaned;
  }

  function greet(name) {
    const who = cleanName(name || currentName());
    return who && !isGuestKey(who) ? `${who}님 어서오세요` : "어서 오세요";
  }

  function loadGame(game) {
    const key = activeKey();
    if (isGuestKey(key)) migrateOldProgress(GUEST_KEY);
    const player = readSave().players[key] || {};
    return player[game] || null;
  }

  function saveGame(game, payload) {
    const key = activeKey();
    const save = readSave();
    if (!save.players[key]) save.players[key] = {};
    save.players[key][game] = payload;
    writeSave(save);
  }

  const NOTE_GAMES = ["math", "english", "hanja", "mongolian"];
  const NOTE_LIMIT = 80;

  function noteList(player) {
    return Array.isArray(player && player.wrongNotes) ? player.wrongNotes : [];
  }

  function loadWrongNotes(game) {
    const key = activeKey();
    if (isGuestKey(key)) migrateOldProgress(GUEST_KEY);
    const list = noteList(readSave().players[key]);
    if (!game) return list.slice();
    return list.filter((item) => item && item.game === game);
  }

  function wrongNoteCount(game) {
    return loadWrongNotes(game).length;
  }

  function addWrongNote(note) {
    if (!note || NOTE_GAMES.indexOf(note.game) < 0) return;
    const prompt = String(note.prompt || "").trim();
    const answer = String(note.answer || "").trim();
    if (!prompt || !answer) return;
    const key = activeKey();
    const save = readSave();
    if (!save.players[key]) save.players[key] = {};
    const id = `${note.game}|${prompt}|${answer}`;
    const next = noteList(save.players[key]).filter((item) => item && item.id !== id);
    next.unshift({
      id,
      game: note.game,
      label: String(note.label || ""),
      prompt,
      answer,
      chosen: String(note.chosen || ""),
      choices: Array.isArray(note.choices) ? note.choices.map((item) => String(item)).slice(0, 6) : [],
      track: String(note.track || ""),
      grade: Number(note.grade) || 0,
      roomLabel: String(note.roomLabel || ""),
      at: Date.now(),
    });
    save.players[key].wrongNotes = next.slice(0, NOTE_LIMIT);
    writeSave(save);
  }

  function removeWrongNote(id) {
    const key = activeKey();
    const save = readSave();
    if (!save.players[key]) return;
    save.players[key].wrongNotes = noteList(save.players[key]).filter((item) => item && item.id !== id);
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
    if (game === "english" || game === "math" || game === "hanja" || game === "mongolian") {
      if (data.lastLabel) return data.lastLabel;
      const names = { elem: "초등", mid: "중등", high: "고등", toeic: "토익" };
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
    return scoreOf("numbers") + scoreOf("math") + scoreOf("plate") + scoreOf("english") + scoreOf("hanja") + scoreOf("mongolian") + scoreOf("writing");
  }

  function requireName() {
    return true;
  }

  global.VibePlayer = {
    cleanName,
    currentName,
    names,
    setName,
    greet,
    loadGame,
    saveGame,
    loadWrongNotes,
    wrongNoteCount,
    addWrongNote,
    removeWrongNote,
    levelText,
    scoreText,
    totalScore,
    requireName,
  };
})(window);
