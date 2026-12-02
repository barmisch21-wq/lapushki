export const sections = {
  speech: {
    title:"Звуки и слова", description:"Послушай, поиграй и попробуй повторить.",
    games:["sounds", "words"], art:["bell", "can"], theme:"honey",
  },
  thinking: {
    title:"Логика и внимание", description:"Подбирай размеры и собирай картинки.",
    games:["size", "puzzle"], art:["kite", "flower"], theme:"mint",
  },
};

export const games = {
  sounds: {
    section:"speech", title:"Звуки вокруг", description:"Постучи, позвени и послушай.", art:"door", theme:"mint",
    rounds:[
      {id:"knock", art:"door", name:"Дверца", prompt:"Постучи в дверцу.", result:"Тук-тук! Дверь открылась."},
      {id:"bell", art:"bell", name:"Колокольчик", prompt:"Позвони в колокольчик.", result:"Динь! Колокольчик звенит."},
      {id:"drop", art:"can", name:"Лейка", prompt:"Лей воду.", result:"Кап-кап! Вода капает."},
      {id:"bounce", art:"ball", name:"Мяч", prompt:"Подбрось мяч.", result:"Бух! Мяч подпрыгнул."},
    ],
  },
  words: {
    section:"speech", title:"Слова в деле", description:"Дай, кати, попроси ещё.", art:"otter", theme:"rose",
    rounds:[
      {id:"give", prompt:"Дай выдре яблоко.", answer:"apple", choices:["apple","ball"], result:"На, яблоко!"},
      {id:"roll", prompt:"Покати мячик.", answer:"ball", choices:["teddy","ball"], result:"Мяч катится!"},
      {id:"more", prompt:"Ещё пузырей?", answer:"more", choices:["more"], result:"Ещё пузырей!"},
    ],
  },
  size: {
    section:"thinking", title:"Большой и маленький", description:"Найди место для каждой игрушки.", art:"rings", theme:"honey",
    rounds:[
      {art:"ball", order:["big","small"]},
      {art:"teddy", order:["small","big"]},
      {art:"rings", order:["big","small"]},
      {art:"apple", order:["small","big"]},
      {art:"boat", order:["big","small"]},
      {art:"bell", order:["small","big"]},
    ],
  },
  puzzle: {
    section:"thinking", title:"Собери картинку", description:"Найди место для каждой детали.", art:"boat", theme:"sky",
    rounds:[
      {art:"kite", name:"Воздушный змей", cuts:[0,47,100], order:[1,0], result:"Воздушный змей летит!"},
      {art:"apple", name:"Яблоко", layout:"diagonal", order:[1,0], result:"Яблоко!"},
      {art:"boat", name:"Кораблик", cuts:[0,39,70,100], order:[2,0,1], result:"Кораблик плывёт!"},
      {art:"flower", name:"Цветок", cuts:[0,43,70,100], order:[1,2,0], result:"Вот цветок!"},
      {art:"teddy", name:"Мишка", layout:"four", order:[2,0,3,1], result:"Мишка!"},
      {art:"rings", name:"Пирамидка", layout:"four", order:[1,3,0,2], result:"Пирамидка!"},
      {art:"bell", name:"Колокольчик", layout:"fan", order:[3,1,2,0], result:"Колокольчик!"},
      {art:"toy", name:"Машинка", layout:"six", order:[4,0,2,5,1,3], result:"Машинка!"},
      {art:"can", name:"Лейка", layout:"six", order:[1,4,0,5,2,3], result:"Лейка!"},
    ],
  },
};

export const names = {apple:"Яблоко", ball:"Мяч", teddy:"Мишка", rings:"Пирамидка", more:"Ещё!"};
export const sizes = {small:"Маленький", big:"Большой"};
export const sizeNames = {
  ball:{small:"Маленький мяч",big:"Большой мяч"},
  teddy:{small:"Маленький мишка",big:"Большой мишка"},
  apple:{small:"Маленькое яблоко",big:"Большое яблоко"},
  boat:{small:"Маленький кораблик",big:"Большой кораблик"},
  bell:{small:"Маленький колокольчик",big:"Большой колокольчик"},
  rings:{small:"Маленькая пирамидка",big:"Большая пирамидка"},
};
export const parts = ["Верхняя часть","Средняя часть","Нижняя часть"];

const localArt = new Set(["bell","can","door","kite","boat","flower"]);
export function picture(key) {
  if (localArt.has(key)) return "./art/" + key + ".webp";
  return "../assets/words/" + (key === "ball" ? "play-ball" : key) + ".webp";
}
