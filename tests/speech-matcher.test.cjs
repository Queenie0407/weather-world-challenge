const assert = require("node:assert/strict");
const { isMatch, normalize, detectPlatform, shouldAutoRetry, shouldEvaluateRecognition, bestHeard, isSentenceTarget } = require("../dist/speech-matcher.js");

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
assert.equal(shouldAutoRetry("aborted", 0), true);
assert.equal(shouldAutoRetry("aborted", 1), false);
assert.equal(shouldAutoRetry("network", 0), false);
assert.equal(isSentenceTarget("rainy"), false);
assert.equal(isSentenceTarget("It’s rainy."), true);
assert.equal(shouldEvaluateRecognition("rainy", false), true);
assert.equal(shouldEvaluateRecognition("It’s rainy.", false), false);
assert.equal(shouldEvaluateRecognition("It’s rainy.", true), true);
assert.equal(bestHeard(["it is", "it is eighteen degrees", "it is eighteen degrees celsius"]), "it is eighteen degrees celsius");
assert.equal(bestHeard(["wear a jacket", "wear a jacket and a scarf", "wear a"]), "wear a jacket and a scarf");

console.log("Speech matcher: all Level 1 cases passed.");

const extended = {
  hot: ["hot"], warm: ["warm", "worm"], cool: ["cool"], cold: ["cold"],
  stormy: ["stormy", "storm"], foggy: ["foggy", "fog"], snowy: ["snowy", "snow"],
  thunder: ["thunder", "thunder sound"], lightning: ["lightning", "lightening"],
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

const sentences = {
  "How’s the weather?": ["How's the weather?", "How is the weather?"],
  "It’s rainy.": ["It's rainy.", "It is raining."],
  "Is it cold?": ["Is it cold?"],
  "No, it isn’t.": ["No, it isn't.", "No it is not."],
  "It’s twenty-five degrees Celsius.": ["It's twenty-five degrees Celsius.", "It is 25 degrees Celsius."],
  "It’s warm.": ["It is warm.", "It's worm."],
  "Take an umbrella.": ["Take an umbrella.", "Take umbrella."],
  "Wear your raincoat.": ["Wear your rain coat.", "Where your raincoat."],
  "Today is cloudy and cool.": ["Today is cloudy and cool.", "Today it's cloudy and cool."],
  "Wear a jacket and a scarf.": ["Wear a jacket and a scarf.", "Wear jacket and scarf."],
  "Good morning!": ["Good morning!"],
  "It’s rainy and cool.": ["It's rainy and cool."],
  "It’s eighteen degrees Celsius.": ["It is eighteen degrees Celsius.", "It's 18 degrees Celsius."],
  "Take an umbrella and wear a raincoat.": ["Take an umbrella and wear a raincoat.", "Take umbrella and wear raincoat."]
};
for (const [target, transcripts] of Object.entries(sentences)) {
  for (const transcript of transcripts) assert.equal(isMatch(transcript, target), true, `${target} should accept: ${transcript}`);
  assert.equal(isMatch("banana weather banana", target), false, `${target} should reject unrelated speech`);
}
assert.equal(isMatch("today cloudy", "Today is cloudy and cool."), true);
assert.equal(isMatch("cloudy", "Today is cloudy and cool."), false);
assert.equal(isMatch("umbrella wear raincoat", "Take an umbrella and wear a raincoat."), true);
assert.equal(isMatch("umbrella", "Take an umbrella."), false);
assert.equal(normalize("It is 25 degrees Celsius"), "it is twenty five degrees celsius");
for (const transcript of [
  "It's 18° Celsius.",
  "It is eight teen degrees sell see us.",
  "Eighteen degree celcius.",
  "It's a team decrees sell C us.",
  "18 degrees C",
  "eighteen degrees",
  "18 degrees"
]) {
  assert.equal(isMatch(transcript, "It’s eighteen degrees Celsius."), true, `temperature sentence should accept: ${transcript}`);
}
for (const transcript of ["It's eighty degrees Celsius.", "It's eighteen degrees Fahrenheit.", "It's twenty-five degrees Celsius."]) {
  assert.equal(isMatch(transcript, "It’s eighteen degrees Celsius."), false, `temperature sentence should reject: ${transcript}`);
}
for (const transcript of ["twenty-five degrees", "25 degrees", "It is twenty fifth degrees", "twenty five Celsius", "25° C"]) {
  assert.equal(isMatch(transcript, "It’s twenty-five degrees Celsius."), true, `twenty-five sentence should accept: ${transcript}`);
}
for (const transcript of ["eighteen degrees", "twenty degrees", "twenty-five degrees Fahrenheit"]) {
  assert.equal(isMatch(transcript, "It’s twenty-five degrees Celsius."), false, `twenty-five sentence should reject: ${transcript}`);
}
console.log("Speech matcher: all Level 6 sentence patterns passed.");
