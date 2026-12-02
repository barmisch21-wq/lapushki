import { sections, games, names, parts, picture, sizes, sizeNames } from "./lessons.js?v=13";

const img = (id, css = "") => '<img class="' + css + '" src="' + picture(id) + '" alt="" draggable="false">';
const action = (id, label, css = "secondary", extra = "") =>
  '<button type="button" class="' + css + '" data-action="' + id + '"' + extra + '>' + label + '</button>';
const back = section => '<a class="back" href="#' + section + '">‹ К разделу</a>';

export function menu(key) {
  const section = sections[key];
  return '<nav class="tabs" aria-label="Разделы мастерской">' + Object.entries(sections).map(([id, entry]) =>
    '<a href="#' + id + '"' + (id === key ? ' aria-current="page"' : '') + '>' + entry.title + '</a>'
  ).join("") + '</nav><section class="intro theme-' + section.theme + '"><div class="intro-text">' +
    '<h1 tabindex="-1">' + section.title + '</h1><p>' + section.description + '</p></div>' +
    '<div class="intro-art" aria-hidden="true">' + section.art.map(id => img(id)).join("") +
    '</div></section><nav class="game-grid" aria-label="Игры раздела">' + section.games.map(id => {
      const game = games[id];
      return '<a class="game-card theme-' + game.theme + '" href="#' + id + '">' + img(game.art) +
        '<div><strong>' + game.title + '</strong><small>' + game.description + '</small></div></a>';
    }).join("") + '</nav>';
}

export function progress(game, state) {
  return game.rounds.map((_, i) =>
    '<span class="' + (i < state.index || (i === state.index && state.done) ? 'done' : i === state.index ? 'current' : '') +
    '" aria-hidden="true"></span>').join("");
}

export function prompt(key, round) {
  if (key === "puzzle") return "Поставь детали на место.";
  if (key === "size") return "Положи игрушку на место по размеру.";
  return round.prompt;
}

function soundScene(round) {
  let detail = "";
  let inside = "";
  if (round.id === "knock") inside = '<span class="door-light" aria-hidden="true"></span>';
  if (round.id === "bell") detail = '<div aria-hidden="true"><i class="ripple"></i><i class="ripple"></i></div>';
  if (round.id === "drop") {
    detail = img("flower", "splash-plant") + '<div aria-hidden="true">' + '<i class="drop"></i>'.repeat(3) + '</div>';
  }
  return '<div class="scene scene-' + round.id + '">' + detail +
    action("hear", inside + img(round.art), "sound-prop", ' aria-label="' + round.name + '"') + '</div>';
}

function wordsScene(round, state) {
  const bubbles = round.id !== "more" ? "" :
    '<div class="bubbles" aria-hidden="true">' + [18,29,36,44,53,64,73,83].map((left, i) =>
      '<i class="bubble" style="--x:' + left + '%;--size:' + (23 + i % 4 * 9) + 'px;--delay:' + i * .065 + 's"></i>'
    ).join("") + '</div>';
  return '<div class="scene scene-words">' + img("otter", "guide") + bubbles +
    '<div class="word-choices">' + round.choices.map(key =>
      action("word", (key === "more" ? "" : img(key)) + names[key],
        "word-choice" + (state.done && round.answer === key ? " selected" : ""), ' data-choice="' + key + '"')
    ).join("") + '</div></div>';
}

const done = (state, id) => state.placed.has(id);
const picked = (state, id) => state.selected === id;
const targetClass = (state, id) => state.hint === id ? " hint" : "";
const pressed = (state, id) => ' aria-pressed="' + picked(state, id) + '"';
const disabled = (state, id) => done(state, id) ? " disabled" : "";

function sizeScene(round, state) {
  const order = state.index % 2 === 0 ? ["small","big"] : ["big","small"];
  const place = id => action("place", img(round.art) + '<span>' + sizeNames[round.art][id].split(' ')[0] + '</span>',
    "fit-target size-target" + targetClass(state, id) + (done(state, id) ? " placed" : "") +
    (state.latest === id ? " fresh" : ""), ' data-target="' + id + '"' + disabled(state, id));
  const board = '<div class="scene"><div class="targets-size">' + order.map(place).join("") + '</div></div>';
  if (state.placed.size === order.length) return board;
  return board + '<div class="tray" style="--count:2" aria-label="Игрушки">' + round.order.map(id =>
      action("pick", img(round.art), "piece" + (picked(state, id) ? " selected" : ""),
        ' data-piece="' + id + '" aria-label="' + sizeNames[round.art][id] + '"' + pressed(state, id) + disabled(state, id))
    ).join("") + '</div>';
}

