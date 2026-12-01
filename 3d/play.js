const canvas = document.querySelector("#canvas");
const stage = document.querySelector("#stage");
const mode = document.querySelector("#mode");
const marker = document.querySelector("#marker");
const caption = document.querySelector("#caption");
const sound = document.querySelector("#sound");
const tour = document.querySelector("#tour");
const controls = [...document.querySelectorAll("[data-part]")];
const names = { head:"Голова", eye:"Глаз", nose:"Нос", mouth:"Рот", hand:"Рука", foot:"Нога", girl:"Девочка" };
const order = controls.map(button => button.dataset.part);
const posterPoints = { head:[.5,.235], eye:[.531,.307], nose:[.498,.339], mouth:[.497,.370],
  hand:[.6,.603], foot:[.538,.798], girl:[.5,.54] };
const voice = new Audio();
let scene;
let active;
let markerTimer;
let tourTimer;
let startingTouch;

function soundIsOn() {
  try { return localStorage.getItem("lapushki.sound") !== "off"; } catch { return true; }
}

function refreshSound() {
  const on = soundIsOn();
  sound.setAttribute("aria-pressed", String(on));
  sound.textContent = on ? "♪" : "♩";
  sound.title = on ? "Выключить звук" : "Включить звук";
}

sound.addEventListener("click", () => {
  const current = sound.getAttribute("aria-pressed") === "true";
  try {
    localStorage.setItem("lapushki.sound", current ? "off" : "on");
    refreshSound();
  } catch {
    sound.setAttribute("aria-pressed", String(!current));
    sound.textContent = current ? "♩" : "♪";
  }
  if (current) voice.pause();
});
refreshSound();

function mark(point) {
  if (!point) return;
  marker.style.transform = "translate(" + point.x + "px," + point.y + "px) translate(-50%,-50%)";
}

function select(part, side = "R", narrate = true) {
  active = { part, side };
  caption.textContent = names[part];
  for (const button of controls) {
    if (button.dataset.part === part) button.setAttribute("aria-current", "true");
    else button.removeAttribute("aria-current");
  }
  if (scene) {
    scene.play(part, side);
    mark(scene.point(part, side));
  } else {
    const [x, y] = posterPoints[part];
    mark({ x:x * canvas.clientWidth, y:y * canvas.clientHeight });
  }
  marker.hidden = false;
  clearTimeout(markerTimer);
  markerTimer = setTimeout(() => { marker.hidden = true; }, 1520);

  if (narrate && sound.getAttribute("aria-pressed") === "true") {
    voice.src = "../assets/words/voice/" + part + ".mp3?v=4";
    voice.play().catch(() => {});
  }
}

function endTour() {
  clearTimeout(tourTimer);
  tourTimer = undefined;
  tour.querySelector("b").textContent = "Показать движения";
}

controls.forEach(button => button.addEventListener("click", () => {
  endTour();
  select(button.dataset.part);
}));

tour.addEventListener("click", () => {
  if (tourTimer) {
    endTour();
    return;
  }
  let index = 0;
  tour.querySelector("b").textContent = "Остановить показ";
  function step() {
    const part = order[index++];
    select(part, "R", index === 1);
    tourTimer = setTimeout(index < order.length ? step : endTour, 1750);
  }
  step();
});

stage.addEventListener("pointerdown", event => {
  startingTouch = { id:event.pointerId, x:event.clientX, y:event.clientY };
});
stage.addEventListener("pointercancel", () => { startingTouch = null; });
stage.addEventListener("pointerup", event => {
  if (startingTouch?.id !== event.pointerId) return;
  const distance = Math.hypot(event.clientX - startingTouch.x, event.clientY - startingTouch.y);
  startingTouch = null;
  if (distance > 13) return;
  const rect = canvas.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  let picked;
  if (scene) picked = scene.hit(x, y);
  else {
    let closest = 24;
    for (const [part, point] of Object.entries(posterPoints)) {
      const gap = Math.hypot(x - point[0] * rect.width, y - point[1] * rect.height);
      if (gap < closest) {
        closest = gap;
        picked = { part, side:"R" };
      }
    }
  }
  if (!picked) return;
  endTour();
  select(picked.part, picked.side);
});

window.addEventListener("pagehide", () => {
  endTour();
  voice.pause();
});

function showPoster() {
  scene = null;
  stage.dataset.mode = "illustration";
  mode.textContent = "Иллюстрация";
  tour.disabled = true;
  marker.hidden = true;
  endTour();
}

async function start() {
  try {
    const context = canvas.getContext("webgl2", { antialias:true, powerPreference:"low-power", alpha:false });
    if (!context) return;
    const { createStage } = await import("./scene.js?v=1");
    scene = await createStage(canvas, context, point => {
      if (active && !marker.hidden) mark(point(active.part, active.side));
    }, showPoster);
    stage.dataset.mode = "3d";
    mode.textContent = "3D";
    tour.disabled = false;
  } catch {
    showPoster();
  }
}

start();
