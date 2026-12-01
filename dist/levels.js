(function (root, factory) {
  "use strict";
  const levels = factory();
  if (typeof module === "object" && module.exports) module.exports = levels;
  if (root) root.PuffiLevels = levels;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const word = (name, icon, phonetic, stage, obstacle, weather, success, zh, seconds = 5) => ({
    word: name, icon, phonetic, stage, obstacle, weather, success, zh, seconds
  });

  return [
    {
      id: 1, title: "Sky Island Escape", boss: "Grumble", bossClass: "boss-grumble", theme: "sky",
      safeTitle: "Sky Island is safe!", resultZh: "天空島得救了！你的聲音魔法太厲害了！",
      intro: [
        ["Hi! I’m Puffi, a little weather cloud!", "嗨！我是 Puffi，一朵天氣小雲！"],
        ["Oh no! Grumble is coming!", "糟糕！Grumble 追來了！"],
        ["Say the weather words and use your voice magic!", "念出天氣單字，使用聲音魔法吧！"],
        ["Ready? Let’s fly!", "準備好了嗎？一起出發！"]
      ],
      words: [
        word("rainy", "🌧️", "RAY-nee", "RAIN GARDEN", "rainy-obstacle", "rainy", "The rain grows a vine bridge!", "雨水讓藤蔓長成橋了！"),
        word("sunny", "☀️", "SUH-nee", "SHADOW CAVE", "sunny-obstacle", "sunny", "Sunlight reveals the hidden path!", "陽光照出了隱藏道路！"),
        word("windy", "💨", "WIN-dee", "WINDMILL GATE", "windy-obstacle", "windy", "The wind spins the gate open!", "風把機關轉開了！"),
        word("cloudy", "☁️", "KLOW-dee", "HEAT VALLEY", "cloudy-obstacle", "cloudy", "Clouds make a cool, safe bridge!", "雲朵變成涼爽的安全橋！")
      ]
    },
    {
      id: 2, title: "Temperature Canyon", boss: "Thermo Twins", bossClass: "boss-thermo", theme: "temperature",
      safeTitle: "Temperature Canyon is balanced!", resultZh: "溫度峽谷恢復平衡了！你能分辨冷熱變化！",
      intro: [
        ["Welcome to Temperature Canyon!", "歡迎來到溫度峽谷！"],
        ["The Thermo Twins mixed up hot and cold!", "Thermo Twins 把冷熱都弄亂了！"],
        ["Say each temperature word to calm the canyon.", "念出每個溫度單字，讓峽谷平靜下來。"],
        ["Keep cool, Weather Hero!", "保持冷靜，天氣小英雄！"]
      ],
      words: [
        word("hot", "🔥", "HOT", "LAVA BRIDGE", "sunny-obstacle", "sunny", "The hot crystal lights the way!", "炙熱水晶照亮道路！"),
        word("warm", "🌤️", "WORM", "SUNSTONE PASS", "rainy-obstacle", "sunny", "Warm air lifts Puffi higher!", "溫暖空氣把 Puffi 托高了！"),
        word("cool", "🍃", "KOOL", "BREEZE TUNNEL", "windy-obstacle", "windy", "A cool breeze opens the tunnel!", "涼風吹開了隧道！"),
        word("cold", "🧊", "KOHLD", "ICE GATE", "cloudy-obstacle", "cloudy", "The cold spell freezes a safe path!", "寒冷魔法凍出安全道路！")
      ]
    },
    {
      id: 3, title: "Thunder Mountain", boss: "Thunderfang", bossClass: "boss-thunderfang", theme: "storm",
      safeTitle: "Thunder Mountain is calm!", resultZh: "雷霆山恢復平靜了！你征服了暴風魔法！",
      intro: [
        ["Thunder Mountain is shaking!", "雷霆山正在震動！"],
        ["Thunderfang controls the wild weather.", "Thunderfang 控制著猛烈天氣。"],
        ["Use the storm words to climb to the peak!", "用暴風天氣單字一路登上山頂！"],
        ["Be brave. I’ll fly beside you!", "勇敢一點，我會陪你一起飛！"]
      ],
      words: [
        word("stormy", "⛈️", "STOR-mee", "STORM CLIFF", "rainy-obstacle", "rainy", "The storm power charges your shield!", "暴風能量充滿了護盾！"),
        word("foggy", "🌫️", "FOG-ee", "MIST MAZE", "cloudy-obstacle", "cloudy", "The fog parts to reveal the trail!", "濃霧散開，露出小徑！"),
        word("snowy", "🌨️", "SNOH-ee", "SNOWY RIDGE", "cloudy-obstacle", "cloudy", "Snowflakes build a sparkling stair!", "雪花搭成閃亮階梯！"),
        word("thunder", "🌩️", "THUN-der", "THUNDER DRUM", "windy-obstacle", "windy", "The thunder drum powers the lift!", "雷鼓啟動了升降台！", 6),
        word("lightning", "⚡", "LITE-ning", "LIGHTNING PEAK", "sunny-obstacle", "sunny", "Lightning unlocks the mountain crown!", "閃電解開了山頂封印！", 6)
      ]
    },
    {
      id: 4, title: "Gear Factory", boss: "Gearzilla", bossClass: "boss-gear", theme: "gear",
      safeTitle: "The Weather Gear is ready!", resultZh: "天氣裝備工廠重新運轉了！你準備好面對各種天氣！",
      intro: [
        ["Gearzilla locked all the weather gear!", "Gearzilla 鎖住了所有天氣裝備！"],
        ["We need the right gear for every forecast.", "每種天氣都需要正確裝備。"],
        ["Say each item to power up the factory!", "念出每件物品，讓工廠重新啟動！"],
        ["Suit up, Weather Hero!", "穿戴整齊，天氣小英雄！"]
      ],
      words: [
        word("umbrella", "☂️", "um-BREL-uh", "UMBRELLA LIFT", "rainy-obstacle", "rainy", "The umbrella lift carries Puffi up!", "雨傘升降台把 Puffi 送上去了！", 6),
        word("raincoat", "🧥", "RAYN-koht", "RAINCOAT BELT", "rainy-obstacle", "rainy", "The raincoat blocks the giant splash!", "雨衣擋住了巨大水花！", 6),
        word("jacket", "🧥", "JAK-it", "JACKET PRESS", "windy-obstacle", "windy", "The jacket press stamps a magic badge!", "外套機壓出魔法徽章！"),
        word("shoes", "👟", "SHOOZ", "SHOE TRACK", "sunny-obstacle", "sunny", "The shoes race across the moving track!", "鞋子衝過移動跑道！"),
        word("sunglasses", "🕶️", "SUN-glass-iz", "SUNBEAM LAB", "sunny-obstacle", "sunny", "Sunglasses reflect the sunbeam lock!", "太陽眼鏡反射陽光，打開機關！", 7),
        word("scarf", "🧣", "SKARF", "SCARF FAN", "windy-obstacle", "windy", "The scarf catches the wind like a sail!", "圍巾像船帆一樣接住風！"),
        word("gloves", "🧤", "GLUVZ", "FROST SWITCH", "cloudy-obstacle", "cloudy", "The gloves turn the frozen switch!", "手套轉動了冰凍開關！")
      ]
    },
    {
      id: 5, title: "Weather Station", boss: "Forecast Phantom", bossClass: "boss-phantom", theme: "station",
      safeTitle: "Weather Station is restored!", resultZh: "天氣觀測站恢復運作了！最後的主播挑戰已解鎖！",
      intro: [
        ["This is it—the Weather Station!", "最後一站——天氣觀測站！"],
        ["The Forecast Phantom scrambled every report.", "Forecast Phantom 打亂了所有天氣報告。"],
        ["Use your strongest English voice magic!", "使出你最強的英語聲音魔法！"],
        ["Let’s save Weather World together!", "一起拯救天氣世界吧！"]
      ],
      words: [
        word("weather", "🌦️", "WETH-er", "WEATHER RADAR", "rainy-obstacle", "rainy", "The weather radar wakes up!", "天氣雷達啟動了！"),
        word("forecast", "📡", "FOR-kast", "FORECAST TOWER", "windy-obstacle", "windy", "The forecast signal reaches every island!", "天氣預報訊號傳到每座島嶼！", 6),
        word("temperature", "🌡️", "TEM-pruh-cher", "THERMOMETER CORE", "sunny-obstacle", "sunny", "The temperature core is stable!", "溫度核心穩定了！", 7),
        word("degree", "°", "dih-GREE", "DEGREE DIAL", "cloudy-obstacle", "cloudy", "The degree dial clicks into place!", "度數轉盤回到正確位置！", 6),
        word("Celsius", "℃", "SEL-see-us", "CELSIUS BEACON", "sunny-obstacle", "sunny", "The Celsius beacon shines across the world!", "攝氏信標照亮整個天氣世界！", 7)
      ]
    },
    {
      id: 6, title: "Weather Reporter Studio", boss: "Live Broadcast", bossClass: "guardian-puffi", theme: "studio",
      bossTitle: "Go Live with Puffi!",
      bossInstruction: "Deliver the five-part weather report before the ON AIR timer ends.",
      safeTitle: "You’re a Weather Reporter!", resultZh: "直播成功！Puffi 已變身為天氣守護勇士，你也成為英語天氣主播！",
      intro: [
        ["Welcome to the Weather Reporter Studio!", "歡迎來到天氣主播攝影棚！"],
        ["Now we’ll turn your weather words into sentences.", "現在要把學過的天氣單字變成完整句子。"],
        ["Listen, speak, and fill the audience energy meter!", "仔細聽、勇敢說，讓觀眾能量條充滿！"],
        ["Ready, Weather Reporter? You’re on air!", "準備好了嗎，天氣主播？即將直播！"]
      ],
      words: [
        word("How’s the weather?", "🎤", "HOWZ the WETH-er?", "WEATHER QUESTION", "windy-obstacle", "windy", "The studio microphone is live!", "攝影棚麥克風已開啟！", 9),
        word("It’s rainy.", "🌧️", "its RAY-nee", "WEATHER ANSWER", "rainy-obstacle", "rainy", "Rain appears on the weather screen!", "天氣螢幕出現下雨畫面！", 8),
        word("Is it cold?", "🧊", "iz it KOHLD?", "TEMPERATURE QUESTION", "cloudy-obstacle", "cloudy", "The temperature camera zooms in!", "溫度攝影機拉近畫面！", 8),
        word("No, it isn’t.", "🙅", "NO, it IZ-unt", "TEMPERATURE ANSWER", "windy-obstacle", "windy", "Correct—the cold alarm turns off!", "答對了，寒冷警報解除！", 9),
        word("It’s twenty-five degrees Celsius.", "🌡️", "its TWEN-tee-five dih-GREEZ SEL-see-us", "TEMPERATURE REPORT", "sunny-obstacle", "sunny", "The temperature graphic lights up!", "溫度圖卡亮起來了！", 12),
        word("It’s warm.", "🌤️", "its WORM", "TEMPERATURE SUMMARY", "sunny-obstacle", "sunny", "Warm sunshine fills the studio!", "溫暖陽光照進攝影棚！", 8),
        word("Take an umbrella.", "☂️", "TAYK an um-BREL-uh", "GEAR ADVICE", "rainy-obstacle", "rainy", "The umbrella tip appears on screen!", "螢幕顯示攜帶雨傘的提醒！", 10),
        word("Wear your raincoat.", "🧥", "WAIR your RAYN-koht", "GEAR ADVICE", "rainy-obstacle", "rainy", "The raincoat graphic is ready!", "雨衣圖卡準備好了！", 10),
        word("Today is cloudy and cool.", "🌥️", "tuh-DAY iz KLOW-dee and KOOL", "COMBINED FORECAST", "cloudy-obstacle", "cloudy", "Two weather signals connect!", "兩個天氣訊號連線成功！", 11),
        word("Wear a jacket and a scarf.", "🧣", "WAIR a JAK-it and a SKARF", "CLOTHING ADVICE", "windy-obstacle", "windy", "The outfit board is complete!", "穿搭建議圖板完成！", 11)
      ],
      bossWords: [
        word("Good morning!", "🌅", "GOOD MOR-ning", "LIVE REPORT 1", "sunny-obstacle", "sunny", "The broadcast begins!", "直播開始！", 8),
        word("How’s the weather?", "🎤", "HOWZ the WETH-er?", "LIVE REPORT 2", "windy-obstacle", "windy", "Ask the audience clearly!", "清楚地向觀眾提問！", 9),
        word("It’s rainy and cool.", "🌧️", "its RAY-nee and KOOL", "LIVE REPORT 3", "rainy-obstacle", "rainy", "The forecast map comes alive!", "天氣預報地圖動起來了！", 10),
        word("It’s eighteen degrees Celsius.", "🌡️", "its ay-TEEN dih-GREEZ SEL-see-us", "LIVE REPORT 4", "cloudy-obstacle", "cloudy", "The live temperature is on screen!", "即時溫度顯示成功！", 12),
        word("Take an umbrella and wear a raincoat.", "☂️", "TAYK an um-BREL-uh and WAIR a RAYN-koht", "LIVE REPORT 5", "rainy-obstacle", "rainy", "Perfect advice—the report is complete!", "完美建議，播報完成！", 13)
      ]
    }
  ];
});
