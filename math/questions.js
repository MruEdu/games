(function () {
  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function shuffle(list) {
    return list.slice().sort(() => Math.random() - 0.5);
  }

  function numberChoices(answer, spread) {
    const set = new Set([String(answer)]);
    let guard = 0;
    while (set.size < 4 && guard < 40) {
      guard += 1;
      const next = answer + (randInt(-spread, spread) || 1);
      if (next !== answer) set.add(String(next));
    }
    let extra = answer + spread + 1;
    while (set.size < 4) {
      set.add(String(extra));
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

  function addSub(max, allowNeg) {
    const plus = Math.random() < 0.5;
    if (plus) {
      const a = randInt(1, max - 1);
      const b = randInt(1, max - a);
      return { prompt: `${a} + ${b}`, answer: a + b };
    }
    const a = randInt(1, max);
    const b = allowNeg ? randInt(1, max) : randInt(1, a);
    return { prompt: `${a} − ${b}`, answer: a - b };
  }

  window.MATH_QUESTION = function (track, grade) {
    let made;
    let spread = 3;
    if (track === "elem" && grade === 1) made = addSub(10, false);
    else if (track === "elem" && grade === 2) {
      made = addSub(20, false);
      spread = 4;
    } else if (track === "elem" && grade === 3) {
      if (Math.random() < 0.5) {
        const a = randInt(2, 9);
        const b = randInt(2, 9);
        made = { prompt: `${a} × ${b}`, answer: a * b };
        spread = 6;
      } else {
        const b = randInt(2, 9);
        const answer = randInt(2, 9);
        made = { prompt: `${answer * b} ÷ ${b}`, answer };
      }
    } else if (track === "elem" && grade === 4) {
      const a = randInt(12, 40);
      const b = randInt(2, 9);
      made = { prompt: `${a} × ${b}`, answer: a * b };
      spread = 12;
    } else if (track === "elem" && grade === 5) {
      const den = [2, 3, 4, 5, 6, 8][randInt(0, 5)];
      const a = randInt(1, den - 1);
      const b = randInt(1, den - a);
      made = { prompt: `${a}/${den} + ${b}/${den}`, answer: `${a + b}/${den}`, fraction: true };
    } else if (track === "elem" && grade === 6) {
      const a = randInt(11, 49);
      const b = randInt(11, 49);
      made = { prompt: `${(a / 10).toFixed(1)} + ${(b / 10).toFixed(1)}`, answer: Number(((a + b) / 10).toFixed(1)) };
      spread = 1;
    } else if (track === "mid" && grade === 1) {
      const a = randInt(-9, 9);
      const b = randInt(-9, 9);
      made = { prompt: `${a} + (${b})`, answer: a + b };
      spread = 4;
    } else if (track === "mid" && grade === 2) {
      const x = randInt(2, 12);
      const add = randInt(1, 9);
      made = { prompt: `x + ${add} = ${x + add}`, answer: x, label: "x의 값을 고르세요" };
    } else if (track === "mid" && grade === 3) {
      const root = randInt(2, 12);
      made = { prompt: `√${root * root}`, answer: root };
    } else if (track === "high" && grade === 1) {
      const x = randInt(2, 6);
      const a = randInt(2, 5);
      const b = randInt(1, 6);
      made = { prompt: `x = ${x}일 때 ${a}x + ${b}`, answer: a * x + b };
      spread = 4;
    } else if (track === "high" && grade === 2) {
      const x = randInt(-3, 4) || 2;
      made = { prompt: `f(x) = x² − 1, f(${x})`, answer: x * x - 1 };
      spread = 4;
    } else {
      const n = randInt(3, 8);
      made = { prompt: `1부터 ${n}까지 더한 값`, answer: (n * (n + 1)) / 2 };
      spread = 4;
    }

    const answer = String(made.answer);
    const choices = made.fraction
      ? textChoices(answer, [answer, "1/2", "2/3", "3/4", "2/5", "3/5", "4/5", "3/6", "4/6", "5/6", "2/8", "3/8", "5/8", "7/8", "4/4"])
      : numberChoices(Number(made.answer), spread);

    return {
      label: made.label || "계산한 답을 고르세요",
      prompt: made.prompt,
      answer,
      choices: choices.includes(answer) ? choices : [answer].concat(choices.filter((item) => item !== answer).slice(0, 3)),
    };
  };
})();
