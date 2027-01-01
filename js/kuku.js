(function (global) {
  const READINGS = {
    "1x1": "いんいちが いち",
    "1x2": "いんにが に",
    "1x3": "いんさんが さん",
    "1x4": "いんしが し",
    "1x5": "いんごが ご",
    "1x6": "いんろくが ろく",
    "1x7": "いんしちが しち",
    "1x8": "いんはちが はち",
    "1x9": "いんくが く",
    "2x1": "にいちが に",
    "2x2": "ににんが し",
    "2x3": "にさんが ろく",
    "2x4": "にしが はち",
    "2x5": "にご じゅう",
    "2x6": "にろく じゅうに",
    "2x7": "にしち じゅうし",
    "2x8": "にはち じゅうろく",
    "2x9": "にく じゅうはち",
    "3x1": "さんいちが さん",
    "3x2": "さんにが ろく",
    "3x3": "さざんが く",
    "3x4": "さんし じゅうに",
    "3x5": "さんご じゅうご",
    "3x6": "さぶろく じゅうはち",
    "3x7": "さんしち にじゅういち",
    "3x8": "さんぱ にじゅうし",
    "3x9": "さんく にじゅうしち",
    "4x1": "しいちが し",
    "4x2": "しにが はち",
    "4x3": "しさん じゅうに",
    "4x4": "しし じゅうろく",
    "4x5": "しご にじゅう",
    "4x6": "しろく にじゅうし",
    "4x7": "ししち にじゅうはち",
    "4x8": "しは さんじゅうに",
    "4x9": "しく さんじゅうろく",
    "5x1": "ごいちが ご",
    "5x2": "ごに じゅう",
    "5x3": "ごさん じゅうご",
    "5x4": "ごし にじゅう",
    "5x5": "ごご にじゅうご",
    "5x6": "ごろく さんじゅう",
    "5x7": "ごしち さんじゅうご",
    "5x8": "ごは しじゅう",
    "5x9": "ごっく しじゅうご",
    "6x1": "ろくいちが ろく",
    "6x2": "ろくに じゅうに",
    "6x3": "ろくさん じゅうはち",
    "6x4": "ろくし にじゅうし",
    "6x5": "ろくご さんじゅう",
    "6x6": "ろくろく さんじゅうろく",
    "6x7": "ろくしち しじゅうに",
    "6x8": "ろくは しじゅうはち",
    "6x9": "ろっく ごじゅうし",
    "7x1": "しちいちが しち",
    "7x2": "しちに じゅうし",
    "7x3": "しちさん にじゅういち",
    "7x4": "しちし にじゅうはち",
    "7x5": "しちご さんじゅうご",
    "7x6": "しちろく しじゅうに",
    "7x7": "しちしち しじゅうく",
    "7x8": "しちは ごじゅうろく",
    "7x9": "しちく ろくじゅうさん",
    "8x1": "はちいちが はち",
    "8x2": "はちに じゅうろく",
    "8x3": "はちさん にじゅうし",
    "8x4": "はちし さんじゅうに",
    "8x5": "はちご しじゅう",
    "8x6": "はちろく しじゅうはち",
    "8x7": "はちしち ごじゅうろく",
    "8x8": "はっぱ ろくじゅうし",
    "8x9": "はっく しちじゅうに",
    "9x1": "くいちが く",
    "9x2": "くに じゅうはち",
    "9x3": "くさん にじゅうしち",
    "9x4": "くし さんじゅうろく",
    "9x5": "くご しじゅうご",
    "9x6": "くろく ごじゅうし",
    "9x7": "くしち ろくじゅうさん",
    "9x8": "くは しちじゅうに",
    "9x9": "くく はちじゅういち",
  };

  const STAGES = [
    { dan: 1, name: "はじまりの むら", emoji: "🏡", color: "#7bd389" },
    { dan: 2, name: "みどりの もり", emoji: "🌲", color: "#3cb371" },
    { dan: 3, name: "かわの ほとり", emoji: "🌊", color: "#4dabf7" },
    { dan: 4, name: "いわの おか", emoji: "⛰️", color: "#94a3b8" },
    { dan: 5, name: "はなの のはら", emoji: "🌸", color: "#f783ac" },
    { dan: 6, name: "かぜの たに", emoji: "🍃", color: "#69db7c" },
    { dan: 7, name: "ほしの おか", emoji: "⭐", color: "#fcc419" },
    { dan: 8, name: "くもの うえ", emoji: "☁️", color: "#74c0fc" },
    { dan: 9, name: "ひかりの とう", emoji: "🗼", color: "#ffa94d" },
  ];

  function reading(a, b) {
    return READINGS[a + "x" + b] || "";
  }

  function product(a, b) {
    return a * b;
  }

  function shuffle(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function questionsForDan(dan, order) {
    const items = [];
    for (let b = 1; b <= 9; b += 1) {
      items.push({ a: dan, b: b, answer: dan * b, reading: reading(dan, b) });
    }
    return order === "shuffle" ? shuffle(items) : items;
  }

  function bossQuestions(count) {
    const pool = [];
    for (let a = 1; a <= 9; a += 1) {
      for (let b = 1; b <= 9; b += 1) {
        pool.push({ a: a, b: b, answer: a * b, reading: reading(a, b) });
      }
    }
    return shuffle(pool).slice(0, count);
  }

  function starsFor(correct, total) {
    if (correct >= total) return 3;
    if (correct / total >= 7 / 9) return 2;
    if (correct / total >= 5 / 9) return 1;
    return 0;
  }

  global.NineQuestKuku = {
    READINGS: READINGS,
    STAGES: STAGES,
    reading: reading,
    product: product,
    questionsForDan: questionsForDan,
    bossQuestions: bossQuestions,
    starsFor: starsFor,
    BOSS_COUNT: 10,
    BOSS_UNLOCK_CLEARS: 3,
  };
})(window);
