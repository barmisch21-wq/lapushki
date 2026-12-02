"use strict";

const Curriculum = (function () {
  const clean = function (text) { return text.replace(/\+/g, ""); };

  function item(name, question, art, voice, effect) {
    return { name: name, question: question, art: art, voice: voice, effect: effect };
  }

  const items = {
    car: item("Маш+ина", "Гд+е маш+ина?", "car", "words/car"),
    truck: item("Грузов+ик", "Гд+е грузов+ик?", "@truck", null, "motor"),
    bus: item("Авт+обус", "Гд+е авт+обус?", "@bus", null, "bus"),
    tractor: item("Тр+актор", "Гд+е тр+актор?", "@tractor", null, "tractor"),
    bulldozer: item("Бульд+озер", "Гд+е бульд+озер?", "@bulldozer", null, "tracks"),
    boat: item("К+атер", "Гд+е к+атер?", "@boat", null, "water"),
    plane: item("Самол+ёт", "Гд+е самол+ёт?", "@plane", null, "plane"),
    train: item("Паров+оз", "Гд+е паров+оз?", "@train", null, "train"),
    girl: item("Д+евочка", "Гд+е д+евочка?", "girl", "words/girl"),
    boy: item("М+альчик", "Гд+е м+альчик?", "boy", "words/boy"),
    head: item("Голов+а", "Покаж+и г+олову.", "@head", "words/head"),
    eye: item("Гл+аз", "Покаж+и гл+аз.", "@eye", "words/eye"),
    nose: item("Н+ос", "Покаж+и н+ос.", "@nose", "words/nose"),
    mouth: item("Р+от", "Покаж+и р+от.", "@mouth", "words/mouth"),
    hand: item("Рук+а", "Покаж+и р+уку.", "@hand", "words/hand"),
    foot: item("Ног+а", "Покаж+и н+огу.", "@foot", "words/foot"),
    cow: item("Кор+ова", "Гд+е кор+ова?", "cow", "words/cow"),
    hen: item("К+урица", "Гд+е к+урица?", "hen", "words/hen"),
    sheep: item("Овц+а", "Гд+е овц+а?", "sheep", "words/sheep"),
    duck: item("+Утка", "Гд+е +утка?", "duck", "words/duck"),
    dog: item("Соб+ака", "Гд+е соб+ака?", "@dog", null, "dog"),
    cat: item("К+ошка", "Гд+е к+ошка?", "@cat", null, "cat"),
    pig: item("Свинь+я", "Гд+е свинь+я?", "@pig", null, "pig"),
    goat: item("Коз+а", "Гд+е коз+а?", "@goat", null, "goat"),
    goose: item("Г+усь", "Гд+е г+усь?", "@goose", null, "goose"),
    fox: item("Лис+а", "Гд+е лис+а?", "fox", "words/fox"),
    squirrel: item("Б+елка", "Гд+е б+елка?", "squirrel", "words/squirrel"),
    hedgehog: item("+Ёжик", "Гд+е +ёжик?", "hedgehog", "words/hedgehog"),
    owl: item("Сов+а", "Гд+е сов+а?", "owl", "words/owl"),
    wolf: item("В+олк", "Гд+е в+олк?", "@wolf", null, "wolf"),
    bear: item("Медв+едь", "Гд+е медв+едь?", "@bear", null, "bear"),
    hare: item("З+аяц", "Гд+е з+аяц?", "@hare", null, "hop"),
    moose: item("Л+ось", "Гд+е л+ось?", "@moose", null, "hooves"),
    beaver: item("Б+обр", "Гд+е б+обр?", "@beaver", null, "splash"),
    raccoon: item("Ен+от", "Гд+е ен+от с полос+атым хвост+ом?", "@raccoon", null, "leaves"),
    woodpecker: item("Д+ятел", "Гд+е д+ятел?", "@woodpecker", null, "peck"),
    ball: item("М+яч", "Гд+е м+яч?", "play-ball", "words/play-ball"),
    teddy: item("М+ишка", "Гд+е м+ишка?", "teddy", "words/teddy"),
    rings: item("Пирам+идка", "Гд+е пирам+идка?", "rings", "words/rings"),
    toy: item("Маш+инка", "Гд+е маш+инка?", "toy", "words/toy"),
    apple: item("+Яблоко", "Гд+е +яблоко?", "apple", "words/apple"),
    cup: item("Ч+ашка", "Гд+е ч+ашка?", "cup", "words/cup"),
    pillow: item("Под+ушка", "Гд+е под+ушка?", "pillow"),
    basket: item("Корз+ина", "Гд+е корз+ина?", "basket", "words/basket"),
    garage: item("Гар+аж", "Гд+е гар+аж?", "garage", "words/garage"),
    table: item("Ст+ол", "Гд+е ст+ол?", "table", "words/table"),
    frog: item("Ляг+ушка", "Гд+е ляг+ушка?", "@frog"),
    fish: item("Р+ыба", "Гд+е р+ыба?", "@fish"),
    bell: item("Колок+ольчик","Гд+е колок+ольчик?","workshop:bell"),
    kite: item("Возд+ушный зм+ей","Гд+е возд+ушный зм+ей?","workshop:kite"),
    "watering-can": item("Л+ейка","Гд+е л+ейка?","workshop:can"),
    butterfly: item("Б+абочка", "Гд+е б+абочка?", "@butterfly"),
    turtle: item("Череп+аха", "Гд+е череп+аха?", "@turtle"),
    lemon: item("Лим+он", "Гд+е лим+он?", "@lemon"),
    circle: item("Кр+уг", "Найд+и кр+уг.", "shape:circle"),
    triangle: item("Треуг+ольник", "Найд+и треуг+ольник.", "shape:triangle"),
    square: item("Квадр+ат", "Найд+и квадр+ат.", "shape:square"),
    diamond: item("Р+омб", "Найд+и р+омб.", "shape:diamond"),
    star: item("Звезд+а", "Найд+и звезд+у.", "shape:star"),
    "red-bubble": item("Кр+асный пуз+ырь", "Гд+е кр+асный пуз+ырь?", "bubble:red", null, "bubble"),
    "blue-bubble": item("Голуб+ой пуз+ырь", "Гд+е голуб+ой пуз+ырь?", "bubble:blue", null, "bubble"),
    "yellow-bubble": item("Ж+ёлтый пуз+ырь", "Гд+е ж+ёлтый пуз+ырь?", "bubble:yellow", null, "bubble"),
  };
  const quantityNames = ["Од+ин", "Дв+а", "Тр+и", "Чет+ыре", "П+ять"];
  const appleNames = ["Одн+о +яблоко", "Дв+а +яблока", "Тр+и +яблока", "Чет+ыре +яблока", "П+ять +яблок"];
  for (let count = 1; count <= 5; count++) {
    items["digit-" + count] = item(quantityNames[count-1], "Покаж+и ц+ифру " + quantityNames[count-1].toLowerCase() + ".",
      "digit:" + count, "words/number-" + count);
    items["apples-" + count] = item(appleNames[count-1], "Гд+е " + appleNames[count-1].toLowerCase() + "?", "apples:" + count);
  }

  const transport = ["car","truck","bus","tractor","bulldozer","boat","plane","train"];
  const village = ["cow","hen","sheep","duck","dog","cat","pig","goat","goose"];
  const forest = ["fox","squirrel","hedgehog","owl","wolf","bear","hare","moose","beaver","raccoon","woodpecker"];
  const speechCards = [
    ["cat", "Кот", "Кот спит."],
    ["dog", "Пёс", "Пёс бежит."],
    ["frog", "Лягушка", "Лягушка прыгает."],
    ["fish", "Рыба", "Рыба плывёт."],
    ["duck", "Утка", "Утка крякает."],
    ["teddy", "Мишка", "Мишка сидит."],
    ["ball", "Мяч", "Мяч катится."],
    ["apple", "Яблоко", "Яблоко лежит."],
    ["cup", "Чашка", "Чашка стоит."],
    ["car", "Машина", "Машина едет."],
  ];

  function topic(title, color, art, choices, legacy, scene) {
    return { title: title, color: color, art: art, choices: choices, legacy: legacy, scene: scene };
  }

  const topics = {
    "words-transport": topic("Транспорт","sky","car",transport,"Детали транспорта","road"),
    "words-village": topic("В деревне","leaf","cow",village,"Прогулка по двору","meadow"),
    "words-forest": topic("В лесу","leaf","fox",forest,"Прогулка по лесу","woodland"),
    "words-children": topic("Дети","peach","girl",["girl","boy","head","eye","nose","mouth","hand","foot"],"Части тела на картинке","nursery"),
    "words-toys": topic("Игрушки","peach","teddy",["ball","truck","teddy","rings","toy","bell","kite"],"Игрушки в комнате","playroom"),
    speech: topic("Слова","peach","../speech.png",speechCards.map(function (card) { return card[0]; }),"Слова и фразы","playroom"),
    "words-find": topic("Где мяч?","sky","ball",["ball","cup","toy","apple","watering-can","bell","kite"],"Игра «Где мяч?»","playroom"),
    "words-animals": topic("Кто как говорит?","leaf","duck",village,"Послушать животных","meadow"),
    "words-bubbles": topic("Ещё пузырей!","sky","otter",["red-bubble","blue-bubble","yellow-bubble"],"Пускать пузыри","bubble-stage"),
    "words-feed": topic("Покорми выдру","peach","apple",["apple","cup","pillow"],"Покормить выдру","nursery"),
    "words-sort": topic("Разложи по местам","butter","basket",["basket","garage","table"],"Разложить игрушки","playroom"),
    "words-numbers": topic("Цифры","butter","play-ball",["digit-1","digit-2","digit-3","digit-4","digit-5"],"Считать мячики","number-bank"),
    counting: topic("Счёт","leaf","../counting.png",["apples-1","apples-2","apples-3","apples-4","apples-5"],"Посчитать яблоки","number-bank"),
    shapes: topic("Фигуры","sky","../shapes.png",["circle","triangle","square","diamond","star"],"Подобрать фигуру","playroom"),
    memory: topic("Парочки","butter","../memory.png",["butterfly","turtle","lemon","apple","ball","teddy","bell","kite"],"Открывать парочки","meadow"),
  };

  const groups = [
    { title:"Первые слова", id:"first", icon:"teddy", keys:["words-transport","words-village","words-forest","words-children","words-toys","speech"] },
    { title:"Играем вместе", id:"play", icon:"otter", keys:["words-find","words-animals","words-bubbles","words-feed","words-sort"] },
    { title:"Счёт и внимание", id:"thinking", icon:"../shapes.png", keys:["words-numbers","counting","shapes","memory"] },
  ];

  const ask = {
    memory: { id:"same", text:"Найд+и так+ую же карт+инку." },
    "words-feed": {
      apple: { id:"feed-apple", text:"Д+ай в+ыдре +яблоко." },
      cup: { id:"feed-cup", text:"Д+ай в+ыдре поп+ить." },
      pillow: { id:"feed-pillow", text:"Д+ай в+ыдре под+ушку." },
    },
    "words-sort": {
      basket: { id:"sort-basket", text:"Куд+а полож+ить м+яч?", example:"ball" },
      garage: { id:"sort-garage", text:"Куд+а пост+авить маш+инку?", example:"toy" },
      table: { id:"sort-table", text:"Куд+а пост+авить ч+ашку?", example:"cup" },
    },
  };

  function prompt(topicKey, id) {
    if (topicKey === "memory") return { id: ask.memory.id, text: ask.memory.text, example: id };
    if (topicKey === "words-animals") return { id:"call-" + id, text:"Посл+ушай. Кто +это?" };
    if (ask[topicKey]) return ask[topicKey][id];
    return { id:"ask-" + id, text:items[id].question };
  }

  function src(art) {
    if (art.startsWith("workshop:")) return "./workshop/art/" + art.slice(9) + ".webp";
    if (art.startsWith("@")) return "./assets/catalog/" + art.slice(1) + ".webp";
    if (art.startsWith("../")) return "./assets/" + art.slice(3);
    return "./assets/words/" + art + ".webp";
  }

  return { items:items, topics:topics, groups:groups, transport:transport, village:village, forest:forest,
    speechCards:speechCards, clean:clean, prompt:prompt, src:src };
})();
