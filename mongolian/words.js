window.MONGOLIAN_WORDS = [
  { mn: "ном", ko: "책" },
  { mn: "сургууль", ko: "학교" },
  { mn: "ус", ko: "물" },
  { mn: "гэр", ko: "집" },
  { mn: "найз", ko: "친구" },
  { mn: "аав", ko: "아버지" },
  { mn: "ээж", ko: "어머니" },
  { mn: "нохой", ko: "개" },
  { mn: "муур", ko: "고양이" },
  { mn: "морь", ko: "말" },
  { mn: "баярлалаа", ko: "감사합니다" },
  { mn: "сайн байна уу", ko: "안녕하세요" },
];

function mongolianQuestion(list, item) {
  const toKorean = Math.random() < 0.5;
  const answer = toKorean ? item.ko : item.mn;
  const pool = list.map((word) => (toKorean ? word.ko : word.mn)).filter((text) => text !== answer);
  const choices = [answer];
  pool.sort(() => Math.random() - 0.5).forEach((text) => {
    if (choices.length < 4) choices.push(text);
  });
  return {
    label: toKorean ? "이 몽골어의 뜻을 고르세요" : "이 뜻에 맞는 몽골어를 고르세요",
    prompt: toKorean ? item.mn : item.ko,
    answer,
    choices,
    speakText: toKorean ? item.mn : item.ko,
    speakLang: toKorean ? "mn-MN" : "ko-KR",
    listenLang: toKorean ? "ko-KR" : "mn-MN",
  };
}

window.MONGOLIAN_DECK = function () {
  const list = window.MONGOLIAN_WORDS;
  return list.map((item) => mongolianQuestion(list, item));
};

window.MONGOLIAN_QUESTION = function () {
  const deck = window.MONGOLIAN_DECK();
  return deck[Math.floor(Math.random() * deck.length)];
};
