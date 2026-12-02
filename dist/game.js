(() => {
  "use strict";
  const LEVELS = window.PuffiLevels;
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const { normalize, isMatch, bestHeard, detectPlatform, shouldAutoRetry, shouldEvaluateRecognition } = window.PuffiSpeech;
  const platform = detectPlatform({ userAgent: navigator.userAgent, platform: navigator.platform, maxTouchPoints: navigator.maxTouchPoints, standalone: navigator.standalone });
  const $ = q => document.querySelector(q), $$ = q => [...document.querySelectorAll(q)];
  const app = $("#app"), screens = $$(".screen");
  const PRAISE = [["Great speaking!", "說得真棒！"], ["Super clear!", "發音很清楚！"], ["Voice magic activated!", "聲音魔法啟動！"], ["Awesome pronunciation!", "發音太厲害了！"], ["You’ve got it!", "你成功了！"]];
  const PATHS = { rainy: "sound/weather-rain.mp3", sunny: "sound/weather-sunny.mp3", windy: "sound/weather-windy.mp3", cloudy: "sound/weather-cloudy.mp3", fly: "sound/puffi-fly.mp3", tap: "sound/ui-tap.mp3", correct: "sound/answer-correct.mp3", wrong: "sound/answer-wrong.mp3", clear: "sound/level-clear.mp3" };
  let level = LEVELS[0], introIndex = 0, introStarted = false, recognition = null, candidates = [], timerId, retryTimer, noticeId, serviceFailures = 0, abortedRetries = 0, recognitionStarted = false;
  let state = freshState();

  function freshState() {
    const keyboardTestMode = new URLSearchParams(location.search).get("practice") === "1";
    return { index: 0, bossIndex: 0, hearts: 3, combo: 0, bestCombo: 0, score: 0, correct: 0, attempts: 0, listening: false, mode: "level", practice: keyboardTestMode, sound: true, hints: true, locked: false };
  }
  function makeSound() {
    const blocked = Boolean(platform.isIOS && SpeechRecognition), ambience = blocked ? null : new Audio(), effects = new Set(); let enabled = true;
    const play = audio => { if (blocked) return; const p = audio.play(); if (p) p.catch(() => {}); };
    const effect = (name, volume = .55) => { if (blocked || !enabled || !PATHS[name]) return; const audio = new Audio(PATHS[name]); audio.volume = volume; effects.add(audio); audio.addEventListener("ended", () => effects.delete(audio), { once: true }); play(audio); };
    const stop = () => { if (blocked) return; ambience.pause(); ambience.currentTime = 0; effects.forEach(a => a.pause()); effects.clear(); };
    const weather = name => { if (blocked) return; stop(); if (!enabled || !PATHS[name]) return; ambience.src = PATHS[name]; ambience.volume = name === "sunny" ? .16 : .22; ambience.loop = name !== "windy"; play(ambience); };
    const toggle = value => { enabled = value; if (!enabled) stop(); };
    const duck = () => { if (!blocked && !ambience.paused) { ambience.volume = .05; setTimeout(() => { if (!ambience.paused) ambience.volume = .2; }, 900); } };
    return { effect, stop, weather, toggle, duck, prepareVoice: stop };
  }
  const sound = makeSound();
  const words = () => level.words;
  const bossWords = () => level.bossWords || level.words;
  const key = id => `puffi-level-${id}-cleared`;
  const cleared = id => { try { return localStorage.getItem(key(id)) === "true"; } catch { return false; } };
  const unlocked = id => id === 1 || cleared(id - 1) || new URLSearchParams(location.search).get("unlock") === "all";
  const showScreen = id => screens.forEach(screen => screen.classList.toggle("is-active", screen.id === id));
  function notice(message, duration = 4200) { clearTimeout(noticeId); $("#notice").textContent = message; $("#notice").hidden = false; noticeId = setTimeout(() => { $("#notice").hidden = true; }, duration); }
  function speak(text, childlike = false) {
    if (!state.sound || !("speechSynthesis" in window)) return;
    sound.duck(); speechSynthesis.cancel(); const voice = new SpeechSynthesisUtterance(text);
    voice.lang = "en-US"; voice.rate = childlike ? 1.03 : .78; voice.pitch = childlike ? 1.38 : 1.08; speechSynthesis.speak(voice);
  }
  function hydrateMap() {
    LEVELS.forEach(item => {
      const node = $(`#level${item.id}Button`), done = cleared(item.id), open = unlocked(item.id);
      node.classList.toggle("is-cleared", done); node.classList.toggle("is-open", open); node.classList.toggle("is-locked", !open);
      node.querySelector(".node-status").textContent = done ? "CLEARED" : open ? "PLAY!" : "LOCKED";
      node.setAttribute("aria-label", `Level ${item.id}, ${item.title}, ${done ? "cleared" : open ? "open" : "locked"}`);
    });
  }
  function showMap() { stopRecognition(); sound.stop(); app.dataset.scene = "map"; app.dataset.weather = "sunny"; showScreen("mapScreen"); hydrateMap(); }
  function beginLevel(id) {
    const selected = LEVELS.find(item => item.id === Number(id));
    if (!selected || !unlocked(selected.id)) { const needed = Math.max(1, Number(id) - 1); notice(`Clear Level ${needed} first!／請先完成第 ${needed} 關！`); return; }
    level = selected; app.dataset.level = selected.id; app.dataset.theme = selected.theme;
    $("#activeLevelLabel").textContent = `LEVEL ${selected.id} · ${selected.title.toUpperCase()}`;
    $("#introLevelTag").textContent = `LEVEL ${selected.id} · VOICE MAGIC ADVENTURE`;
    $("#introTitle").innerHTML = selected.id === 5 ? "Save <em>Weather World!</em>" : `Enter <em>${selected.title}!</em>`;
    $("#practiceForm label").innerHTML = selected.id === 6 ? 'TYPE THE SENTENCE <span class="zh">輸入句子</span>' : 'TYPE THE WORD <span class="zh">輸入單字</span>';
    introIndex = 0; introStarted = false; renderIntro(); app.dataset.scene = "intro"; app.dataset.weather = selected.words[0].weather; showScreen("introScreen"); sound.effect("fly", .26);
  }
  function renderIntro() {
    const line = level.intro[introIndex]; $("#introEnglish").textContent = line[0]; $("#introChinese").textContent = line[1];
    $$(".dialogue-dots i").forEach((dot, i) => dot.classList.toggle("active", i === introIndex));
    $("#nextIntroButton b").textContent = !introStarted ? "HEAR NUBI" : introIndex === 3 ? "LET’S FLY!" : "NEXT";
    $("#nextIntroButton .zh").textContent = !introStarted ? "聽 Nubi 說" : introIndex === 3 ? "一起出發" : "下一句";
  }
  function advanceIntro() {
    sound.effect("tap", .3);
    if (!introStarted) { introStarted = true; renderIntro(); speak(level.intro[0][0], true); return; }
    if (introIndex === 3) { startLevel(); return; }
    introIndex += 1; renderIntro(); speak(level.intro[introIndex][0], true);
  }
  function startLevel() {
    stopRecognition(); const soundOn = state.sound, hints = state.hints; state = freshState(); state.sound = soundOn; state.hints = hints;
    $("#bossScreen").classList.remove("is-winning"); $("#feverBanner").classList.remove("show"); $("#resultScreen").classList.remove("final-victory");
    app.dataset.scene = "run"; showScreen("gameScreen"); sound.effect("fly", .4); loadChallenge(); setTimeout(() => speak(words()[0].word), 500);
  }
  function loadChallenge() {
    state.locked = false; const item = words()[state.index], path = words().length === 1 ? 100 : 10 + state.index * (86 / (words().length - 1));
    app.dataset.weather = item.weather; $("#stageLabel").textContent = item.stage; $("#distanceLabel").textContent = `${state.index + 1} / ${words().length}`;
    $("#targetWord").textContent = item.word; $("#sceneIcon").textContent = item.icon; $("#phonetic").textContent = item.phonetic;
    $("#spellCard").classList.toggle("long-phrase", item.word.length > 15);
    $("#timer").textContent = item.seconds; $("#micTitle").textContent = "TAP TO SPEAK"; $("#micHint").textContent = `You have ${item.seconds} seconds`;
    $("#feedback").textContent = ""; $("#feedback").className = "feedback"; $("#obstacle").className = `obstacle ${item.obstacle}`;
    $("#journeyBar").style.width = `${path}%`; $("#mapPuffi").style.left = `${path}%`; $("#practiceInput").value = ""; $("#practiceInput").placeholder = item.word;
    updateHud(); configurePractice(); sound.weather(item.weather);
  }
  function configurePractice() {
    $("#practiceForm").hidden = !state.practice; $("#micButton").hidden = state.practice;
    $("#bossPracticeForm").hidden = !state.practice; $("#bossMicButton").hidden = state.practice;
  }
  function updateHud() {
    $("#hearts").textContent = Array.from({ length: 3 }, (_, i) => i < state.hearts ? "♥" : "♡").join(" ");
    $("#hearts").setAttribute("aria-label", `${state.hearts} hearts`); $("#comboValue").textContent = `×${state.combo}`;
    $("#dangerBar").style.width = `${Math.min(94, 28 + (3 - state.hearts) * 24)}%`; $("#grumble").style.left = `${-1 + (3 - state.hearts) * 5}%`;
  }
  function startRecognition(mode, automaticRetry = false) {
    if (state.listening || state.locked) return;
    if (!SpeechRecognition) { notice("Use Safari on iPhone or iPad, or Chrome on Android or PC.／iPhone、iPad 請用 Safari；Android 或電腦請用 Chrome。", 6500); return; }
    if (platform.unsupportedIOSContext) { notice("Open this page directly in Safari to use the microphone.／請直接用 iPhone 或 iPad 的 Safari 開啟本頁。", 6500); return; }
    sound.prepareVoice(); if ("speechSynthesis" in window) speechSynthesis.cancel(); state.mode = mode; state.listening = true; candidates = []; recognitionStarted = false;
    if (!automaticRetry) abortedRetries = 0;
    if (mode !== "boss") { $("#micButton").classList.add("is-listening"); $("#micTitle").textContent = automaticRetry ? "RECONNECTING…" : "STARTING…"; $("#micHint").textContent = "Get ready, then speak when it says LISTENING"; }
    else $("#bossMicButton b").textContent = automaticRetry ? "RECONNECTING…" : "STARTING…";
    clearTimeout(retryTimer); retryTimer = setTimeout(() => launchRecognition(mode), platform.isIOS ? 280 : 120);
  }
  function launchRecognition(mode) {
    if (!state.listening || state.locked) return;
    recognition = new SpeechRecognition(); recognition.lang = "en-US"; recognition.interimResults = true; recognition.continuous = false; recognition.maxAlternatives = 5;
    recognition.onstart = () => { recognitionStarted = true; beginTimer((mode === "boss" ? bossWords()[state.bossIndex] : words()[state.index]).seconds); };
    recognition.onresult = event => { abortedRetries = 0; handleRecognition(event, mode); }; recognition.onerror = event => handleRecognitionError(event, mode);
    recognition.onend = () => { if (!state.listening) return; if (!recognitionStarted) { handleRecognitionError({ error: "aborted" }, mode); return; } submitAttempt(bestHeard(candidates), mode); };
    try { recognition.start(); } catch { handleRecognitionError({ error: "aborted" }, mode); }
  }
  function beginTimer(seconds) {
    state.listening = true; let left = seconds, boss = state.mode === "boss", timer = $(boss ? "#bossTimer" : "#timer"); timer.textContent = left;
    if (!boss) { $("#micButton").classList.add("is-listening"); $("#micTitle").textContent = "LISTENING…"; $("#micHint").textContent = "Speak clearly!"; }
    else $("#bossMicButton b").textContent = "LISTENING…";
    clearInterval(timerId); timerId = setInterval(() => { left -= 1; timer.textContent = Math.max(0, left); if (left <= 0) { clearInterval(timerId); try { recognition.stop(); } catch { submitAttempt("", state.mode); } } }, 1000);
  }
  function handleRecognition(event, mode) {
    const alternatives = [], primaryParts = []; let allFinal = true;
    for (let i = 0; i < event.results.length; i += 1) {
      const result = event.results[i]; primaryParts.push(result[0].transcript); if (!result.isFinal) allFinal = false;
      if (i >= event.resultIndex) for (let j = 0; j < result.length; j += 1) alternatives.push(result[j].transcript);
    }
    const cumulative = primaryParts.join(" ").trim(); candidates.push(...alternatives, cumulative);
    const target = mode === "boss" ? bossWords()[state.bossIndex].word : words()[state.index].word;
    if (!shouldEvaluateRecognition(target, allFinal)) return;
    const match = [cumulative, ...alternatives].find(text => isMatch(text, target)); if (match) { serviceFailures = 0; submitAttempt(match, mode); }
  }
  function handleRecognitionError(event, mode = state.mode) {
    const error = event.error || "unknown"; stopRecognition(true);
    if (error === "no-speech") notice("No voice heard. Wait for LISTENING, then speak.／沒有聽到聲音；看到 LISTENING 後再念。");
    else if (shouldAutoRetry(error, abortedRetries)) { abortedRetries += 1; notice("Microphone was interrupted. Reconnecting once…／麥克風剛被中斷，正在自動重新連線一次…", 3000); retryTimer = setTimeout(() => startRecognition(mode, true), 650); }
    else if (error === "aborted") notice("The microphone was interrupted again. Wait a moment, then tap once.／麥克風再次被中斷，請稍候一下再按一次。", 5500);
    else if (["not-allowed", "audio-capture"].includes(error)) notice("Allow microphone access in Safari Settings, reload, then tap the microphone again.／請在 Safari 設定允許麥克風，重新整理後再按麥克風。", 6500);
    else if (["service-not-allowed", "language-not-supported"].includes(error)) notice("Apple mobile voice play needs Safari with Siri enabled.／iPhone、iPad 請使用 Safari，並開啟 Siri。", 6500);
    else if (error === "network") { serviceFailures += 1; notice(serviceFailures >= 2 ? "Voice service is still busy. Check Wi-Fi and Siri, then tap the microphone to retry.／語音服務仍忙碌，請檢查網路與 Siri，再按麥克風重試。" : "Voice service could not connect. Wait, then tap the microphone once more.／語音服務連線失敗，請稍候再按麥克風重試。", 6500); }
    else notice(`Voice recognition stopped (${error}). Tap the microphone to retry.／語音辨識暫停，請再按麥克風重試。`, 6500);
  }
  function stopRecognition(cancel = false) {
    clearInterval(timerId); clearTimeout(retryTimer); state.listening = false; recognitionStarted = false; $("#micButton").classList.remove("is-listening");
    $("#micTitle").textContent = "TAP TO SPEAK"; $("#micHint").textContent = "Tap once, then wait for LISTENING"; $("#bossMicButton b").textContent = "TAP TO CAST";
    if (recognition) { recognition.onend = null; recognition.onerror = null; try { cancel ? recognition.abort() : recognition.stop(); } catch {} recognition = null; }
  }
  function submitAttempt(text, mode) {
    if ((!state.listening && !state.practice) || state.locked) return;
    stopRecognition(); const index = mode === "boss" ? state.bossIndex : state.index; state.attempts += 1;
    const target = mode === "boss" ? bossWords()[index].word : words()[index].word;
    if (mode === "boss") resolveBoss(isMatch(text, target), text); else resolveLevel(isMatch(text, target), text);
  }
  function resolveLevel(correct, heard) {
    state.locked = true; const item = words()[state.index], feedback = $("#feedback");
    if (correct) {
      state.correct += 1; state.combo += 1; state.bestCombo = Math.max(state.bestCombo, state.combo); state.score += 100 + (state.combo - 1) * 25;
      const praise = PRAISE[(state.correct - 1) % PRAISE.length]; feedback.textContent = `✓ ${praise[0]} ${item.success}  ${praise[1]} ${item.zh}`; feedback.className = "feedback good";
      $("#obstacle").classList.add("is-solved"); $("#runnerPuffi").classList.add("is-cast"); sound.effect("correct", .65);
      if (state.combo >= 4) { $("#feverBanner").classList.add("show"); state.score += 100; }
    } else {
      state.combo = 0; state.hearts = Math.max(0, state.hearts - 1); feedback.textContent = heard ? `✕ I heard “${normalize(heard)}”. Say “${item.word}”.` : `✕ Time's up! Say “${item.word}”.`;
      feedback.className = "feedback bad"; $("#runnerPuffi").classList.add("is-hit"); $("#hearts").classList.add("is-hit"); sound.effect("wrong", .5);
    }
    updateHud(); setTimeout(() => { $("#runnerPuffi").classList.remove("is-cast", "is-hit"); $("#hearts").classList.remove("is-hit"); nextChallenge(); }, 1350);
  }
  function nextChallenge() { state.index += 1; if (state.index >= words().length) { startBoss(); return; } sound.effect("fly", .32); loadChallenge(); setTimeout(() => speak(words()[state.index].word), 280); }
  function startBoss() {
    sound.stop(); state.locked = false; state.bossIndex = 0; state.mode = "boss"; app.dataset.scene = "boss"; app.dataset.weather = words()[0].weather;
    $("#bossEnemy").className = `boss-enemy ${level.bossClass}`; $("#bossTitle").textContent = level.bossTitle || `Stop ${level.boss}!`;
    $(".boss-tag").textContent = level.id === 6 ? "ON AIR · AUDIENCE ENERGY" : "FINAL WEATHER SPELL";
    $("#bossInstruction").textContent = level.bossInstruction || `Say all ${bossWords().length} words before ${level.boss} strikes.`;
    $("#bossInstructionZh").textContent = level.id === 6 ? "完成五段直播天氣播報，讓觀眾能量全滿！" : `依序念出 ${bossWords().length} 個單字，完成最後的聲音魔法！`;
    $("#bossOrbs").innerHTML = bossWords().map(item => `<i title="${item.word}">${item.icon}</i>`).join("");
    showScreen("bossScreen"); configurePractice(); loadBossWord(); speak(level.id === 6 ? "We are live! Give your weather report!" : `Final spell! Stop ${level.boss}!`, true);
  }
  function loadBossWord() {
    state.locked = false; const item = bossWords()[state.bossIndex]; $("#bossWord").textContent = item.word; $("#bossTimer").textContent = item.seconds;
    $(".boss-card").classList.toggle("long-phrase", item.word.length > 15);
    $("#bossFeedback").textContent = ""; $("#bossFeedback").className = "feedback"; $("#bossInput").value = ""; $("#bossInput").placeholder = item.word; app.dataset.weather = item.weather; setTimeout(() => speak(item.word), 260);
  }
  function resolveBoss(correct, heard) {
    const feedback = $("#bossFeedback");
    if (!correct) { state.combo = 0; state.hearts = Math.max(0, state.hearts - 1); feedback.textContent = heard ? `Try again — say “${bossWords()[state.bossIndex].word}”.` : `Time's up — say “${bossWords()[state.bossIndex].word}”.`; feedback.className = "feedback bad"; sound.effect("wrong", .45); setTimeout(() => { state.locked = false; }, 450); return; }
    state.locked = true; state.correct += 1; state.combo += 1; state.bestCombo = Math.max(state.bestCombo, state.combo); state.score += 150;
    $$("#bossOrbs i")[state.bossIndex].classList.add("done"); feedback.textContent = `${PRAISE[(state.correct - 1) % PRAISE.length][0]} Magic locked! ✦`; feedback.className = "feedback good"; sound.effect("correct", .65);
    state.bossIndex += 1; if (state.bossIndex >= bossWords().length) { $("#bossScreen").classList.add("is-winning"); sound.effect("clear", .8); state.score += 250; setTimeout(showResult, 1500); } else setTimeout(loadBossWord, 700);
  }
  function showResult() {
    try { localStorage.setItem(key(level.id), "true"); } catch {} hydrateMap(); app.dataset.scene = "result"; app.dataset.weather = "sunny"; showScreen("resultScreen");
    const accuracy = Math.round(state.correct / Math.max(1, state.attempts) * 100), stars = accuracy >= 90 ? 3 : accuracy >= 65 ? 2 : 1, final = level.id === LEVELS.length;
    $("#stars").className = `stars ${stars === 2 ? "two" : stars === 1 ? "one" : ""}`; $("#finalScore").textContent = state.score; $("#finalCombo").textContent = `×${state.bestCombo}`; $("#finalAccuracy").textContent = `${accuracy}%`;
    $("#resultLevelTag").textContent = final ? `ALL ${LEVELS.length} LEVELS COMPLETE` : `LEVEL ${level.id} COMPLETE`; $("#resultTitle").textContent = level.safeTitle; $("#resultZh").textContent = level.resultZh;
    $("#resultMessage").textContent = final ? "Your live English weather report was a huge success!" : stars === 3 ? `${level.boss} flew away! The next island is unlocked.` : "Great work! The next island is unlocked—practice again for three stars.";
    $("#encouragementLine").textContent = final ? "Nubi transformed! You are both Weather World Guardians!" : "Keep going, Weather Hero—your English power is growing!";
    $("#resultScreen").classList.toggle("final-victory", final); $("#resultPuffi").alt = final ? "Nubi transformed into a Weather Guardian" : "Nubi celebrating";
    buildConfetti(); speak(final ? "Amazing! We saved Weather World together!" : `Amazing! ${level.title} is safe!`, true);
  }
  function buildConfetti() { const colors = ["#ffd84d", "#ff626d", "#62e4f3", "#60d28b", "#9d72ef"]; $("#confetti").innerHTML = Array.from({ length: 42 }, (_, i) => `<i style="left:${i * 29 % 100}%;background:${colors[i % colors.length]};animation-delay:-${i % 8 * .3}s;--d:${(i % 2 ? 1 : -1) * (25 + i % 5 * 12)}px"></i>`).join(""); }

  $$(".level-node").forEach(node => node.addEventListener("click", () => beginLevel(node.dataset.level)));
  $("#mapButton").addEventListener("click", showMap); $("#mapReturnButton").addEventListener("click", showMap); $("#nextIntroButton").addEventListener("click", advanceIntro); $("#skipButton").addEventListener("click", startLevel);
  $("#hintButton").addEventListener("click", () => { state.hints = !state.hints; document.body.classList.toggle("hide-zh", !state.hints); $("#hintButton").setAttribute("aria-pressed", state.hints); sound.effect("tap", .25); });
  $("#soundButton").addEventListener("click", () => { state.sound = !state.sound; sound.toggle(state.sound); $("#soundButton b").textContent = state.sound ? "♫" : "×"; if (state.sound) sound.effect("tap", .3); else if ("speechSynthesis" in window) speechSynthesis.cancel(); });
  $("#listenButton").addEventListener("click", () => speak(words()[state.index].word)); $("#micButton").addEventListener("click", () => startRecognition("level")); $("#bossMicButton").addEventListener("click", () => startRecognition("boss"));
  $("#practiceForm").addEventListener("submit", event => { event.preventDefault(); if ($("#practiceInput").value.trim()) { state.listening = true; submitAttempt($("#practiceInput").value, "level"); } });
  $("#bossPracticeForm").addEventListener("submit", event => { event.preventDefault(); if ($("#bossInput").value.trim()) { state.listening = true; submitAttempt($("#bossInput").value, "boss"); } });
  $("#replayButton").addEventListener("click", () => startLevel());
  document.addEventListener("keydown", event => { if (event.code === "Space" && !state.practice) { if ($("#gameScreen").classList.contains("is-active")) { event.preventDefault(); startRecognition("level"); } else if ($("#bossScreen").classList.contains("is-active")) { event.preventDefault(); startRecognition("boss"); } } });
  renderIntro(); hydrateMap(); configurePractice(); $("#hintButton").setAttribute("aria-pressed", "true");
})();
