import { games, sections, sizeNames } from "./lessons.js?v=13";
import { menu, roundView, finale, progress } from "./views.js?v=13";

const app = document.querySelector("#app");
const stars = document.querySelector("#total");
const bank = stars.closest("a");
const sound = document.querySelector("#sound");
const narrator = new Audio();
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const routes = new Map(Object.entries({ ...sections, ...games }));
const keyOfPage = () => routes.has(location.hash.slice(1)) ? location.hash.slice(1) : "speech";
let page;
let state;
let drag;
let suppressClick = 0;
let soundOn = setting("lapushki.sound") !== "off";
let earned = readBank();

function setting(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}

function save(key, value) {
  try { localStorage.setItem(key, value); } catch {}
}

function count(value) {
  return Number.isSafeInteger(Number(value)) && Number(value) >= 0 ? Number(value) : 0;
}

function readBank() {
  try {
    const saved = JSON.parse(setting("lapushki.rewards"));
    if (saved && Array.isArray(saved.stickers)) return { stars:count(saved.stars), stickers:saved.stickers };
  } catch {}
  return { stars:0, stickers:[] };
}

function updateBank() {
  const total = count(setting("lapushki.stars")) + earned.stars;
  stars.textContent = total;
  bank.setAttribute("aria-label", "Копилка. Звёзд: " + total);
}

function updateSound() {
  sound.setAttribute("aria-pressed", String(soundOn));
  sound.title = soundOn ? "Выключить звук" : "Включить звук";
  sound.textContent = soundOn ? "♪" : "♩";
}

sound.addEventListener("click", () => {
  soundOn = !soundOn;
  save("lapushki.sound", soundOn ? "on" : "off");
  updateSound();
  if (!soundOn) narrator.pause();
});

function audio(id) {
  if (!soundOn) return;
  const effects = { celebrate:"../assets/celebration.mp3?v=3", click:"../assets/words/pop.mp3?v=4" };
  const names = {apple:"words/apple",teddy:"words/teddy",rings:"words/rings",toy:"words/toy",
    "name-bell":"catalog/bell",can:"catalog/watering-can"};
  const name = names[id];
  if (name) {
    const [group, file] = name.split("/");
    effects[id] = "../assets/"+group+"/voice/"+file+".mp3?v="+(group === "words" ? "4" : "13");
  }
  narrator.src = effects[id] || "./voice/" + id + ".mp3";
  narrator.play().catch(() => {});
}

function current() {
  return games[page].rounds[state.index];
}

function listen() {
  if (state.finished) return;
  audio(page === "size" || page === "puzzle" ? page : "ask-" + current().id);
}

function newRound(index = 0) {
  state = { index, selected:null, placed:new Set(), hint:null, latest:null, busy:false, done:false, finished:false, message:"" };
}

function draw(focus = false) {
  const game = games[page];
  app.innerHTML = game ? state.finished ? finale(game) : roundView(page, state) : menu(page);
  document.title = routes.get(page).title + " · Лапушки";
  if (focus) app.querySelector("h1")?.focus({preventScroll:true});
}

function cancelDrag() {
  releaseDrag()?.ghost?.remove();
}

function releaseDrag() {
  const moving = drag;
  drag = null;
  moving?.source.classList.remove("dragging");
  moving?.target?.classList.remove("drop-ready");
  return moving;
}

function openPage(key, withPrompt = false) {
  narrator.pause();
  cancelDrag();
  page = key;
  newRound();
  draw(withPrompt);
  window.scrollTo(0, 0);
  if (withPrompt && games[page]) listen();
}

window.addEventListener("hashchange", () => openPage(keyOfPage()));
window.addEventListener("pagehide", () => {
  narrator.pause();
  cancelDrag();
});
window.addEventListener("storage", event => {
  if (event.key === "lapushki.rewards" || event.key === "lapushki.stars") {
    earned = readBank();
    updateBank();
  } else if (event.key === "lapushki.sound") {
    soundOn = event.newValue !== "off";
    updateSound();
    if (!soundOn) narrator.pause();
  }
});

function feedback(message) {
  state.message = message;
  app.querySelector(".feedback").textContent = message;
}

function moveScene() {
  const scene = app.querySelector(".scene");
  scene.classList.remove("moving");
  void scene.offsetWidth;
  scene.classList.add("moving");
}

