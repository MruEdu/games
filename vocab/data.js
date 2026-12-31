(function () {
  function leaks(text, item, answer) {
    const blocked = [answer, item.word, item.meaning].filter(Boolean);
    return blocked.some((part) => String(part).length >= 2 && String(text).includes(part));
  }

  function safeHint(item, answer) {
    const clue = item.hint || "보기를 보고 천천히 골라 보세요.";
    return leaks(clue, item, answer) ? "보기를 보고 천천히 골라 보세요." : clue;
  }

  function explainFor(item) {
    return `뜻: ${item.meaning}\n예문: ${item.example}`;
  }

  function pickChoices(list, item, answer, field) {
    const choices = [answer];
    const add = (text) => {
      if (text && text !== answer && !choices.includes(text) && choices.length < 4) choices.push(text);
    };
    if (item.pair) {
      const banks = window.VOCAB_BANK || {};
      const mate = list.find((entry) => entry.word === item.pair)
        || Object.keys(banks).reduce((found, key) => found || (banks[key] || []).find((entry) => entry.word === item.pair), null);
      if (mate) add(mate[field]);
      else if (field === "word") add(item.pair);
    }
    if (field === "word" && Array.isArray(item.wrong)) item.wrong.forEach(add);
    list.map((entry) => entry[field]).sort(() => Math.random() - 0.5).forEach(add);
    return choices;
  }

  function vocabQuestion(list, item) {
    const toMeaning = Math.random() < 0.5;
    const answer = toMeaning ? item.meaning : item.word;
    return {
      label: toMeaning ? "이 말의 뜻을 고르세요" : "이 뜻에 맞는 말을 고르세요",
      prompt: toMeaning ? item.word : item.meaning,
      answer,
      choices: pickChoices(list, item, answer, toMeaning ? "meaning" : "word"),
      speakText: toMeaning ? item.word : item.meaning,
      speakAfter: item.word,
      speakLang: "ko-KR",
      listenLang: "ko-KR",
      accept: toMeaning ? [item.meaning] : [item.word],
      hint: safeHint(item, answer),
      explain: explainFor(item),
      word: item.word,
    };
  }

  window.VOCAB_DECK = function (track) {
    const list = (window.VOCAB_BANK && window.VOCAB_BANK[track]) || [];
    return list.map((item) => vocabQuestion(list, item));
  };
})();
