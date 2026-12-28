(function () {
  function shuffle(list) {
    return list.slice().sort(() => Math.random() - 0.5);
  }

  function numberChoices(answer, spread, allowNeg) {
    const set = new Set([String(answer)]);
    let guard = 0;
    while (set.size < 4 && guard < 40) {
      guard += 1;
      const next = answer + ((Math.floor(Math.random() * (spread * 2 + 1)) - spread) || 1);
      if (next !== answer && (allowNeg || next >= 0)) set.add(String(next));
    }
    let extra = answer + spread + 1;
    while (set.size < 4) {
      if (allowNeg || extra >= 0) set.add(String(extra));
      extra += 1;
    }
    return shuffle([...set]);
  }

  function textChoices(answer, pool) {
    const set = new Set([answer]);
    shuffle(pool).forEach((item) => {
      if (set.size < 4 && item !== answer) set.add(item);
    });
    return shuffle([...set]);
  }

  function pack(item, spread, allowNeg) {
    const answer = String(item.answer);
    const choices = item.fraction
      ? textChoices(answer, [answer, "1/2", "2/3", "3/4", "2/5", "3/5", "4/5", "3/6", "4/6", "5/6", "2/8", "3/8", "5/8", "7/8", "4/4", "1/3", "2/4"])
      : numberChoices(Number(item.answer), spread, allowNeg);
    return {
      label: item.label || "계산한 답을 고르세요",
      prompt: item.prompt,
      answer,
      choices: choices.includes(answer) ? choices : [answer].concat(choices.filter((choice) => choice !== answer).slice(0, 3)),
    };
  }

  const BANKS = {
    elem1: {
      spread: 3,
      items: [
        { prompt: "3 + 2", answer: 5 }, { prompt: "4 + 5", answer: 9 }, { prompt: "6 + 1", answer: 7 },
        { prompt: "2 + 7", answer: 9 }, { prompt: "8 + 2", answer: 10 }, { prompt: "9 − 4", answer: 5 },
        { prompt: "7 − 3", answer: 4 }, { prompt: "10 − 6", answer: 4 }, { prompt: "5 − 1", answer: 4 },
        { prompt: "8 − 8", answer: 0 },
      ],
    },
    elem2: {
      spread: 4,
      items: [
        { prompt: "8 + 7", answer: 15 }, { prompt: "9 + 6", answer: 15 }, { prompt: "12 + 5", answer: 17 },
        { prompt: "4 + 13", answer: 17 }, { prompt: "11 + 8", answer: 19 }, { prompt: "16 − 9", answer: 7 },
        { prompt: "18 − 5", answer: 13 }, { prompt: "20 − 8", answer: 12 }, { prompt: "14 − 6", answer: 8 },
        { prompt: "15 − 7", answer: 8 },
      ],
    },
    elem3: {
      spread: 6,
      items: [
        { prompt: "3 × 4", answer: 12 }, { prompt: "5 × 6", answer: 30 }, { prompt: "7 × 2", answer: 14 },
        { prompt: "8 × 3", answer: 24 }, { prompt: "9 × 4", answer: 36 }, { prompt: "12 ÷ 3", answer: 4 },
        { prompt: "18 ÷ 2", answer: 9 }, { prompt: "20 ÷ 5", answer: 4 }, { prompt: "24 ÷ 6", answer: 4 },
        { prompt: "36 ÷ 9", answer: 4 },
      ],
    },
    elem4: {
      spread: 12,
      items: [
        { prompt: "12 × 3", answer: 36 }, { prompt: "15 × 4", answer: 60 }, { prompt: "18 × 2", answer: 36 },
        { prompt: "21 × 3", answer: 63 }, { prompt: "24 × 5", answer: 120 }, { prompt: "16 × 6", answer: 96 },
        { prompt: "13 × 7", answer: 91 }, { prompt: "25 × 4", answer: 100 }, { prompt: "32 × 3", answer: 96 },
        { prompt: "40 × 2", answer: 80 },
      ],
    },
    elem5: {
      spread: 1,
      items: [
        { prompt: "1/2 + 1/2", answer: "2/2", fraction: true },
        { prompt: "1/3 + 1/3", answer: "2/3", fraction: true },
        { prompt: "1/4 + 2/4", answer: "3/4", fraction: true },
        { prompt: "2/5 + 1/5", answer: "3/5", fraction: true },
        { prompt: "1/6 + 4/6", answer: "5/6", fraction: true },
        { prompt: "3/8 + 2/8", answer: "5/8", fraction: true },
        { prompt: "2/3 + 1/3", answer: "3/3", fraction: true },
        { prompt: "1/5 + 3/5", answer: "4/5", fraction: true },
        { prompt: "2/6 + 3/6", answer: "5/6", fraction: true },
        { prompt: "1/8 + 3/8", answer: "4/8", fraction: true },
      ],
    },
    elem6: {
      spread: 1,
      items: [
        { prompt: "1.2 + 2.3", answer: 3.5 }, { prompt: "2.5 + 1.4", answer: 3.9 }, { prompt: "3.1 + 4.6", answer: 7.7 },
        { prompt: "1.8 + 2.2", answer: 4 }, { prompt: "4.5 + 3.5", answer: 8 }, { prompt: "2.7 + 1.6", answer: 4.3 },
        { prompt: "3.3 + 3.3", answer: 6.6 }, { prompt: "4.1 + 2.8", answer: 6.9 }, { prompt: "1.9 + 4.4", answer: 6.3 },
        { prompt: "2.6 + 3.7", answer: 6.3 },
      ],
    },
    mid1: {
      spread: 4,
      allowNeg: true,
      items: [
        { prompt: "3 + (−5)", answer: -2 }, { prompt: "−4 + 7", answer: 3 }, { prompt: "−2 + (−6)", answer: -8 },
        { prompt: "8 + (−3)", answer: 5 }, { prompt: "−9 + 9", answer: 0 }, { prompt: "5 + (−8)", answer: -3 },
        { prompt: "−1 + (−4)", answer: -5 }, { prompt: "6 + (−6)", answer: 0 }, { prompt: "−7 + 2", answer: -5 },
        { prompt: "4 + (−9)", answer: -5 },
      ],
    },
    mid2: {
      spread: 3,
      items: [
        { prompt: "x + 3 = 8", answer: 5, label: "x의 값을 고르세요" },
        { prompt: "x + 5 = 12", answer: 7, label: "x의 값을 고르세요" },
        { prompt: "x + 2 = 9", answer: 7, label: "x의 값을 고르세요" },
        { prompt: "x + 7 = 15", answer: 8, label: "x의 값을 고르세요" },
        { prompt: "x + 4 = 11", answer: 7, label: "x의 값을 고르세요" },
        { prompt: "x + 6 = 10", answer: 4, label: "x의 값을 고르세요" },
        { prompt: "x + 1 = 6", answer: 5, label: "x의 값을 고르세요" },
        { prompt: "x + 8 = 14", answer: 6, label: "x의 값을 고르세요" },
        { prompt: "x + 9 = 18", answer: 9, label: "x의 값을 고르세요" },
        { prompt: "x + 10 = 16", answer: 6, label: "x의 값을 고르세요" },
      ],
    },
    mid3: {
      spread: 3,
      items: [
        { prompt: "√4", answer: 2 }, { prompt: "√9", answer: 3 }, { prompt: "√16", answer: 4 },
        { prompt: "√25", answer: 5 }, { prompt: "√36", answer: 6 }, { prompt: "√49", answer: 7 },
        { prompt: "√64", answer: 8 }, { prompt: "√81", answer: 9 }, { prompt: "√100", answer: 10 },
        { prompt: "√121", answer: 11 },
      ],
    },
    high1: {
      spread: 4,
      items: [
        { prompt: "x = 2일 때 3x + 1", answer: 7 }, { prompt: "x = 3일 때 2x + 4", answer: 10 },
        { prompt: "x = 4일 때 5x + 2", answer: 22 }, { prompt: "x = 5일 때 2x + 3", answer: 13 },
        { prompt: "x = 6일 때 4x + 1", answer: 25 }, { prompt: "x = 2일 때 4x + 5", answer: 13 },
        { prompt: "x = 3일 때 3x + 6", answer: 15 }, { prompt: "x = 4일 때 2x + 1", answer: 9 },
        { prompt: "x = 5일 때 3x + 2", answer: 17 }, { prompt: "x = 6일 때 2x + 6", answer: 18 },
      ],
    },
    high2: {
      spread: 4,
      allowNeg: true,
      items: [
        { prompt: "f(x) = x² − 1, f(2)", answer: 3 }, { prompt: "f(x) = x² − 1, f(3)", answer: 8 },
        { prompt: "f(x) = x² − 1, f(4)", answer: 15 }, { prompt: "f(x) = x² − 1, f(0)", answer: -1 },
        { prompt: "f(x) = x² − 1, f(1)", answer: 0 }, { prompt: "f(x) = x² − 1, f(−2)", answer: 3 },
        { prompt: "f(x) = x² − 1, f(−3)", answer: 8 }, { prompt: "f(x) = x² − 1, f(5)", answer: 24 },
        { prompt: "f(x) = x² − 1, f(−1)", answer: 0 }, { prompt: "f(x) = x² − 1, f(6)", answer: 35 },
      ],
    },
    high3: {
      spread: 4,
      items: [
        { prompt: "1부터 3까지 더한 값", answer: 6 }, { prompt: "1부터 4까지 더한 값", answer: 10 },
        { prompt: "1부터 5까지 더한 값", answer: 15 }, { prompt: "1부터 6까지 더한 값", answer: 21 },
        { prompt: "1부터 7까지 더한 값", answer: 28 }, { prompt: "1부터 8까지 더한 값", answer: 36 },
        { prompt: "1부터 9까지 더한 값", answer: 45 }, { prompt: "1부터 10까지 더한 값", answer: 55 },
        { prompt: "1부터 2까지 더한 값", answer: 3 }, { prompt: "1부터 12까지 더한 값", answer: 78 },
      ],
    },
  };

  window.MATH_DECK = function (track, grade) {
    const bank = BANKS[`${track}${grade}`] || BANKS.high3;
    return bank.items.map((item) => pack(item, bank.spread, !!bank.allowNeg));
  };

  window.MATH_QUESTION = function (track, grade) {
    const deck = window.MATH_DECK(track, grade);
    return deck[Math.floor(Math.random() * deck.length)];
  };
})();
