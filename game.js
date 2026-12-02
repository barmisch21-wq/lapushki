"use strict";

const games = {
  speech: { title: "Слова", description: "Послушай и повтори", picture: "🐻", sticker: "Мишка" },
  counting: { title: "Счёт", description: "Посчитай яблоки", picture: "🍎", sticker: "Яблочки" },
  shapes: { title: "Фигуры", description: "Найди такую же фигуру", picture: "🔺", sticker: "Фигурки" },
  memory: { title: "Парочки", description: "Найди одинаковые картинки", picture: "🦋", sticker: "Бабочки" }
};

const speechCards = Curriculum.speechCards;

const figures = {
  circle: ["Круг", "Найди круг."],
  triangle: ["Треугольник", "Найди треугольник."],
  square: ["Квадрат", "Найди квадрат."],
  diamond: ["Ромб", "Найди ромб."],
  star: ["Звезда", "Найди звезду."]
};

const memoryPictures = [
  ["butterfly", "Бабочка"],
  ["turtle", "Черепаха"],
  ["lemon", "Лимон"], ["apple", "Яблоко"], ["ball", "Мяч"], ["teddy", "Мишка"],
  ["bell", "Колокольчик"], ["kite", "Воздушный змей"]
];

const app = document.getElementById("app");
const soundButton = document.getElementById("sound");
const soundIcon = document.getElementById("sound-icon");
const starCount = document.getElementById("star-count");
const starsBadge = document.getElementById("stars");

const gameKeys = Object.keys(games);
const rewardKeys = gameKeys.concat(Object.keys(FirstWords.routes).filter(function (key) {
  return FirstWords.routes[key].sticker;
}));
let rewards = readRewards() || { stars: 0, stickers: [] };
let soundEnabled = readSetting("sound") !== "off";
let state;
let flipTimer;
let audio;

function readSetting(name) {
  try {
    return localStorage.getItem("lapushki." + name);
  } catch (error) {
    return null;
  }
}

function saveSetting(name, value) {
  try {
    localStorage.setItem("lapushki." + name, String(value));
  } catch (error) {
    // Play continues when storage is disabled.
  }
}

function validStars(raw) {
  const count = Number(raw);
  return Number.isSafeInteger(count) && count >= 0 ? count : 0;
}

function readRewards() {
  try {
    const stored = JSON.parse(readSetting("rewards"));
    if (!stored || !Array.isArray(stored.stickers)) return null;
    return {
      stars: validStars(stored.stars),
      stickers: rewardKeys.filter(function (key) { return stored.stickers.includes(key); }),
    };
  } catch (error) {
    return null;
  }
}

function totalStars() {
  // Retain stars earned in versions that stored only a counter.
  return validStars(readSetting("stars")) + rewards.stars;
}

function award(game) {
  const current = readRewards() || rewards;
  const firstWin = !current.stickers.includes(game);
  const stars = firstWin ? 2 : 1;
  rewards = {
    stars: current.stars + stars,
    stickers: firstWin ? current.stickers.concat(game) : current.stickers,
  };
  saveSetting("rewards", JSON.stringify(rewards));
  return { stars: stars, sticker: firstWin };
}

function awardRoundStar() {
  const current = readRewards() || rewards;
  rewards = { stars: current.stars + 1, stickers: current.stickers };
  saveSetting("rewards", JSON.stringify(rewards));
}

function stopVoice() {
  if (audio) {
    audio.pause();
    audio = null;
  }
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
}

function speak(id, text) {
  playAudio("./assets/voice/" + id + ".mp3?v=14", function () { speakWithDevice(text); });
}

function speakFirstWord(id, text) {
  if (id.startsWith("ask-")) return speakCatalog(id, text);
  const catalogWord = Curriculum.items[id];
  if (catalogWord && (catalogWord.effect || catalogWord.art.startsWith("workshop:"))) {
    speakCatalog(id, text);
    return;
  }
  playAudio(FirstWords.base + "voice/" + id + ".mp3?v=14", function () { speakWithDevice(text); });
}

function speakCatalog(id, text) {
  if (id.startsWith("words/")) return speakFirstWord(id.slice(6), text);
  if (id.startsWith("old/")) return speak(id.slice(4), text);
  const file = id === "final-applause" ? "./assets/celebration.mp3?v=3" : "./assets/catalog/voice/" + id + ".mp3?v=14";
  playAudio(file, function () { speakWithDevice(text); });
}