function starFlight() {
  if (reduced.matches || !Element.prototype.animate) return;
  const from = app.querySelector(".scene").getBoundingClientRect();
  const to = bank.getBoundingClientRect();
  const star = document.createElement("span");
  star.className = "flying-star";
  star.textContent = "★";
  star.setAttribute("aria-hidden", "true");
  const x = from.left + from.width / 2;
  const y = from.top + from.height / 2;
  star.style.left = x + "px";
  star.style.top = y + "px";
  document.body.append(star);
  const dx = to.left + to.width / 2 - x;
  const dy = to.top + to.height / 2 - y;
  star.animate([
    { transform:"translate(-50%,-50%) scale(.5)", opacity:0 },
    { transform:"translate(-50%,-90%) scale(1.15)", offset:.22, opacity:1 },
    { transform:"translate(" + (dx - 21) + "px," + (dy - 21) + "px) rotate(24deg) scale(.38)", opacity:.7 },
  ], {duration:780,easing:"cubic-bezier(.28,.66,.52,1)"}).finished.catch(() => {}).then(() => star.remove());
}

function complete(message) {
  feedback(message);
  if (state.done) return;
  state.done = true;
  const latest = setting("lapushki.rewards") === null ? earned : readBank();
  earned = { stars:latest.stars + 1, stickers:latest.stickers };
  save("lapushki.rewards", JSON.stringify(earned));
  updateBank();
  const bar = app.querySelector(".progress");
  bar.setAttribute("aria-valuenow", state.index + 1);
  bar.innerHTML = progress(games[page], state);
  const completed = state;
  const started = Date.now();
  function proceed() {
    if (state !== completed || state.finished) return;
    if (document.hidden || (!narrator.paused && !narrator.ended && Date.now()-started < 9000)) {
      setTimeout(proceed, 220);
    } else next();
  }
  setTimeout(proceed, 2000);
  starFlight();
}

function ghostFrom(source) {
  const content = source.firstElementChild;
  if (!content) return null;
  const box = content.getBoundingClientRect();
  const ghost = document.createElement("span");
  ghost.className = "ghost";
  ghost.setAttribute("aria-hidden", "true");
  ghost.append(content.cloneNode(true));
  Object.assign(ghost.style, {left:box.left + "px", top:box.top + "px", width:box.width + "px", height:box.height + "px"});
  document.body.append(ghost);
  return ghost;
}

async function glide(ghost, destination, spin = false) {
  if (!ghost) return;
  try {
    if (!destination || reduced.matches || !ghost.animate) return;
    const from = ghost.getBoundingClientRect();
    const dx = destination.left + destination.width / 2 - from.left - from.width / 2;
    const dy = destination.top + destination.height / 2 - from.top - from.height / 2;
    Object.assign(ghost.style, {left:from.left + "px", top:from.top + "px", transform:""});
    await ghost.animate([
      {transform:"translate(0,0)"},
      {transform:"translate(" + dx * .55 + "px," + (dy * .55 - 15) + "px) rotate(" + (spin ? "190" : "-5") + "deg) scale(1.04)", offset:.58},
      {transform:"translate(" + dx + "px," + dy + "px) rotate(" + (spin ? "360" : "0") + "deg) scale(.91)"},
    ], {duration:spin ? 610 : 410, easing:"cubic-bezier(.24,.63,.4,1)", fill:"both"}).finished.catch(() => {});
  } finally {
    ghost.remove();
  }
}

async function performWord(button) {
  if (state.busy || state.done) return;
  const round = current();
  if (button.dataset.choice !== round.answer) {
    if (state.done) return;
    const target = app.querySelector('[data-choice="' + round.answer + '"]');
    target.classList.add("selected");
    feedback("Попробуй выбрать другую игрушку.");
    audio("retry");
    return;
  }
  const playing = state;
  const guide = app.querySelector(".guide").getBoundingClientRect();
  const destination = {left:guide.left + guide.width * .32,top:guide.top + guide.height * .51,
    width:guide.width * .34,height:guide.height * .28};
  state.busy = true;
  button.classList.add("selected");
  audio(round.id);
  await glide(ghostFrom(button), destination, round.id === "roll");
  if (state !== playing) return;
  state.busy = false;
  moveScene();
  complete(round.result);
}

function selectPiece(id) {
  state.selected = id;
  state.hint = null;
  for (const element of app.querySelectorAll("[data-piece]")) {
    const selected = element.dataset.piece === id;
    element.classList.toggle("selected", selected);
    element.setAttribute("aria-pressed", String(selected));
  }
  for (const element of app.querySelectorAll("[data-target].hint")) element.classList.remove("hint");
  feedback(page === "puzzle" ? "Найди место для детали." : "Коснись подходящего места.");
}

