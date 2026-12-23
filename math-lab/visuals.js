/* ===== 그림 수학 실험실 · 공용 시각 도구 =====
 * 모든 그림은 HTML/CSS/SVG로 직접 그립니다. (이미지 생성 크레딧 0)
 */
(function () {
  "use strict";

  var V = (window.MATHLAB_VIS = {});

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  V.esc = esc;

  function clamp(v, min, max) {
    v = Number(v);
    if (!isFinite(v)) v = min;
    return Math.max(min, Math.min(max, v));
  }
  V.clamp = clamp;

  function repeat(s, n) { var out = ""; for (var i = 0; i < n; i++) out += s; return out; }
  V.repeat = repeat;

  function gcd(a, b) {
    a = Math.abs(a); b = Math.abs(b);
    while (b) { var t = a % b; a = b; b = t; }
    return a;
  }
  function lcm(a, b) { return (a * b) / gcd(a, b); }
  function simplify(n, d) { var g = gcd(n, d); return [n / g, d / g]; }
  V.gcd = gcd;
  V.lcm = lcm;
  V.simplify = simplify;

  /* 겹친 분수 모양: 세로로 분자/분모 */
  function frac(n, d) {
    if (d === 1) return '<span class="frac whole"><span class="fn">' + n + "</span></span>";
    return '<span class="frac"><span class="fn">' + n + '</span><span class="fd">' + d + "</span></span>";
  }
  V.frac = frac;

  /* "1/2 + 1/3" 같은 문자열 안의 분수를 예쁜 분수 모양으로 바꿈 */
  V.prettyFracs = function (text) {
    return String(text).replace(/(\d+)\/(\d+)/g, function (m, a, b) {
      return frac(a, b);
    });
  };

  /* ── 10칸 텐프레임 ──
   * cells: 길이 10 배열. 각 칸은 null 또는 { k: 'keep'|'add'|'add-ghost'|'hit'|'keep-ghost'|'gold', act, i, n, label }
   */
  function dotHTML(c) {
    if (c == null) return "";
    var k = (typeof c === "string") ? c : (c.k || "keep");
    var inner = (typeof c === "object" && c.n != null) ? c.n : "";
    var fcls = (typeof c === "object" && c.fresh) ? " fresh" : "";
    if (typeof c === "object" && c.act) {
      var attrs = ' data-act="' + c.act + '"';
      if (c.i != null) attrs += ' data-i="' + c.i + '"';
      if (c.extra) attrs += " " + c.extra;
      return '<button type="button" class="tf-dot ' + k + fcls + '"' + attrs + ">" + inner + "</button>";
    }
    return '<span class="tf-dot ' + k + fcls + '">' + inner + "</span>";
  }

  V.tenFrame = function (cells, opts) {
    opts = opts || {};
    var out = '<div class="tf-wrap' + (opts.cls ? " " + opts.cls : "") + '">';
    if (opts.label) out += '<div class="tf-label">' + opts.label + "</div>";
    out += '<div class="tenframe" role="img" aria-label="' + esc(opts.aria || "10칸 수 모형") + '">';
    for (var i = 0; i < 10; i++) {
      out += '<div class="tf-cell">' + dotHTML(cells[i] || null) + "</div>";
    }
    out += "</div>";
    if (opts.caption) out += '<div class="tf-caption">' + opts.caption + "</div>";
    out += "</div>";
    return out;
  };

  /* 개수만큼 앞에서부터 채운 10칸 배열 만들기 */
  V.fillCells = function (count, kind, start, extra) {
    var cells = [];
    for (var i = 0; i < 10; i++) cells.push(null);
    for (var j = 0; j < count && j < 10; j++) {
      var c = { k: kind || "keep" };
      if (extra) {
        for (var key in extra) c[key] = extra[key];
      }
      c.i = (start || 0) + j;
      cells[j] = c;
    }
    return cells;
  };

  /* ── 분수 막대 ──
   * labels: 칸별 글자 배열(선택). shade: 칠할 칸 수(앞에서부터) 또는 칸별 클래스 배열
   */
  V.bar = function (den, shade, opts) {
    opts = opts || {};
    var cells = "";
    for (var i = 0; i < den; i++) {
      var cls = "bar-cell";
      if (Array.isArray(shade)) {
        if (shade[i]) cls += " " + shade[i];
      } else if (i < (shade || 0)) {
        cls += " " + (opts.onCls || "on");
      }
      var label = (opts.labels && opts.labels[i] != null) ? opts.labels[i] : "";
      cells += '<div class="' + cls + '">' + label + "</div>";
    }
    return '<div class="fbar' + (opts.cls ? " " + opts.cls : "") + '" style="grid-template-columns:repeat(' + den + ',minmax(0,1fr))" role="img" aria-label="' + esc(opts.aria || "분수 막대") + '">' + cells + "</div>";
  };

  /* ── 피자 분수 그림 ── */
  V.pizza = function (den, shade, opts) {
    opts = opts || {};
    var cx = 110, cy = 110, r = 96;
    var svg = "";
    for (var i = 0; i < den; i++) {
      var a0 = -Math.PI / 2 + (i * 2 * Math.PI) / den;
      var a1 = -Math.PI / 2 + ((i + 1) * 2 * Math.PI) / den;
      var x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
      var x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
      var large = (2 * Math.PI / den > Math.PI + 1e-9) ? 1 : 0;
      var d = "M " + cx + " " + cy + " L " + x0.toFixed(2) + " " + y0.toFixed(2) +
        " A " + r + " " + r + " 0 " + large + " 1 " + x1.toFixed(2) + " " + y1.toFixed(2) + " Z";
      var on = Array.isArray(shade) ? !!shade[i] : (i < (shade || 0));
      svg += '<path d="' + d + '" class="pz-slice' + (on ? " on" : "") + '"></path>';
      if (opts.labels && opts.labels[i] != null) {
        var am = (a0 + a1) / 2;
        var lx = cx + r * 0.62 * Math.cos(am);
        var ly = cy + r * 0.62 * Math.sin(am) + 6;
        svg += '<text x="' + lx.toFixed(1) + '" y="' + ly.toFixed(1) + '" class="pz-text" text-anchor="middle">' + opts.labels[i] + "</text>";
      }
    }
    svg += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" class="pz-ring"></circle>';
    return '<svg class="pizza" viewBox="0 0 220 220" role="img" aria-label="' + esc(opts.aria || "분수 그림") + '">' + svg + "</svg>";
  };

  /* ── 자리값 블록 (100 / 10 / 1) ──
   * opts.visual: 10은 점 10개가 든 '10 바구니', 1은 낱개 점으로 그려 아이가 바로 셀 수 있게
   */
  V.blocksFor = function (n, opts) {
    opts = opts || {};
    n = Math.max(0, Math.round(Number(n) || 0));
    var h = Math.floor(n / 100), t = Math.floor(n / 10) % 10, o = n % 10;
    var s = "";
    for (var i = 0; i < h; i++) s += '<span class="blk b100">100</span>';
    for (var j = 0; j < t; j++) {
      if (opts.visual) {
        s += '<span class="blk tb" aria-label="10 바구니"><span class="tb-dots">' + repeat("<i></i>", 10) + '</span><b class="tb-n">10</b></span>';
      } else {
        s += '<span class="blk b10">10</span>';
      }
    }
    for (var k = 0; k < o; k++) {
      if (opts.visual) s += '<span class="blk dot1" aria-hidden="true"></span>';
      else s += '<span class="blk b1">1</span>';
    }
    if (!s) s = '<span class="blk-empty">0</span>';
    return '<div class="blk-wrap' + (opts.visual ? " visual" : "") + (opts.cls ? " " + opts.cls : "") + '">' + s + "</div>";
  };

  /* ── 어떤 수 □ 막대 (알고 있는 부분 + 빈 칸) ──
   * opts: { total, unknownLeft, filled, mode:'lab'|'mini', knownCls, unkCls, onTap }
   * filled: 0..unknown 개수 (채운 칸 수). mode 'mini' 는 정적 그림.
   */
  V.boxBar = function (opts) {
    var total = opts.total, unk = opts.unknown, filled = V.clamp(opts.filled || 0, 0, unk);
    var cells = "";
    for (var i = 0; i < total; i++) {
      var isUnk = opts.unknownLeft ? (i < unk) : (i >= total - unk);
      var cls = "bb-cell", inner = "", act = "";
      if (isUnk) {
        cls += " unk";
        // 안쪽(아는 부분에 붙은 칸)부터 1, 2, 3… 으로 채워진다
        var k = opts.unknownLeft ? (unk - i) : (i - (total - unk) + 1);
        if (k <= filled) {
          cls += " on fresh";
          inner = (opts.showNums === false) ? "" : String(k);
        } else {
          inner = "?";
          if (opts.onTap) { cls += " tap"; act = ' data-act="tapBar" data-i="' + i + '"'; }
        }
      } else {
        cls += " " + (opts.knownCls || "on-v");
      }
      if (i === 0 || i === total - 1) cls += " cap";
      cells += opts.onTap && isUnk && !(cls.indexOf("on") >= 0)
        ? '<button type="button" class="' + cls + '"' + act + ' aria-label="빈 칸 채우기">' + inner + "</button>"
        : '<div class="' + cls + '">' + inner + "</div>";
    }
    return '<div class="bbar' + (opts.mode === "mini" ? " mini" : "") + (opts.unknownLeft ? " unk-left" : "") + '" role="img" aria-label="' + esc(opts.aria || "전체 막대") + '" style="grid-template-columns:repeat(' + total + ',minmax(0,1fr))"' + (opts.onTap ? "" : "") + '>' + cells + "</div>";
  };

  /* ── 겹치는 칸 분수 곱셈 그리드 ── */
  V.multGrid = function (a, b, c, d, step) {
    var cells = "";
    for (var r = 0; r < b; r++) {
      for (var col = 0; col < d; col++) {
        var cls = "mg-cell";
        var mark = "";
        var h = step >= 1 && r < a;
        var v = step >= 2 && col < c;
        if (h) cls += " h";
        if (v) cls += " v";
        if (h && v) { cls += " both"; mark = "★"; }
        cells += '<div class="' + cls + '">' + mark + "</div>";
      }
    }
    return '<div class="mult-grid" style="grid-template-columns:repeat(' + d + ',minmax(0,1fr))" role="img" aria-label="분수 곱셈 넓이 그림">' + cells + "</div>";
  };

  /* ── 공용 UI 조각 (모듈이 함께 씀) ── */
  V.chip = function (label, act, data, active) {
    var attrs = ' data-act="' + act + '"';
    if (data) {
      Object.keys(data).forEach(function (k) {
        attrs += " data-" + k + '="' + esc(data[k]) + '"';
      });
    }
    return '<button type="button" class="pil' + (active ? " active" : "") + '"' + attrs +
      (active ? ' aria-pressed="true"' : ' aria-pressed="false"') + ">" + label + "</button>";
  };

  V.stepper = function (label, act, val, opts) {
    opts = opts || {};
    return '<div class="stepper">' +
      '<span class="stepper-label">' + label + "</span>" +
      '<button type="button" class="step-arrow" data-act="' + act + '" data-dir="-1" aria-label="' + esc(label) + ' 줄이기"' + (opts.noMinus ? ' disabled' : "") + ">−</button>" +
      '<span class="stepper-val">' + val + "</span>" +
      '<button type="button" class="step-arrow" data-act="' + act + '" data-dir="1" aria-label="' + esc(label) + ' 늘리기"' + (opts.noPlus ? ' disabled' : "") + ">+</button>" +
      "</div>";
  };

  /* buttons: [{ label, act, step? }], currentStep: 강조할 인덱스 */
  V.stepBar = function (buttons, currentStep) {
    return '<div class="stepbar" role="group" aria-label="단계별로 보기">' +
      buttons.map(function (b, i) {
        var attrs = ' data-act="' + b.act + '"';
        if (b.step != null) attrs += ' data-step="' + b.step + '"';
        if (b.i != null) attrs += ' data-i="' + b.i + '"';
        return '<button type="button" class="step-btn' + (i === currentStep ? " active" : "") + '"' + attrs + ">" + b.label + "</button>";
      }).join("") +
      "</div>";
  };

  /* ── 개념 정리 카드용 작은 그림 ── */
  V.conceptVisual = function (id) {
    var c;
    switch (id) {
      case "teen-add":
        c = V.fillCells(10, "keep");
        c[0] = { k: "keep" }; // 10
        var f2 = [];
        for (var i = 0; i < 10; i++) {
          if (i < 3) f2.push({ k: "keep" });
          else if (i < 7) f2.push({ k: "add" });
          else f2.push(null);
        }
        return '<div class="cv-tf">' +
          V.tenFrame(V.fillCells(10, "keep"), { label: "10", cls: "mini" }) +
          V.tenFrame(f2, { label: "3 + 4 = 7", cls: "mini" }) +
          "</div>";

      case "carry":
        var g2 = [];
        for (var a2 = 0; a2 < 10; a2++) g2.push(a2 < 7 ? { k: "keep" } : { k: "add" });
        var g3 = [];
        for (var a3 = 0; a3 < 10; a3++) g3.push(a3 < 2 ? { k: "add" } : null);
        return '<div class="cv-tf">' +
          V.tenFrame(V.fillCells(10, "keep"), { label: "10", cls: "mini" }) +
          V.tenFrame(g2, { label: "20 완성!", cls: "mini" }) +
          V.tenFrame(g3, { label: "+ 2", cls: "mini" }) +
          "</div>";

      case "ten-friends":
        return '<div class="cv-pairs">' +
          ["1", "2", "3", "4", "5"].map(function (n, idx) {
            var m = 10 - n;
            return '<div class="cv-pair"><span class="pair-a">' + n + '</span><span class="pair-plus">+</span><span class="pair-b">' + m + '</span><span class="pair-eq">= 10</span></div>';
          }).join("") +
          "</div>";

      case "make-ten":
        var mk = [];
        for (var i4 = 0; i4 < 10; i4++) mk.push(i4 < 7 ? { k: "keep" } : { k: "add" });
        return '<div class="cv-tf">' + V.tenFrame(mk, { label: "7 + 3 = 10", cls: "mini" }) +
          V.tenFrame(V.fillCells(2, "add"), { label: "+ 2 → 12", cls: "mini" }) + "</div>";

      case "sub": {
        var sb = [];
        for (var i5 = 0; i5 < 10; i5++) {
          if (i5 < 5) sb.push({ k: "keep" });
          else if (i5 < 8) sb.push({ k: "hit" });
          else sb.push(null);
        }
        return '<div class="cv-tf">' + V.tenFrame(sb, { label: "8 - 3 = 5", cls: "mini" }) + "</div>";
      }

      case "teen-sub": {
        var f1s = [];
        for (var i6 = 0; i6 < 10; i6++) f1s.push(i6 < 8 ? { k: "keep" } : { k: "hit" });
        var f2s = [];
        for (var i7 = 0; i7 < 10; i7++) f2s.push(i7 < 5 ? { k: "hit" } : null);
        return '<div class="cv-tf">' +
          V.tenFrame(f1s, { label: "10에서 2개 빼기", cls: "mini" }) +
          V.tenFrame(f2s, { label: "5개는 먼저 빼기", cls: "mini" }) + "</div>";
      }

      case "grouping": {
        var boxes = "";
        for (var g = 0; g < 4; g++) boxes += '<div class="cv-group">⭐⭐</div>';
        return '<div class="cv-groups">' + boxes + '<div class="cv-groups-eq">2 × 4 = 8</div></div>';
      }

      case "box-add": {
        var bb = "";
        for (var bi = 0; bi < 11; bi++) {
          bb += '<div class="cv-bb-cell ' + (bi < 6 ? "on-v" : "on-o") + '">' + (bi === 0 ? "6" : (bi === 6 ? "5" : "")) + "</div>";
        }
        return '<div class="cv-bbox">' + bb + '</div><div class="cv-note">6 + □ = 11 → 11 − 6 = 5</div>';
      }

      case "box-mul": {
        var plates = "";
        for (var pi = 0; pi < 7; pi++) {
          var dts = "";
          for (var di = 0; di < 5; di++) dts += "<i></i>";
          plates += '<div class="cv-plate">' + dts + "</div>";
        }
        return '<div class="cv-plates">' + plates + '</div><div class="cv-note">5개씩 7접시 = 35 → 35 ÷ 5 = 7</div>';
      }

      case "mul-meaning": {
        var mg = "";
        for (var m = 0; m < 4; m++) mg += '<div class="cv-group">🔴🔴🔴</div>';
        return '<div class="cv-groups">' + mg + '<div class="cv-groups-eq">3 × 4 = 12</div></div>';
      }

      case "mul-2x1":
        return '<div class="cv-rows">' +
          '<div class="cv-row"><span class="cv-tag v">20</span>' + V.blocksFor(20) + '<span class="cv-eq">× 3 = 60</span></div>' +
          '<div class="cv-row"><span class="cv-tag o">4</span><span class="blk b1">1</span><span class="blk b1">1</span><span class="blk b1">1</span><span class="blk b1">1</span><span class="cv-eq">× 3 = 12</span></div>' +
          '<div class="cv-row-total">60 + 12 = 72</div></div>';

      case "mul-3x1":
        return '<div class="cv-rows">' +
          '<div class="cv-row"><span class="cv-tag v">100</span><span class="blk b100">100</span><span class="cv-eq">× 3 = 300</span></div>' +
          '<div class="cv-row"><span class="cv-tag t">10</span><span class="blk b10">10</span><span class="blk b10">10</span><span class="cv-eq">× 3 = 60</span></div>' +
          '<div class="cv-row"><span class="cv-tag o">1</span><span class="blk b1">1</span><span class="blk b1">1</span><span class="blk b1">1</span><span class="cv-eq">× 3 = 12</span></div>' +
          '<div class="cv-row-total">300 + 60 + 12 = 372</div></div>';

      case "mul-area":
        return '<div class="cv-area">' +
          '<div class="cv-area-cell c1">10 × 10 = 100</div>' +
          '<div class="cv-area-cell c2">10 × 3 = 30</div>' +
          '<div class="cv-area-cell c3">2 × 10 = 20</div>' +
          '<div class="cv-area-cell c4">2 × 3 = 6</div>' +
          "</div>";

      case "div-share":
        return '<div class="cv-div">' +
          '<div class="cv-div-box"><span class="blk b10">10</span><span class="blk b1">1</span><span class="blk b1">1</span><span class="blk b1">1</span><span class="blk b1">1</span><span class="blk b1">1</span><span class="cv-eq">= 16</span></div>' +
          '<div class="cv-div-box"><span class="blk b10">10</span><span class="blk b1">1</span><span class="blk b1">1</span><span class="blk b1">1</span><span class="blk b1">1</span><span class="blk b1">1</span><span class="cv-eq">= 16</span></div>' +
          '<div class="cv-div-box"><span class="blk b10">10</span><span class="blk b1">1</span><span class="blk b1">1</span><span class="blk b1">1</span><span class="blk b1">1</span><span class="blk b1">1</span><span class="cv-eq">= 16</span></div>' +
          "</div>";

      case "div-take": {
        var dots = "";
        for (var dt = 0; dt < 6; dt++) {
          var inner = "";
          for (var dd = 0; dd < 4; dd++) inner += '<span class="cv-dot"></span>';
          dots += '<div class="cv-take-grp">' + inner + '<span class="cv-take-n">' + (dt + 1) + "번째</span></div>";
        }
        return '<div class="cv-take">' + dots + '<div class="cv-row-total">4를 6번 → 24 ÷ 4 = 6</div></div>';
      }

      case "div-rel":
        return '<div class="cv-rel"><div class="cv-rel-big">4 × 6 = 24</div>' +
          '<div class="cv-rel-small">24 ÷ 4 = 6</div><div class="cv-rel-small">24 ÷ 6 = 4</div></div>';

      case "frac-meaning":
        return '<div class="cv-bars"><div class="cv-bar-row">' + V.bar(4, 3) + '<span class="cv-frac-lbl">' + frac(3, 4) + "</span></div></div>";

      case "frac-mixed":
        return '<div class="cv-bars"><div class="cv-bar-row">' + V.bar(4, 4) + '<span class="cv-frac-lbl">1</span></div>' +
          '<div class="cv-bar-row">' + V.bar(4, 3) + '<span class="cv-frac-lbl">' + frac(3, 4) + "</span></div>" +
          '<div class="cv-note">1과 ' + frac(3, 4) + " = " + frac(7, 4) + "</div></div>";

      case "frac-whole-part":
        return '<div class="cv-pizza-row">' + V.pizza(3, 2, { labels: ["2", "2", "2"], aria: "전체의 2/3가 4개" }) +
          '<div class="cv-pizza-txt"><div>1칸 = 4 ÷ 2 = <b>2</b></div><div>전체 = 2 × 3 = <b>6</b></div></div></div>';

      case "frac-add":
        return '<div class="cv-bars">' +
          '<div class="cv-bar-row">' + V.bar(6, 3, { onCls: "on-v" }) + '<span class="cv-frac-lbl">' + frac(1, 2) + " = " + frac(3, 6) + "</span></div>" +
          '<div class="cv-bar-row">' + V.bar(6, 0, { onCls: "on-o", labels: ["", "", "", "o", "o", ""] }) + '<span class="cv-frac-lbl">' + frac(1, 3) + " = " + frac(2, 6) + "</span></div>" +
          '<div class="cv-note">' + frac(3, 6) + " + " + frac(2, 6) + " = " + frac(5, 6) + "</div></div>";

      case "frac-mult":
        return '<div class="cv-mgrid">' + V.multGrid(2, 3, 4, 5, 3) + '<div class="cv-note">' + frac(2, 3) + " × " + frac(4, 5) + " = " + frac(8, 15) + "</div></div>";

      case "frac-div": {
        var rows = "";
        for (var rr = 0; rr < 4; rr++) {
          var cells2 = "";
          for (var cc = 0; cc < 3; cc++) {
            var idx = rr * 3 + cc;
            var grp = Math.floor(idx / 2) + 1;
            cells2 += '<div class="cv-fd-cell' + (idx % 2 === 0 ? " first" : "") + '">' + frac(1, 3) + "</div>";
          }
          rows += '<div class="cv-fd-row">' + cells2 + "</div>";
        }
        return '<div class="cv-fd">' + rows + '<div class="cv-note">' + frac(2, 3) + "씩 6묶음 → 4 ÷ " + frac(2, 3) + " = 6</div></div>";
      }

      case "mul-vert":
      case "div-vert":
        return (window.MATHLAB_VERT && window.MATHLAB_VERT.conceptVisual) ? window.MATHLAB_VERT.conceptVisual(id) : "";
    }
    return "";
  };
})();
