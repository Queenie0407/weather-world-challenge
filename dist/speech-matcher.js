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
    hot: ["hot"], warm: ["warm", "worm"], cool: ["cool", "kool"], cold: ["cold"],
    stormy: ["stormy", "storm", "stormy day"], foggy: ["foggy", "fog"], snowy: ["snowy", "snow"],
    thundering: ["thundering", "thunder", "thunder ring"], lightning: ["lightning", "lightening"],
    umbrella: ["umbrella", "an umbrella"], raincoat: ["raincoat", "rain coat"], jacket: ["jacket"],
    shoes: ["shoes", "shoe"], sunglasses: ["sunglasses", "sun glasses"], scarf: ["scarf"], gloves: ["gloves", "glove"],
    weather: ["weather", "whether"], forecast: ["forecast", "fore cast"], temperature: ["temperature", "tempature"],
    degree: ["degree", "degrees"], celsius: ["celsius", "celcius", "sell see us"]
  };

  function normalize(text) {
    return String(text || "").toLowerCase().replace(/[^a-z\s]/g, " ").replace(/\s+/g, " ").trim();
  }

  function containsPhrase(text, phrase) {
    const paddedText = ` ${normalize(text)} `;
    const paddedPhrase = ` ${normalize(phrase)} `;
    return paddedText.includes(paddedPhrase);
  }

  function isMatch(text, target) {
    const variants = ACCEPTED[String(target || "").toLowerCase()] || [target];
    return variants.some(variant => containsPhrase(text, variant));
  }

  function bestHeard(candidates) {
    return (candidates || []).map(normalize).find(Boolean) || "";
  }

  function detectPlatform({ userAgent = "", platform = "", maxTouchPoints = 0, standalone = false } = {}) {
    const isIOS = /iPad|iPhone|iPod/i.test(userAgent) || (platform === "MacIntel" && maxTouchPoints > 1);
    const isSafari = /Safari/i.test(userAgent) && !/(CriOS|FxiOS|EdgiOS|OPiOS)/i.test(userAgent);
    return { isIOS, isSafari, unsupportedIOSContext: isIOS && (!isSafari || standalone === true) };
  }

  return { ACCEPTED, normalize, isMatch, bestHeard, detectPlatform };
});
