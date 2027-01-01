(function () {
  const Kuku = window.NineQuestKuku;
  const Store = window.NineQuestStorage;
  const Sound = window.NineQuestSound;

  const screenEl = document.getElementById("screen");
  const overlayEl = document.getElementById("overlay");
  const homeBtn = document.getElementById("btn-home");
  const muteBtn = document.getElementById("btn-mute");
  const brandEl = document.getElementById("brand");

  let progress = Store.load();
  let session = null;
  let feedbackTimer = null;
  let feedbackId = 0;

  Sound.setMuted(progress.muted);
  renderMute();

  homeBtn.addEventListener("click", function () {
    Sound.tap();
    goMap();
  });

  muteBtn.addEventListener("click", function () {
    progress.muted = !progress.muted;
    Store.save(progress);
    Sound.setMuted(progress.muted);
    if (!progress.muted) Sound.unlock();
    renderMute();
    Sound.tap();
  });

  function renderMute() {
    muteBtn.textContent = progress.muted ? "おと オフ" : "おと オン";
    muteBtn.setAttribute("aria-pressed", progress.muted ? "true" : "false");
  }

  function starText(n) {
    return "★".repeat(n) + "☆".repeat(3 - n);
  }

  function showHomeButton(show) {
    homeBtn.hidden = !show;
  }

  function setBrand(text) {
    brandEl.textContent = text;
  }

  function goTitle() {
    session = null;
    showHomeButton(false);
    setBrand("ナインクエスト");
    const cleared = Store.clearedCount(progress);
    screenEl.innerHTML =
      '<section class="panel title-panel">' +
      '<p class="kicker">かけざんの ぼうけん</p>' +
      "<h1>ナインクエスト</h1>" +
      '<p class="lead">1のだんから 9のだんまで<br>たのしく 九九を れんしゅうしよう！</p>' +
      '<div class="hero-badge" aria-hidden="true">🗺️✨</div>' +
      '<p class="progress-line">クリアした ステージ: ' +
      cleared +
      " / 9</p>" +
      '<button type="button" class="btn btn-primary btn-xl" id="btn-start">ぼうけんを はじめる</button>' +
      '<button type="button" class="btn btn-ghost" id="btn-reset">きろくを けす</button>' +
      "</section>";
    document.getElementById("btn-start").addEventListener("click", function () {
      Sound.unlock();
      Sound.tap();
      goMap();
    });
    document.getElementById("btn-reset").addEventListener("click", confirmReset);
  }

  function confirmReset() {
    Sound.tap();
    overlayEl.hidden = false;
    overlayEl.innerHTML =
      '<div class="dialog" role="dialog" aria-modal="true">' +
      "<h2>きろくを けしますか？</h2>" +
      "<p>ほしや クリアの きろくが なくなります。</p>" +
      '<div class="dialog-actions">' +
      '<button type="button" class="btn btn-ghost" id="btn-cancel">やめる</button>' +
      '<button type="button" class="btn btn-danger" id="btn-do-reset">けす</button>' +
      "</div></div>";
    document.getElementById("btn-cancel").addEventListener("click", hideOverlay);
    document.getElementById("btn-do-reset").addEventListener("click", function () {
      const muted = progress.muted;
      progress = Store.defaults();
      progress.muted = muted;
      Store.save(progress);
      hideOverlay();
      goTitle();
    });
  }

  function hideOverlay() {
    overlayEl.hidden = true;
    overlayEl.innerHTML = "";
  }

  function goMap() {
    session = null;
    showHomeButton(false);
    setBrand("ぼうけんマップ");
    const bossOpen = Store.isBossUnlocked(progress);
    const nodes = Kuku.STAGES.map(function (stage, index) {
      const rec = progress.stages[stage.dan];
      const open = Store.isStageUnlocked(progress, stage.dan);
      const side = index % 2 === 0 ? "left" : "right";
      return (
        '<button type="button" class="map-node ' +
        side +
        (open ? "" : " locked") +
        (rec.cleared ? " cleared" : "") +
        '" data-dan="' +
        stage.dan +
        '" ' +
        (open ? "" : "disabled ") +
        'style="--node:' +
        stage.color +
        '">' +
        '<span class="node-emoji">' +
        (open ? stage.emoji : "🔒") +
        "</span>" +
        '<span class="node-body">' +
        '<span class="node-dan">' +
        stage.dan +
        "のだん</span>" +
        '<span class="node-name">' +
        stage.name +
        "</span>" +
        '<span class="node-stars">' +
        starText(rec.stars) +
        "</span>" +
        "</span></button>"
      );
    }).join("");

    screenEl.innerHTML =
      '<section class="map-panel">' +
      '<p class="lead center">ステージを えらんでね</p>' +
      '<div class="map-path">' +
      nodes +
      '<button type="button" class="map-node boss' +
      (bossOpen ? "" : " locked") +
      (progress.boss.cleared ? " cleared" : "") +
      '" id="btn-boss" ' +
      (bossOpen ? "" : "disabled ") +
      ">" +
      '<span class="node-emoji">' +
      (bossOpen ? "👑" : "🔒") +
      "</span>" +
      '<span class="node-body">' +
      '<span class="node-dan">ボス</span>' +
      '<span class="node-name">九九の まおう</span>' +
      '<span class="node-stars">' +
      starText(progress.boss.stars) +
      "</span>" +
      "</span></button>" +
      "</div>" +
      (bossOpen
        ? ""
        : '<p class="hint">ボスは ステージを ' +
          Kuku.BOSS_UNLOCK_CLEARS +
          "つ クリアすると あらわれるよ</p>") +
      '<button type="button" class="btn btn-ghost" id="btn-title">タイトルへ</button>' +
      "</section>";

    screenEl.querySelectorAll(".map-node[data-dan]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        Sound.tap();
        goStageMenu(Number(btn.getAttribute("data-dan")));
      });
    });
    document.getElementById("btn-boss").addEventListener("click", function () {
      if (!Store.isBossUnlocked(progress)) return;
      Sound.tap();
      startBoss();
    });
    document.getElementById("btn-title").addEventListener("click", function () {
      Sound.tap();
      goTitle();
    });
  }

  function goStageMenu(dan) {
    const stage = Kuku.STAGES[dan - 1];
    const rec = progress.stages[dan];
    showHomeButton(true);
    setBrand(dan + "のだん");
    screenEl.innerHTML =
      '<section class="panel">' +
      '<p class="stage-emoji">' +
      stage.emoji +
      "</p>" +
      "<h1>" +
      dan +
      "のだん</h1>" +
      '<p class="lead">' +
      stage.name +
      "</p>" +
      '<p class="stars-lg">' +
      starText(rec.stars) +
      "</p>" +
      '<p class="hint">9もん だすよ。こたえは したの ボタンで いれてね。</p>' +
      '<button type="button" class="btn btn-primary btn-xl" data-order="order">じゅんばんに とく</button>' +
      '<button type="button" class="btn btn-secondary btn-xl" data-order="shuffle">ばらばらに とく</button>' +
      '<button type="button" class="btn btn-ghost" id="btn-back-map">マップへ もどる</button>' +
      "</section>";
    screenEl.querySelectorAll("[data-order]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        Sound.tap();
        startStage(dan, btn.getAttribute("data-order"));
      });
    });
    document.getElementById("btn-back-map").addEventListener("click", function () {
      Sound.tap();
      goMap();
    });
  }

  function startStage(dan, order) {
    session = {
      kind: "stage",
      dan: dan,
      order: order,
      questions: Kuku.questionsForDan(dan, order),
      index: 0,
      correct: 0,
      typed: "",
      locked: false,
    };
    renderQuiz();
  }

  function startBoss() {
    session = {
      kind: "boss",
      dan: 0,
      order: "shuffle",
      questions: Kuku.bossQuestions(Kuku.BOSS_COUNT),
      index: 0,
      correct: 0,
      typed: "",
      locked: false,
    };
    renderQuiz();
  }

  function currentQuestion() {
    return session.questions[session.index];
  }

  function renderQuiz() {
    const q = currentQuestion();
    const total = session.questions.length;
    const n = session.index + 1;
    const title =
      session.kind === "boss" ? "ボスせん" : session.dan + "のだん";
    showHomeButton(true);
    setBrand(title);
    screenEl.innerHTML =
      '<section class="quiz-panel">' +
      '<div class="quiz-meta">' +
      "<span>もんだい " +
      n +
      " / " +
      total +
      "</span>" +
      '<span class="combo">せいかい ' +
      session.correct +
      "</span>" +
      "</div>" +
      '<div class="progress-bar" aria-hidden="true"><span style="width:' +
      ((n - 1) / total) * 100 +
      '%"></span></div>' +
      '<div class="question-card">' +
      '<p class="question">' +
      q.a +
      " × " +
      q.b +
      " =</p>" +
      '<p class="answer-box" id="answer-box">' +
      (session.typed || "？") +
      "</p>" +
      "</div>" +
      '<div class="pad" id="pad">' +
      padHtml() +
      "</div>" +
      "</section>";
    bindPad();
  }

  function padHtml() {
    const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "けす", "0", "こたえる"];
    return keys
      .map(function (key) {
        const cls =
          key === "こたえる"
            ? "pad-key pad-ok"
            : key === "けす"
              ? "pad-key pad-del"
              : "pad-key";
        return (
          '<button type="button" class="' +
          cls +
          '" data-key="' +
          key +
          '">' +
          key +
          "</button>"
        );
      })
      .join("");
  }

  function bindPad() {
    document.getElementById("pad").addEventListener("click", function (event) {
      const btn = event.target.closest("[data-key]");
      if (!btn || !session || session.locked) return;
      const key = btn.getAttribute("data-key");
      Sound.tap();
      if (key === "けす") {
        session.typed = session.typed.slice(0, -1);
        updateAnswer();
        return;
      }
      if (key === "こたえる") {
        submitAnswer();
        return;
      }
      if (session.typed.length >= 2) return;
      if (session.typed === "0") session.typed = key;
      else session.typed += key;
      updateAnswer();
    });
  }

  function updateAnswer() {
    const box = document.getElementById("answer-box");
    if (box) box.textContent = session.typed || "？";
  }

  function submitAnswer() {
    if (!session.typed) return;
    session.locked = true;
    const q = currentQuestion();
    const given = Number(session.typed);
    const ok = given === q.answer;
    if (ok) {
      session.correct += 1;
      Sound.correct();
      const combo = document.querySelector(".combo");
      if (combo) combo.textContent = "せいかい " + session.correct;
    } else {
      Sound.wrong();
    }
    showFeedback(ok, q);
  }

  function showFeedback(ok, q) {
    overlayEl.hidden = false;
    overlayEl.innerHTML =
      '<div class="dialog feedback ' +
      (ok ? "ok" : "ng") +
      '" role="dialog" aria-modal="true">' +
      "<h2>" +
      (ok ? "せいかい！ ✨" : "おしい！") +
      "</h2>" +
      (ok
        ? "<p>" + q.a + " × " + q.b + " ＝ " + q.answer + "</p>"
        : "<p>こたえは <strong>" + q.answer + "</strong></p>") +
      '<p class="reading">' +
      q.reading +
      "</p>" +
      '<button type="button" class="btn btn-primary btn-xl" id="btn-next">つぎへ</button>' +
      "</div>";
    document.getElementById("btn-next").addEventListener("click", nextQuestion);
    clearTimeout(feedbackTimer);
    const id = ++feedbackId;
    feedbackTimer = setTimeout(function () {
      if (id === feedbackId) nextQuestion();
    }, ok ? 1600 : 2800);
  }

  function nextQuestion() {
    if (!session) return;
    feedbackId += 1;
    clearTimeout(feedbackTimer);
    hideOverlay();
    session.index += 1;
    session.typed = "";
    session.locked = false;
    if (session.index >= session.questions.length) {
      finishSession();
      return;
    }
    renderQuiz();
  }

  function finishSession() {
    const total = session.questions.length;
    const correct = session.correct;
    const result = Store.applyResult(
      progress,
      session.kind,
      session.dan,
      correct,
      total
    );
    progress = Store.load();
    if (result.stars >= 1) Sound.clear();
    const title =
      session.kind === "boss"
        ? result.stars >= 1
          ? "ボスを たおした！"
          : "ボスせん おわり"
        : result.stars >= 1
          ? session.dan + "のだん クリア！"
          : "もういちど ちょうせん";
    showHomeButton(true);
    setBrand("けっか");
    const retryKind = session.kind;
    const retryDan = session.dan;
    const retryOrder = session.order;
    session = null;
    screenEl.innerHTML =
      '<section class="panel result-panel">' +
      "<h1>" +
      title +
      "</h1>" +
      '<p class="stars-xl">' +
      starText(result.stars) +
      "</p>" +
      '<p class="lead">' +
      total +
      "もん ちゅう " +
      correct +
      "もん せいかい</p>" +
      '<p class="hint">ほしは せいかいの かずで きまるよ。<br>ぜんもん せいかいで ★★★</p>' +
      '<button type="button" class="btn btn-primary btn-xl" id="btn-retry">もういちど</button>' +
      '<button type="button" class="btn btn-secondary btn-xl" id="btn-to-map">マップへ</button>' +
      "</section>";
    document.getElementById("btn-retry").addEventListener("click", function () {
      Sound.tap();
      if (retryKind === "boss") startBoss();
      else startStage(retryDan, retryOrder);
    });
    document.getElementById("btn-to-map").addEventListener("click", function () {
      Sound.tap();
      goMap();
    });
  }

  goTitle();
})();
