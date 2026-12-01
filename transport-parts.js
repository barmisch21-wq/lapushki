"use strict";

const TransportParts = (function () {
  const labels = {
    wheel: "Колесо", light: "Фара", window: "Окно", door: "Дверь", "cargo-bed": "Кузов", cab: "Кабина",
    pipe: "Труба", hood: "Капот", track: "Гусеница", blade: "Отвал", hull: "Корпус", wheelhouse: "Рубка",
    rail: "Перила", wing: "Крыло", propeller: "Винт", tail: "Хвост", boiler: "Котёл",
  };

  // Contours are percentages of the full illustration, including its transparent edges.
  function part(word, contour, motion = "lift", origin) {
    const points = contour.split(",").map(function (point) { return point.split(" ").map(Number); });
    const x = points.map(function (point) { return point[0]; });
    const y = points.map(function (point) { return point[1]; });
    const left = Math.min(...x);
    const top = Math.min(...y);
    const width = Math.max(...x) - left;
    const height = Math.max(...y) - top;
    const polygon = points.map(function ([px, py]) { return px + "% " + py + "%"; });
    return {
      word: word, label: labels[word], motion: motion, box: [left, top, width, height],
      origin: (origin || [left + width / 2, top + height / 2]).map(function (value) { return value + "%"; }).join(" "),
      mask: "polygon(" + polygon.join(",") + ")",
      cutout: "polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0," + polygon.join(",") + "," + polygon[0] + ",0 0)",
    };
  }

  function wheel(x, y, rx, ry) {
    const contour = Array.from({length:24}, function (_, index) {
      const angle = index * Math.PI / 12;
      return (x + rx * Math.cos(angle)).toFixed(1) + " " + (y + ry * Math.sin(angle)).toFixed(1);
    }).join(",");
    return part("wheel", contour, "spin", [x, y]);
  }

  return {
    truck: { ratio: 423 / 246, scene: "road", parts: [
      part("cargo-bed", "1 15,45 15,50 5,54 3,52 58,1 58"),
      part("cab", "52 9,61 1,75 1,82 8,84 28,75 36,64 50,52 63"),
      wheel(19, 79, 10.5, 19), wheel(69, 79, 11, 19),
      part("window", "55 12,66 10,69 29,57 32"),
      part("light", "81 46,84 45,87 50,87 58,83 60,81 55"),
    ] },
    bus: { ratio: 414 / 252, scene: "road", parts: [
      part("door", "71 21,81 19,86 81,71 81"),
      part("window", "6 20,26 20,28 25,27 51,6 52,5 48"),
      part("window", "29 20,48 19,50 25,49 50,29 52,28 47"),
      part("window", "51 19,69 19,71 24,70 51,51 52,50 47"),
      wheel(21, 82, 9.5, 17), wheel(68, 82, 9.5, 17),
      part("light", "86 64,89 63,92 66,92 72,90 75,87 74,86 70"),
    ] },
    tractor: { ratio: 387 / 316, scene: "meadow", parts: [
      part("cab", "21 2,55 2,60 8,60 19,63 40,59 53,43 40,29 32,19 30"),
      part("hood", "60 32,76 32,91 35,95 40,93 55,77 58,60 61"),
      wheel(26, 67, 25, 31), wheel(84, 80, 15, 19),
      part("pipe", "68 31,69 18,70 11,75 6,79 6,78 11,74 15,74 31"),
    ] },
    bulldozer: { ratio: 436 / 287, scene: "meadow", parts: [
      part("cab", "15 10,23 6,42 7,47 13,48 36,43 51,31 54,17 43"),
      part("track", "2 72,9 64,18 59,43 58,56 63,64 77,64 90,57 95,12 96,3 90,1 83"),
      part("blade", "69 54,89 50,92 64,92 76,99 89,82 98,62 95,63 75"),
      part("window", "27 15,34 15,38 44,31 46,27 37"),
    ] },
    boat: { ratio: 415 / 224, scene: "vehicle-water", parts: [
      part("hull", "1 67,27 61,61 54,97 48,95 56,86 73,77 89,65 96,30 97,8 94"),
      part("wheelhouse", "27 49,33 32,26 27,24 23,39 17,59 16,70 21,77 33,70 41,63 53"),
      part("window", "35 46,39 37,43 28,51 26,56 28,62 39,57 42"),
      part("rail", "67 50,71 41,77 35,97 31,99 33,96 36,89 42,89 45,85 45,88 35,82 38,78 46,75 47,77 39,73 41,70 50"),
    ] },
    plane: { ratio: 411 / 237, scene: "vehicle-sky", parts: [
      part("tail", "4 46,4 30,6 15,10 5,13 1,17 2,21 8,24 25,29 35,25 42,17 54,10 55"),
      part("cab", "42 34,47 22,51 15,60 10,68 12,74 26,68 34,56 38,44 38"),
      part("wing", "16 83,22 75,39 62,56 52,66 49,71 50,75 55,69 62,55 72,36 86,23 93,17 90"),
      wheel(67, 86, 6.5, 12), wheel(79, 80, 6, 11),
      part("propeller", "91 5,94 1,97 5,97 16,95 35,99 39,99 47,96 50,98 66,98 76,96 79,93 75,92 63,93 50,90 48,90 40,93 36,92 19",
        "propeller", [95, 43]),
    ] },
    train: { ratio: 419 / 301, scene: "road", parts: [
      part("cab", "2 18,10 14,40 14,48 20,47 29,44 29,43 61,39 64,13 65,9 70,4 69,4 54,6 52,7 29,2 28"),
      part("boiler", "40 39,49 35,51 24,57 19,61 25,64 36,77 37,84 33,88 42,90 54,86 66,75 68,69 66,40 64"),
      wheel(20, 82, 11, 16), wheel(41, 82, 11, 16), wheel(63, 82, 11, 16),
      part("pipe", "67 4,74 1,82 1,85 6,85 12,81 25,79 37,70 37,70 26,66 13"),
      part("light", "83 26,87 24,90 27,90 34,88 38,84 37,82 34,82 28"),
    ] },
  };
})();
