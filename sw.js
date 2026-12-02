"use strict";

const cacheName = "lapushki-v14";
const milaPath = new URL("./3d/", self.location.href).pathname;
const workshopPath = new URL("./workshop/", self.location.href).pathname;
const shell = [
  "./", "./index.html", "./style.css?v=13", "./game.js?v=14", "./manifest.webmanifest",
  "./first-words.css?v=13", "./first-words.js?v=13", "./catalog.css?v=13", "./catalog.js?v=13",
  "./curriculum.js?v=14", "./transport-parts.js?v=9",
  "./assets/otter.jpg", "./assets/icon-180.png", "./assets/icon-192.png", "./assets/icon-512.png",
  "./assets/speech.png", "./assets/counting.png", "./assets/shapes.png", "./assets/memory.png",
  "./assets/celebration.mp3?v=3", "./3d/", "./touch.js?v=13"
];
const workshop = ["./workshop/", "./workshop/style.css?v=13", "./workshop/workshop.js?v=14",
  "./workshop/views.js?v=14", "./workshop/lessons.js?v=14"].concat(
  ["room", "bell", "can", "door", "kite", "boat", "flower"].map(function (id) { return "./workshop/art/" + id + ".webp"; }),
  ["ask-knock", "ask-bell", "ask-drop", "ask-bounce", "ask-give", "ask-roll", "ask-more", "give", "roll", "more",
    "size", "small", "big", "small-f", "big-f", "small-n", "big-n", "puzzle", "kite", "boat", "flower", "retry", "knock", "bell", "drop", "bounce"
  ].map(function (id) { return "./workshop/voice/" + id + ".mp3?v=14"; })
);
const clips = [
  "word-0", "word-1", "word-2", "word-3", "word-4", "word-5", "word-6", "word-7", "word-8", "word-9", "counting",
  "circle", "triangle", "square", "diamond", "star", "memory", "correct", "retry", "pair", "finish"
].map(function (clip) { return "./assets/voice/" + clip + ".mp3?v=14"; });

const wordsPictures = [
  "map-six.jpg", "road.jpg", "nursery.jpg", "meadow.jpg", "woodland.jpg", "playroom.jpg", "number-garden.jpg",
  "audio-credits.txt",
  "car.webp", "cow.webp", "hen.webp", "sheep.webp", "duck.webp", "otter.webp",
  "ball.webp", "cup.webp", "apple.webp", "toy.webp", "pillow.webp", "basket.webp", "garage.webp", "table.webp",
  "fox.webp", "squirrel.webp", "hedgehog.webp", "owl.webp", "play-ball.webp", "truck.webp", "teddy.webp", "rings.webp"
].concat(["girl", "boy"].flatMap(function (child) {
  return ["", "-hand", "-hand-right", "-foot", "-foot-right", "-rest-hand", "-rest-hand-right",
    "-rest-foot", "-rest-foot-right"].map(function (pose) { return child + pose + ".webp"; });
})).map(function (file) { return "./assets/words/" + file; });

const wordsVoice = [
  "car", "wheel", "door", "window", "light", "head", "eye", "nose", "mouth", "hand", "foot", "girl", "boy",
  "cow", "hen", "sheep", "duck", "ball", "cup", "apple", "toy", "basket", "garage", "table",
  "find-0", "find-1", "find-2", "feed-0", "feed-1", "feed-2", "feed-action-0", "feed-action-1", "feed-action-2",
  "sort-0", "sort-1", "sort-2", "more", "try-again", "fox", "squirrel", "hedgehog", "owl", "play-ball", "truck", "teddy", "rings",
  "count-1", "count-2", "count-3", "count-4", "count-5", "number-1", "number-2", "number-3", "number-4", "number-5",
  "cargo-bed", "cab", "pipe", "hood", "track", "blade", "hull", "wheelhouse", "rail", "wing", "propeller", "tail", "boiler"
].map(function (file) { return "./assets/words/voice/" + file + ".mp3?v=14"; });

