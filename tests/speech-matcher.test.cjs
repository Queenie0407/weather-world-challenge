const assert = require("node:assert/strict");
const { isMatch, normalize } = require("../dist/speech-matcher.js");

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
console.log("Speech matcher: all Level 1 cases passed.");