// Shared vertices keep each silhouette and its touch target aligned.
const layouts = {
  diagonal:["0,0 100,0 0,100","100,0 100,100 0,100"],
  four:["0,0 55,0 46,53 0,44","55,0 100,0 100,57 46,53","0,44 46,53 54,100 0,100","46,53 100,57 100,100 54,100"],
  fan:["0,0 100,0 46,54","100,0 100,100 46,54","100,100 0,100 46,54","0,100 0,0 46,54"],
  six:["0,0 34,0 30,52 0,45","34,0 69,0 65,47 30,52","69,0 100,0 100,55 65,47",
    "0,45 30,52 38,100 0,100","30,52 65,47 69,100 38,100","65,47 100,55 100,100 69,100"]
};
function cut(round, id) {
  if (round.layout) {
    const points = layouts[round.layout][id].split(" ").map(pair => pair.split(",").map(Number));
    const axis = n => points.map(p => p[n]);
    const shift = a => 50 - (Math.min(...a) + Math.max(...a)) / 2;
    return "--mask:polygon(" + points.map(([x,y]) => x+"% "+y+"%").join(",") + ");--dx:" +
      shift(axis(0)) + "%;--dy:" + shift(axis(1)) + "%";
  }
  const index = Number(id);
  const start = round.cuts[index];
  const end = round.cuts[index + 1];
  return '--from:' + start + '%;--to:' + (100 - end) + '%;--height:' + (end - start) +
    '%;--lift:' + (50 - (start + end) / 2) + '%';
}

function puzzleScene(round, state) {
  const ids = round.order.map((_, i) => String(i));
  const name = id => round.layout ? "Деталь " + (Number(id)+1) : ids.length === 2 && id === "1" ? parts[2] : parts[id];
  const assembled = state.placed.size === ids.length;
  const layers = ids.filter(id => done(state, id)).map(id =>
    '<img class="puzzle-layer" style="' + cut(round, id) + '" src="' + picture(round.art) + '" alt="" draggable="false">'
  );
  const board = '<div class="scene"><div class="puzzle-board' + (round.layout ? ' shaped' : '') + (assembled ? ' complete' : '') + '">' +
    img(round.art, "puzzle-base") + layers.join("") +
    (assembled ? img(round.art, "puzzle-full " + round.art) : "") +
    ids.map(id => action("place", "", "fit-target puzzle-target" + targetClass(state, id),
      ' data-target="' + id + '" style="' + cut(round, id) + '" aria-label="' + name(id) + '"' + disabled(state, id))
    ).join("") + '</div></div>';
  if (assembled) return board;
  return board + '<div class="tray" style="--count:' + Math.min(ids.length, 3) + '" aria-label="Детали картинки">' + round.order.map(String).map(id =>
      action("pick", '<span class="fragment" style="' + cut(round, id) + '">' + img(round.art) + '</span>',
        "piece" + (picked(state, id) ? " selected" : ""), ' data-piece="' + id + '" aria-label="' +
        name(id) + '"' + pressed(state, id) + disabled(state, id))
    ).join("") + '</div>';
}

const views = { sounds:soundScene, words:wordsScene, size:sizeScene, puzzle:puzzleScene };

export function roundView(key, state) {
  const game = games[key];
  const round = game.rounds[state.index];
  return '<section class="round"><header class="round-nav">' + back(game.section) +
    '<div class="progress" role="progressbar" aria-label="Пройдено раундов" aria-valuemin="0" aria-valuemax="' +
    game.rounds.length + '" aria-valuenow="' + (state.index + Number(state.done)) + '">' + progress(game,state) +
    '</div></header><h1 tabindex="-1">' + game.title + '</h1><div class="instruction"><p>' +
    prompt(key, round) + '</p>' + action("prompt", "♪ Послушать") +
    '</div>' + views[key](round, state) + '<footer class="round-footer"><p class="feedback" aria-live="polite">' +
    state.message + '</p></footer></section>';
}

export function finale(game) {
  return '<section class="finale"><div class="finale-star" aria-hidden="true">★</div><h1 tabindex="-1">Здорово!</h1>' +
    '<p>В копилке +' + game.rounds.length + ' ★</p><div class="finale-actions">' + back(game.section) +
    action("again", "Ещё раз", "primary") + '</div></section>';
}
