const assert = require("node:assert/strict");
const levels = require("../dist/levels.js");

const expected = [
  ["rainy", "sunny", "windy", "cloudy"],
  ["hot", "warm", "cool", "cold"],
  ["stormy", "foggy", "snowy", "thunder", "lightning"],
  ["umbrella", "raincoat", "jacket", "shoes", "sunglasses", "scarf", "gloves"],
  ["weather", "forecast", "temperature", "degree", "Celsius"],
  ["How’s the weather?", "It’s rainy.", "Is it cold?", "No, it isn’t.", "It’s twenty-five degrees Celsius.", "It’s warm.", "Take an umbrella.", "Wear your raincoat.", "Today is cloudy and cool.", "Wear a jacket and a scarf."]
];
assert.equal(levels.length, 6);
levels.forEach((level, index) => {
  assert.equal(level.id, index + 1);
  assert.deepEqual(level.words.map(item => item.word), expected[index]);
  assert.equal(level.intro.length, 4);
  assert.ok(level.boss && level.bossClass && level.safeTitle);
  level.words.forEach(item => {
    assert.ok(item.icon && item.phonetic && item.stage && item.obstacle && item.weather);
    assert.ok(item.seconds >= 5 && item.seconds <= 13);
  });
});
assert.equal(levels[5].bossWords.length, 5);
assert.equal(new Set(levels.flatMap(level => level.words.map(item => item.word.toLowerCase()))).size, 35);
console.log("Level data: all six levels validated.");