function playAudio(src, fallback) {
  if (!soundEnabled) return;
  stopVoice();
  const clip = new Audio(src);
  audio = clip;
  clip.play().catch(function () {
    if (audio === clip && soundEnabled && fallback) fallback();
  });
}

function speakWithDevice(text) {
  if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) return;
  const message = new SpeechSynthesisUtterance(text);
  message.lang = "ru-RU";
  message.rate = 0.83;
  window.speechSynthesis.speak(message);
}

function shuffle(items) {
  const result = items.slice();
  for (let index = result.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

function makeRounds(kind) {
  const answers = kind === "counting" ? [1, 2, 3, 4, 5] : Object.keys(figures);
  return shuffle(answers).map(function (answer) {
    const others = shuffle(answers.filter(function (candidate) {
      return candidate !== answer;
    })).slice(0, 2);
    return { answer: answer, choices: shuffle(others.concat(answer)) };
  });
}

let advanceTimer;
function advance(callback, delay = 1450) {
  clearTimeout(advanceTimer);
  const started = Date.now();
  function proceed() {
    if (document.hidden || (audio && !audio.paused && !audio.ended && Date.now() - started < 9000)) {
      advanceTimer = setTimeout(proceed, 200);
    } else callback();
  }
  advanceTimer = setTimeout(proceed, delay);
}

function enterGame(game, focus) {
  clearTimeout(flipTimer);
  clearTimeout(advanceTimer);
  stopVoice();
  document.querySelectorAll(".flying-star").forEach(function (star) { star.remove(); });
  state = { game: game, index: 0, selection: null, finished: false };
  if (Catalog.route(game)) Catalog.enter(game, shuffle);
  if (FirstWords.hasRoute(game)) FirstWords.enter(game);
  if (game === "counting" || game === "shapes") state.rounds = makeRounds(game);
  if (game === "memory") {
    const deck = shuffle(memoryPictures.map((_, i) => i)).slice(0, 3);
    state.cards = shuffle(deck.concat(deck));
    state.up = [];
    state.matched = [];
  }
  render();
  if (focus) focusHeading();
}

function readRoute() {
  const key = location.hash.slice(1);
  return key === "bank" || gameKeys.includes(key) || FirstWords.hasRoute(key) || Catalog.route(key) ? key : null;
}

function updateHeader() {
  const stars = totalStars();
  starsBadge.setAttribute("aria-label", "Копилка. Звёзд: " + stars);
  starCount.textContent = stars;
  soundButton.setAttribute("aria-pressed", String(soundEnabled));
  soundButton.title = soundEnabled ? "Выключить звук" : "Включить звук";
  soundIcon.textContent = soundEnabled ? "🔊" : "🔇";
}

function render() {
  updateHeader();
  if (state.game === "bank") {
    app.innerHTML = bank();
    return;
  }
  if (Catalog.route(state.game)) {
    app.innerHTML = Catalog.render(state.game);
    return;
  }
  if (FirstWords.hasRoute(state.game)) {
    app.innerHTML = state.finished
      ? '<section class="game words-reward"><div class="game-nav"><a class="back" href="#words">‹ Карта</a></div>' + completion() + '</section>'
      : FirstWords.render(state.game);
    return;
  }
  if (!state.game) {
    app.innerHTML = Catalog.home();
    return;
  }

  const section = games[state.game];
  let screen;
  if (state.finished) screen = completion();
  else if (state.game === "speech") screen = speech();
  else if (state.game === "memory") screen = memory();
  else screen = quiz();

  app.innerHTML = '<section class="game ' + state.game + '">' +
    '<div class="game-nav"><a class="back" href="#pick/' + state.game + '">‹ Режимы</a><span class="game-name">' +
    section.title + '</span></div>' + screen + '</section>';
}

function rewardSticker(key) {
  const game = games[key];
  if (game) return { game: game, source: "./assets/" + key + ".png", color: key };
  const word = FirstWords.routes[key];
  return { game: word, source: FirstWords.base + word.art + ".webp", color: word.color };
}

function bank() {
  const total = totalStars();
  const album = [[1,"apple","Яблоко"],[5,"butterfly","Бабочка"],[10,"kite","Воздушный змей"],
    [20,"turtle","Черепаха"],[35,"bell","Колокольчик"],[50,"train","Паровоз"]];
  const discoveries = album.map(([threshold,id,label]) => total >= threshold
    ? '<button class="detail-button" data-action="treasure" data-id="'+id+'">'+gamePicture(id,"treasure-art")+label+'</button>'
    : '<span class="detail-button">★ '+threshold+'</span>').join("");

  const stickers = rewardKeys.map(function (key) {
    const sticker = rewardSticker(key);
    const game = sticker.game;
    const earned = rewards.stickers.includes(key);
    const art = earned
      ? '<img src="' + sticker.source + '" alt="" width="90" height="90">'
      : '<span aria-hidden="true">✦</span>';
    return '<li class="bank-sticker ' + sticker.color + (earned ? ' earned' : '') + '">' +
      '<div class="sticker-art">' + art + '</div><strong>' +
      (earned ? game.sticker : game.title) + '</strong>' +
      (earned ? '' : '<small>Сыграй до конца</small>') + '</li>';
  }).join("");
  return '<section class="game bank"><nav class="game-nav"><a class="back" href="#">‹ Все игры</a></nav>' +
    '<div class="bank-total"><span aria-hidden="true">★</span><div><h1 tabindex="-1">Копилка</h1>' +
    '<p>Звёзд собрано <strong>' + totalStars() + '</strong></p></div></div>' +
     '<h2>Подарки за звёзды</h2><p>Коснись открытой картинки и послушай.</p><div class="detail-words">' + discoveries + '</div><h2>Мои наклейки</h2><ul class="bank-stickers">' + stickers + '</ul></section>';
}

function heading(title, progress, total) {
  let marks = "";
  for (let step = 0; step < total; step++) {
    marks += '<span' + (step < progress ? ' class="filled"' : '') + '></span>';
  }
  return '<div class="game-header"><div class="progress" role="progressbar" aria-label="Прогресс" ' +
    'aria-valuemin="0" aria-valuemax="' + total + '" aria-valuenow="' + progress + '">' + marks +
    '</div><h1 tabindex="-1">' + title + '</h1></div>';
}

function button(label, action, style) {
  return '<button type="button" class="' + style + '" data-action="' + action + '">' + label + '</button>';
}

function listenButton() {
  return button("🔊 Послушать", "listen", "secondary");
}

function gamePicture(id, css, alt = "") {
  return '<img class="' + css + '" src="' + Curriculum.src(Curriculum.items[id].art) +
    '" alt="' + alt + '" draggable="false">';
}

function speech() {
  const card = speechCards[state.index];
  return heading("Послушай и повтори", state.index + 1, speechCards.length) +
    '<button type="button" class="board speech-card" data-action="hear-word">' + gamePicture(card[0], "picture") +
    '<p class="word">' + card[1] + '</p><p class="phrase">' + card[2] + '</p></button>' +
    '<p class="feedback">Коснись картинки и послушай</p><div class="actions">' + listenButton() + '</div>';
}

function shape(key) {
  return '<span class="figure ' + key + '" aria-hidden="true"></span>';
}

function quiz() {
  const isCounting = state.game === "counting";
  const round = state.rounds[state.index];
  const correct = state.selection === round.answer;
  const question = isCounting ? "Сколько яблок?" : "Найди такую фигуру";
  const apples = '<div class="apples">' +
    gamePicture("apple", "quiz-apple", "Яблоко").repeat(isCounting ? round.answer : 0) + '</div>';
  const example = isCounting ? apples :
    '<span role="img" aria-label="' + figures[round.answer][0] + '">' + shape(round.answer) + '</span>';
  const choices = round.choices.map(function (answer, index) {
    const selected = answer === state.selection;
    const appearance = selected ? (correct ? " correct" : " retry") : "";
    const name = isCounting ? String(answer) : figures[answer][0];
    return '<button class="answer' + appearance + '" type="button" data-action="answer" data-index="' + index +
      '" aria-label="' + name + '"' + (correct ? " disabled" : "") + '>' +
      (isCounting ? answer : shape(answer)) + '</button>';
  }).join("");
  const result = state.selection === null ? "" : (correct ? "✓ Верно!" : "Попробуй ещё");
  return heading(question, state.index + 1, state.rounds.length) +
    '<div class="board">' + example + '</div><div class="answers">' + choices + '</div>' +
    '<p class="feedback" aria-live="polite">' + result + '</p><div class="actions">' +
    listenButton() + '</div>';
}

function memory() {
  const cards = state.cards.map(function (animal, index) {
    const picture = memoryPictures[animal];
    const matched = state.matched.indexOf(index) !== -1;
    const revealed = matched || state.up.indexOf(index) !== -1;
    const label = matched ? picture[1] + ", пара найдена" : revealed ? picture[1] : "Карточка " + (index + 1);
    const appearance = matched ? " matched" : revealed ? " revealed" : "";
    return '<button class="flip' + appearance + '" type="button" data-action="flip" data-index="' + index +
      '" aria-label="' + label + '"' + (revealed || state.up.length === 2 ? " disabled" : "") +
      '>' + (revealed ? gamePicture(picture[0], "memory-picture") : '<span aria-hidden="true">✦</span>') + '</button>';
  }).join("");

  return heading("Найди одинаковые картинки", state.matched.length / 2, state.cards.length / 2) +
    '<div class="memory-grid">' + cards + '</div><div class="actions">' + listenButton() + '</div>';
}

function completion() {
  const prize = state.prize;
  const sticker = rewardSticker(state.game);
  const isWords = FirstWords.hasRoute(state.game);
  const bonus = prize.sticker
    ? '<div class="bonus-sticker ' + sticker.color + '"><img src="' + sticker.source +
      '" alt="" width="58" height="58"><div><strong>Бонус за первую победу</strong>' +
      '<p>Ты получил наклейку «' + sticker.game.sticker + '» и ещё одну звезду.</p></div></div>'
    : '';
  return '<section class="finished"><div class="victory"><div class="trophy" aria-hidden="true">★</div>' +
    '<h1 tabindex="-1">Молодец!</h1><p class="prize-total">+' + prize.stars +
    (prize.stars === 1 ? ' звезда' : ' звезды') + ' в копилку</p>' + bonus +
    '<a class="bank-link" href="#bank">Открыть копилку</a></div><div class="actions">' +
    '<a class="secondary" href="' + (isWords ? '#words' : '#') + '">' +
    (isWords ? 'К карте' : 'К играм') + '</a>' + button("Сыграть ещё", "again", "primary") + '</div></section>';
}

function finish() {
  if (state.finished) return;
  state.finished = true;
  state.prize = award(state.game);
  render();
  focusHeading();
  playAudio("./assets/celebration.mp3?v=3", function () { speakWithDevice("Молодец!"); });
  animateStars(state.prize.stars);
}

function animateStars(count, origin) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const source = origin || app.querySelector(".trophy");
  if (!source) return;
  const trophy = source.getBoundingClientRect();
  const target = starsBadge.getBoundingClientRect();
  for (let index = 0; index < count; index++) {
    const x = trophy.left + trophy.width / 2 + (index - (count - 1) / 2) * 28;
    const y = trophy.top + trophy.height / 2;
    const star = document.createElement("span");
    star.className = "flying-star";
    star.textContent = "★";
    star.setAttribute("aria-hidden", "true");
    star.style.left = x + "px";
    star.style.top = y + "px";
    star.style.setProperty("--target-x", (target.left + target.width / 2 - x) + "px");
    star.style.setProperty("--target-y", (target.top + target.height / 2 - y) + "px");
    star.style.animationDelay = (index * 150) + "ms";
    star.addEventListener("animationend", function () { star.remove(); }, { once: true });
    document.body.appendChild(star);
  }
}

function sayPrompt() {
  if (Catalog.route(state.game)) {
    Catalog.prompt(state.game, speakCatalog);
  } else if (FirstWords.hasRoute(state.game)) {
    FirstWords.listen(state.game, speakFirstWord);
  } else if (state.game === "speech") {
    const card = speechCards[state.index];
    const instruction = state.index === 0 ? "Послушай и повтори. " : "";
    speak("word-" + state.index, instruction + card[1] + ". " + card[2]);

  } else if (state.game === "counting") {
    speak("counting", "Сколько яблок?");
  } else if (state.game === "shapes") {
    const figure = state.rounds[state.index].answer;
    speak(figure, figures[figure][1]);
  } else if (state.game === "memory") {
    speak("memory", "Открой две карточки и найди одинаковые картинки.");
  }
}

function next() {
  const speechGame = state.game === "speech";
  const total = speechGame ? speechCards.length : state.rounds.length;
  if (!speechGame && state.selection !== state.rounds[state.index].answer) return;
  if (state.index + 1 === total) {
    finish();
    return;
  }
  state.index++;
  state.selection = null;
  render();
  focusHeading();
  sayPrompt();
}

function selectAnswer(index) {
  const round = state.rounds[state.index];
  if (state.selection === round.answer) return;
  state.selection = round.choices[index];
  const correct = state.selection === round.answer;
  render();
  if (!correct) app.querySelector('[data-action="answer"][data-index="' + index + '"]').focus();
  if (correct) { speak("correct", "Верно!"); advance(next); }
  else speak("retry", "Попробуй ещё.");
}

function flip(index) {
  if (state.up.length === 2 || state.up.indexOf(index) !== -1 || state.matched.indexOf(index) !== -1) return;
  const [id, label] = memoryPictures[state.cards[index]];
  speakCatalog(Curriculum.items[id].voice || id, label);
  const first = state.up[0];
  if (first === undefined) {
    state.up = [index];
    render();
    const nextCard = app.querySelector(".flip:not(:disabled)");
    if (nextCard) nextCard.focus();
    return;
  }
  if (state.cards[first] === state.cards[index]) {
    state.matched.push(first, index);
    state.up = [];
    if (state.matched.length === state.cards.length) {
      render();
      advance(finish);
      return;
    }
    render();
    app.querySelector(".flip:not(:disabled)").focus();

    return;
  }
  state.up.push(index);
  render();
  flipTimer = setTimeout(function () {
    state.up = [];
    render();
    app.querySelector('[data-action="flip"][data-index="' + index + '"]').focus();
  }, 1800);
}

function focusHeading() {
  const header = app.querySelector("h1");
  if (header) header.focus();
  window.scrollTo(0, 0);
}

function setSound(enabled) {
  if (soundEnabled === enabled) return;
  soundEnabled = enabled;
  saveSetting("sound", soundEnabled ? "on" : "off");
  if (!soundEnabled) stopVoice();
  updateHeader();
}

soundButton.addEventListener("click", function () {
  setSound(!soundEnabled);
});

app.addEventListener("click", function (event) {
  const link = event.target.closest('a[href^="#"]');
  if (link && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
    event.preventDefault();
    const href = link.getAttribute("href");
    if (href.slice(1) === location.hash.slice(1)) return;
    try {
      history.pushState(null, "", href);
    } catch (error) {
      location.hash = href;
      return;
    }
    enterGame(readRoute(), true);
    sayPrompt();
    return;
  }
  const catalogControl = event.target.closest("[data-catalog]");
  if (catalogControl && !catalogControl.disabled && Catalog.route(state.game)) {
    if (catalogControl.dataset.catalog === "listen") setSound(true);
    Catalog.handle(state.game, catalogControl, app, {
      render: render, advance: advance,
      play: speakCatalog,
      star: awardRoundStar,
      fly: function (origin) { animateStars(1, origin); },
      repeat: function () { enterGame(state.game, true); sayPrompt(); },
    });
    return;
  }
  const wordControl = event.target.closest("[data-words]");
  if (wordControl && !wordControl.disabled && FirstWords.hasRoute(state.game) && !state.finished) {
    if (wordControl.dataset.words === "listen") setSound(true);
    FirstWords.handle(wordControl, app, {
      render: render, advance: advance,
      say: speakFirstWord,
      finish: finish,
      pop: function () { playAudio(FirstWords.base + "pop.mp3?v=4"); }
    });
    return;
  }
  const target = event.target.closest("[data-action]");
  if (!target || target.disabled) return;
  const index = Number(target.dataset.index);
  switch (target.dataset.action) {
    case "listen":
      setSound(true);
      sayPrompt();
      break;
    case "hear-word": sayPrompt(); advance(next, 3000); break;
    case "answer": selectAnswer(index); break;
    case "treasure": { const id = target.dataset.id; speakCatalog(Curriculum.items[id].voice || id, Curriculum.clean(Curriculum.items[id].name)); break; }
    case "flip": flip(index); break;
    case "again": enterGame(state.game, true); sayPrompt(); break;
  }
});

app.addEventListener("error", function (event) {
  if (event.target.dataset.fallback) {
    event.target.parentNode.textContent = event.target.dataset.fallback;
  }
}, true);

window.addEventListener("hashchange", function () { enterGame(readRoute(), true); });
window.addEventListener("pagehide", stopVoice);
window.addEventListener("storage", function (event) {
  if (event.key !== "lapushki.rewards" && event.key !== "lapushki.stars") return;
  rewards = readRewards() || { stars: 0, stickers: [] };
  if (state.game === "bank") render();
  else updateHeader();
});
enterGame(readRoute(), false);

if (location.protocol === "https:" && "serviceWorker" in navigator) {
  window.addEventListener("load", function () {
    navigator.serviceWorker.register("./sw.js").catch(function () {
      // The app remains usable online if offline installation is unavailable.
    });
  });
}
