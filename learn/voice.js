(function (global) {
  function voices() {
    return window.speechSynthesis ? speechSynthesis.getVoices() : [];
  }

  function findVoice(lang) {
    const prefix = String(lang || "").slice(0, 2).toLowerCase();
    return voices().find((voice) => String(voice.lang || "").toLowerCase().startsWith(prefix)) || null;
  }

  function canSpeak(lang) {
    if (!window.speechSynthesis) return false;
    if (String(lang || "").toLowerCase().startsWith("mn")) return Boolean(findVoice("mn"));
    return true;
  }

  function speak(text, lang) {
    if (!canSpeak(lang) || !text) return false;
    speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(String(text));
    utter.lang = lang;
    const voice = findVoice(lang);
    if (voice) utter.voice = voice;
    utter.rate = 0.92;
    speechSynthesis.speak(utter);
    return true;
  }

  function normalize(text) {
    return String(text || "")
      .toLowerCase()
      .replace(/[.?!,~]/g, "")
      .replace(/\s+/g, "")
      .trim();
  }

  function matches(said, answer) {
    const heard = normalize(said);
    const target = normalize(answer);
    if (!heard || !target) return false;
    return heard === target || heard.includes(target) || target.includes(heard);
  }

  function listen(lang) {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) return Promise.reject(new Error("unsupported"));
    return new Promise((resolve, reject) => {
      const recognizer = new Recognition();
      recognizer.lang = lang;
      recognizer.interimResults = false;
      recognizer.maxAlternatives = 3;
      recognizer.onresult = (event) => {
        const result = event.results && event.results[0];
        const said = [];
        if (result) {
          for (let i = 0; i < result.length; i += 1) said.push(result[i].transcript);
        }
        resolve(said);
      };
      recognizer.onerror = () => reject(new Error("listen-failed"));
      recognizer.onend = () => {};
      try {
        recognizer.start();
      } catch (error) {
        reject(error);
      }
    });
  }

  global.VibeVoice = { canSpeak, speak, listen, matches, normalize, findVoice };
})(window);
