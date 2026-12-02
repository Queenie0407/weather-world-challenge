(function (root, factory) {
  "use strict";
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.PuffiSpeech = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  // iPad/Safari often transcribes children's voices as a homophone or the
  // weather noun instead of the displayed adjective. Keep this list narrow so
  // the game stays encouraging without accepting unrelated speech.
  const ACCEPTED = {
    rainy: ["rainy", "rainey", "rainie", "rain", "rainy day"],
    sunny: ["sunny", "sonny", "sunnie", "sun", "sunny day"],
    windy: ["windy", "wendy", "windie", "wind", "windy day"],
    cloudy: ["cloudy", "cloudie", "clowdy", "cloud", "cloudy day"],
    hot: ["hot"], warm: ["warm", "worm"], cool: ["cool", "kool"], cold: ["cold", "called"],
    stormy: ["stormy", "storm", "stormy day", "stormy weather"], foggy: ["foggy", "fog", "foggy day"], snowy: ["snowy", "snow", "snowy day"],
    thunder: ["thunder", "thunder sound", "thunderstorm"], lightning: ["lightning", "lightening", "lightning bolt"],
    umbrella: ["umbrella", "an umbrella", "a umbrella"], raincoat: ["raincoat", "rain coat"], jacket: ["jacket", "jack it"],
    shoes: ["shoes", "shoe"], sunglasses: ["sunglasses", "sun glasses"], scarf: ["scarf", "scar"], gloves: ["gloves", "glove"],
    weather: ["weather", "whether"], forecast: ["forecast", "fore cast", "four cast"], temperature: ["temperature", "tempature", "temprature"],
    degree: ["degree", "degrees"], celsius: ["celsius", "celcius", "sell see us", "selsias"],
    "how’s the weather?": ["how s the weather", "how is the weather", "how s weather", "how is weather"],
    "it’s rainy.": ["it s rainy", "it is rainy", "it s raining", "it is raining"],
    "is it cold?": ["is it cold", "is this cold"],
    "no, it isn’t.": ["no it isn t", "no it is not", "no it isn"],
    "it’s twenty-five degrees celsius.": ["it s twenty five degrees celsius", "it is twenty five degrees celsius", "it s 25 degrees celsius", "it is 25 degrees celsius"],
    "it’s warm.": ["it s warm", "it is warm", "it s worm", "it is worm"],
    "take an umbrella.": ["take an umbrella", "take a umbrella", "take umbrella"],
    "wear your raincoat.": ["wear your raincoat", "wear your rain coat", "where your raincoat", "where your rain coat"],
    "today is cloudy and cool.": ["today is cloudy and cool", "today it s cloudy and cool", "today it is cloudy and cool"],
    "wear a jacket and a scarf.": ["wear a jacket and a scarf", "where a jacket and a scarf", "wear jacket and scarf"],
    "good morning!": ["good morning", "morning"],
    "it’s rainy and cool.": ["it s rainy and cool", "it is rainy and cool", "it s raining and cool"],
    "it’s eighteen degrees celsius.": ["it s eighteen degrees celsius", "it is eighteen degrees celsius", "it s 18 degrees celsius", "it is 18 degrees celsius", "eighteen degrees celsius"],
    "take an umbrella and wear a raincoat.": ["take an umbrella and wear a raincoat", "take umbrella and wear raincoat", "take an umbrella and where a rain coat"]
  };

  function normalize(text) {
    return String(text || "").toLowerCase()
      .replace(/\b25\b/g, " twenty five ").replace(/\b18\b/g, " eighteen ")
      .replace(/°/g, " degrees ")
      .replace(/[^a-z\s]/g, " ").replace(/\s+/g, " ").trim();
  }

  function containsPhrase(text, phrase) {
    const paddedText = ` ${normalize(text)} `;
    const paddedPhrase = ` ${normalize(phrase)} `;
    return paddedText.includes(paddedPhrase);
  }

  function isMatch(text, target) {
    const targetKey = String(target || "").toLowerCase();
    const variants = ACCEPTED[targetKey] || [target];
    if (variants.some(variant => containsPhrase(text, variant))) return true;
    if (targetKey === "it’s eighteen degrees celsius.") return matchesTemperatureReading(text, ["eighteen", "eight teen", "a teen", "a team"]);
    if (targetKey === "it’s twenty-five degrees celsius.") return matchesTemperatureReading(text, ["twenty five", "twenty fifth"]);
    if (isSentenceTarget(target)) return matchesSentenceCoverage(text, target);
    return false;
  }

  function hasAny(text, variants) {
    return variants.some(variant => containsPhrase(text, variant));
  }

  // Children's speech on iPad frequently drops “Celsius” or splits words
  // into phonetic chunks. Require the correct number plus at least one unit
  // signal, while explicitly rejecting Fahrenheit.
  function matchesTemperatureReading(text, numberVariants) {
    const heard = normalize(text);
    const hasNumber = hasAny(heard, numberVariants);
    const hasDegrees = hasAny(heard, ["degree", "degrees", "decrees", "the grease"]);
    const hasCelsius = hasAny(heard, ["celsius", "celcius", "selsias", "selsius", "sell see us", "sell c us", "cell c us", "sell cs", "c"]);
    const saysFahrenheit = hasAny(heard, ["fahrenheit", "fahren heights", "fair and height"]);
    return hasNumber && (hasDegrees || hasCelsius) && !saysFahrenheit;
  }

  function bestHeard(candidates) {
    return (candidates || []).map(normalize).filter(Boolean).reduce((best, current) => {
      const bestScore = best ? best.split(" ").length * 100 + best.length : 0;
      const currentScore = current.split(" ").length * 100 + current.length;
      return currentScore >= bestScore ? current : best;
    }, "");
  }

  function isSentenceTarget(target) {
    return normalize(target).includes(" ");
  }

  function matchesSentenceCoverage(text, target) {
    const ignored = new Set(["a", "an", "and", "is", "isn", "it", "s", "t", "the", "this", "your"]);
    const targetWords = [...new Set(normalize(target).split(" ").filter(word => word && !ignored.has(word)))];
    if (targetWords.length < 2) return false;
    const heardWords = new Set(normalize(text).split(" "));
    const matches = targetWords.filter(word => heardWords.has(word)).length;
    return matches >= Math.max(2, Math.ceil(targetWords.length * .66));
  }

  function detectPlatform({ userAgent = "", platform = "", maxTouchPoints = 0, standalone = false } = {}) {
    const isIOS = /iPad|iPhone|iPod/i.test(userAgent) || (platform === "MacIntel" && maxTouchPoints > 1);
    const isSafari = /Safari/i.test(userAgent) && !/(CriOS|FxiOS|EdgiOS|OPiOS)/i.test(userAgent);
    return { isIOS, isSafari, unsupportedIOSContext: isIOS && (!isSafari || standalone === true) };
  }

  function shouldAutoRetry(error, priorRetries = 0) {
    return error === "aborted" && priorRetries < 1;
  }

  function shouldEvaluateRecognition(target, allFinal) {
    return !isSentenceTarget(target) || Boolean(allFinal);
  }

  return { ACCEPTED, normalize, isMatch, bestHeard, detectPlatform, shouldAutoRetry, shouldEvaluateRecognition, isSentenceTarget };
});
