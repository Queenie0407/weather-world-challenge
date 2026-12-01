(() => {
  "use strict";

  const WORDS = [
    { word: "rainy", icon: "🌧️", phonetic: "RAY-nee", stage: "RAIN GARDEN", obstacle: "rainy-obstacle", success: "The rain grows a vine bridge!", zh: "雨水讓藤蔓長成橋了！" },
    { word: "sunny", icon: "☀️", phonetic: "SUH-nee", stage: "SHADOW CAVE", obstacle: "sunny-obstacle", success: "Sunlight reveals the hidden path!", zh: "陽光照出了隱藏道路！" },
    { word: "windy", icon: "💨", phonetic: "WIN-dee", stage: "WINDMILL GATE", obstacle: "windy-obstacle", success: "The wind spins the gate open!", zh: "風把機關轉開了！" },
    { word: "cloudy", icon: "☁️", phonetic: "KLOW-dee", stage: "HEAT VALLEY", obstacle: "cloudy-obstacle", success: "Clouds make a cool, safe bridge!", zh: "雲朵變成涼爽的安全橋！" }
  ];
  const INTRO = [
    ["Hi! I’m Puffi, a little weather cloud!", "嗨！我是 Puffi，一朵天氣小雲！"],
    ["Oh no! Grumble is coming!", "糟糕！Grumble 追來了！"],
    ["Say the weather words and use your voice magic!", "念出天氣單字，使用聲音魔法吧！"],
    ["Ready? Let’s fly!", "準備好了嗎？一起出發！"]
  ];
  const ENCOURAGEMENT = [
    ["Great speaking!", "說得真棒！"],
    ["Super clear!", "發音很清楚！"],
    ["Voice magic activated!", "聲音魔法啟動！"],
    ["Awesome pronunciation!", "發音太厲害了！"],
    ["You’ve got it!", "你成功了！"]
  ];
  const PATHS = {
    rainy: "sound/weather-rain.mp3", sunny: "sound/weather-sunny.mp3", windy: "sound/weather-windy.mp3", cloudy: "sound/weather-cloudy.mp3",
    fly: "sound/puffi-fly.mp3", tap: "sound/ui-tap.mp3", correct: "sound/answer-correct.mp3", wrong: "sound/answer-wrong.mp3", clear: "sound/level-clear.mp3"
  };
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const { normalize, isMatch, bestHeard } = window.PuffiSpeech;
  const $ = (q) => document.querySelector(q);
  const $$ = (q) => [...document.querySelectorAll(q)];
  const app = $("#app");
  const screens = $$(".screen");
  const sound = createSound();
  let introIndex = 0;
  let introStarted = false;
  let recognition = null;
  let recognitionCandidates = [];
  let timerId = null;
  let noticeId = null;
  let state = freshState();

  function freshState() {
    return { index: 0, bossIndex: 0, hearts: 3, combo: 0, bestCombo: 0, score: 0, correct: 0, attempts: 0, listening: false, mode: "level", practice: !SpeechRecognition || new URLSearchParams(location.search).has("practice"), sound: true, hints: true, locked: false };
  }

  function createSound() {
    const ambience = new Audio();
    const effects = new Set();
    let enabled = true;
    function safePlay(audio) { const p = audio.play(); if (p) p.catch(() => {}); }
    function effect(name, volume = .55) {
      if (!enabled || !PATHS[name]) return;
      const audio = new Audio(PATHS[name]); audio.volume = volume; effects.add(audio);
      audio.addEventListener("ended", () => effects.delete(audio), { once: true }); safePlay(audio);
    }
    function weather(name) {
      ambience.pause(); ambience.currentTime = 0;
      if (!enabled || !PATHS[name]) return;
      ambience.src = PATHS[name]; ambience.volume = name === "sunny" ? .16 : .22; ambience.loop = name !== "windy"; safePlay(ambience);
    }
    function stop() { ambience.pause(); ambience.currentTime = 0; effects.forEach(a => a.pause()); effects.clear(); }
    function toggle(value) { enabled = value; if (!enabled) stop(); }
    function duck() { if (!ambience.paused) { ambience.volume = .05; setTimeout(() => { if (!ambience.paused) ambience.volume = .2; }, 900); } }
    return { effect, weather, stop, toggle, duck };
  }

  function showScreen(id) {
    screens.forEach(screen => screen.classList.toggle("is-active", screen.id === id));
  }

  function showMap() {
    stopRecognition(); sound.stop(); app.dataset.scene = "map"; app.dataset.weather = "sunny";
    showScreen("mapScreen"); hydrateMapProgress();
  }

  function beginLevelOne() {
    introIndex = 0; introStarted = false; renderIntro();
    app.dataset.scene = "intro"; app.dataset.weather = "sunny"; showScreen("introScreen"); sound.effect("fly", .26);
  }

  function hydrateMapProgress() {
    let cleared = false;
    try { cleared = localStorage.getItem("puffi-level-1-cleared") === "true"; } catch {}
    $("#level1Button").classList.toggle("is-cleared", cleared);
    if (cleared) $("#level1Button .node-status").textContent = "CLEARED";
  }

  function markLevelOneCleared() {
    try { localStorage.setItem("puffi-level-1-cleared", "true"); } catch {}
    hydrateMapProgress();
  }

  function notice(message, duration = 4200) {
    clearTimeout(noticeId); const box = $("#notice"); box.textContent = message; box.hidden = false;
    noticeId = setTimeout(() => { box.hidden = true; }, duration);
  }

  function speak(text, childlike = false, onEnd) {
    if (!state.sound || !("speechSynthesis" in window)) { if (onEnd) onEnd(); return; }
    sound.duck(); speechSynthesis.cancel();
    const voice = new SpeechSynthesisUtterance(text); voice.lang = "en-US"; voice.rate = childlike ? 1.03 : .78; voice.pitch = childlike ? 1.38 : 1.08;
    if (onEnd) voice.onend = onEnd; speechSynthesis.speak(voice);
  }

  function renderIntro() {
    $("#introEnglish").textContent = INTRO[introIndex][0]; $("#introChinese").textContent = INTRO[introIndex][1];
    $$(".dialogue-dots i").forEach((dot, i) => dot.classList.toggle("active", i === introIndex));
    $("#nextIntroButton b").textContent = !introStarted ? "HEAR PUFFI" : introIndex === INTRO.length - 1 ? "LET’S FLY!" : "NEXT";
    $("#nextIntroButton .zh").textContent = !introStarted ? "聽 Puffi 說" : introIndex === INTRO.length - 1 ? "一起出發" : "下一句";
  }

  function advanceIntro() {
    sound.effect("tap", .3);
    if (!introStarted) { introStarted = true; renderIntro(); speak(INTRO[0][0], true); return; }
    if (introIndex === INTRO.length - 1) { startLevel(); return; }
    introIndex += 1; renderIntro(); speak(INTRO[introIndex][0], true);
  }

  function startLevel() {
    stopRecognition();
    const keepSound = state.sound, keepHints = state.hints;
    state = freshState(); state.sound = keepSound; state.hints = keepHints;
    app.dataset.scene = "run"; showScreen("gameScreen"); sound.effect("fly", .4); loadChallenge();
    setTimeout(() => speak(WORDS[0].word), 500);
  }

  function loadChallenge() {
    state.locked = false;
    const item = WORDS[state.index];
    app.dataset.weather = item.word;
    $("#stageLabel").textContent = item.stage; $("#distanceLabel").textContent = `${state.index + 1} / ${WORDS.length}`;
    $("#targetWord").textContent = item.word; $("#sceneIcon").textContent = item.icon; $("#phonetic").textContent = item.phonetic;
    $("#timer").textContent = "5"; $("#micTitle").textContent = "TAP TO SPEAK"; $("#micHint").textContent = "You have 5 seconds";
    $("#feedback").textContent = ""; $("#feedback").className = "feedback";
    $("#obstacle").className = `obstacle ${item.obstacle}`;
    $("#journeyBar").style.width = `${10 + state.index * 22}%`; $("#mapPuffi").style.left = `${10 + state.index * 22}%`;
    $("#practiceInput").value = ""; $("#practiceInput").placeholder = item.word;
    updateHud(); configurePractice(); sound.weather(item.word);
  }

  function configurePractice() {
    $("#practiceForm").hidden = !state.practice; $("#micButton").hidden = state.practice;
    $("#bossPracticeForm").hidden = !state.practice; $("#bossMicButton").hidden = state.practice;
  }

  function updateHud() {
    const hearts = Array.from({ length: 3 }, (_, i) => i < state.hearts ? "♥" : "♡").join(" ");
    $("#hearts").textContent = hearts; $("#hearts").setAttribute("aria-label", `${state.hearts} hearts`);
    $("#comboValue").textContent = `×${state.combo}`;
    const danger = Math.min(94, 28 + (3 - state.hearts) * 24); $("#dangerBar").style.width = `${danger}%`;
    $("#grumble").style.left = `${-1 + (3 - state.hearts) * 5}%`;
  }

  function startRecognition(mode) {
    if (state.listening || state.locked) return;
    if (!SpeechRecognition) { enablePractice("Speech recognition is not available here. Practice mode is ready.／此瀏覽器不支援語音辨識，已開啟練習模式。"); return; }
    state.mode = mode; state.listening = true; recognitionCandidates = [];
    recognition = new SpeechRecognition(); recognition.lang = "en-US"; recognition.interimResults = true; recognition.continuous = false; recognition.maxAlternatives = 5;
    recognition.onstart = () => beginTimer(mode === "boss" ? 4 : 5);
    recognition.onresult = event => handleRecognition(event, mode);
    recognition.onerror = event => handleRecognitionError(event);
    recognition.onend = () => { if (state.listening) submitAttempt(bestHeard(recognitionCandidates), mode); };
    if (mode !== "boss") { $("#micButton").classList.add("is-listening"); $("#micTitle").textContent = "STARTING…"; $("#micHint").textContent = "Allow the microphone, then speak"; }
    try { recognition.start(); } catch {
      stopRecognition(); notice("Microphone is starting. Please try again.／麥克風正在啟動，請稍後再試。");
    }
  }

  function beginTimer(seconds) {
    state.listening = true; let left = seconds; const boss = state.mode === "boss";
    const timer = $(boss ? "#bossTimer" : "#timer"); timer.textContent = left;
    if (!boss) { $("#micButton").classList.add("is-listening"); $("#micTitle").textContent = "LISTENING…"; $("#micHint").textContent = "Speak clearly!"; }
    clearInterval(timerId); timerId = setInterval(() => { left -= 1; timer.textContent = Math.max(0, left); if (left <= 0) { clearInterval(timerId); try { recognition.stop(); } catch { submitAttempt("", state.mode); } } }, 1000);
  }

  function handleRecognition(event, mode) {
    const alternatives = [];
    for (let i = event.resultIndex; i < event.results.length; i += 1) {
      const result = event.results[i];
      for (let j = 0; j < result.length; j += 1) alternatives.push(result[j].transcript);
    }
    recognitionCandidates.push(...alternatives);
    const target = mode === "boss" ? WORDS[state.bossIndex].word : WORDS[state.index].word;
    const match = alternatives.find(text => isMatch(text, target));
    if (match) submitAttempt(match, mode);
  }

  function handleRecognitionError(event) {
    stopRecognition();
    const denied = ["not-allowed", "audio-capture"].includes(event.error);
    if (denied) enablePractice("Microphone unavailable. Practice mode is ready.／無法使用麥克風，已切換成練習模式。");
    else notice(event.error === "no-speech" ? "No voice heard. Tap and try again!／沒有聽到聲音，再試一次！" : "Voice service is busy. Please try again.／語音服務暫時忙碌，請再試一次。");
  }

  function enablePractice(message) { state.practice = true; configurePractice(); notice(message); const input = state.mode === "boss" ? $("#bossInput") : $("#practiceInput"); setTimeout(() => input.focus(), 100); }
  function cheer(index = state.correct) { return ENCOURAGEMENT[index % ENCOURAGEMENT.length]; }
  function stopRecognition() {
    clearInterval(timerId); state.listening = false; $("#micButton").classList.remove("is-listening");
    if (recognition) { recognition.onend = null; try { recognition.abort(); } catch {} recognition = null; }
  }

  function submitAttempt(text, mode) {
    if ((!state.listening && !state.practice) || state.locked) return;
    stopRecognition();
    const index = mode === "boss" ? state.bossIndex : state.index; const target = WORDS[index].word; const correct = isMatch(text, target);
    state.attempts += 1;
    if (mode === "boss") resolveBoss(correct, text); else resolveLevel(correct, text);
  }

  function resolveLevel(correct, heard) {
    state.locked = true; const item = WORDS[state.index]; const feedback = $("#feedback");
    if (correct) {
      state.correct += 1; state.combo += 1; state.bestCombo = Math.max(state.bestCombo, state.combo); state.score += 100 + (state.combo - 1) * 25;
      const praise = cheer(state.correct - 1); feedback.textContent = `✓ ${praise[0]} ${item.success}  ${praise[1]} ${item.zh}`; feedback.className = "feedback good";
      $("#obstacle").classList.add("is-solved"); $("#runnerPuffi").classList.add("is-cast"); sound.effect("correct", .65);
      if (state.combo === 4) { $("#feverBanner").classList.add("show"); state.score += 100; }
    } else {
      state.combo = 0; state.hearts = Math.max(0, state.hearts - 1); feedback.textContent = heard ? `✕ I heard “${normalize(heard)}”. The word is “${item.word}”.` : `✕ Time's up! The word is “${item.word}”.`;
      feedback.className = "feedback bad"; $("#runnerPuffi").classList.add("is-hit"); $("#hearts").classList.add("is-hit"); sound.effect("wrong", .5);
    }
    updateHud(); setTimeout(() => { $("#runnerPuffi").classList.remove("is-cast", "is-hit"); $("#hearts").classList.remove("is-hit"); nextChallenge(); }, 1350);
  }

  function nextChallenge() {
    state.index += 1;
    if (state.index >= WORDS.length) { startBoss(); return; }
    sound.effect("fly", .32); loadChallenge(); setTimeout(() => speak(WORDS[state.index].word), 280);
  }

  function startBoss() {
    sound.stop(); state.locked = false; state.bossIndex = 0; state.mode = "boss"; app.dataset.scene = "boss"; app.dataset.weather = "windy";
    showScreen("bossScreen"); configurePractice(); loadBossWord(); speak("Final weather spell!", true);
  }

  function loadBossWord() {
    state.locked = false; const item = WORDS[state.bossIndex]; $("#bossWord").textContent = item.word; $("#bossTimer").textContent = "4";
    $("#bossFeedback").textContent = ""; $("#bossFeedback").className = "feedback"; $("#bossInput").value = ""; $("#bossInput").placeholder = item.word;
    app.dataset.weather = item.word; setTimeout(() => speak(item.word), 260);
  }

  function resolveBoss(correct, heard) {
    const feedback = $("#bossFeedback");
    if (!correct) {
      state.combo = 0; state.hearts = Math.max(0, state.hearts - 1); feedback.textContent = heard ? `Try again — say “${WORDS[state.bossIndex].word}”.` : `Time's up — say “${WORDS[state.bossIndex].word}”.`;
      feedback.className = "feedback bad"; sound.effect("wrong", .45); setTimeout(() => { state.locked = false; }, 450); return;
    }
    state.locked = true; state.correct += 1; state.combo += 1; state.bestCombo = Math.max(state.bestCombo, state.combo); state.score += 150;
    $$("#bossOrbs i")[state.bossIndex].classList.add("done"); feedback.textContent = `${cheer(state.correct - 1)[0]} Magic locked! ✦`; feedback.className = "feedback good"; sound.effect("correct", .65);
    state.bossIndex += 1;
    if (state.bossIndex >= WORDS.length) { winBoss(); } else setTimeout(loadBossWord, 700);
  }

  function winBoss() {
    $("#bossScreen").classList.add("is-winning"); sound.effect("clear", .8); state.score += 250;
    setTimeout(showResult, 1500);
  }

  function showResult() {
    markLevelOneCleared(); app.dataset.scene = "result"; app.dataset.weather = "sunny"; showScreen("resultScreen");
    const accuracy = Math.round((state.correct / Math.max(1, state.attempts)) * 100); const stars = accuracy >= 90 ? 3 : accuracy >= 65 ? 2 : 1;
    $("#stars").className = `stars ${stars === 2 ? "two" : stars === 1 ? "one" : ""}`; $("#finalScore").textContent = state.score; $("#finalCombo").textContent = `×${state.bestCombo}`; $("#finalAccuracy").textContent = `${accuracy}%`;
    $("#resultMessage").textContent = stars === 3 ? "Amazing voice magic! Grumble flew away!" : "Great escape! Practice once more for three stars.";
    $("#encouragementLine").textContent = stars === 3 ? "Puffi is proud of you! Your English power is growing!" : "Keep going, Weather Hero! You’re getting stronger!";
    buildConfetti(); speak("Amazing! Sky Island is safe!", true);
  }

  function buildConfetti() {
    const colors = ["#ffd84d", "#ff626d", "#62e4f3", "#60d28b", "#9d72ef"];
    $("#confetti").innerHTML = Array.from({ length: 42 }, (_, i) => `<i style="left:${i * 29 % 100}%;background:${colors[i % colors.length]};animation-delay:-${i % 8 * .3}s;--d:${(i % 2 ? 1 : -1) * (25 + i % 5 * 12)}px"></i>`).join("");
  }

  function toggleHints() { state.hints = !state.hints; document.body.classList.toggle("hide-zh", !state.hints); $("#hintButton").setAttribute("aria-pressed", String(state.hints)); sound.effect("tap", .25); }
  function toggleSound() { state.sound = !state.sound; sound.toggle(state.sound); $("#soundButton").setAttribute("aria-pressed", String(!state.sound)); $("#soundButton b").textContent = state.sound ? "♫" : "×"; if (state.sound) sound.effect("tap", .3); else if ("speechSynthesis" in window) speechSynthesis.cancel(); }

  $("#level1Button").addEventListener("click", beginLevelOne);
  $$(".level-node.is-locked").forEach(node => node.addEventListener("click", () => {
    sound.effect("tap", .25);
    notice(`Level ${node.dataset.level}: ${node.dataset.title} — ${node.dataset.words}. Coming soon!／此關卡正在製作中。`, 5200);
  }));
  $("#mapButton").addEventListener("click", showMap);
  $("#mapReturnButton").addEventListener("click", showMap);
  $("#nextIntroButton").addEventListener("click", advanceIntro);
  $("#skipButton").addEventListener("click", startLevel);
  $("#hintButton").addEventListener("click", toggleHints);
  $("#soundButton").addEventListener("click", toggleSound);
  $("#listenButton").addEventListener("click", () => { sound.effect("tap", .25); speak(WORDS[state.index].word); });
  $("#micButton").addEventListener("click", () => { sound.effect("tap", .25); startRecognition("level"); });
  $("#bossMicButton").addEventListener("click", () => { sound.effect("tap", .25); startRecognition("boss"); });
  $("#practiceForm").addEventListener("submit", event => { event.preventDefault(); if ($("#practiceInput").value.trim()) { state.listening = true; submitAttempt($("#practiceInput").value, "level"); } });
  $("#bossPracticeForm").addEventListener("submit", event => { event.preventDefault(); if ($("#bossInput").value.trim()) { state.listening = true; submitAttempt($("#bossInput").value, "boss"); } });
  $("#replayButton").addEventListener("click", () => { $("#bossScreen").classList.remove("is-winning"); $$("#bossOrbs i").forEach(i => i.classList.remove("done")); $("#feverBanner").classList.remove("show"); sound.effect("tap", .3); startLevel(); });
  document.addEventListener("keydown", event => { if (event.code === "Space" && !state.practice) { if ($("#gameScreen").classList.contains("is-active")) { event.preventDefault(); startRecognition("level"); } else if ($("#bossScreen").classList.contains("is-active")) { event.preventDefault(); startRecognition("boss"); } } });

  renderIntro(); hydrateMapProgress(); configurePractice(); $("#hintButton").setAttribute("aria-pressed", "true");
})();
