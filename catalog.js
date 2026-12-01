"use strict";

const Catalog = (function () {
  const clean = Curriculum.clean;
  const items = Curriculum.items;
  const topics = Curriculum.topics;
  const groups = Curriculum.groups;
  const roundLimit = 3;
  const vehicles = {
    truck: [1.72, [[18,81,8.2,14.1],[69,82,8.5,14.6]]],
    bus: [1.64, [[21,84,8.4,13.8],[69,84,8.3,13.6]]],
    tractor: [1.22, [[26,67,21.5,26.2],[84,82,13.1,16.0]]],
    train: [1.39, [[20,85,9.3,12.9],[41,85,9.3,12.9],[63,85,9.3,12.9]]],
    plane: [1.73, []],
  };
  let lesson;

  function route(key) {
    if (key === "parents") return { page:"parents" };
    if (typeof key !== "string") return null;
    const match = /^(catalog|pick|learn|find)\/([a-z-]+)$/.exec(key);
    if (!match) return null;
    const page = match[1];
    const id = match[2];
    const group = groups.find(function (entry) {
      return page === "catalog" ? entry.id === id : entry.keys.includes(id);
    });
    return group ? { page:page, id:id, group:group } : null;
  }

  function enter(key, shuffle) {
    const current = route(key);
    if (!current) return;
    lesson = { index:0, selected:null, correct:false, finished:false, misses:0, rounds:[] };
    if (current.page !== "find") return;
    const options = topics[current.id].choices;
    lesson.rounds = shuffle(options).slice(0, roundLimit).map(function (answer) {
      const wrong = shuffle(options.filter(function (choice) { return choice !== answer; }))[0];
      return { answer:answer, choices:shuffle([answer,wrong]) };
    });
  }

  function rawArt(art) {
    if (art.startsWith("shape:")) return '<span class="figure ' + art.slice(6) + '" aria-hidden="true"></span>';
    if (art.startsWith("digit:")) return '<span class="learn-digit" aria-hidden="true">' + art.slice(6) + '</span>';
    if (art.startsWith("bubble:")) return '<span class="learn-bubble ' + art.slice(7) + '" aria-hidden="true"></span>';
    if (art.startsWith("apples:")) {
      const count = Number(art.slice(7));
      return '<span class="learn-apples" aria-hidden="true">' +
        Array.from({length:count}, function () { return rawArt("apple"); }).join("") + '</span>';
    }
    return '<img src="' + Curriculum.src(art) + '" alt="" draggable="false">';
  }

  function movingArt(id) {
    if (id === "woodpecker") {
      return '<span class="layered-object woodpecker-motion" style="--sprite-ratio:.63">' +
        rawArt(items[id].art) + '<img class="bird-rest" src="./assets/catalog/woodpecker-rest.webp" alt="" draggable="false">' +
        '<img class="bird-head" src="./assets/catalog/woodpecker-head.webp" alt="" draggable="false"></span>';
    }
    if (!vehicles[id]) return rawArt(items[id].art);
    const shape = vehicles[id];
    const wheels = shape[1].map(function (wheel) {
      const [x,y,rx,ry] = wheel;
      return '<span class="sprite-wheel" style="--x:' + x + '%;--y:' + y +
        '%;--rx:' + rx + '%;--ry:' + ry + '%" aria-hidden="true"></span>';
    }).join("");
    const propeller = id === "plane" ? '<span class="sprite-propeller" aria-hidden="true"></span>' : "";
    return '<span class="layered-object vehicle-motion" style="--sprite-ratio:' + shape[0] +
      ';--sprite-image:url(' + Curriculum.src(items[id].art) + ')">' + rawArt(items[id].art) + wheels + propeller + '</span>';
  }

  function link(href, content, css) {
    return '<a class="' + css + '" href="#' + href + '">' + content + '</a>';
  }

  function button(label, action, css, item) {
    return '<button type="button" class="' + css + '" data-catalog="' + action + '"' +
      (item ? ' data-lesson-item="' + item + '"' : '') + '>' + label + '</button>';
  }

  function title(text, backHref, backText) {
    return '<header class="lesson-header">' + link(backHref, "‹ " + backText, "back") +
      '<h1 tabindex="-1">' + text + '</h1></header>';
  }

  function home(group) {
    const selected = group || groups[0];
    const workshop = selected.id === "first"
      ? ["speech", "bell", "Звуки и слова", "butter"]
      : selected.id === "thinking" ? ["thinking", "kite", "Логика и внимание", "leaf"] : null;
    const workshopCard = workshop ? '<a class="catalog-card ' + workshop[3] + '" href="./workshop/#' +
      workshop[0] + '"><div class="catalog-art"><img src="./workshop/art/' + workshop[1] +
      '.webp" alt="" draggable="false"></div><strong>' + workshop[2] + '</strong></a>' : "";
    const tabs = groups.map(function (entry) {
      return '<a class="catalog-tab" href="#catalog/' + entry.id + '"' +
        (entry.id === selected.id ? ' aria-current="true"' : '') + '>' +
        rawArt(entry.icon) + '<span>' + entry.title + '</span></a>';
    }).join("");
    const cards = selected.keys.map(function (key) {
      const topic = topics[key];
      return link("pick/" + key, '<div class="catalog-art">' + rawArt(topic.art) + '</div><strong>' + topic.title + '</strong>',
        "catalog-card " + topic.color);
    }).join("");
    return '<section class="catalog"><div class="catalog-banner"><div><h1 tabindex="-1">Выбери игру</h1>' +
      link("words", "Карта", "catalog-map-link") + '</div></div>' +
      '<nav class="catalog-tabs" aria-label="Каталог игр">' + tabs + '</nav>' +
      '<nav class="catalog-grid" aria-label="' + selected.title + '">' + workshopCard + cards + '</nav>' +
      '<footer class="catalog-footer">' + link("parents", "Взрослым", "back") + '</footer></section>';
  }

  function pick(current) {
    const topic = topics[current.id];
    const mila = current.id === "words-children"
      ? '<div><a class="legacy-link" href="./3d/">Попробовать 3D с Милой</a></div>'
      : "";
    return '<section class="lesson">' + title(topic.title, "catalog/" + current.group.id, "Каталог") +
      '<div class="topic-cover ' + topic.color + '">' + rawArt(topic.art) + '</div>' +
      '<nav class="mode-picks" aria-label="Режимы игры">' +
      link("learn/" + current.id, '<span class="mode-icon" aria-hidden="true">♪</span><span><strong>Познакомиться</strong><small>Коснись и послушай</small></span>', "mode-card mode-learn") +
      link("find/" + current.id, '<span class="mode-icon" aria-hidden="true">★</span><span><strong>Найди</strong><small>Выбери картинку</small></span>', "mode-card mode-find") +
      '</nav>' + link(current.id, topic.legacy, "legacy-link") + mila + '</section>';
  }

  function tabs(current) {
    return '<nav class="lesson-tabs" aria-label="Режимы">' +
      ['learn','find'].map(function (mode) {
        return '<a href="#' + mode + '/' + current.id + '" class="lesson-tab"' +
          (mode === current.page ? ' aria-current="true"' : '') + '>' +
          (mode === 'learn' ? 'Познакомиться' : 'Найди') + '</a>';
      }).join("") + '</nav>';
  }

  function pictures(current, keys, action) {
    const topic = topics[current.id];
    return '<div class="lesson-board ' + topic.scene + '" data-lesson-board data-motion="' +
      (lesson.correct ? lesson.selected : '') + '">' + keys.map(function (id) {
        const label = clean(items[id].name);
        const selected = lesson.selected === id;
        const hinted = action === "answer" && lesson.misses >= 2 && lesson.rounds[lesson.index].answer === id;
        const feedback = selected ? (lesson.correct ? ' correct-card' : ' selected-card') : hinted ? ' hinted-card' : '';
        return '<button type="button" class="lesson-picture animal-' + id + feedback +
          '" data-catalog="' + action + '" data-lesson-item="' + id + '" aria-label="' + label + '"' +
          (lesson.correct ? ' disabled' : '') + '><span class="lesson-art"><span class="lesson-visual">' + movingArt(id) +
          '</span></span><strong>' + label + '</strong></button>';
      }).join("") + '</div>';
  }

  function learn(current) {
    return pictures(current, topics[current.id].choices, "show") +
      '<p class="lesson-feedback" aria-live="polite">' +
      (lesson.selected ? clean(items[lesson.selected].name) : "Коснись картинки") + '</p>';
  }

  function find(current) {
    if (lesson.finished) {
      return '<section class="finished"><div class="victory"><div class="trophy" aria-hidden="true">★</div>' +
        '<h2>Молодец!</h2><p class="prize-total">Три звезды в копилке</p>' +
        link("bank", "Открыть копилку", "bank-link") + '</div>' +
        '<p class="lesson-offscreen">Найдите похожую картинку в книжке вместе.</p>' +
        '<div class="actions">' + link("catalog/" + current.group.id, "К играм", "secondary") +
        button("Ещё раунд", "repeat", "primary") + '</div></section>';
    }
    const round = lesson.rounds[lesson.index];
    const prompt = Curriculum.prompt(current.id, round.answer);
    const example = prompt.example ? '<div class="lesson-example">' + rawArt(items[prompt.example].art) + '</div>' : '';
    const completed = lesson.index + (lesson.correct ? 1 : 0);
    const progress = lesson.rounds.map(function (_, index) {
      return '<span' + (index < completed ? ' class="done"' : '') + '></span>';
    }).join("");
    const feedback = lesson.correct ? '★ Звезда в копилку!' : lesson.misses >= 2 ? 'Посмотри на рамку' :
      lesson.selected ? 'Давай попробуем ещё' : '';
    return '<div class="words-progress" role="progressbar" aria-label="Прогресс" aria-valuenow="' + completed +
      '" aria-valuemin="0" aria-valuemax="' + lesson.rounds.length + '">' + progress + '</div>' +
      '<p class="lesson-question">' + clean(prompt.text) + '</p>' + example +
      pictures(current, round.choices, "answer") + '<p class="lesson-feedback" aria-live="polite">' + feedback + '</p>' +
      '<div class="actions lesson-actions">' + button('🔊 Послушать', "listen", "secondary") +
      (lesson.correct ? button(completed === lesson.rounds.length ? "Готово" : "Дальше", "next", "primary") : '') + '</div>';
  }

  function parents() {
    return '<section class="lesson for-adults">' + title("Взрослым", "", "Все игры") +
      '<h2>Поиграйте вместе</h2><p>Назовите то, на что малыш показал. Дайте ему время ответить жестом, взглядом или звуком. ' +
      'Можно повторить звук за ним или сказать короткую фразу. Например, «Мяч катится».</p>' +
      '<h2>Найдите это дома</h2><p>После короткого раунда покажите настоящий мяч или чашку. ' +
      'Дайте малышу выбрать, что взять. Остановитесь, если он устал или потерял интерес.</p>' +
      '<h2>Когда речь пока не появилась</h2><p>Если в два года ребёнок ещё не использует слова, обсудите это с педиатром ' +
      'и спросите о проверке слуха и оценке речи. Игра подходит для совместного занятия дома.</p>' +
      '<ul><li><a href="https://www.asha.org/public/developmental-milestones/communication-milestones-19-to-24-months/">ASHA · общение в 19–24 месяца</a></li>' +
      '<li><a href="https://www.aap.org/en/patient-care/media-and-children/center-of-excellence-on-social-media-and-youth-mental-health/qa-portal/qa-portal-library/qa-portal-library-questions/discussing-screen-time-with-parents/">AAP · экран и совместная игра</a></li>' +
      '<li><a href="https://www.healthychildren.org/English/ages-stages/toddler/Pages/language-delay.aspx">AAP · речь и слух</a></li>' +
      '<li><a href="https://www.nidcd.nih.gov/health/speech-and-language">NIDCD · развитие речи</a></li>' +
      '<li><a href="https://www.nice.org.uk/guidance/ng127/chapter/recommendations-for-children-aged-under-16">NICE · когда обратиться к специалисту</a></li></ul></section>';
  }

  function render(key) {
    const current = route(key);
    if (current.page === "parents") return parents();
    if (current.page === "catalog") return home(current.group);
    if (current.page === "pick") return pick(current);
    return '<section class="lesson lesson-' + current.page + '">' +
      title(topics[current.id].title, "pick/" + current.id, "Режимы") +
      tabs(current) + (current.page === "learn" ? learn(current) : find(current)) + '</section>';
  }

  function prompt(key, play) {
    const current = route(key);
    if (!current || current.page !== "find" || lesson.finished) return;
    const ask = Curriculum.prompt(current.id, lesson.rounds[lesson.index].answer);
    play(ask.id, clean(ask.text));
  }

  function playItem(id, play) {
    const thing = items[id];
    play(thing.voice || id, clean(thing.name));
  }

  function animate(root, id) {
    const board = root.querySelector("[data-lesson-board]");
    if (!board) return;
    board.dataset.motion = "";
    void board.offsetWidth;
    board.dataset.motion = id;
    const hit = board.querySelector('[data-lesson-item="' + id + '"]');
    if (!hit) return;
    board.querySelectorAll(".lesson-moving").forEach(function (element) { element.classList.remove("lesson-moving"); });
    hit.classList.add("lesson-moving");
  }

  function handle(key, target, root, hooks) {
    const current = route(key);
    const action = target.dataset.catalog;
    const id = target.dataset.lessonItem;
    if (action === "show" && current.page === "learn") {
      const previous = root.querySelector(".selected-card");
      if (previous) previous.classList.remove("selected-card");
      lesson.selected = id;
      target.classList.add("selected-card");
      root.querySelector(".lesson-feedback").textContent = clean(items[id].name);
      animate(root, id);
      playItem(id, hooks.play);
      return;
    }
    if (current.page !== "find") return;
    if (action === "repeat") {
      hooks.repeat();
      return;
    }
    if (lesson.finished) return;
    if (action === "listen") {
      prompt(key, hooks.play);
      return;
    }
    if (action === "answer" && !lesson.correct) {
      const round = lesson.rounds[lesson.index];
      lesson.selected = id;
      lesson.correct = round.answer === id;
      if (lesson.correct) hooks.star();
      else lesson.misses++;
      hooks.render();
      if (lesson.correct) {
        animate(root, id);
        hooks.fly(root.querySelector(".correct-card"));
        root.querySelector('[data-catalog="next"]').focus({preventScroll:true});
        hooks.play("applause", "Верно!");
      } else {
        root.querySelector('[data-lesson-item="' + id + '"]').focus({preventScroll:true});
        hooks.play("old/retry", "Попробуй ещё.");
      }
      return;
    }
    if (action !== "next" || !lesson.correct) return;
    if (lesson.index + 1 === lesson.rounds.length) {
      lesson.finished = true;
      hooks.render();
      hooks.play("final-applause", "Молодец!");
      root.querySelector('[data-catalog="repeat"]').focus({preventScroll:true});
      return;
    }
    lesson.index++;
    lesson.selected = null;
    lesson.correct = false;
    lesson.misses = 0;
    hooks.render();
    root.querySelector('[data-catalog="listen"]').focus({preventScroll:true});
    prompt(key, hooks.play);
  }

  return { route:route, enter:enter, home:home, render:render, handle:handle, prompt:prompt };
})();
