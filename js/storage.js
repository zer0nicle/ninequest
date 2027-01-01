(function (global) {
  const KEY = "ninequest-progress-v1";

  function emptyStage() {
    return { stars: 0, bestCorrect: 0, cleared: false, plays: 0 };
  }

  function defaults() {
    const stages = {};
    for (let dan = 1; dan <= 9; dan += 1) {
      stages[dan] = emptyStage();
    }
    return {
      muted: false,
      stages: stages,
      boss: emptyStage(),
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return defaults();
      const parsed = JSON.parse(raw);
      const data = defaults();
      data.muted = Boolean(parsed.muted);
      for (let dan = 1; dan <= 9; dan += 1) {
        const src = parsed.stages && parsed.stages[dan];
        if (src) {
          data.stages[dan] = {
            stars: Number(src.stars) || 0,
            bestCorrect: Number(src.bestCorrect) || 0,
            cleared: Boolean(src.cleared),
            plays: Number(src.plays) || 0,
          };
        }
      }
      if (parsed.boss) {
        data.boss = {
          stars: Number(parsed.boss.stars) || 0,
          bestCorrect: Number(parsed.boss.bestCorrect) || 0,
          cleared: Boolean(parsed.boss.cleared),
          plays: Number(parsed.boss.plays) || 0,
        };
      }
      return data;
    } catch (err) {
      return defaults();
    }
  }

  function save(data) {
    localStorage.setItem(KEY, JSON.stringify(data));
  }

  function clearedCount(data) {
    let n = 0;
    for (let dan = 1; dan <= 9; dan += 1) {
      if (data.stages[dan].cleared) n += 1;
    }
    return n;
  }

  function isStageUnlocked(data, dan) {
    if (dan === 1) return true;
    return Boolean(data.stages[dan - 1] && data.stages[dan - 1].cleared);
  }

  function isBossUnlocked(data) {
    return clearedCount(data) >= global.NineQuestKuku.BOSS_UNLOCK_CLEARS;
  }

  function applyResult(data, kind, dan, correct, total) {
    const stars = global.NineQuestKuku.starsFor(correct, total);
    const target = kind === "boss" ? data.boss : data.stages[dan];
    target.plays += 1;
    if (correct > target.bestCorrect) target.bestCorrect = correct;
    if (stars > target.stars) target.stars = stars;
    if (stars >= 1) target.cleared = true;
    save(data);
    return { stars: stars, record: target };
  }

  global.NineQuestStorage = {
    KEY: KEY,
    load: load,
    save: save,
    defaults: defaults,
    clearedCount: clearedCount,
    isStageUnlocked: isStageUnlocked,
    isBossUnlocked: isBossUnlocked,
    applyResult: applyResult,
  };
})(window);