async function place(id, target, ghost) {
  if (state.busy || state.done || state.placed.has(id)) {
    ghost?.remove();
    return;
  }
  const source = app.querySelector('[data-piece="' + id + '"]');
  if (!source) {
    ghost?.remove();
    feedback("Сначала выбери игрушку или деталь.");
    return;
  }
  if (!target || target.disabled || target.dataset.target !== id) {
    selectPiece(id);
    state.hint = id;
    app.querySelector('[data-target="' + id + '"]').classList.add("hint");
    feedback("Попробуй место с подсветкой.");
    audio("retry");
    await glide(ghost, source.firstElementChild.getBoundingClientRect());
    return;
  }
  const playing = state;
  const restoreFocus = document.activeElement === source || document.activeElement === target;
  state.busy = true;
  const round = current();
  const finished = state.placed.size + 1 === (page === "size" ? 2 : round.order.length);
  if (page === "size") audio(id + (round.art === "apple" ? "-n" : round.art === "rings" ? "-f" : ""));
  else audio(finished ? (round.art === "bell" ? "name-bell" : round.art) : "click");
  await glide(ghost || ghostFrom(source), target.getBoundingClientRect());
  if (state !== playing) return;
  state.busy = false;
  state.selected = null;
  state.hint = null;
  state.latest = id;
  state.placed.add(id);
  state.message = page === "size" ? sizeNames[round.art][id] + '!' : "Деталь на месте.";
  draw();
  if (finished) {
    complete(page === "size" ? "Обе игрушки на своих местах!" : round.result);
  }
  if (restoreFocus && !finished) {
    app.querySelector("[data-piece]:not([disabled])")?.focus({preventScroll:true});
  }
}

function next() {
  if (!state.done) return;
  if (state.index + 1 === games[page].rounds.length) {
    state.finished = true;
    draw(true);
    window.scrollTo(0, 0);
    audio("celebrate");
  } else {
    newRound(state.index + 1);
    draw(true);
    window.scrollTo(0, 0);
    listen();
  }
}

app.addEventListener("click", event => {
  const link = event.target.closest('a[href^="#"]');
  const route = link?.getAttribute("href").slice(1);
  if (route && routes.has(route) && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
    event.preventDefault();
    if (route !== page) {
      history.pushState(null, "", "#" + route);
      openPage(route, true);
    }
    return;
  }
  const button = event.target.closest("[data-action]");
  if (!button || button.disabled) return;
  switch (button.dataset.action) {
    case "prompt": listen(); break;
    case "hear":
      if (state.done) break;
      moveScene();
      complete(current().result);
      audio(current().id);
      break;
    case "word": performWord(button); break;
    case "pick":
      if ((!event.detail || performance.now() > suppressClick) && !state.busy) selectPiece(button.dataset.piece);
      break;
    case "place": place(state.selected, button); break;
    case "next": next(); break;
    case "again": openPage(page, true); break;
  }
});

app.addEventListener("pointerdown", event => {
  const piece = event.target.closest("[data-piece]");
  if (!piece || piece.disabled || state.busy || drag || event.button !== 0) return;
  drag = { id:event.pointerId, source:piece, x:event.clientX, y:event.clientY, ghost:null, target:null };
  piece.setPointerCapture(event.pointerId);
});

app.addEventListener("pointermove", event => {
  if (!drag || drag.id !== event.pointerId) return;
  const dx = event.clientX - drag.x;
  const dy = event.clientY - drag.y;
  if (!drag.ghost && Math.hypot(dx, dy) > 8) {
    drag.ghost = ghostFrom(drag.source);
    drag.source.classList.add("dragging");
  }
  if (!drag.ghost) return;
  drag.ghost.style.transform = "translate(" + dx + "px," + dy + "px)";
  const over = document.elementFromPoint(event.clientX, event.clientY)?.closest("[data-target]");
  const target = over && !over.disabled && over.dataset.target === drag.source.dataset.piece ? over : null;
  if (target !== drag.target) {
    drag.target?.classList.remove("drop-ready");
    target?.classList.add("drop-ready");
    drag.target = target;
  }
});

app.addEventListener("pointerup", event => {
  if (!drag || drag.id !== event.pointerId) return;
  const { source, ghost } = releaseDrag();
  if (!ghost) return;
  suppressClick = performance.now() + 240;
  const target = document.elementFromPoint(event.clientX, event.clientY)?.closest("[data-target]");
  place(source.dataset.piece, target, ghost);
});

app.addEventListener("pointercancel", cancelDrag);
updateBank();
updateSound();
openPage(keyOfPage());
if (location.protocol === "https:" && "serviceWorker" in navigator) {
  navigator.serviceWorker.register("../sw.js").catch(() => {});
}
