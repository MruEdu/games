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
    const numeric = item.answer !== "" && !Number.isNaN(Number(item.answer)) && String(item.answer).indexOf("/") < 0;
    const choices = item.fraction
      ? textChoices(answer, [answer, "1/2", "2/3", "3/4", "2/5", "3/5", "4/5", "3/6", "4/6", "5/6", "2/8", "3/8", "5/8", "7/8", "4/4", "1/3", "2/4", "5/5", "6/6"])
      : numeric
        ? numberChoices(Number(item.answer), spread, allowNeg)
        : textChoices(answer, item.pool || [answer]);
    return {
      label: item.label || "계산한 답을 고르세요",
      prompt: item.prompt,
      answer,
      choices: choices.includes(answer) ? choices : [answer].concat(choices.filter((choice) => choice !== answer).slice(0, 3)),
    };
  }

  function addItems(pairs) {
    return pairs.map(([a, b]) => ({ prompt: `${a} + ${b}`, answer: a + b }));
  }
  function subItems(pairs) {
    return pairs.map(([a, b]) => ({ prompt: `${a} − ${b}`, answer: a - b }));
  }
  function mulItems(pairs) {
    return pairs.map(([a, b]) => ({ prompt: `${a} × ${b}`, answer: a * b }));
  }
  function divItems(pairs) {
    return pairs.map(([a, b]) => ({ prompt: `${a} ÷ ${b}`, answer: a / b }));
  }

  const BANKS = {
    elem1: {
      spread: 3,
      items: addItems([
        [3, 2], [4, 5], [6, 1], [2, 7], [8, 2], [1, 6], [5, 3], [7, 2], [4, 4], [9, 1],
        [2, 3], [6, 3], [5, 5], [8, 1], [3, 6], [7, 1], [4, 2], [1, 8], [2, 5], [3, 4],
      ]).concat(subItems([
        [9, 4], [7, 3], [10, 6], [5, 1], [8, 8], [6, 2], [10, 3], [9, 5], [8, 4], [7, 7],
        [10, 1], [9, 9], [8, 3], [6, 4], [5, 2], [10, 8], [9, 2], [7, 5], [8, 6], [4, 1],
      ])),
    },
    elem2: {
      spread: 4,
      items: addItems([
        [8, 7], [9, 6], [12, 5], [4, 13], [11, 8], [15, 4], [7, 9], [13, 6], [10, 10], [14, 5],
        [16, 3], [18, 2], [9, 9], [12, 8], [11, 7], [6, 8], [17, 2], [5, 14], [19, 1], [8, 8],
      ]).concat(subItems([
        [16, 9], [18, 5], [20, 8], [14, 6], [15, 7], [19, 4], [17, 8], [13, 5], [20, 11], [12, 7],
        [18, 9], [16, 7], [15, 6], [14, 8], [20, 3], [19, 9], [17, 4], [13, 8], [11, 6], [20, 15],
      ])),
    },
    elem3: {
      spread: 6,
      items: mulItems([
        [3, 4], [5, 6], [7, 2], [8, 3], [9, 4], [2, 8], [6, 6], [4, 7], [5, 5], [9, 3],
        [7, 7], [8, 4], [6, 3], [9, 5], [4, 4], [2, 9], [7, 5], [8, 8], [3, 9], [6, 7],
      ]).concat(divItems([
        [12, 3], [18, 2], [20, 5], [24, 6], [36, 9], [16, 4], [21, 3], [28, 7], [32, 8], [45, 5],
        [27, 3], [40, 8], [14, 2], [30, 6], [42, 7], [54, 9], [25, 5], [48, 6], [63, 7], [81, 9],
      ])),
    },
    elem4: {
      spread: 12,
      items: mulItems([
        [12, 3], [15, 4], [18, 2], [21, 3], [24, 5], [16, 6], [13, 7], [25, 4], [32, 3], [40, 2],
        [14, 5], [17, 3], [19, 4], [22, 3], [28, 2], [11, 8], [26, 3], [35, 2], [18, 5], [27, 3],
      ]).concat([
        { prompt: "48 ÷ 6", answer: 8 }, { prompt: "56 ÷ 7", answer: 8 }, { prompt: "64 ÷ 8", answer: 8 },
        { prompt: "72 ÷ 9", answer: 8 }, { prompt: "45 ÷ 5", answer: 9 }, { prompt: "63 ÷ 7", answer: 9 },
        { prompt: "81 ÷ 9", answer: 9 }, { prompt: "36 ÷ 4", answer: 9 }, { prompt: "54 ÷ 6", answer: 9 },
        { prompt: "42 ÷ 6", answer: 7 }, { prompt: "100 ÷ 4", answer: 25 }, { prompt: "90 ÷ 5", answer: 18 },
        { prompt: "84 ÷ 7", answer: 12 }, { prompt: "96 ÷ 8", answer: 12 }, { prompt: "75 ÷ 5", answer: 15 },
        { prompt: "60 ÷ 4", answer: 15 }, { prompt: "120 ÷ 6", answer: 20 }, { prompt: "144 ÷ 12", answer: 12 },
        { prompt: "108 ÷ 9", answer: 12 }, { prompt: "132 ÷ 11", answer: 12 },
      ]),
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
        { prompt: "1/4 + 1/4", answer: "2/4", fraction: true },
        { prompt: "2/8 + 2/8", answer: "4/8", fraction: true },
        { prompt: "3/5 + 1/5", answer: "4/5", fraction: true },
        { prompt: "1/6 + 2/6", answer: "3/6", fraction: true },
        { prompt: "2/8 + 5/8", answer: "7/8", fraction: true },
        { prompt: "1/3 + 2/3", answer: "3/3", fraction: true },
        { prompt: "4/8 + 3/8", answer: "7/8", fraction: true },
        { prompt: "2/5 + 2/5", answer: "4/5", fraction: true },
        { prompt: "1/8 + 1/8", answer: "2/8", fraction: true },
        { prompt: "3/6 + 2/6", answer: "5/6", fraction: true },
        { prompt: "5/8 − 1/8", answer: "4/8", fraction: true },
        { prompt: "4/5 − 1/5", answer: "3/5", fraction: true },
        { prompt: "5/6 − 2/6", answer: "3/6", fraction: true },
        { prompt: "3/4 − 1/4", answer: "2/4", fraction: true },
        { prompt: "7/8 − 3/8", answer: "4/8", fraction: true },
        { prompt: "2/3 − 1/3", answer: "1/3", fraction: true },
        { prompt: "4/6 − 1/6", answer: "3/6", fraction: true },
        { prompt: "5/8 − 2/8", answer: "3/8", fraction: true },
        { prompt: "3/5 − 1/5", answer: "2/5", fraction: true },
        { prompt: "6/8 − 1/8", answer: "5/8", fraction: true },
        { prompt: "1/2와 크기가 같은 분수", answer: "2/4", fraction: true },
        { prompt: "1/3와 크기가 같은 분수", answer: "2/6", fraction: true },
        { prompt: "2/4를 기약분수로", answer: "1/2", fraction: true },
        { prompt: "3/6을 기약분수로", answer: "1/2", fraction: true },
        { prompt: "2/8을 기약분수로", answer: "1/4", fraction: true },
        { prompt: "4/6을 기약분수로", answer: "2/3", fraction: true },
        { prompt: "3/8 + 1/8", answer: "4/8", fraction: true },
        { prompt: "1/5 + 1/5", answer: "2/5", fraction: true },
        { prompt: "4/8 − 2/8", answer: "2/8", fraction: true },
        { prompt: "5/6 − 1/6", answer: "4/6", fraction: true },
      ],
    },
    elem6: {
      spread: 1,
      items: [
        { prompt: "1.2 + 2.3", answer: 3.5 }, { prompt: "2.5 + 1.4", answer: 3.9 }, { prompt: "3.1 + 4.6", answer: 7.7 },
        { prompt: "1.8 + 2.2", answer: 4 }, { prompt: "4.5 + 3.5", answer: 8 }, { prompt: "2.7 + 1.6", answer: 4.3 },
        { prompt: "3.3 + 3.3", answer: 6.6 }, { prompt: "4.1 + 2.8", answer: 6.9 }, { prompt: "1.9 + 4.4", answer: 6.3 },
        { prompt: "2.6 + 3.7", answer: 6.3 }, { prompt: "5.2 + 1.7", answer: 6.9 }, { prompt: "0.8 + 0.7", answer: 1.5 },
        { prompt: "6.4 + 2.5", answer: 8.9 }, { prompt: "3.8 + 3.8", answer: 7.6 }, { prompt: "7.1 + 1.9", answer: 9 },
        { prompt: "2.05 + 1.4", answer: 3.45 }, { prompt: "4.25 + 1.5", answer: 5.75 }, { prompt: "0.6 + 0.6", answer: 1.2 },
        { prompt: "8.3 + 0.7", answer: 9 }, { prompt: "1.11 + 2.22", answer: 3.33 },
        { prompt: "5.6 − 1.2", answer: 4.4 }, { prompt: "7.8 − 2.3", answer: 5.5 }, { prompt: "9.1 − 4.1", answer: 5 },
        { prompt: "6.5 − 2.5", answer: 4 }, { prompt: "8.4 − 3.2", answer: 5.2 }, { prompt: "4.7 − 1.5", answer: 3.2 },
        { prompt: "3.9 − 0.9", answer: 3 }, { prompt: "10.2 − 4.1", answer: 6.1 }, { prompt: "2.8 − 1.3", answer: 1.5 },
        { prompt: "7.05 − 2.05", answer: 5 }, { prompt: "1.2 × 3", answer: 3.6 }, { prompt: "2.5 × 2", answer: 5 },
        { prompt: "0.4 × 5", answer: 2 }, { prompt: "1.5 × 4", answer: 6 }, { prompt: "3.2 × 2", answer: 6.4 },
        { prompt: "0.8 × 3", answer: 2.4 }, { prompt: "4.5 ÷ 5", answer: 0.9 }, { prompt: "6.4 ÷ 2", answer: 3.2 },
        { prompt: "9.6 ÷ 3", answer: 3.2 }, { prompt: "7.5 ÷ 5", answer: 1.5 },
      ],
    },
    mid1: {
      spread: 4,
      allowNeg: true,
      items: [
        { prompt: "3 + (−5)", answer: -2 }, { prompt: "−4 + 7", answer: 3 }, { prompt: "−2 + (−6)", answer: -8 },
        { prompt: "8 + (−3)", answer: 5 }, { prompt: "−9 + 9", answer: 0 }, { prompt: "5 + (−8)", answer: -3 },
        { prompt: "−1 + (−4)", answer: -5 }, { prompt: "6 + (−6)", answer: 0 }, { prompt: "−7 + 2", answer: -5 },
        { prompt: "4 + (−9)", answer: -5 }, { prompt: "−3 + (−3)", answer: -6 }, { prompt: "10 + (−4)", answer: 6 },
        { prompt: "−8 + 5", answer: -3 }, { prompt: "2 + (−2)", answer: 0 }, { prompt: "−6 + (−1)", answer: -7 },
        { prompt: "7 − (−2)", answer: 9 }, { prompt: "−5 − 3", answer: -8 }, { prompt: "4 − 9", answer: -5 },
        { prompt: "−2 − (−7)", answer: 5 }, { prompt: "0 − 6", answer: -6 }, { prompt: "−4 × 3", answer: -12 },
        { prompt: "−5 × (−2)", answer: 10 }, { prompt: "6 × (−3)", answer: -18 }, { prompt: "−7 × (−1)", answer: 7 },
        { prompt: "8 × (−2)", answer: -16 }, { prompt: "−9 ÷ 3", answer: -3 }, { prompt: "12 ÷ (−4)", answer: -3 },
        { prompt: "−16 ÷ (−4)", answer: 4 }, { prompt: "−20 ÷ 5", answer: -4 }, { prompt: "18 ÷ (−6)", answer: -3 },
        { prompt: "|−7|", answer: 7 }, { prompt: "|5|", answer: 5 }, { prompt: "|−12|", answer: 12 },
        { prompt: "|0|", answer: 0 }, { prompt: "|−1|", answer: 1 }, { prompt: "−3 + 8 + (−2)", answer: 3 },
        { prompt: "4 − (−4) − 2", answer: 6 }, { prompt: "−10 + 3 + 7", answer: 0 }, { prompt: "9 + (−11)", answer: -2 },
        { prompt: "−15 + 6", answer: -9 },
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
        { prompt: "x − 3 = 4", answer: 7, label: "x의 값을 고르세요" },
        { prompt: "x − 5 = 2", answer: 7, label: "x의 값을 고르세요" },
        { prompt: "x − 1 = 8", answer: 9, label: "x의 값을 고르세요" },
        { prompt: "x − 6 = 6", answer: 12, label: "x의 값을 고르세요" },
        { prompt: "2x = 10", answer: 5, label: "x의 값을 고르세요" },
        { prompt: "3x = 12", answer: 4, label: "x의 값을 고르세요" },
        { prompt: "4x = 20", answer: 5, label: "x의 값을 고르세요" },
        { prompt: "5x = 15", answer: 3, label: "x의 값을 고르세요" },
        { prompt: "2x + 1 = 9", answer: 4, label: "x의 값을 고르세요" },
        { prompt: "3x + 2 = 11", answer: 3, label: "x의 값을 고르세요" },
        { prompt: "2x − 3 = 7", answer: 5, label: "x의 값을 고르세요" },
        { prompt: "4x − 4 = 12", answer: 4, label: "x의 값을 고르세요" },
        { prompt: "x/2 = 6", answer: 12, label: "x의 값을 고르세요" },
        { prompt: "x/3 = 5", answer: 15, label: "x의 값을 고르세요" },
        { prompt: "x/4 = 3", answer: 12, label: "x의 값을 고르세요" },
        { prompt: "2x + 4 = 14", answer: 5, label: "x의 값을 고르세요" },
        { prompt: "5x − 5 = 20", answer: 5, label: "x의 값을 고르세요" },
        { prompt: "x + 12 = 20", answer: 8, label: "x의 값을 고르세요" },
        { prompt: "3x − 6 = 9", answer: 5, label: "x의 값을 고르세요" },
        { prompt: "6x = 18", answer: 3, label: "x의 값을 고르세요" },
        { prompt: "x − 9 = 1", answer: 10, label: "x의 값을 고르세요" },
        { prompt: "2x + 8 = 8", answer: 0, label: "x의 값을 고르세요" },
        { prompt: "7x = 21", answer: 3, label: "x의 값을 고르세요" },
        { prompt: "x/5 = 4", answer: 20, label: "x의 값을 고르세요" },
        { prompt: "4x + 4 = 20", answer: 4, label: "x의 값을 고르세요" },
        { prompt: "x + 15 = 15", answer: 0, label: "x의 값을 고르세요" },
        { prompt: "3x + 3 = 18", answer: 5, label: "x의 값을 고르세요" },
        { prompt: "2x − 8 = 0", answer: 4, label: "x의 값을 고르세요" },
        { prompt: "x − 11 = 4", answer: 15, label: "x의 값을 고르세요" },
        { prompt: "8x = 32", answer: 4, label: "x의 값을 고르세요" },
      ],
    },
    mid3: {
      spread: 3,
      items: [
        { prompt: "√4", answer: 2 }, { prompt: "√9", answer: 3 }, { prompt: "√16", answer: 4 },
        { prompt: "√25", answer: 5 }, { prompt: "√36", answer: 6 }, { prompt: "√49", answer: 7 },
        { prompt: "√64", answer: 8 }, { prompt: "√81", answer: 9 }, { prompt: "√100", answer: 10 },
        { prompt: "√121", answer: 11 }, { prompt: "√144", answer: 12 }, { prompt: "√169", answer: 13 },
        { prompt: "√196", answer: 14 }, { prompt: "√225", answer: 15 }, { prompt: "√1", answer: 1 },
        { prompt: "√0", answer: 0 }, { prompt: "2²", answer: 4 }, { prompt: "3²", answer: 9 },
        { prompt: "4²", answer: 16 }, { prompt: "5²", answer: 25 }, { prompt: "6²", answer: 36 },
        { prompt: "7²", answer: 49 }, { prompt: "8²", answer: 64 }, { prompt: "9²", answer: 81 },
        { prompt: "10²", answer: 100 }, { prompt: "√4 + √9", answer: 5 }, { prompt: "√16 + √9", answer: 7 },
        { prompt: "√25 − √9", answer: 2 }, { prompt: "√36 − √16", answer: 2 }, { prompt: "√49 + √1", answer: 8 },
        { prompt: "√81 − √64", answer: 1 }, { prompt: "√100 − √36", answer: 4 }, { prompt: "2³", answer: 8 },
        { prompt: "3³", answer: 27 }, { prompt: "4³", answer: 64 }, { prompt: "5³", answer: 125 },
        { prompt: "√(9+16)", answer: 5 }, { prompt: "√(25+144)", answer: 13 }, { prompt: "√4 × √9", answer: 6 },
        { prompt: "√16 × √4", answer: 8 },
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
        { prompt: "x = 1일 때 x² + 1", answer: 2 }, { prompt: "x = 2일 때 x² + 1", answer: 5 },
        { prompt: "x = 3일 때 x² + 1", answer: 10 }, { prompt: "x = 4일 때 x² − 1", answer: 15 },
        { prompt: "x = 5일 때 x² − 5", answer: 20 }, { prompt: "x = 0일 때 7x + 3", answer: 3 },
        { prompt: "x = −1일 때 2x + 5", answer: 3 }, { prompt: "x = −2일 때 x²", answer: 4 },
        { prompt: "x = 7일 때 2x − 4", answer: 10 }, { prompt: "x = 8일 때 x + 9", answer: 17 },
        { prompt: "2x + 3x", answer: "5x", pool: ["5x", "6x", "5", "x"] },
        { prompt: "4x − x", answer: "3x", pool: ["3x", "4x", "5x", "3"] },
        { prompt: "x + x + x", answer: "3x", pool: ["3x", "x³", "3", "2x"] },
        { prompt: "5x + 2x", answer: "7x", pool: ["7x", "10x", "3x", "7"] },
        { prompt: "9x − 4x", answer: "5x", pool: ["5x", "13x", "4x", "9"] },
        { prompt: "(x + 2) + (x + 3)", answer: "2x + 5", pool: ["2x + 5", "x + 5", "2x + 3", "5x"] },
        { prompt: "(2x + 1) + (3x + 4)", answer: "5x + 5", pool: ["5x + 5", "6x + 4", "5x + 4", "2x + 5"] },
        { prompt: "3(x + 2)", answer: "3x + 6", pool: ["3x + 6", "3x + 2", "x + 6", "3x"] },
        { prompt: "2(x − 4)", answer: "2x − 8", pool: ["2x − 8", "2x − 4", "x − 8", "2x + 8"] },
        { prompt: "4(2x + 1)", answer: "8x + 4", pool: ["8x + 4", "6x + 1", "8x + 1", "4x + 4"] },
        { prompt: "x² · x", answer: "x³", pool: ["x³", "x²", "2x", "x"] },
        { prompt: "x³ · x²", answer: "x⁵", pool: ["x⁵", "x⁶", "x", "2x⁵"] },
        { prompt: "(x²)²", answer: "x⁴", pool: ["x⁴", "x²", "2x²", "x³"] },
        { prompt: "2x · 3x", answer: "6x²", pool: ["6x²", "5x²", "6x", "5x"] },
        { prompt: "x = 3일 때 2x²", answer: 18 }, { prompt: "x = 2일 때 3x² − 1", answer: 11 },
        { prompt: "x = 4일 때 x² + x", answer: 20 }, { prompt: "x = 5일 때 2x² − x", answer: 45 },
        { prompt: "x = 1일 때 4x² + 2x + 1", answer: 7 }, { prompt: "x = 2일 때 x³", answer: 8 },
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
        { prompt: "f(x) = 2x + 3, f(4)", answer: 11 }, { prompt: "f(x) = 2x + 3, f(0)", answer: 3 },
        { prompt: "f(x) = 2x + 3, f(−2)", answer: -1 }, { prompt: "f(x) = 3x − 5, f(5)", answer: 10 },
        { prompt: "f(x) = 3x − 5, f(1)", answer: -2 }, { prompt: "f(x) = x² + 2x, f(3)", answer: 15 },
        { prompt: "f(x) = x² + 2x, f(−1)", answer: -1 }, { prompt: "f(x) = x² + 2x, f(0)", answer: 0 },
        { prompt: "f(x) = 5 − x, f(2)", answer: 3 }, { prompt: "f(x) = 5 − x, f(8)", answer: -3 },
        { prompt: "f(x) = x³, f(2)", answer: 8 }, { prompt: "f(x) = x³, f(−2)", answer: -8 },
        { prompt: "f(x) = |x|, f(−6)", answer: 6 }, { prompt: "f(x) = |x − 3|, f(1)", answer: 2 },
        { prompt: "y = 2x에서 x = 4일 때 y", answer: 8 }, { prompt: "y = −x + 5에서 x = 2일 때 y", answer: 3 },
        { prompt: "y = x²에서 x = −3일 때 y", answer: 9 }, { prompt: "y = 3x − 1에서 x = 0일 때 y", answer: -1 },
        { prompt: "f(x) = x + 7, f(f(1))", answer: 15 }, { prompt: "f(x) = 2x, f(f(3))", answer: 12 },
        { prompt: "f(x) = x², f(4) − f(2)", answer: 12 }, { prompt: "f(x) = 4x, f(5) + f(1)", answer: 24 },
        { prompt: "g(x) = x − 4, g(10)", answer: 6 }, { prompt: "g(x) = 10 − 2x, g(3)", answer: 4 },
        { prompt: "f(x) = x² − 4x, f(4)", answer: 0 }, { prompt: "f(x) = x² − 4x, f(2)", answer: -4 },
        { prompt: "f(x) = 1/x, f(2)는 분수로", answer: "1/2", fraction: true },
        { prompt: "함숫값: f(x)=x+1, f(9)", answer: 10 }, { prompt: "함숫값: f(x)=2x−2, f(6)", answer: 10 },
        { prompt: "함숫값: f(x)=x²+1, f(−4)", answer: 17 },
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
        { prompt: "1부터 15까지 더한 값", answer: 120 }, { prompt: "1부터 20까지 더한 값", answer: 210 },
        { prompt: "등차수열 2, 4, 6, 8의 다음 항", answer: 10 },
        { prompt: "등차수열 3, 6, 9, 12의 다음 항", answer: 15 },
        { prompt: "등차수열 5, 8, 11, 14의 다음 항", answer: 17 },
        { prompt: "등차수열 1, 4, 7, 10의 다음 항", answer: 13 },
        { prompt: "등비수열 2, 4, 8, 16의 다음 항", answer: 32 },
        { prompt: "등비수열 3, 9, 27의 다음 항", answer: 81 },
        { prompt: "등비수열 1, 2, 4, 8의 다음 항", answer: 16 },
        { prompt: "등비수열 5, 10, 20의 다음 항", answer: 40 },
        { prompt: "2 + 4 + 6 + 8", answer: 20 }, { prompt: "1 + 3 + 5 + 7", answer: 16 },
        { prompt: "1 + 2 + 4 + 8", answer: 15 }, { prompt: "3 + 6 + 9 + 12", answer: 30 },
        { prompt: "첫째항 1, 공차 2인 등차수열의 제5항", answer: 9 },
        { prompt: "첫째항 3, 공차 3인 등차수열의 제4항", answer: 12 },
        { prompt: "첫째항 2, 공비 2인 등비수열의 제5항", answer: 32 },
        { prompt: "첫째항 1, 공비 3인 등비수열의 제4항", answer: 27 },
        { prompt: "시그마 k, k=1부터 4까지", answer: 10 },
        { prompt: "시그마 k, k=1부터 5까지", answer: 15 },
        { prompt: "시그마 2k, k=1부터 3까지", answer: 12 },
        { prompt: "시그마 2k, k=1부터 4까지", answer: 20 },
        { prompt: "1부터 11까지 더한 값", answer: 66 }, { prompt: "1부터 13까지 더한 값", answer: 91 },
        { prompt: "1부터 14까지 더한 값", answer: 105 }, { prompt: "1부터 16까지 더한 값", answer: 136 },
        { prompt: "등차수열 10, 20, 30의 다음 항", answer: 40 },
        { prompt: "등비수열 4, 8, 16의 다음 항", answer: 32 },
        { prompt: "2 + 4 + 6 + 8 + 10", answer: 30 }, { prompt: "1 + 3 + 5 + 7 + 9", answer: 25 },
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
