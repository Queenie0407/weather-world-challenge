const assert = require("node:assert/strict");
const { isMatch, normalize, detectPlatform } = require("../dist/speech-matcher.js");

const cases = {
  rainy: ["rainy", "Rainy!", "rainy day", "rainey", "rain"],
  sunny: ["sunny", "Sonny", "a sunny day", "sun"],
  windy: ["windy", "Wendy", "very windy today", "wind"],
  cloudy: ["cloudy", "cloudie", "it is cloudy", "cloud"]
};

for (const [target, transcripts] of Object.entries(cases)) {
  for (const transcript of transcripts) {
    assert.equal(isMatch(transcript, target), true, `${target} should accept: ${transcript}`);
  }
}

for (const target of Object.keys(cases)) {
  for (const wrong of ["hello", "weather", "banana", "cold"]) {
    assert.equal(isMatch(wrong, target), false, `${target} should reject: ${wrong}`);
  }
}

assert.equal(normalize("  WINDY?!  "), "windy");

const ipadSafari = detectPlatform({ userAgent: "Mozilla/5.0 (iPad; CPU OS 27_0 like Mac OS X) AppleWebKit/605.1.15 Version/27.0 Mobile/15E148 Safari/604.1", platform: "iPad", maxTouchPoints: 5 });
assert.deepEqual(ipadSafari, { isIOS: true, isSafari: true, unsupportedIOSContext: false });

const ipadDesktopSafari = detectPlatform({ userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15) AppleWebKit/605.1.15 Version/27.0 Safari/605.1.15", platform: "MacIntel", maxTouchPoints: 5 });
assert.equal(ipadDesktopSafari.isIOS, true);
assert.equal(ipadDesktopSafari.unsupportedIOSContext, false);

const ipadChrome = detectPlatform({ userAgent: "Mozilla/5.0 (iPad; CPU OS 27_0 like Mac OS X) AppleWebKit/605.1.15 CriOS/140.0 Mobile/15E148 Safari/604.1", platform: "iPad", maxTouchPoints: 5 });
assert.equal(ipadChrome.unsupportedIOSContext, true);

console.log("Speech matcher: all Level 1 cases passed.");

const extended = {
  hot: ["hot"], warm: ["warm", "worm"], cool: ["cool"], cold: ["cold"],
  stormy: ["stormy", "storm"], foggy: ["foggy", "fog"], snowy: ["snowy", "snow"],
  thundering: ["thundering", "thunder ring"], lightning: ["lightning", "lightening"],
  umbrella: ["umbrella"], raincoat: ["raincoat", "rain coat"], jacket: ["jacket"], shoes: ["shoe", "shoes"],
  sunglasses: ["sunglasses", "sun glasses"], scarf: ["scarf"], gloves: ["glove", "gloves"],
  weather: ["weather", "whether"], forecast: ["forecast", "fore cast"], temperature: ["temperature", "tempature"],
  degree: ["degree", "degrees"], Celsius: ["Celsius", "celcius", "sell see us"]
};
for (const [target, transcripts] of Object.entries(extended)) {
  for (const transcript of transcripts) assert.equal(isMatch(transcript, target), true, `${target} should accept: ${transcript}`);
  assert.equal(isMatch("banana", target), false, `${target} should reject unrelated speech`);
}
console.log("Speech matcher: all Level 2–5 cases passed.");