const catalogAssets = [
  "bear.webp", "beaver.webp", "boat.webp", "bulldozer.webp", "bus.webp", "butterfly.webp", "cat.webp",
  "catalog-hero.jpg", "dog.webp", "eye.webp", "fish.webp", "foot.webp", "frog.webp", "goat.webp",
  "goose.webp", "hand.webp", "hare.webp", "head.webp", "lemon.webp", "moose.webp", "mouth.webp", "nose.webp",
  "pig.webp", "plane.webp", "raccoon.webp", "tractor.webp", "train.webp", "truck.webp", "turtle.webp",
  "wolf.webp", "woodpecker-head.webp", "woodpecker-rest.webp", "woodpecker.webp"
].map(function (file) { return "./assets/catalog/" + file; }).concat([
  "bell","watering-can","kite","ask-bell","ask-watering-can","ask-kite", "applause", "apples-1", "apples-2", "apples-3", "apples-4", "apples-5", "ask-apple", "ask-apples-1",
  "ask-apples-2", "ask-apples-3", "ask-apples-4", "ask-apples-5", "ask-ball", "ask-bear", "ask-beaver",
  "ask-blue-bubble", "ask-boat", "ask-boy", "ask-bulldozer", "ask-bus", "ask-car", "ask-cat", "ask-circle",
  "ask-cow", "ask-cup", "ask-diamond", "ask-digit-1", "ask-digit-2", "ask-digit-3", "ask-digit-4",
  "ask-digit-5", "ask-dog", "ask-duck", "ask-eye", "ask-fish", "ask-foot", "ask-fox", "ask-frog", "ask-girl",
  "ask-goat", "ask-goose", "ask-hand", "ask-hare", "ask-head", "ask-hedgehog", "ask-hen", "ask-moose",
  "ask-mouth", "ask-nose", "ask-owl", "ask-pig", "ask-plane", "ask-raccoon", "ask-red-bubble", "ask-rings",
  "ask-sheep", "ask-square", "ask-squirrel", "ask-star", "ask-teddy", "ask-toy", "ask-tractor", "ask-train",
  "ask-triangle", "ask-truck", "ask-wolf", "ask-woodpecker", "ask-yellow-bubble", "bear", "beaver",
  "blue-bubble", "boat", "bulldozer", "bus", "butterfly", "call-cat", "call-cow", "call-dog", "call-duck",
  "call-goat", "call-goose", "call-hen", "call-pig", "call-sheep", "cat", "circle", "diamond", "dog",
  "feed-apple", "feed-cup", "feed-pillow", "fish", "frog", "goat", "goose", "hare", "lemon", "moose", "pig",
  "pillow", "plane", "raccoon", "red-bubble", "same", "sort-basket", "sort-garage", "sort-table", "square",
  "star", "tractor", "train", "triangle", "truck", "turtle", "wolf", "woodpecker", "yellow-bubble"
].map(function (file) { return "./assets/catalog/voice/" + file + ".mp3?v=14"; }));

async function cacheFiles(cache, files) {
  for (let first = 0; first < files.length; first += 16) {
    await cache.addAll(files.slice(first, first + 16));
  }
}

self.addEventListener("install", function (event) {
  event.waitUntil(caches.open(cacheName).then(function (cache) {
    return cacheFiles(cache, shell.concat(clips, wordsPictures, wordsVoice, catalogAssets, workshop, ["./assets/words/pop.mp3?v=4"]));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (event) {
  event.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (key) {
      return key.indexOf("lapushki-") === 0 && key !== cacheName;
    }).map(function (key) { return caches.delete(key); }));
  }).then(function () { return self.clients.claim(); }));
});

async function cachedRange(request, cached, range) {
  const bytes = /^bytes=(\d*)-(\d*)$/.exec(range);
  if (!bytes || (!bytes[1] && !bytes[2])) return fetch(request);
  const blob = await cached.blob();
  const start = bytes[1] ? Number(bytes[1]) : Math.max(0, blob.size - Number(bytes[2]));
  const end = bytes[1] && bytes[2] ? Math.min(blob.size - 1, Number(bytes[2])) : blob.size - 1;
  if (start > end || start >= blob.size) {
    return new Response(null, { status: 416, headers: { "Content-Range": "bytes */" + blob.size } });
  }
  return new Response(blob.slice(start, end + 1), {
    status: 206,
    headers: {
      "Accept-Ranges": "bytes",
      "Content-Type": cached.headers.get("Content-Type") || "audio/mpeg",
      "Content-Length": String(end - start + 1),
      "Content-Range": "bytes " + start + "-" + end + "/" + blob.size
    }
  });
}

self.addEventListener("fetch", function (event) {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(caches.open(cacheName).then(async function (cache) {
    if (request.mode === "navigate") {
      try {
        return await fetch(request);
      } catch (error) {
        const pathname = new URL(request.url).pathname;
        if (pathname === milaPath || pathname === milaPath + "index.html") return cache.match("./3d/");
        if (pathname === workshopPath || pathname === workshopPath + "index.html") return cache.match("./workshop/");
        return cache.match("./index.html");
      }
    }
    const cached = await cache.match(request);
    if (cached) {
      const range = request.headers.get("Range");
      return range ? cachedRange(request, cached, range) : cached;
    }
    return fetch(request);
  }));
});
