"use strict";

const FirstWords = (function () {
  const base = "./assets/words/";
  const routes = {
    "words-transport": { title: "Транспорт", art: "car", color: "sky" },
    "words-children": { title: "Дети", art: "girl", color: "peach" },
    "words-village": { title: "В деревне", art: "cow", color: "leaf" },
    "words-forest": { title: "В лесу", art: "fox", color: "leaf" },
    "words-toys": { title: "Игрушки", art: "teddy", color: "peach" },
    "words-numbers": { title: "Цифры", art: "play-ball", color: "butter" },
    "words-find": { title: "Где мяч?", art: "ball", color: "sky", sticker: "Мячик" },
    "words-animals": { title: "Кто как говорит?", art: "duck", color: "leaf", sticker: "Уточка" },
    "words-bubbles": { title: "Ещё пузырей!", art: "otter", color: "sky", sticker: "Пузыри" },
    "words-feed": { title: "Покорми выдру", art: "apple", color: "peach", sticker: "Яблочко" },
    "words-sort": { title: "Разложи по местам", art: "basket", color: "butter", sticker: "Корзинка" },
  };

  const objects = {
    car: "Машина", wheel: "Колесо", wheels: "Колесо", door: "Дверь",
    window: "Окно", light: "Фара", head: "Голова", eye: "Глаз", nose: "Нос",
    mouth: "Рот", hand: "Рука", "hand-right": "Рука", foot: "Нога", "foot-right": "Нога", cow: "Корова", hen: "Курица",
    sheep: "Овца", duck: "Утка", ball: "Мяч", cup: "Чашка", apple: "Яблоко",
    toy: "Машинка", pillow: "Подушка", basket: "Корзина", garage: "Гараж",
    table: "Стол", otter: "Выдра", fox: "Лиса", squirrel: "Белка", hedgehog: "Ёжик", owl: "Сова",
    "play-ball": "Мяч", truck: "Грузовик", teddy: "Мишка", rings: "Пирамидка",
  };

  const animals = Curriculum.village;
  const forest = Curriculum.forest;
  const toys = ["play-ball", "truck", "teddy", "rings", "toy", "bell", "kite"];
  const calls = { cow: "Му-у!", hen: "Ко-ко-ко!", sheep: "Бе-е!", duck: "Кря-кря!", owl: "Ух-ух!",
    dog: "Гав!", cat: "Мяу!", pig: "Хрю!", goat: "Ме-е!", goose: "Га-га!" };
  for (const id of animals.concat(forest, ["bell","kite","watering-can"])) {
    objects[id] = Curriculum.clean(Curriculum.items[id].name);
  }
  const numbers = [
    ["Один", "Один мячик"], ["Два", "Два мячика"], ["Три", "Три мячика"],
    ["Четыре", "Четыре мячика"], ["Пять", "Пять мячиков"],
  ];
  const places = ["words-transport", "words-children", "words-village", "words-forest", "words-toys", "words-numbers"];
  const findRounds = [
    { choices: ["ball", "cup"], answer: "ball", prompt: "Где мяч?" },
    { choices: ["apple", "toy"], answer: "toy", prompt: "Где машинка?" },
    { choices: ["cup", "apple"], answer: "apple", prompt: "Где яблоко?" },
    { choices:["teddy","cup"], answer:"cup", prompt:"Где чашка?", voice:"ask-cup" },
    { choices:["rings","teddy"], answer:"teddy", prompt:"Где мишка?", voice:"ask-teddy" },
    { choices:["watering-can","bell"], answer:"watering-can", prompt:"Где лейка?", voice:"ask-watering-can" },
    { choices:["teddy","bell"], answer:"bell", prompt:"Где колокольчик?", voice:"ask-bell" },
    { choices:["kite","toy"], answer:"kite", prompt:"Где воздушный змей?", voice:"ask-kite" },
    { choices:["rings","truck"], answer:"rings", prompt:"Где пирамидка?", voice:"ask-rings" },
  ];
  const feedRounds = [
    { choices: ["apple", "toy"], answer: "apple", prompt: "Дай выдре яблоко.", result: "Выдра ест." },
    { choices: ["pillow", "cup"], answer: "cup", prompt: "Дай выдре попить.", result: "Выдра пьёт." },
    { choices: ["pillow", "ball"], answer: "pillow", prompt: "Дай выдре подушку.", result: "Выдра спит." },
  ];
  const sortRounds = [
    { item: "ball", choices: ["garage", "basket"], answer: "basket", prompt: "Положи мяч в корзину." },
    { item: "toy", choices: ["table", "garage"], answer: "garage", prompt: "Поставь машинку в гараж." },
    { item: "cup", choices: ["table", "basket"], answer: "table", prompt: "Поставь чашку на стол." },
  ];
  const taskConfig = {
    "words-find": { rounds: findRounds, backdrop: "nursery" },
    "words-feed": { rounds: feedRounds, backdrop: "nursery" },
    "words-sort": { rounds: sortRounds, backdrop: "road" },
  };

  const carParts = [
    ["car", "whole"], ["window", "window"], ["door", "door"], ["wheel", "wheel"], ["wheels", "wheels"], ["light", "light"],
  ];
  const bodyParts = [
    ["head", "head"], ["eye", "eye"], ["nose", "nose"], ["mouth", "mouth"], ["hand", "hand"], ["foot", "foot"],
    ["hand-right", "hand-right"], ["foot-right", "foot-right"],
  ];
  let activity;

  function hasRoute(route) { return route === "words" || Object.prototype.hasOwnProperty.call(routes, route); }

  function enter(route) {
    activity = { route: route, vehicle: "car", child: "girl", round: 0, selected: "", correct: false,
      heard: [], turns: 0, popped: [], number: 0 };
  }

  function stamp(id, label) {
    return '<img src="' + (Curriculum.items[id]?.art.startsWith("workshop:") ? Curriculum.src(Curriculum.items[id].art) : base + id + ".webp") + '" alt="' + (label || "") + '" draggable="false">';
  }

  function render(route) {
    if (route === "words") return map();
    if (route === "words-numbers") return numberScene();
    if (places.includes(route)) return scene(route);
    if (route === "words-animals") return animalGame();
    if (route === "words-bubbles") return bubbles();
    return task(route);
  }

  function heading(title, route) {
    return '<header class="words-header"><a class="back" href="' + (route === "words" ? "#" : "#pick/" + route) + '">' +
      (route === "words" ? "‹ Все игры" : "‹ Режимы") + '</a><h1 tabindex="-1">' + title + '</h1></header>';
  }

  function map() {
    const destinations = places.map(function (key) {
      return '<a class="place ' + key + '" href="#pick/' + key + '">' + routes[key].title + "</a>";
    }).join("");
    const games = Object.keys(routes).filter(function (key) { return routes[key].sticker; }).map(function (key) {
      const row = routes[key];
      return '<a class="words-mini ' + row.color + '" href="#pick/' + key + '">' + stamp(row.art) + '<strong>' + row.title + '</strong></a>';
    }).join("");
    return '<section class="words-book">' + heading("Первые слова", "words") +
      '<nav class="words-map" aria-label="Карта первых слов">' + destinations + '</nav>' +
      '<h2>Поиграем вместе</h2><nav class="words-mini-grid" aria-label="Мини-игры">' + games +
      '</nav><a class="word-audio-credit" href="' + base + 'audio-credits.txt">Источники звуков</a></section>';
  }

  function button(label, action, id, style) {
    return '<button type="button" class="' + (style || "secondary") +
      '" data-words="' + action + '" data-word="' + (id || "") + '">' + label + "</button>";
  }

  function scene(route) {
    const data = routes[route];
    const isTransport = route === "words-transport";
    const isChildren = route === "words-children";
    let view;
    let controls = "";
    let prompt;
    let selector = "";
    if (isTransport) {
      selector = vehiclePicker();
      const vehicle = activity.vehicle;
      if (vehicle === "car") {
        view = '<div class="words-stage road scene-car" data-stage>' + parts("car", carParts) + '</div>';
        controls = partList(carParts.filter(function (part) { return part[0] !== "wheels"; }));
        prompt = "Коснись машины";
      } else {
        const spec = TransportParts[vehicle];
        view = vehicleStage(vehicle, spec);
        controls = vehiclePartList(spec);
        prompt = "Коснись детали";
      }
      controls += '<a class="legacy-link" href="#learn/words-transport">Познакомиться</a>';
    } else if (isChildren) {
      selector = '<div class="child-switch" role="group" aria-label="Кого покажем">' +
        ["girl", "boy"].map(function (key) {
          const label = key === "girl" ? "Девочка" : "Мальчик";
          return '<button type="button" class="secondary" data-words="child" data-word="' + key +
            '" aria-pressed="' + (activity.child === key) + '">' + label + '</button>';
        }).join("") + '</div>';
      view = '<div class="words-stage nursery scene-children" data-stage>' + parts(activity.child, bodyParts) + '</div>';
      controls = partList(bodyParts.slice(0, 6));
      prompt = "Коснись и послушай";
    } else if (route === "words-village") {
      view = '<div class="words-stage meadow scene-village expanded-scene" data-stage>' + pictureButtons(animals, "animal") + '</div>';
      controls = '<p class="scene-hint">Коснись животного и послушай.</p>';
      prompt = "Кто живёт в деревне?";
    } else if (route === "words-forest") {
      view = '<div class="words-stage woodland scene-village scene-forest expanded-scene" data-stage>' +
        pictureButtons(forest, "animal") + '</div>';
      prompt = "Коснись зверя";
    } else {
      view = '<div class="words-stage playroom scene-village scene-toys" data-stage>' +
        pictureButtons(toys, "toy") + '</div>';
      prompt = "Коснись игрушки";
    }
    return '<section class="words-book">' + heading(data.title, route) + selector + view +
      '<p class="words-live" aria-live="polite">' + prompt +
      '</p>' + controls + '</section>';
  }

  function parts(id, list) {
    return '<div class="interactive-sprite sprite-' + id + '">' +
      stamp(id) +
      (id === "girl" || id === "boy" ? ["hand", "hand-right", "foot", "foot-right"].map(function (piece) {
        return '<span class="sprite-rest rest-' + piece + '"></span>';
      }).join("") : "") +
      list.map(function (entry) {
        const part = entry[0];
        const layer = entry[1];
        return '<span class="sprite-layer layer-' + layer + '" aria-hidden="true"></span>' +
          '<button type="button" class="hotspot hot-' + layer + '" data-words="part" data-word="' +
          part + '" aria-label="' + objects[part] + '"></button>';
      }).join("") + "</div>";
  }

  function partList(list) {
    return '<div class="detail-words" role="group" aria-label="Послушать названия">' +
      list.map(function (part) { return button(objects[part[0]], "part", part[0], "detail-button"); }).join("") +
      '</div>';
  }

  function vehiclePicker() {
    const choices = Curriculum.transport.map(function (id) {
      const vehicle = Curriculum.items[id];
      return '<button type="button" class="vehicle-choice" data-words="vehicle" data-word="' + id +
        '" aria-pressed="' + (activity.vehicle === id) + '"><img src="' + Curriculum.src(vehicle.art) +
        '" alt="" draggable="false"><span>' + Curriculum.clean(vehicle.name) + '</span></button>';
    });
    return '<div class="vehicle-picker" role="group" aria-label="Выбери транспорт">' + choices.join("") + '</div>';
  }

  function vehicleStage(id, spec) {
    const vehicle = Curriculum.items[id];
    const src = Curriculum.src(vehicle.art);
    const hotspots = spec.parts.map(function (part, index) {
      const [left, top, width, height] = part.box;
      return '<button type="button" class="hotspot vehicle-hotspot" data-words="vehicle-part" data-word="' + index +
        '" aria-label="' + part.label + '" style="left:' + left + '%;top:' + top + '%;width:' + width +
        '%;height:' + height + '%"></button>';
    });
    return '<div class="words-stage vehicle-stage ' + spec.scene + '" data-stage><div class="vehicle-sprite" style="--vehicle-ratio:' +
      spec.ratio + '"><img class="vehicle-base" src="' + src + '" alt="" draggable="false">' +
      '<img class="vehicle-piece" src="' + src + '" alt="" draggable="false">' +
      '<button type="button" class="hotspot hot-whole" data-words="vehicle" data-word="' + id +
      '" aria-label="' + Curriculum.clean(vehicle.name) + '"></button>' + hotspots.join("") + '</div></div>';
  }

  function vehiclePartList(spec) {
    const seen = new Set();
    const buttons = spec.parts.map(function (part, index) {
      if (seen.has(part.word)) return "";
      seen.add(part.word);
      return button(part.label, "vehicle-part", String(index), "detail-button");
    });
    return '<div class="detail-words" role="group" aria-label="Послушать названия деталей">' + buttons.join("") + '</div>';
  }

  function pictureButtons(items, action) {
    return items.map(function (id) {
      return '<button type="button" class="animal animal-' + id + '" data-words="' + action + '" data-word="' + id + '"' +
        ' aria-label="' + objects[id] + '"><img src="' + Curriculum.src(Curriculum.items[id]?.art || id) +
        '" alt="" draggable="false"><span>' + objects[id] + '</span></button>';
    }).join("");
  }

  function numberScene() {
    const selected = activity.number;
    const balls = numbers.slice(0, selected).map(function (label, index) {
      const count = index + 1;
      return '<button type="button" class="count-ball" style="--arrival:' + index * 75 +
        'ms" data-words="count" data-word="' + count + '" aria-label="' + label[0] + '">' +
        stamp("play-ball") + '<span>' + count + '</span></button>';
    }).join("");
    const digits = numbers.map(function (label, index) {
      const digit = index + 1;
      return '<button type="button" class="number-button number-' + digit + '" data-words="digit" data-word="' +
        digit + '" aria-label="' + label[0] + '" aria-pressed="' + (digit === selected) + '">' + digit + '</button>';
    }).join("");
    return '<section class="words-book words-game">' + heading("Цифры", "words-numbers") +
      '<div class="words-stage number-bank"><div class="number-things count-' + selected + '" role="group" aria-label="Мячи для счёта">' + balls +
      '</div></div><p class="words-live" aria-live="polite">' + (selected ? numbers[selected - 1][1] : "Коснись цифры") +
      '</p><div class="number-picks" role="group" aria-label="Цифры от одного до пяти">' + digits + '</div></section>';
  }

  function progress(now, total) {
    let dots = "";
    for (let index = 0; index < total; index++) dots += index < now ? '<span class="done"></span>' : '<span></span>';
    return '<div class="words-progress" role="progressbar" aria-label="Прогресс" aria-valuenow="' +
      now + '" aria-valuemin="0" aria-valuemax="' + total + '">' + dots + "</div>";
  }

  function animalGame() {
    return '<section class="words-book words-game">' + heading(routes[activity.route].title, activity.route) +
      progress(Math.min(activity.heard.length, 3), 3) +
      '<div class="words-stage meadow scene-village expanded-scene" data-stage>' + pictureButtons(animals, "animal") + '</div>' +
      '<p class="words-live" aria-live="polite">Коснись трёх разных животных</p></section>';
  }

  function bubbles() {
    const numbers = [0, 1, 2, 3, 4, 5];
    const show = activity.turns > 0;
    const done = activity.turns >= 3;
    return '<section class="words-book words-game">' + heading(routes[activity.route].title, activity.route) +
      progress(activity.turns, 3) + '<div class="words-stage bubble-stage" data-stage>' +
      '<div class="bubble-otter">' + stamp("otter") + '</div>' +
      (show ? numbers.filter(function (id) { return !activity.popped.includes(String(id)); }).map(function (id) {
        return '<button type="button" class="bubble bubble-' + id +
          '" aria-label="Лопнуть пузырь" data-words="pop" data-word="' + id + '"></button>';
      }).join("") : "") +
      '</div><p class="words-live" aria-live="polite">' + (show ? "Лопай пузыри!" : "Покажи или нажми «Ещё»") +
      '</p><div class="actions words-actions">' +
      (done ? "" : button("Ещё!", "bubbles", "", "primary")) +
      '</div></section>';
  }

  function task(route) {
    const config = taskConfig[route];
    const round = config.rounds[activity.round];
    const isFeed = route === "words-feed";
    const isSort = route === "words-sort";
    let preview;
    if (isFeed) preview = stamp("otter", "Выдра");
    else if (isSort && activity.correct) {
      preview = '<div class="sort-target">' + stamp(round.answer, objects[round.answer]) + '</div>' +
        '<div class="sort-moving">' + stamp(round.item, objects[round.item]) + '</div>';
    } else if (isSort) preview = stamp(round.item, objects[round.item]);
    else if (activity.correct) preview = stamp(round.answer, objects[round.answer]);
    else preview = '<span class="find-sign" aria-hidden="true">?</span>';
    const feedback = activity.correct ? (round.result || "Да, верно!") : activity.selected ? "Попробуй другую картинку" : "";
    const stage = '<div class="words-stage ' + config.backdrop + ' task-stage ' + route +
      (activity.correct ? ' task-done item-' + round.answer : '') + '" data-stage>' + preview +
      (activity.correct && isFeed ? '<span class="task-gift">' + stamp(round.answer) + '</span>' : "") + '</div>';
    const answers = '<div class="words-answers">' + round.choices.map(function (key) {
      const chosen = activity.selected === key;
      return '<button type="button" class="words-choice' + (chosen ? (activity.correct ? " chosen" : " retry") : "") +
        '" data-words="choose" data-word="' + key + '"' + (activity.correct ? " disabled" : "") +
        ' aria-label="' + objects[key] + '">' + stamp(key) + '<span>' + objects[key] + '</span></button>';
    }).join("") + '</div>';
    return '<section class="words-book words-game">' + heading(routes[route].title, route) +
      progress(activity.round + (activity.correct ? 1 : 0), config.rounds.length) +
      '<p class="words-question">' + round.prompt + '</p>' + stage + answers +
      '<p class="words-live" aria-live="polite">' + feedback + '</p><div class="actions words-actions">' +
      button("🔊 Послушать", "listen") +
      '</div></section>';
  }

  function mark(root, name, label) {
    const stage = root.querySelector("[data-stage]");
    const live = root.querySelector(".words-live");
    if (live) live.textContent = label;
    if (!stage) return;
    stage.dataset.motion = "";
    void stage.offsetWidth;
    stage.dataset.motion = name;
  }

  function moveVehiclePart(root, index, say) {
    const parts = TransportParts[activity.vehicle].parts;
    const part = parts[index];
    const buttonIndex = parts.findIndex(function (piece) { return piece.word === part.word; });
    const sprite = root.querySelector(".vehicle-sprite");
    sprite.classList.remove("vehicle-separating");
    const previous = root.querySelector(".part-selected");
    if (previous) previous.classList.remove("part-selected");
    root.querySelector('.detail-button[data-word="' + buttonIndex + '"]').classList.add("part-selected");
    sprite.dataset.pieceMotion = part.motion;
    sprite.style.setProperty("--piece-mask", part.mask);
    sprite.style.setProperty("--vehicle-cutout", part.cutout);
    sprite.style.setProperty("--piece-origin", part.origin);
    mark(root, "vehicle-part", part.label);
    sprite.classList.add("vehicle-separating");
    say(part.word, part.label);
  }

  function listen(route, say) {
    if (taskConfig[route]) {
      const round = taskConfig[route].rounds[activity.round];
      say(round.voice || route.slice(6) + "-" + activity.round, round.prompt);
    }
  }

  function handle(target, root, hooks) {
    const action = target.dataset.words;
    const id = target.dataset.word;
    const route = activity.route;
    const say = hooks.say;
    switch (action) {
      case "vehicle": {
        if (activity.vehicle !== id) {
          activity.vehicle = id;
          hooks.render();
          root.querySelector('.vehicle-choice[aria-pressed="true"]').focus({ preventScroll: true });
        }
        const sprite = root.querySelector(".vehicle-sprite");
        if (sprite) sprite.classList.remove("vehicle-separating");
        const piece = root.querySelector(".part-selected");
        if (piece) piece.classList.remove("part-selected");
        const label = Curriculum.clean(Curriculum.items[id].name);
        mark(root, id === "car" ? "car" : "vehicle", label);
        say(id, label);
        break;
      }
      case "vehicle-part":
        moveVehiclePart(root, Number(id), say);
        break;
      case "part":
        mark(root, id, objects[id]);
        say(id === "wheels" ? "wheel" : id.replace("-right", ""), objects[id]);
        break;
      case "child":
        activity.child = id;
        hooks.render();
        root.querySelector('[data-words="child"][aria-pressed="true"]').focus();
        mark(root, "hand", id === "girl" ? "Девочка" : "Мальчик");
        say(id, id === "girl" ? "Девочка" : "Мальчик");
        break;
      case "animal": {
        if (route === "words-animals" && !activity.heard.includes(id)) {
          activity.heard.push(id);
          if (activity.heard.length === 3) hooks.advance(hooks.finish, 2500);
          hooks.render();
          root.querySelector('[data-words="animal"][data-word="' + id + '"]').focus();
        }
        const label = calls[id] ? calls[id] + " " + objects[id] : objects[id];
        mark(root, id, label);
        say(id, label);
        break;
      }
      case "toy":
        mark(root, id, objects[id]);
        say(id, objects[id]);
        break;
      case "digit": {
        const digit = Number(id);
        const label = numbers[digit - 1];
        if (!label) return;
        activity.number = digit;
        hooks.render();
        root.querySelector('[data-words="digit"][aria-pressed="true"]').focus({ preventScroll: true });
        say("count-" + digit, label[0] + ". " + label[1] + ".");
        break;
      }
      case "count": {
        const label = numbers[Number(id) - 1];
        if (!label) return;
        target.classList.remove("count-tapped");
        void target.offsetWidth;
        target.classList.add("count-tapped");
        say("number-" + id, label[0]);
        break;
      }
      case "listen":
        listen(route, say);
        break;
      case "bubbles":
        if (activity.turns >= 3) return;
        activity.turns++;
        activity.popped = [];
        hooks.render();
        if (activity.turns === 3) hooks.advance(hooks.finish, 4000);
        say("more", "Ещё!");
        break;
      case "pop":
        if (target.disabled) return;
        activity.popped.push(id);
        target.classList.add("popped");
        target.disabled = true;
        hooks.pop();
        break;
      case "choose": {
        const round = taskConfig[route].rounds[activity.round];
        if (activity.correct) return;
        activity.selected = id;
        activity.correct = round.answer === id;
        hooks.render();
        if (activity.correct) hooks.advance(() => handle({dataset:{words:"next"}}, root, hooks));
        else root.querySelector(
          '[data-words="choose"][data-word="' + id + '"]').focus();
        if (activity.correct && route === "words-feed") say("feed-action-" + activity.round, round.result);
        else if (activity.correct) say(id, objects[id]);
        else say("try-again", "Попробуй другую картинку.");
        break;
      }
      case "next":
        if (!activity.correct) return;
        if (activity.round + 1 === taskConfig[route].rounds.length) {
          hooks.finish();
          return;
        }
        activity.round++;
        activity.selected = "";
        activity.correct = false;
        hooks.render();
        root.querySelector('[data-words="listen"]').focus();
        listen(route, say);
        break;
      case "finish":
        if ((route === "words-bubbles" && activity.turns === 3) ||
          (route === "words-animals" && activity.heard.length >= 3)) hooks.finish();
        break;
    }
  }

  return { hasRoute: hasRoute, enter: enter, render: render, routes: routes, handle: handle, listen: listen, base: base };
})();
