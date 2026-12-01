const assert = require("node:assert/strict");
const levels = require("../dist/levels.js");

const expected = [
  ["rainy", "sunny", "windy", "cloudy"],
  ["hot", "warm", "cool", "cold"],
  ["stormy", "foggy", "snowy", "thundering", "lightning"],
  ["umbrella", "raincoat", "jacket", "shoes", "sunglasses", "scarf", "gloves"],
  ["weather", "forecast", "temperature", "degree", "Celsius"]
];
assert.equal(levels.length, 5);
levels.forEach((level, index) => {
  assert.equal(level.id, index + 1);
  assert.deepEqual(level.words.map(item => item.word), expected[index]);
  assert.equal(level.intro.length, 4);
  assert.ok(level.boss && level.bossClass && level.safeTitle);
  level.words.forEach(item => {
    assert.ok(item.icon && item.phonetic && item.stage && item.obstacle && item.weather);
    assert.ok(item.seconds >= 5 && item.seconds <= 7);
  });
});
assert.equal(new Set(levels.flatMap(level => level.words.map(item => item.word.toLowerCase()))).size, 25);
console.log("Level data: all five levels validated.");
