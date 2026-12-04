(function () {
  var palette = {
    o: "#5A4574",
    c: "#F4E4D4",
    p: "#F3B6C8",
    w: "#FFFDF8",
    k: "#3A2E4A",
    n: "#E48AA4",
    l: "#C9B4E8",
    d: "#8E74B8",
    b: "#8B5A3C",
    t: "#C4895A",
    m: "#FFF6EA",
    s: "#A86B42",
    h: "#E7D8F8",
    ".": "",
  };

  var rabbit = [
    "......oooo........",
    ".....oppppo.......",
    "....oppppppo......",
    "....oppppppo......",
    ".....oppppo.......",
    "......oooo........",
    "....ooccccoo......",
    "...occcccccco.....",
    "...ocwkkcwkkco....",
    "...ocwkkcwkkco....",
    "...occcccccco.....",
    "...occcnnccco.....",
    "...ocppccppco.....",
    "....occcccco......",
    ".....olddlo.......",
    "......oooo........",
    "....ooccccoo......",
    "...occcccccco.....",
    "...occcccccco.....",
    "....ocoooooco.....",
    "....oo....oo......",
  ];

  var beagle = [
    ".....ooooooo......",
    "....obbbbbbbo.....",
    "...obbbbbbbbbo....",
    "...obwwbbwwbbo....",
    "...obkkbbkkbbo....",
    "...obbbbbbbbbo....",
    "....obbnnbbbo.....",
    ".....obbbbo.......",
    "......ooooo.......",
    "...oottttttto.....",
    "..otmmmmmmmmto....",
    "..otmmmmmmmmto....",
    "..otsmmmmmmmto....",
    "...oottttttoo.....",
    "....oolllloo......",
    ".....otttto.......",
    ".....oo..oo.......",
    "....oo....oo......",
  ];

  var icons = {
    heart: [
      ".pp..pp.",
      "ppp..ppp",
      "pppppppp",
      ".pppppp.",
      "..pppp..",
      "...pp...",
    ],
    star: [
      "...t...",
      "..ttt..",
      "ttttttt",
      ".ttttt.",
      "..t.t..",
      ".t...t.",
    ],
    frame: [
      "oooooooo",
      "ohhhhhho",
      "ohhkkhho",
      "ohhhhhho",
      "ohhkkhho",
      "oooooooo",
    ],
  };

  function paint(canvas, rows, scale) {
    if (!canvas || typeof canvas.getContext !== "function") return;
    var height = rows.length;
    var width = rows[0].length;
    canvas.width = width * scale;
    canvas.height = height * scale;
    var ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    rows.forEach(function (row, y) {
      for (var x = 0; x < row.length; x++) {
        var color = palette[row[x]];
        if (!color) continue;
        ctx.fillStyle = color;
        ctx.fillRect(x * scale, y * scale, scale, scale);
      }
    });
  }

  paint(document.getElementById("sprite-rabbit"), rabbit, 4);
  paint(document.getElementById("sprite-beagle"), beagle, 4);
  document.querySelectorAll("[data-icon]").forEach(function (canvas) {
    paint(canvas, icons[canvas.dataset.icon], 4);
  });

  window.paintMemory = function (canvas, scene) {
    var scale = 6;
    var width = 46;
    var height = 30;
    var n = Math.abs(scene | 0);
    canvas.width = width * scale;
    canvas.height = height * scale;
    var ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    var skies = ["#f4ecfc", "#efe4fb", "#f7f1fc", "#e9dcf8", "#f8eefc"];
    var grounds = ["#c9b4e8", "#b79ad6", "#d4c2f0", "#c3a6e4"];
    var sky = skies[n % skies.length];
    var ground = grounds[n % grounds.length];

    function px(x, y, color, w, h) {
      ctx.fillStyle = color;
      ctx.fillRect(x * scale, y * scale, (w || 1) * scale, (h || 1) * scale);
    }

    px(0, 0, sky, width, height);
    px(0, 21, ground, width, 9);
    px(4 + (n % 7), 4, n % 2 ? "#fff8ee" : "#f3b6c8", 4, 4);

    var motif = n % 8;
    var x = 16 + (n % 5);
    if (motif === 0) {
      px(x + 1, 14, "#7d9a62", 1, 7);
      px(x, 12, "#f3b6c8", 3, 3);
      px(x + 1, 13, "#fff8ee", 1, 1);
    } else if (motif === 1) {
      px(x, 12, "#fff8ee", 8, 7);
      px(x + 1, 8, "#8e74b8", 6, 4);
      px(x + 3, 15, "#5a4574", 2, 4);
    } else if (motif === 2) {
      px(x + 2, 10, "#6b8f71", 2, 11);
      px(x, 12, "#8fb58a", 6, 3);
      px(x + 1, 9, "#8fb58a", 4, 3);
    } else if (motif === 3) {
      px(x, 14, "#fff8ee", 9, 6);
      px(x, 14, "#c9b4e8", 9, 1);
      px(x + 3, 16, "#f3b6c8", 1, 1);
    } else if (motif === 4) {
      px(x, 16, "#d7c4a2", 12, 2);
      px(8, 18, "#d7c4a2", 8, 2);
      px(20, 19, "#d7c4a2", 10, 2);
    } else if (motif === 5) {
      px(x + 2, 11, "#e7d8f8", 5, 6);
      px(x + 1, 12, "#f7f1fc", 7, 4);
      px(x + 4, 17, "#b79ad6", 1, 3);
    } else if (motif === 6) {
      px(x, 13, "#f3b6c8", 2, 2);
      px(x + 3, 13, "#f3b6c8", 2, 2);
      px(x + 1, 15, "#f3b6c8", 3, 2);
      px(x + 2, 17, "#f3b6c8", 1, 2);
    } else {
      px(6, 8, "#fff8ee", 1, 1);
      px(14, 6, "#fff8ee", 1, 1);
      px(28, 9, "#fff8ee", 1, 1);
      px(36, 5, "#fff8ee", 1, 1);
      px(22, 11, "#fff8ee", 1, 1);
    }
  };

  function paintSunsetBackground() {
    var canvas = document.getElementById("sunset-bg");
    if (!canvas || typeof canvas.getContext !== "function") return;
    var w = 160;
    var h = 90;
    canvas.width = w;
    canvas.height = h;
    var ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;

    function px(x, y, color, rw, rh) {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, rw || 1, rh || 1);
    }

    // Pixelated pastel-warm sunset sky bands (blending with the lavender theme)
    var skyBands = [
      { y: 0,  h: 10, c: "#b99ee0" },
      { y: 10, h: 10, c: "#cda7e0" },
      { y: 20, h: 9,  c: "#e2b2d8" },
      { y: 29, h: 9,  c: "#f3beca" },
      { y: 38, h: 8,  c: "#fbcba9" },
      { y: 46, h: 8,  c: "#ffe09e" }
    ];
    skyBands.forEach(function (b) {
      px(0, b.y, b.c, w, b.h);
    });

    // Dithered transitions between sky bands
    for (var x = 0; x < w; x += 2) {
      px(x, 9,  "#cda7e0", 1, 1);
      px(x + 1, 10, "#b99ee0", 1, 1);
      px(x, 19, "#e2b2d8", 1, 1);
      px(x + 1, 20, "#cda7e0", 1, 1);
      px(x, 28, "#f3beca", 1, 1);
      px(x + 1, 29, "#e2b2d8", 1, 1);
      px(x, 37, "#fbcba9", 1, 1);
      px(x + 1, 38, "#f3beca", 1, 1);
      px(x, 45, "#ffe09e", 1, 1);
      px(x + 1, 46, "#fbcba9", 1, 1);
    }

    // Soft pixel clouds
    function drawCloud(cx, cy, cw, color) {
      px(cx + 2, cy, color, cw - 4, 1);
      px(cx + 1, cy + 1, color, cw - 2, 1);
      px(cx, cy + 2, color, cw, 2);
    }
    drawCloud(18, 15, 22, "#f8dff0");
    drawCloud(114, 18, 26, "#f8dff0");
    drawCloud(44, 27, 18, "#ffe7dc");
    drawCloud(96, 30, 20, "#ffe7dc");

    // Pixelated setting sun near the horizon (x=80, y=54)
    var sunX = 80;
    var sunY = 53;
    var sunR = 13;
    for (var dy = -sunR; dy <= 0; dy++) {
      for (var dx = -sunR; dx <= sunR; dx++) {
        var d2 = dx * dx + dy * dy;
        if (d2 <= sunR * sunR) {
          var sunColor = dy > -4 ? "#fff7cf" : (dy > -9 ? "#ffe699" : "#ffd08a");
          px(sunX + dx, sunY + dy, sunColor, 1, 1);
        }
      }
    }

    // Distant pixel birds
    px(34, 22, "#7e639e", 1, 1); px(35, 23, "#7e639e", 1, 1); px(36, 22, "#7e639e", 1, 1);
    px(40, 20, "#7e639e", 1, 1); px(41, 21, "#7e639e", 1, 1); px(42, 20, "#7e639e", 1, 1);

    // Ocean horizon & water bands (y=54..89)
    var oceanBands = [
      { y: 54, h: 5,  c: "#9e86cc" },
      { y: 59, h: 6,  c: "#8c76bf" },
      { y: 65, h: 7,  c: "#7b66b0" },
      { y: 72, h: 8,  c: "#6b57a1" },
      { y: 80, h: 10, c: "#5c4a91" }
    ];
    oceanBands.forEach(function (b) {
      px(0, b.y, b.c, w, b.h);
    });

    // Horizon shimmer line
    px(0, 54, "#f9c8c4", w, 1);

    // Pixelated sun reflection path across the waves
    for (var wy = 55; wy < h; wy++) {
      var progress = (wy - 55) / (h - 55);
      var halfSpan = Math.max(2, Math.round(13 * (1 - progress * 0.72)));
      var offset = ((wy * 7) % 5) - 2;
      if (wy % 2 === 0) {
        px(sunX - halfSpan + offset, wy, "#ffe7a8", halfSpan * 2, 1);
        px(sunX - Math.max(1, Math.floor(halfSpan * 0.5)) + offset, wy, "#fff9db", Math.max(2, halfSpan), 1);
      } else {
        px(sunX - Math.floor(halfSpan * 0.6) - offset, wy, "#f7b9b8", Math.max(2, Math.floor(halfSpan * 1.2)), 1);
      }
    }

    // Gentle horizontal pixel wave highlights across the ocean
    var waves = [
      [10, 58, 9], [28, 61, 12], [122, 57, 11], [136, 62, 8],
      [16, 67, 14], [46, 69, 10], [108, 66, 13], [130, 70, 11],
      [8,  75, 15], [38, 77, 12], [115, 74, 14], [140, 78, 10],
      [20, 83, 16], [52, 85, 11], [104, 82, 15], [132, 86, 12]
    ];
    waves.forEach(function (wv) {
      px(wv[0], wv[1], "#b9a6e0", wv[2], 1);
    });
  }
  paintSunsetBackground();
})();
