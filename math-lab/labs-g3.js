/* ===== 그림 수학 실험실 · 초3 (곱셈·나눗셈·분수) 실험실 모듈 =====
 * 곱셈: g3-mul-group (묶어 세기), g3-mul-area (넓이 모델)
 * 나눗셈: g3-div-share (등분제), g3-div-take (포함제)
 * 분수: g3-frac-part, g3-frac-mixed, g3-frac-add, g3-frac-mult, g3-frac-div
 */
(function () {
  "use strict";

  var V = window.MATHLAB_VIS;
  var LABS = window.MATHLAB_LABS;
  var frac = V.frac;

  function head(icon, title, sub) {
    return '<div class="lab-head"><div class="lab-title">' + icon + " " + title + '</div><div class="lab-sub">' + sub + "</div></div>";
  }

  function presetRow(list) {
    return '<div class="chip-row">' + list.map(function (p) {
      return V.chip(p.label, "preset", p.data, p.active);
    }).join("") + "</div>";
  }

  /* ───────────────────────── 곱셈 · 묶어 세기 ───────────────────────── */
  LABS["g3-mul-group"] = {
    track: "g3",
    topic: "mul",
    name: "묶어 세기 (곱셈)",
    icon: "✖️",
    sub: "몇씩 몇 묶음인지 세고 자리별로 곱해요",
    create: function (params, opts) {
      opts = opts || {};
      var DIFFS = {
        ones: { label: "한 자리", min: 1, max: 9, def: 7 },
        tens: { label: "십의 자리", min: 10, max: 99, def: 24 },
        hundreds: { label: "백의 자리", min: 100, max: 999, def: 124 }
      };
      var s = { diff: "hundreds", a: 124, b: 3, step: 0 };
      if (params) {
        if (params.diff && DIFFS[params.diff]) s.diff = params.diff;
        if (params.a != null) s.a = V.clamp(params.a, DIFFS[s.diff].min, DIFFS[s.diff].max);
        if (params.b != null) s.b = V.clamp(params.b, 2, 9);
      }
      var PRESETS = [
        { label: "7 × 8", data: { diff: "ones", a: 7, b: 8 } },
        { label: "24 × 3", data: { diff: "tens", a: 24, b: 3 } },
        { label: "32 × 2", data: { diff: "tens", a: 32, b: 2 } },
        { label: "124 × 3", data: { diff: "hundreds", a: 124, b: 3 } },
        { label: "213 × 3", data: { diff: "hundreds", a: 213, b: 3 } },
        { label: "132 × 4", data: { diff: "hundreds", a: 132, b: 4 } }
      ];

      function norm() {
        var d = DIFFS[s.diff];
        s.a = V.clamp(Math.round(s.a), d.min, d.max);
        s.b = V.clamp(Math.round(s.b), 2, 9);
        s.step = V.clamp(s.step, 0, 3);
      }

      function html() {
        norm();
        var a = s.a, b = s.b, step = s.step;
        var h = Math.floor(a / 100), t = Math.floor(a / 10) % 10, o = a % 10;
        var total = a * b;

        var groupsHTML = "";
        for (var g = 0; g < b; g++) {
          var revealed = step >= 2 || (step === 1 && g === 0);
          var body;
          if (revealed) {
            if (s.diff === "ones") {
              var dotsMini = "";
              for (var di = 0; di < a; di++) dotsMini += '<span class="mg-dot"></span>';
              body = '<div class="mg-dotgrid" role="img" aria-label="' + a + '개">' + dotsMini + "</div>";
            } else {
              body = V.blocksFor(a, { visual: true });
            }
          } else {
            body = '<div class="mg-q">?</div>';
          }
          groupsHTML += '<div class="mg-group' + (revealed ? " revealed" : " waiting") + '">' +
            '<div class="mg-group-title">' + (g + 1) + "번째 묶음</div>" +
            '<div class="mg-group-body">' + body + "</div>" +
            (revealed ? '<div class="mg-group-count">' + a + "개</div>" : "") +
            "</div>";
        }

        var eq = '<div class="equation">' +
          '<span class="eq-num v">' + a + "</span>" +
          '<span class="eq-op">×</span>' +
          '<span class="eq-num o">' + b + "</span>" +
          '<span class="eq-op">=</span>' +
          '<span class="eq-ans' + (step >= 3 ? " show" : "") + '">' + (step >= 3 ? total : "?") + "</span>" +
          "</div>";

        var breakdown;
        if (step === 0) {
          breakdown = '<div class="hint-line">' + a + "씩 " + b + "묶음이 있어요. 묶음 그림을 보며 모두 몇 개일까요?</div>";
        } else if (step === 1) {
          breakdown = '<div class="hint-line">첫 번째 묶음에 <b>' + a + "</b>이 들어 있어요. 나머지 묶음도 같아요!</div>";
        } else if (step === 2) {
          breakdown = '<div class="hint-line">각 묶음에 <b>' + a + "씩 " + b + "묶음</b>! 이제 자리별로 곱해 봐요.</div>";
        } else {
          var rows = "";
          if (h) rows += '<div class="bd-row"><span class="tag v">백의 자리</span> ' + (h * 100) + " × " + b + " = <b>" + (h * 100 * b) + "</b></div>";
          if (t) rows += '<div class="bd-row"><span class="tag t">십의 자리</span> 10 바구니 ' + t + "개 × " + b + " = <b>" + (t * 10 * b) + "</b></div>";
          if (o) rows += '<div class="bd-row"><span class="tag o">일의 자리</span> 낱개 ' + o + "개 × " + b + " = <b>" + (o * b) + "</b></div>";
          var parts = [];
          if (h) parts.push(h * 100 * b);
          if (t) parts.push(t * 10 * b);
          if (o) parts.push(o * b);
          if (parts.length > 1) rows += '<div class="bd-row total">' + parts.join(" + ") + " = <b>" + total + "</b></div>";
          rows += '<div class="hint-line">한 묶음 = ' + a + "개 → " + (h ? "100 블록 " + h + "개 · " : "") + (t ? "10 바구니 " + t + "개 · " : "") + (o ? "낱개 " + o + "개" : "") + "</div>";
          breakdown = rows;
        }

        var stepIdx = step === 0 ? 0 : (step >= 3 ? 2 : 1);
        var steps = V.stepBar([
          { label: "처음", act: "setStep", step: 0 },
          { label: "① 다음 단계", act: "nextStep" },
          { label: "다 보기", act: "setStep", step: 3 }
        ], stepIdx);

        var diffChips = ["ones", "tens", "hundreds"].map(function (k) {
          return V.chip(DIFFS[k].label, "setDiff", { diff: k }, s.diff === k);
        }).join("");

        var presetHTML = PRESETS.map(function (p) {
          var act = s.diff === p.data.diff && a === p.data.a && b === p.data.b;
          return V.chip(p.label, "preset", p.data, act);
        }).join("");

        return '<div class="lab-mod">' +
          head("✖️", "묶어 세기 (곱셈)", "몇씩 몇 묶음인지 세고 자리별로 곱해요") +
          '<div class="lab-controls">' +
            '<div class="chip-row">' + diffChips + "</div>" +
            '<div class="chip-row">' + presetHTML + "</div>" +
            '<div class="control-row">' +
              V.stepper("곱해지는 수", "a", a, { noMinus: a <= DIFFS[s.diff].min, noPlus: a >= DIFFS[s.diff].max }) +
              V.stepper("곱하는 수", "b", b, { noMinus: b <= 2, noPlus: b >= 9 }) +
              '<button type="button" class="pil dice" data-act="random" aria-label="새 문제">🎲 새 문제</button>' +
            "</div>" +
          "</div>" +
          '<div class="stage">' +
            eq +
            '<div class="mg-groups">' + groupsHTML + "</div>" +
            '<div class="breakdown">' + breakdown + "</div>" +
          "</div>" +
          steps +
        "</div>";
      }

      function onClick(act, el) {
        if (act === "setDiff") {
          s.diff = el.dataset.diff;
          s.a = DIFFS[s.diff].def;
          s.b = 3;
          s.step = 0;
        } else if (act === "a" || act === "b") {
          var dir = Number(el.dataset.dir);
          if (act === "a") s.a = V.clamp(s.a + dir, DIFFS[s.diff].min, DIFFS[s.diff].max);
          else s.b = V.clamp(s.b + dir, 2, 9);
          s.step = 0;
        } else if (act === "preset") {
          s.diff = el.dataset.diff;
          s.a = Number(el.dataset.a);
          s.b = Number(el.dataset.b);
          s.step = 0;
        } else if (act === "random") {
          s.b = 2 + Math.floor(Math.random() * 8);
          if (s.diff === "ones") s.a = 2 + Math.floor(Math.random() * 8);
          else if (s.diff === "tens") s.a = 11 + Math.floor(Math.random() * 88);
          else s.a = 102 + Math.floor(Math.random() * 800);
          s.step = 0;
        } else if (act === "setStep") {
          var ns = Number(el.dataset.step);
          if (ns === 3 && s.step !== 3 && opts.chime) opts.chime();
          s.step = ns;
        } else if (act === "nextStep") {
          s.step = Math.min(3, s.step + 1);
          if (s.step === 3 && opts.chime) opts.chime();
        }
        return html();
      }

      return { html: html, onClick: onClick };
    }
  };

  /* ───────────────────────── 곱셈 · 넓이 모델 ───────────────────────── */
  LABS["g3-mul-area"] = {
    track: "g3",
    topic: "mul",
    name: "두 자리 × 두 자리 넓이 그림",
    icon: "⬛",
    sub: "네 칸으로 나눠 곱하고 모두 더해요",
    create: function (params) {
      var s = { a: 13, b: 12, step: 0 };
      if (params) {
        if (params.a != null) s.a = V.clamp(params.a, 11, 29);
        if (params.b != null) s.b = V.clamp(params.b, 11, 29);
      }
      var PRESETS = [[13, 12], [14, 12], [15, 11], [21, 13], [12, 24]];

      function norm() {
        s.a = V.clamp(Math.round(s.a), 11, 29);
        s.b = V.clamp(Math.round(s.b), 11, 29);
        s.step = V.clamp(s.step, 0, 2);
      }

      function html() {
        norm();
        var a = s.a, b = s.b, step = s.step;
        var aO = a - 10, bO = b - 10;
        var c1 = 100, c2 = 10 * aO, c3 = 10 * bO, c4 = aO * bO;
        var total = a * b;

        var cellText = [
          step >= 1 ? "10 × 10<br>= " + c1 : "",
          step >= 1 ? "10 × " + aO + "<br>= " + c2 : "",
          step >= 1 ? bO + " × 10<br>= " + c3 : "",
          step >= 1 ? bO + " × " + aO + "<br>= " + c4 : ""
        ];

        var grid = '<div class="area-wrap">' +
          '<div class="area-topnums"><span style="flex:10">10</span><span style="flex:' + aO + '">' + aO + "</span></div>" +
          '<div class="area-main">' +
            '<div class="area-leftnums"><span style="flex:10">10</span><span style="flex:' + bO + '">' + bO + "</span></div>" +
            '<div class="area-grid" style="grid-template-columns:minmax(58px,10fr) minmax(58px,' + aO + 'fr);grid-template-rows:minmax(52px,10fr) minmax(52px,' + bO + 'fr)">' +
              '<div class="area-cell c1">' + (step >= 1 ? cellText[0] : "") + "</div>" +
              '<div class="area-cell c2">' + (step >= 1 ? cellText[1] : "") + "</div>" +
              '<div class="area-cell c3">' + (step >= 1 ? cellText[2] : "") + "</div>" +
              '<div class="area-cell c4">' + (step >= 1 ? cellText[3] : "") + "</div>" +
              (step === 0 ? '<div class="area-q">?</div>' : "") +
            "</div>" +
          "</div>" +
          '<div class="area-foot">가로 ' + a + "칸, 세로 " + b + "칸</div>" +
          "</div>";

        var eq = '<div class="equation">' +
          '<span class="eq-num v">' + a + "</span>" +
          '<span class="eq-op">×</span>' +
          '<span class="eq-num o">' + b + "</span>" +
          '<span class="eq-op">=</span>' +
          '<span class="eq-ans' + (step >= 2 ? " show" : "") + '">' + (step >= 2 ? total : "?") + "</span>" +
          "</div>";

        var breakdown;
        if (step === 0) {
          breakdown = '<div class="hint-line">' + a + " × " + b + " 넓이를 네 칸으로 나눠 볼까요?</div>";
        } else if (step === 1) {
          breakdown = '<div class="eq-strip"><span class="tag">네 칸의 곱</span> ' + c1 + " + " + c2 + " + " + c3 + " + " + c4 + " = ?</div>" +
            '<div class="hint-line">각 칸의 넓이를 구했어요. 모두 더하면 전체 넓이가 돼요!</div>';
        } else {
          breakdown = '<div class="eq-strip"><span class="tag">넓이의 합</span> ' + c1 + " + " + c2 + " + " + c3 + " + " + c4 + " = <b>" + total + "</b></div>" +
            '<div class="vf-wrap">' +
              '<div class="vform" aria-label="세로셈 풀이">' +
                '<div class="vf-row"><span class="vf-note"></span><span class="vf-num">' + a + "</span></div>" +
                '<div class="vf-row"><span class="vf-note">×</span><span class="vf-num">' + b + "</span></div>" +
                '<div class="vf-rule"></div>' +
                '<div class="vf-row"><span class="vf-note">' + a + " × " + bO + '</span><span class="vf-num">' + (a * bO) + "</span></div>" +
                '<div class="vf-row"><span class="vf-note">' + a + " × 10</span><span class=\"vf-num\">" + (a * 10) + "</span></div>" +
                '<div class="vf-rule"></div>' +
                '<div class="vf-row total"><span class="vf-note">합</span><span class="vf-num">' + total + "</span></div>" +
              "</div>" +
              '<div class="vf-explain">' +
                "<div>" + a + " × " + bO + " = <b>" + (a * bO) + "</b></div>" +
                "<div>" + a + " × 10 = <b>" + (a * 10) + "</b></div>" +
                "<div>" + (a * bO) + " + " + (a * 10) + " = <b>" + total + "</b></div>" +
                '<div class="muted">위 수를 ' + bO + (bO === 1 || bO === 3 || bO === 6 || bO === 7 || bO === 8 ? "과" : "와") + " 10으로 나눠 각각 곱해요!</div>" +
              "</div>" +
            "</div>";
        }

        var steps = V.stepBar([
          { label: "처음", act: "setStep", step: 0 },
          { label: "① 넓이 나누기", act: "setStep", step: 1 },
          { label: "② 답 구하기", act: "setStep", step: 2 }
        ], step);

        var presetHTML = PRESETS.map(function (p) {
          return V.chip(p[0] + " × " + p[1], "preset", { a: p[0], b: p[1] }, a === p[0] && b === p[1]);
        }).join("");

        return '<div class="lab-mod">' +
          head("⬛", "두 자리 × 두 자리 넓이 그림", "네 칸으로 나눠 곱하고 모두 더해요") +
          '<div class="lab-controls">' +
            '<div class="chip-row">' + presetHTML + "</div>" +
            '<div class="control-row">' +
              V.stepper("가로 수", "a", a, { noMinus: a <= 11, noPlus: a >= 29 }) +
              V.stepper("세로 수", "b", b, { noMinus: b <= 11, noPlus: b >= 29 }) +
              '<button type="button" class="pil dice" data-act="random" aria-label="새 문제">🎲 새 문제</button>' +
            "</div>" +
          "</div>" +
          '<div class="stage">' +
            eq + grid +
            '<div class="breakdown">' + breakdown + "</div>" +
          "</div>" +
          steps +
        "</div>";
      }

      function onClick(act, el) {
        if (act === "a" || act === "b") {
          var dir = Number(el.dataset.dir);
          if (act === "a") s.a = V.clamp(s.a + dir, 11, 29);
          else s.b = V.clamp(s.b + dir, 11, 29);
          s.step = 0;
        } else if (act === "preset") {
          s.a = Number(el.dataset.a);
          s.b = Number(el.dataset.b);
          s.step = 0;
        } else if (act === "random") {
          s.a = 11 + Math.floor(Math.random() * 19);
          s.b = 11 + Math.floor(Math.random() * 19);
          s.step = 0;
        } else if (act === "setStep") {
          s.step = Number(el.dataset.step);
        }
        return html();
      }

      return { html: html, onClick: onClick };
    }
  };

  /* ───────────────────────── 나눗셈 · 등분제 ───────────────────────── */
  LABS["g3-div-share"] = {
    track: "g3",
    topic: "div",
    name: "똑같이 나누기 (등분제)",
    icon: "📦",
    sub: "전체를 몇 상자에 똑같이 나눠요",
    create: function (params) {
      var s = { n: 48, k: 3, step: 0 };
      if (params) {
        if (params.k != null) s.k = V.clamp(params.k, 2, 6);
        if (params.n != null) s.n = V.clamp(params.n, 12, 999);
      }
      var PRESETS = [[48, 3], [369, 3], [72, 4], [96, 4], [84, 2], [147, 3], [525, 5]];

      function norm() {
        s.k = V.clamp(Math.round(s.k), 2, 6);
        s.n = V.clamp(Math.round(s.n), 12, 999);
        if (s.n % s.k !== 0) {
          // 가까운 배수로 맞춤
          var q = Math.max(4, Math.round(s.n / s.k));
          s.n = V.clamp(q * s.k, 12, 999);
          if (s.n % s.k !== 0) s.n = s.k * 4;
        }
      }

      function buildStages(n, k) {
        var digits = String(n).split("").map(Number);
        var places = ["h", "t", "o"];
        var start = 3 - digits.length;
        var stages = [];
        var rem = 0;
        for (var i = 0; i < digits.length; i++) {
          var place = places[start + i];
          var cur = rem * 10 + digits[i];
          var q = Math.floor(cur / k);
          rem = cur % k;
          stages.push({ place: place, cur: cur, q: q, rem: rem });
        }
        return stages;
      }

      function placeValue(p) { return p === "h" ? 100 : p === "t" ? 10 : 1; }
      function placeName(p) { return p === "h" ? "백" : p === "t" ? "십" : "일"; }
      function blockCls(p) { return p === "h" ? "b100" : p === "t" ? "b10" : "b1"; }
      function blockLabel(p) { return p === "h" ? "100" : p === "t" ? "10" : "1"; }

      function stageNote(st) {
        var pn = placeName(st.place);
        var bLabel = st.place === "h" ? "100 모형" : st.place === "t" ? "10 모형" : "1 모형";
        var txt = pn + "의 자리: " + st.cur + " ÷ " + s.k + " = " + st.q;
        if (st.rem > 0) {
          txt += " ··· " + st.rem + " → 상자마다 " + bLabel + " " + st.q + "개씩, 남은 " + pn + " " + st.rem + "개는 " + (st.place === "t" ? "낱개 " + (st.rem * 10) + "개" : "십 " + (st.rem * 10) + "개") + "로!";
        } else {
          txt += " → 상자마다 " + bLabel + " " + st.q + "개씩!";
        }
        return txt;
      }

      function html() {
        norm();
        var n = s.n, k = s.k;
        var stages = buildStages(n, k);
        var maxStep = stages.length;
        var step = V.clamp(s.step, 0, maxStep);
        var done = step >= maxStep;

        var chipsHTML = "";
        var value = 0;
        for (var si = 0; si < step; si++) {
          var st = stages[si];
          if (st.q > 0) {
            for (var c = 0; c < st.q; c++) {
              chipsHTML += '<span class="blk ' + blockCls(st.place) + '">' + blockLabel(st.place) + "</span>";
            }
            value += st.q * placeValue(st.place);
          }
        }
        if (!chipsHTML) chipsHTML = '<div class="mg-q">?</div>';

        var boxesHTML = "";
        for (var bi = 0; bi < k; bi++) {
          boxesHTML += '<div class="div-box' + (done ? " done" : "") + '">' +
            '<div class="div-box-title">' + (bi + 1) + "번 상자</div>" +
            '<div class="div-box-blocks">' + (step > 0 ? chipsHTML : '<div class="mg-q">?</div>') + "</div>" +
            '<div class="div-box-sum">' + (step > 0 ? (done ? "= " + value : value) : "?") + "</div>" +
            "</div>";
        }

        var eq = '<div class="equation">' +
          '<span class="eq-num v">' + n + "</span>" +
          '<span class="eq-op">÷</span>' +
          '<span class="eq-num o">' + k + "</span>" +
          '<span class="eq-op">=</span>' +
          '<span class="eq-ans' + (done ? " show" : "") + '">' + (done ? value : "?") + "</span>" +
          "</div>";

        var note;
        if (step === 0) {
          note = '<div class="hint-line">' + n + '을 ' + k + '개 상자에 똑같이 나눠 담아요. 십 모형부터 ' + k + '상자에 나눠 봐요!</div>';
        } else if (!done) {
          note = '<div class="eq-strip"><span class="tag t">' + placeName(stages[step - 1].place) + '의 자리</span> ' + stageNote(stages[step - 1]) + "</div>";
        } else {
          note = '<div class="solved-banner">🎉 ' + n + "을 " + k + "상자에 똑같이 나누면 한 상자에 <b>" + value + "개</b>! <b>" + n + " ÷ " + k + " = " + value + "</b></div>";
        }

        var steps = V.stepBar([
          { label: "처음", act: "setStep", step: 0 },
          { label: "① 다음 단계", act: "nextStep" },
          { label: "다 보기", act: "setStep", step: maxStep }
        ], step === 0 ? 0 : (done ? 2 : 1));

        var presetHTML = PRESETS.map(function (p) {
          return V.chip(p[0] + " ÷ " + p[1], "preset", { n: p[0], k: p[1] }, n === p[0] && k === p[1]);
        }).join("");

        return '<div class="lab-mod">' +
          head("📦", "똑같이 나누기 (등분제)", "전체를 몇 상자에 똑같이 나눠요") +
          '<div class="lab-controls">' +
            '<div class="chip-row">' + presetHTML + "</div>" +
            '<div class="control-row">' +
              V.stepper("전체", "n", n, { noMinus: n <= k * 4, noPlus: n >= 999 - k }) +
              V.stepper("상자 수", "k", k, { noMinus: k <= 2, noPlus: k >= 6 }) +
              '<button type="button" class="pil dice" data-act="random" aria-label="새 문제">🎲 새 문제</button>' +
            "</div>" +
          "</div>" +
          '<div class="stage">' +
            eq +
            '<div class="share-pool"><span class="pool-label">전체 ' + n + "</span>" + V.blocksFor(n) + "</div>" +
            '<div class="div-boxes" style="grid-template-columns:repeat(' + k + ',minmax(0,1fr))">' + boxesHTML + "</div>" +
            '<div class="breakdown">' + note + "</div>" +
          "</div>" +
          steps +
        "</div>";
      }

      function onClick(act, el) {
        if (act === "n") {
          s.n = V.clamp(s.n + Number(el.dataset.dir) * s.k, s.k * 4, 999);
          s.step = 0;
        } else if (act === "k") {
          s.k = V.clamp(s.k + Number(el.dataset.dir), 2, 6);
          var q = Math.max(4, Math.round(s.n / s.k));
          s.n = V.clamp(q * s.k, 12, 999);
          if (s.n % s.k !== 0) s.n = s.k * 4;
          s.step = 0;
        } else if (act === "preset") {
          s.n = Number(el.dataset.n);
          s.k = Number(el.dataset.k);
          s.step = 0;
        } else if (act === "random") {
          s.k = 2 + Math.floor(Math.random() * 5);
          var q2 = 4 + Math.floor(Math.random() * 120);
          s.n = V.clamp(q2 * s.k, s.k * 4, 999);
          s.step = 0;
        } else if (act === "setStep") {
          s.step = Number(el.dataset.step);
        } else if (act === "nextStep") {
          var maxStep = String(s.n).length;
          s.step = Math.min(maxStep, s.step + 1);
        }
        return html();
      }

      return { html: html, onClick: onClick };
    }
  };

  /* ───────────────────────── 나눗셈 · 포함제 ───────────────────────── */
  LABS["g3-div-take"] = {
    track: "g3",
    topic: "div",
    name: "덜어 내기 (포함제)",
    icon: "➖",
    sub: "몇 개씩 몇 번 뺄 수 있을까?",
    create: function (params) {
      var s = { n: 24, g: 4, step: 0 };
      if (params) {
        if (params.g != null) s.g = V.clamp(params.g, 2, 9);
        if (params.n != null) s.n = V.clamp(params.n, 4, 99);
      }
      var PRESETS = [[24, 4], [35, 5], [42, 6], [20, 4], [48, 6], [36, 3], [54, 6]];

      function groupsOf() { return Math.max(2, Math.floor(s.n / s.g)); }
      function norm() {
        s.g = V.clamp(Math.round(s.g), 2, 9);
        var groups = Math.max(2, Math.min(12, Math.round(s.n / s.g)));
        s.n = s.g * groups;
        s.step = V.clamp(s.step, 0, groups);
      }

      function html() {
        norm();
        var n = s.n, g = s.g, groups = groupsOf();
        var step = V.clamp(s.step, 0, groups);
        var left = n - step * g;
        var done = step >= groups;

        var rowsHTML = "";
        for (var r = 0; r < groups; r++) {
          var cls = r < step ? "gone" : (r === step ? "next" : "todo");
          var dots = "";
          for (var d = 0; d < g; d++) dots += '<span class="tdot"></span>';
          rowsHTML += '<div class="take-row ' + cls + '">' +
            '<span class="take-row-label">' + (r + 1) + "번째</span>" +
            '<span class="take-dots">' + dots + "</span>" +
            '<span class="take-row-mark">' + (r < step ? "✓ " + g + "개" : (r === step ? "← 뺄 것" : "")) + "</span>" +
            "</div>";
        }

        var log = "";
        for (var i = 0; i < step; i++) {
          log += '<span class="take-log-item">' + (n - i * g) + " − " + g + " = " + (n - (i + 1) * g) + "</span>";
        }

        var eq = '<div class="equation">' +
          '<span class="eq-num v">' + n + "</span>" +
          '<span class="eq-op">÷</span>' +
          '<span class="eq-num o">' + g + "</span>" +
          '<span class="eq-op">=</span>' +
          '<span class="eq-ans' + (done ? " show" : "") + '">' + (done ? groups : "?") + "</span>" +
          "</div>";

        var breakdown;
        if (step === 0) {
          breakdown = '<div class="hint-line">' + n + "개에서 <b>" + g + "개씩</b> 몇 번 뺄 수 있을까요?</div>";
        } else if (!done) {
          breakdown = '<div class="hint-line"><b>' + step + "번</b> 뺐어요! 남은 개수 <b>" + left + "개</b></div>";
        } else {
          breakdown = '<div class="solved-banner">🎉 ' + g + "을 " + groups + "번 뺄 수 있어요! <b>" + n + " ÷ " + g + " = " + groups + "</b></div>";
        }

        var steps = V.stepBar([
          { label: "처음", act: "setStep", step: 0 },
          { label: "① 다음 단계", act: "nextStep" },
          { label: "다 보기", act: "setStep", step: groups }
        ], step === 0 ? 0 : (done ? 2 : 1));

        var presetHTML = PRESETS.map(function (p) {
          return V.chip(p[0] + " ÷ " + p[1], "preset", { n: p[0], g: p[1] }, n === p[0] && g === p[1]);
        }).join("");

        return '<div class="lab-mod">' +
          head("➖", "덜어 내기 (포함제)", "몇 개씩 몇 번 뺄 수 있을까?") +
          '<div class="lab-controls">' +
            '<div class="chip-row">' + presetHTML + "</div>" +
            '<div class="control-row">' +
              V.stepper("전체", "n", n, { noMinus: groups <= 2, noPlus: groups >= 12 }) +
              V.stepper("묶음 크기", "g", g, { noMinus: g <= 2, noPlus: g >= 9 }) +
              '<button type="button" class="pil dice" data-act="random" aria-label="새 문제">🎲 새 문제</button>' +
            "</div>" +
          "</div>" +
          '<div class="stage">' +
            eq +
            '<div class="take-pool">' + rowsHTML + "</div>" +
            (log ? '<div class="take-log">' + log + "</div>" : "") +
            '<div class="breakdown">' + breakdown + "</div>" +
          "</div>" +
          steps +
        "</div>";
      }

      function onClick(act, el) {
        if (act === "n") {
          var groups = groupsOf() + Number(el.dataset.dir);
          groups = V.clamp(groups, 2, 12);
          s.n = groups * s.g;
          s.step = 0;
        } else if (act === "g") {
          s.g = V.clamp(s.g + Number(el.dataset.dir), 2, 9);
          s.n = s.g * V.clamp(Math.round(s.n / s.g), 2, 12);
          s.step = 0;
        } else if (act === "preset") {
          s.n = Number(el.dataset.n);
          s.g = Number(el.dataset.g);
          s.step = 0;
        } else if (act === "random") {
          s.g = 2 + Math.floor(Math.random() * 8);
          var gr = 2 + Math.floor(Math.random() * 9);
          s.n = s.g * gr;
          s.step = 0;
        } else if (act === "setStep") {
          s.step = Number(el.dataset.step);
        } else if (act === "nextStep") {
          s.step = Math.min(groupsOf(), s.step + 1);
        }
        return html();
      }

      return { html: html, onClick: onClick };
    }
  };

  /* ───────────────────────── 분수 · 전체/부분 구하기 ───────────────────────── */
  LABS["g3-frac-part"] = {
    track: "g3",
    topic: "frac",
    name: "전체와 부분 구하기",
    icon: "🍕",
    sub: "전체의 몇 분의 몇이 몇 개인지 알면 1칸을 먼저!",
    create: function (params) {
      var s = { num: 2, den: 3, part: 4, model: "pizza", step: 0 };
      if (params) {
        if (params.num != null) s.num = V.clamp(params.num, 1, 5);
        if (params.den != null) s.den = V.clamp(params.den, 2, 6);
        if (params.part != null) s.part = V.clamp(params.part, 1, 30);
      }
      var PRESETS = [
        { num: 2, den: 3, part: 4 },
        { num: 1, den: 4, part: 3 },
        { num: 3, den: 5, part: 9 },
        { num: 2, den: 5, part: 4 },
        { num: 1, den: 3, part: 3 },
        { num: 3, den: 4, part: 6 }
      ];

      function norm() {
        s.den = V.clamp(Math.round(s.den), 2, 6);
        s.num = V.clamp(Math.round(s.num), 1, s.den - 1);
        var unit = clampUnit(Math.round(s.part / s.num), 1, 6);
        s.part = unit * s.num;
        s.step = V.clamp(s.step, 0, 2);
      }
      function clampUnit(u) { return Math.max(1, Math.min(6, u)); }

      function html() {
        norm();
        var num = s.num, den = s.den, part = s.part, step = s.step;
        var unit = part / num;
        var total = unit * den;
        var qLabel = step >= 2 ? total + "개" : "?";

        var labels = [];
        for (var i = 0; i < den; i++) {
          if (i < num) labels.push(step === 0 ? "?" : unit);
          else labels.push(step >= 2 ? unit : "");
        }
        var visual = s.model === "pizza"
          ? V.pizza(den, num, { labels: labels, aria: "전체를 " + den + "칸으로 나눈 그림" })
          : V.bar(den, num, { labels: labels, onCls: "on-o", aria: "전체를 " + den + "칸으로 나눈 막대" });

        var question = '<div class="part-q">전체의 ' + frac(num, den) + "가 <b>" + part + "개</b>라면 전체는 몇 개일까요?</div>";

        var breakdown;
        if (step === 0) {
          breakdown = '<div class="hint-line">전체를 ' + den + "칸으로 똑같이 나눈 것 중 " + num + "칸이 " + part + "개예요.</div>";
        } else if (step === 1) {
          breakdown = '<div class="eq-strip"><span class="tag t">① 1칸 찾기</span> ' + part + " ÷ " + num + " = <b>" + unit + "</b></div>" +
            '<div class="hint-line">한 칸(1/' + den + ")은 <b>" + unit + "개</b>!</div>";
        } else {
          breakdown = '<div class="eq-strip"><span class="tag">② 답 완성</span> ' + unit + " × " + den + " = <b>" + total + "</b></div>" +
            '<div class="solved-banner">🎉 전체는 <b>' + total + "개</b>!</div>";
        }

        var steps = V.stepBar([
          { label: "처음", act: "setStep", step: 0 },
          { label: "① 1칸 찾기", act: "setStep", step: 1 },
          { label: "② 답 완성", act: "setStep", step: 2 }
        ], step);

        var presetHTML = PRESETS.map(function (p) {
          var active = num === p.num && den === p.den && part === p.part;
          return V.chip(frac(p.num, p.den) + "가 " + p.part + "개", "preset", { num: p.num, den: p.den, part: p.part }, active);
        }).join("");

        return '<div class="lab-mod">' +
          head("🍕", "전체와 부분 구하기", "전체의 몇 분의 몇이 몇 개인지 알면 1칸을 먼저!") +
          '<div class="lab-controls">' +
            '<div class="chip-row">' + presetHTML + "</div>" +
            '<div class="control-row">' +
              V.stepper("분자", "num", num, { noMinus: num <= 1, noPlus: num >= den - 1 }) +
              V.stepper("분모", "den", den, { noMinus: den <= 2, noPlus: den >= 6 }) +
              V.stepper("부분의 양", "part", part + "개", { noMinus: part <= num, noPlus: part >= num * 6 }) +
            "</div>" +
            '<div class="control-row">' +
              V.chip("🍕 피자", "setModel", { model: "pizza" }, s.model === "pizza") +
              V.chip("📏 막대", "setModel", { model: "bar" }, s.model === "bar") +
              '<button type="button" class="pil dice" data-act="random" aria-label="새 문제">🎲 새 문제</button>' +
            "</div>" +
          "</div>" +
          '<div class="stage">' +
            question +
            '<div class="part-visual">' + visual + "</div>" +
            '<div class="equation small"><span class="eq-op">전체 =</span><span class="eq-ans' + (step >= 2 ? " show" : "") + '">' + qLabel + "</span></div>" +
            '<div class="breakdown">' + breakdown + "</div>" +
          "</div>" +
          steps +
        "</div>";
      }

      function onClick(act, el) {
        if (act === "num") {
          var unit = Math.max(1, Math.round(s.part / s.num));
          s.num = V.clamp(s.num + Number(el.dataset.dir), 1, s.den - 1);
          s.part = V.clamp(unit, 1, 6) * s.num;
          s.step = 0;
        } else if (act === "den") {
          s.den = V.clamp(s.den + Number(el.dataset.dir), 2, 6);
          s.num = V.clamp(s.num, 1, s.den - 1);
          s.step = 0;
        } else if (act === "part") {
          s.part = V.clamp(s.part + Number(el.dataset.dir) * s.num, s.num, s.num * 6);
          s.step = 0;
        } else if (act === "setModel") {
          s.model = el.dataset.model;
        } else if (act === "preset") {
          s.num = Number(el.dataset.num);
          s.den = Number(el.dataset.den);
          s.part = Number(el.dataset.part);
          s.step = 0;
        } else if (act === "random") {
          s.den = 3 + Math.floor(Math.random() * 4);
          s.num = 1 + Math.floor(Math.random() * (s.den - 1));
          s.part = s.num * (1 + Math.floor(Math.random() * 4));
          s.step = 0;
        } else if (act === "setStep") {
          s.step = Number(el.dataset.step);
        }
        return html();
      }

      return { html: html, onClick: onClick };
    }
  };

  /* ───────────────────────── 분수 · 가분수 ↔ 대분수 ───────────────────────── */
  LABS["g3-frac-mixed"] = {
    track: "g3",
    topic: "frac",
    name: "가분수 ↔ 대분수",
    icon: "🔀",
    sub: "묶음으로 나누거나 칸을 세어 바꿔요",
    create: function (params) {
      var s = { mode: "imp", num: 7, den: 4, whole: 1, fn: 2, step: 0 };
      if (params) {
        if (params.mode === "mix") {
          s.mode = "mix";
          if (params.whole != null) s.whole = V.clamp(params.whole, 1, 4);
          if (params.fn != null) s.fn = params.fn;
          if (params.den != null) s.den = params.den;
        } else {
          if (params.num != null) s.num = params.num;
          if (params.den != null) s.den = params.den;
          s.mode = "imp";
        }
      }
      var IMP_PRESETS = [[7, 4], [9, 4], [11, 5], [13, 6], [8, 3], [12, 5]];
      var MIX_PRESETS = [[1, 2, 3], [2, 1, 4], [1, 3, 5], [3, 1, 2], [2, 3, 4]];
      function jo(n) { return (n === 1 || n === 3) ? "과" : "와"; }

      function norm() {
        s.den = V.clamp(Math.round(s.den), 2, 6);
        if (s.mode === "imp") {
          s.num = V.clamp(Math.round(s.num), 1, 24);
        } else {
          s.whole = V.clamp(Math.round(s.whole), 1, 4);
          s.fn = V.clamp(Math.round(s.fn), 1, s.den - 1);
        }
        s.step = V.clamp(s.step, 0, 2);
      }

      function makeBars(num, den) {
        var full = Math.floor(num / den);
        var bars = Math.max(1, Math.ceil(num / den));
        var html = '<div class="mixed-bars">';
        for (var b = 0; b < bars; b++) {
          var cells = "";
          for (var c = 0; c < den; c++) {
            var idx = b * den + c;
            var cls = "bar-cell";
            if (idx < num) cls += idx < full * den ? " on-v" : " on-o";
            cells += '<div class="' + cls + '"></div>';
          }
          var tag = b < full ? "1" : "";
          html += '<div class="mixed-bar-row"><div class="fbar" style="grid-template-columns:repeat(' + den + ',minmax(0,1fr))">' + cells + '</div><span class="mixed-bar-tag">' + tag + "</span></div>";
        }
        html += "</div>";
        return html;
      }

      function html() {
        norm();
        var den = s.den, step = s.step;
        var impNum = s.mode === "imp" ? s.num : s.whole * den + s.fn;
        var q = Math.floor(impNum / den), r = impNum % den;

        var question, ans;
        if (s.mode === "imp") {
          question = '<div class="equation"><span class="eq-num">' + frac(s.num, den) + '</span><span class="eq-op">=</span><span class="eq-ans' + (step >= 2 ? " show" : "") + '">' + (step >= 2 ? (q + (r > 0 ? jo(q) + " " + frac(r, den) : "")) : "?") + "</span></div>";
          if (step === 0) {
            ans = '<div class="hint-line">' + frac(s.num, den) + "는 분자가 분모보다 큰 가분수예요. " + den + "칸씩 묶으면 몇 묶음일까요?</div>";
          } else if (step === 1) {
            ans = '<div class="eq-strip"><span class="tag t">① 묶어 보기</span> ' + s.num + " ÷ " + den + " = " + q + (r > 0 ? " ··· " + r : "") + " → " + den + "/" + den + "가 " + q + "묶음" + (r > 0 ? ", 남은 " + r + "칸" : "") + "</div>";
          } else {
            ans = '<div class="solved-banner">🎉 ' + frac(s.num, den) + " = <b>" + q + (r > 0 ? jo(q) + " " + frac(r, den) : "") + "</b></div>";
          }
        } else {
          question = '<div class="equation"><span class="eq-num">' + s.whole + jo(s.whole) + " " + frac(s.fn, den) + '</span><span class="eq-op">=</span><span class="eq-ans' + (step >= 2 ? " show" : "") + '">' + (step >= 2 ? frac(impNum, den) : "?") + "</span></div>";
          if (step === 0) {
            ans = '<div class="hint-line">' + s.whole + jo(s.whole) + " " + frac(s.fn, den) + "을 가분수로 바꿔요. 1은 " + den + "/" + den + "칸이에요!</div>";
          } else if (step === 1) {
            ans = '<div class="eq-strip"><span class="tag t">① 칸 세기</span> ' + s.whole + " × " + den + " = " + (s.whole * den) + "칸, 거기에 " + s.fn + "칸을 더해요</div>";
          } else {
            ans = '<div class="eq-strip"><span class="tag">② 답 완성</span> (' + s.whole + " × " + den + ") + " + s.fn + " = <b>" + impNum + "</b> → " + frac(impNum, den) + "</div>" +
              '<div class="solved-banner">🎉 ' + s.whole + jo(s.whole) + " " + frac(s.fn, den) + " = <b>" + frac(impNum, den) + "</b></div>";
          }
        }

        var steps = V.stepBar([
          { label: "처음", act: "setStep", step: 0 },
          { label: s.mode === "imp" ? "① 묶어 보기" : "① 칸 세기", act: "setStep", step: 1 },
          { label: "② 답 완성", act: "setStep", step: 2 }
        ], step);

        var modeChips = V.chip("가분수 → 대분수", "setMode", { mode: "imp" }, s.mode === "imp") +
          V.chip("대분수 → 가분수", "setMode", { mode: "mix" }, s.mode === "mix");

        var presetHTML;
        if (s.mode === "imp") {
          presetHTML = IMP_PRESETS.map(function (p) {
            return V.chip(frac(p[0], p[1]), "presetImp", { num: p[0], den: p[1] }, s.num === p[0] && den === p[1]);
          }).join("");
        } else {
          presetHTML = MIX_PRESETS.map(function (p) {
            return V.chip(p[0] + jo(p[0]) + " " + frac(p[1], p[2]), "presetMix", { whole: p[0], fn: p[1], den: p[2] }, s.whole === p[0] && s.fn === p[1] && den === p[2]);
          }).join("");
        }

        var controls;
        if (s.mode === "imp") {
          controls = V.stepper("분자", "num", s.num, { noMinus: s.num <= 1, noPlus: s.num >= 24 }) +
            V.stepper("분모", "den", den, { noMinus: den <= 2, noPlus: den >= 6 });
        } else {
          controls = V.stepper("자연수", "whole", s.whole, { noMinus: s.whole <= 1, noPlus: s.whole >= 4 }) +
            V.stepper("분자", "fn", s.fn, { noMinus: s.fn <= 1, noPlus: s.fn >= den - 1 }) +
            V.stepper("분모", "den", den, { noMinus: den <= 2, noPlus: den >= 6 });
        }

        return '<div class="lab-mod">' +
          head("🔀", "가분수 ↔ 대분수", "묶음으로 나누거나 칸을 세어 바꿔요") +
          '<div class="lab-controls">' +
            '<div class="chip-row">' + modeChips + "</div>" +
            '<div class="chip-row">' + presetHTML + "</div>" +
            '<div class="control-row">' + controls +
              '<button type="button" class="pil dice" data-act="random" aria-label="새 문제">🎲 새 문제</button>' +
            "</div>" +
          "</div>" +
          '<div class="stage">' +
            question +
            makeBars(impNum, den) +
            '<div class="breakdown">' + ans + "</div>" +
          "</div>" +
          steps +
        "</div>";
      }

      function onClick(act, el) {
        if (act === "setMode") {
          s.mode = el.dataset.mode;
          s.step = 0;
        } else if (act === "num") {
          s.num = V.clamp(s.num + Number(el.dataset.dir), 1, 24);
          s.step = 0;
        } else if (act === "den") {
          s.den = V.clamp(s.den + Number(el.dataset.dir), 2, 6);
          if (s.mode === "mix") s.fn = V.clamp(s.fn, 1, s.den - 1);
          s.step = 0;
        } else if (act === "whole") {
          s.whole = V.clamp(s.whole + Number(el.dataset.dir), 1, 4);
          s.step = 0;
        } else if (act === "fn") {
          s.fn = V.clamp(s.fn + Number(el.dataset.dir), 1, s.den - 1);
          s.step = 0;
        } else if (act === "presetImp") {
          s.mode = "imp";
          s.num = Number(el.dataset.num);
          s.den = Number(el.dataset.den);
          s.step = 0;
        } else if (act === "presetMix") {
          s.mode = "mix";
          s.whole = Number(el.dataset.whole);
          s.fn = Number(el.dataset.fn);
          s.den = Number(el.dataset.den);
          s.step = 0;
        } else if (act === "random") {
          s.den = 2 + Math.floor(Math.random() * 5);
          if (s.mode === "imp") {
            s.num = s.den + 1 + Math.floor(Math.random() * 16);
          } else {
            s.whole = 1 + Math.floor(Math.random() * 4);
            s.fn = 1 + Math.floor(Math.random() * (s.den - 1));
          }
          s.step = 0;
        } else if (act === "setStep") {
          s.step = Number(el.dataset.step);
        }
        return html();
      }

      return { html: html, onClick: onClick };
    }
  };

  /* ───────────────────────── 분수 · 통분 덧셈 ───────────────────────── */
  LABS["g3-frac-add"] = {
    track: "g3",
    topic: "frac",
    name: "통분 덧셈",
    icon: "➕",
    sub: "분모를 같게 만든 뒤 분자끼리 더해요",
    create: function (params) {
      var s = { a: 1, b: 2, c: 1, d: 3, step: 0 };
      if (params) {
        if (params.a != null) s.a = params.a;
        if (params.b != null) s.b = params.b;
        if (params.c != null) s.c = params.c;
        if (params.d != null) s.d = params.d;
      }
      var PRESETS = [
        { a: 1, b: 2, c: 1, d: 3 },
        { a: 1, b: 3, c: 1, d: 4 },
        { a: 1, b: 2, c: 2, d: 5 },
        { a: 1, b: 4, c: 1, d: 6 },
        { a: 2, b: 3, c: 1, d: 6 },
        { a: 1, b: 5, c: 2, d: 5 }
      ];

      function norm() {
        s.b = V.clamp(Math.round(s.b), 2, 6);
        s.d = V.clamp(Math.round(s.d), 2, 6);
        s.a = V.clamp(Math.round(s.a), 1, s.b - 1);
        s.c = V.clamp(Math.round(s.c), 1, s.d - 1);
        s.step = V.clamp(s.step, 0, 2);
      }

      function html() {
        norm();
        var a = s.a, b = s.b, c = s.c, d = s.d, step = s.step;
        var L = V.lcm(b, d);
        var A = a * (L / b), C = c * (L / d);
        var sumN = A + C;
        var sm = V.simplify(sumN, L);
        var same = b === d;
        var resultHTML = sm[1] === 1 ? "<b>" + sm[0] + "</b>" : frac(sm[0], sm[1]);
        var rawResult = frac(sumN, L);

        var eq = '<div class="equation"><span class="eq-num">' + frac(a, b) + '</span><span class="eq-op">+</span><span class="eq-num">' + frac(c, d) + '</span><span class="eq-op">=</span><span class="eq-ans' + (step >= 2 ? " show" : "") + '">' + (step >= 2 ? resultHTML : "?") + "</span></div>";

        var bars = '<div class="frac-bars">' +
          '<div class="fb-row"><span class="fb-lbl">' + frac(a, b) + "</span>" + V.bar(b, a, { onCls: "on-v", aria: "" }) + "</div>" +
          '<div class="fb-row"><span class="fb-lbl">' + frac(c, d) + "</span>" + V.bar(d, c, { onCls: "on-o", aria: "" }) + "</div>";

        if (step >= 1) {
          bars += '<div class="fb-sep">' + (same ? "분모가 같아요! 그대로 더해요" : "공통분모 " + L + "로 통분!") + "</div>" +
            '<div class="fb-row"><span class="fb-lbl">' + frac(a, b) + "=" + frac(A, L) + "</span>" + V.bar(L, A, { onCls: "on-v", aria: "" }) + "</div>" +
            '<div class="fb-row"><span class="fb-lbl">' + frac(c, d) + "=" + frac(C, L) + "</span>" + V.bar(L, C, { onCls: "on-o", aria: "" }) + "</div>";
        }
        bars += "</div>";

        var breakdown;
        if (step === 0) {
          breakdown = '<div class="hint-line">분모가 ' + (same ? "같으면 바로" : "다르면? 공통분모로 통분해요!") + "</div>";
        } else if (step === 1) {
          breakdown = '<div class="eq-strip"><span class="tag t">① 통분하기</span> ' + frac(a, b) + " = " + frac(A, L) + ", " + frac(c, d) + " = " + frac(C, L) + "</div>" +
            '<div class="hint-line">이제 분모가 같아요! 분자끼리 더해요.</div>';
        } else {
          breakdown = '<div class="eq-strip"><span class="tag">② 분자끼리</span> ' + frac(A, L) + " + " + frac(C, L) + " = " + rawResult + (sm[0] !== sumN || sm[1] !== L ? " = <b>" + (sm[1] === 1 ? sm[0] : frac(sm[0], sm[1])) + "</b>" : "") + "</div>" +
            '<div class="solved-banner">🎉 ' + frac(a, b) + " + " + frac(c, d) + " = <b>" + (sm[1] === 1 ? sm[0] : frac(sm[0], sm[1])) + "</b></div>";
        }

        var steps = V.stepBar([
          { label: "처음", act: "setStep", step: 0 },
          { label: "① 통분하기", act: "setStep", step: 1 },
          { label: "② 답 완성", act: "setStep", step: 2 }
        ], step);

        var presetHTML = PRESETS.map(function (p) {
          var active = a === p.a && b === p.b && c === p.c && d === p.d;
          return V.chip(frac(p.a, p.b) + " + " + frac(p.c, p.d), "preset", p, active);
        }).join("");

        return '<div class="lab-mod">' +
          head("➕", "통분 덧셈", "분모를 같게 만든 뒤 분자끼리 더해요") +
          '<div class="lab-controls">' +
            '<div class="chip-row">' + presetHTML + "</div>" +
            '<div class="control-row">' +
              V.stepper("분모1", "b", b, { noMinus: b <= 2, noPlus: b >= 6 }) +
              V.stepper("분자1", "a", a, { noMinus: a <= 1, noPlus: a >= b - 1 }) +
              V.stepper("분모2", "d", d, { noMinus: d <= 2, noPlus: d >= 6 }) +
              V.stepper("분자2", "c", c, { noMinus: c <= 1, noPlus: c >= d - 1 }) +
              '<button type="button" class="pil dice" data-act="random" aria-label="새 문제">🎲 새 문제</button>' +
            "</div>" +
          "</div>" +
          '<div class="stage">' +
            eq + bars +
            '<div class="breakdown">' + breakdown + "</div>" +
          "</div>" +
          steps +
        "</div>";
      }

      function onClick(act, el) {
        var dir = Number(el.dataset.dir || 0);
        if (act === "a") s.a = V.clamp(s.a + dir, 1, s.b - 1);
        else if (act === "b") { s.b = V.clamp(s.b + dir, 2, 6); s.a = V.clamp(s.a, 1, s.b - 1); }
        else if (act === "c") s.c = V.clamp(s.c + dir, 1, s.d - 1);
        else if (act === "d") { s.d = V.clamp(s.d + dir, 2, 6); s.c = V.clamp(s.c, 1, s.d - 1); }
        else if (act === "preset") {
          s.a = Number(el.dataset.a); s.b = Number(el.dataset.b);
          s.c = Number(el.dataset.c); s.d = Number(el.dataset.d);
        } else if (act === "random") {
          s.b = 2 + Math.floor(Math.random() * 5);
          s.d = 2 + Math.floor(Math.random() * 5);
          s.a = 1 + Math.floor(Math.random() * (s.b - 1));
          s.c = 1 + Math.floor(Math.random() * (s.d - 1));
        } else if (act === "setStep") {
          s.step = Number(el.dataset.step);
        }
        if (["a", "b", "c", "d", "preset", "random"].indexOf(act) >= 0) s.step = 0;
        return html();
      }

      return { html: html, onClick: onClick };
    }
  };

  /* ───────────────────────── 분수 · 분수 × 분수 ───────────────────────── */
  LABS["g3-frac-mult"] = {
    track: "g3",
    topic: "frac",
    name: "분수 × 분수",
    icon: "✖️",
    sub: "가로와 세로가 겹치는 칸을 찾아요",
    create: function (params) {
      var s = { a: 2, b: 3, c: 4, d: 5, step: 0 };
      if (params) {
        if (params.a != null) s.a = params.a;
        if (params.b != null) s.b = params.b;
        if (params.c != null) s.c = params.c;
        if (params.d != null) s.d = params.d;
      }
      var PRESETS = [
        { a: 2, b: 3, c: 4, d: 5 },
        { a: 1, b: 2, c: 1, d: 3 },
        { a: 2, b: 3, c: 3, d: 4 },
        { a: 3, b: 4, c: 1, d: 2 }
      ];

      function norm() {
        s.b = V.clamp(Math.round(s.b), 2, 6);
        s.d = V.clamp(Math.round(s.d), 2, 6);
        s.a = V.clamp(Math.round(s.a), 1, s.b - 1);
        s.c = V.clamp(Math.round(s.c), 1, s.d - 1);
        s.step = V.clamp(s.step, 0, 3);
      }

      function html() {
        norm();
        var a = s.a, b = s.b, c = s.c, d = s.d, step = s.step;
        var pn = a * c, pd = b * d;
        var sm = V.simplify(pn, pd);
        var ansHTML = pd === 1 ? "<b>" + pn + "</b>" : frac(pn, pd);
        var smHTML = sm[1] === 1 ? "<b>" + sm[0] + "</b>" : "<b>" + frac(sm[0], sm[1]) + "</b>";

        var eq = '<div class="equation"><span class="eq-num">' + frac(a, b) + '</span><span class="eq-op">×</span><span class="eq-num">' + frac(c, d) + '</span><span class="eq-op">=</span><span class="eq-ans' + (step >= 3 ? " show" : "") + '">' + (step >= 3 ? ansHTML : "?") + "</span></div>";

        var legend = '<div class="mg-legend">' +
          '<span class="lg lg-h">' + frac(a, b) + " → 가로 " + b + "칸 중 " + a + "줄</span>" +
          '<span class="lg lg-v">' + frac(c, d) + " → 세로 " + d + "칸 중 " + c + "칸</span>" +
          "</div>";

        var breakdown;
        if (step === 0) {
          breakdown = '<div class="hint-line">가로 ' + b + "칸, 세로 " + d + "칸이에요. 두 색이 겹치는 칸을 찾아요!</div>";
        } else if (step === 1) {
          breakdown = '<div class="hint-line">' + frac(a, b) + " → 가로로 " + a + "줄을 칠했어요.</div>";
        } else if (step === 2) {
          breakdown = '<div class="hint-line">' + frac(c, d) + " → 세로로 " + c + "칸을 칠했어요. ★ 겹치는 칸이 몇 개일까요?</div>";
        } else {
          breakdown = '<div class="eq-strip"><span class="tag">겹친 칸</span> 전체 ' + pd + "칸 중 ★ " + pn + "칸 → " + frac(a, b) + " × " + frac(c, d) + " = " + ansHTML + (sm[0] !== pn || sm[1] !== pd ? " = " + smHTML : "") + "</div>" +
            '<div class="hint-line">분자 × 분자 = ' + a + " × " + c + " = " + pn + ", 분모 × 분모 = " + b + " × " + d + " = " + pd + "</div>";
        }

        var steps = V.stepBar([
          { label: "처음", act: "setStep", step: 0 },
          { label: "① 가로 칠하기", act: "setStep", step: 1 },
          { label: "② 세로 칠하기", act: "setStep", step: 2 },
          { label: "다 보기", act: "setStep", step: 3 }
        ], step);

        var presetHTML = PRESETS.map(function (p) {
          return V.chip(frac(p.a, p.b) + " × " + frac(p.c, p.d), "preset", p, a === p.a && b === p.b && c === p.c && d === p.d);
        }).join("");

        return '<div class="lab-mod">' +
          head("✖️", "분수 × 분수", "가로와 세로가 겹치는 칸을 찾아요") +
          '<div class="lab-controls">' +
            '<div class="chip-row">' + presetHTML +
              '<button type="button" class="pil dice" data-act="random" aria-label="새 문제">🎲 새 문제</button>' +
            "</div>" +
          "</div>" +
          '<div class="stage">' +
            eq + legend +
            '<div class="mg-wrap">' + V.multGrid(a, b, c, d, step) + "</div>" +
            '<div class="breakdown">' + breakdown + "</div>" +
          "</div>" +
          steps +
        "</div>";
      }

      function onClick(act, el) {
        if (act === "preset") {
          s.a = Number(el.dataset.a); s.b = Number(el.dataset.b);
          s.c = Number(el.dataset.c); s.d = Number(el.dataset.d);
          s.step = 0;
        } else if (act === "random") {
          s.b = 2 + Math.floor(Math.random() * 4);
          s.d = 2 + Math.floor(Math.random() * 4);
          s.a = 1 + Math.floor(Math.random() * (s.b - 1));
          s.c = 1 + Math.floor(Math.random() * (s.d - 1));
          s.step = 0;
        } else if (act === "setStep") {
          s.step = Number(el.dataset.step);
        }
        return html();
      }

      return { html: html, onClick: onClick };
    }
  };

  /* ───────────────────────── 분수 · 분수 나눗셈 ───────────────────────── */
  LABS["g3-frac-div"] = {
    track: "g3",
    topic: "frac",
    name: "분수 나눗셈",
    icon: "🍰",
    sub: "몇 번 뺄 수 있을까?를 세어 봐요",
    create: function (params) {
      var s = { w: 4, a: 2, b: 3, step: 0 };
      if (params) {
        if (params.w != null) s.w = params.w;
        if (params.a != null) s.a = params.a;
        if (params.b != null) s.b = params.b;
      }
      var PRESETS = [
        { w: 4, a: 2, b: 3 },
        { w: 5, a: 1, b: 4 },
        { w: 2, a: 1, b: 3 },
        { w: 6, a: 3, b: 4 },
        { w: 3, a: 1, b: 2 },
        { w: 2, a: 2, b: 5 }
      ];

      function norm() {
        s.b = V.clamp(Math.round(s.b), 2, 5);
        s.a = V.clamp(Math.round(s.a), 1, s.b - 1);
        s.w = V.clamp(Math.round(s.w), 1, 6);
        var guard = 0;
        while ((s.w * s.b) % s.a !== 0 && guard < 12) { s.w++; guard++; }
        if ((s.w * s.b) % s.a !== 0) s.w = s.a;
        var groups = (s.w * s.b) / s.a;
        if (groups > 24) s.w = s.a;
        s.step = V.clamp(s.step, 0, groups);
      }

      function html() {
        norm();
        var w = s.w, a = s.a, b = s.b;
        var totalCells = w * b;
        var groups = totalCells / a;
        var step = V.clamp(s.step, 0, groups);
        var done = step >= groups;

        var rowsHTML = "";
        for (var r = 0; r < w; r++) {
          var cells = "";
          for (var cc = 0; cc < b; cc++) {
            var idx = r * b + cc;
            var g = Math.floor(idx / a);
            var counted = g < step;
            var isFirst = idx % a === 0;
            cells += '<div class="fd-cell' + (counted ? " counted" : "") + (counted && isFirst ? " first" : "") + '">' +
              (counted && isFirst ? '<span class="fd-badge">' + (g + 1) + "</span>" : "") +
              frac(1, b) + "</div>";
          }
          rowsHTML += '<div class="fd-row">' + cells + "</div>";
        }

        var eq = '<div class="equation">' +
          '<span class="eq-num v">' + w + "</span>" +
          '<span class="eq-op">÷</span>' +
          '<span class="eq-num">' + frac(a, b) + "</span>" +
          '<span class="eq-op">=</span>' +
          '<span class="eq-ans' + (done ? " show" : "") + '">' + (done ? groups : "?") + "</span>" +
          "</div>";

        var breakdown;
        if (step === 0) {
          breakdown = '<div class="hint-line">' + w + "을 " + frac(a, b) + "씩 몇 번 덜어 낼 수 있을까요?</div>";
        } else if (!done) {
          breakdown = '<div class="hint-line">' + frac(a, b) + "을 <b>" + step + "번</b> 덜어 냈어요. 계속 세어 볼까요?</div>";
        } else {
          breakdown = '<div class="solved-banner">🎉 ' + w + "에서 " + frac(a, b) + "을 <b>" + groups + "번</b> 뺄 수 있어요! <b>" + w + " ÷ " + frac(a, b) + " = " + groups + "</b></div>";
        }

        var steps = V.stepBar([
          { label: "처음", act: "setStep", step: 0 },
          { label: "① 다음 단계", act: "nextStep" },
          { label: "다 보기", act: "setStep", step: groups }
        ], step === 0 ? 0 : (done ? 2 : 1));

        var presetHTML = PRESETS.map(function (p) {
          return V.chip(p.w + " ÷ " + frac(p.a, p.b), "preset", p, w === p.w && a === p.a && b === p.b);
        }).join("");

        return '<div class="lab-mod">' +
          head("🍰", "분수 나눗셈", "몇 번 뺄 수 있을까?를 세어 봐요") +
          '<div class="lab-controls">' +
            '<div class="chip-row">' + presetHTML +
              '<button type="button" class="pil dice" data-act="random" aria-label="새 문제">🎲 새 문제</button>' +
            "</div>" +
          "</div>" +
          '<div class="stage">' +
            eq +
            '<div class="fd-grid">' + rowsHTML + "</div>" +
            '<div class="breakdown">' + breakdown + "</div>" +
          "</div>" +
          steps +
        "</div>";
      }

      function onClick(act, el) {
        if (act === "preset") {
          s.w = Number(el.dataset.w); s.a = Number(el.dataset.a); s.b = Number(el.dataset.b);
          s.step = 0;
        } else if (act === "random") {
          var p = PRESETS[Math.floor(Math.random() * PRESETS.length)];
          s.w = p.w; s.a = p.a; s.b = p.b;
          s.step = 0;
        } else if (act === "setStep") {
          s.step = Number(el.dataset.step);
        } else if (act === "nextStep") {
          var groups = (s.w * s.b) / s.a;
          s.step = Math.min(groups, s.step + 1);
        }
        return html();
      }

      return { html: html, onClick: onClick };
    }
  };

  /* ───────────────────────── g3-box : 어떤 수 □ (초3 · 곱셈/나눗셈) ─────────────────────────
   * 5 × □ = 35 / □ × 7 = 42 / 36 ÷ □ = 6 / □ ÷ 4 = 8
   * '접시에 점 쌓기' 또는 '배열 격자 한 줄씩 추가'로 □를 찾는다.
   */
  LABS["g3-box"] = {
    track: "g3",
    topic: "mul",
    name: "어떤 수 □",
    icon: "🔎",
    sub: "접시·격자에 묶음을 쌓으며 □ 자리를 찾아요",
    create: function (params, opts) {
      opts = opts || {};
      var TYPES = [
        { id: "mulR", label: "✖️ 5 × □" },
        { id: "mulL", label: "✖️ □ × 7" },
        { id: "divR", label: "➗ 36 ÷ □" },
        { id: "divL", label: "➗ □ ÷ 4" }
      ];
      var PRESETS = [
        { label: "5 × □ = 35", kind: "mulR", per: 5, total: 35 },
        { label: "□ × 7 = 42", kind: "mulL", per: 7, total: 42 },
        { label: "36 ÷ □ = 6", kind: "divR", per: 6, total: 36 },
        { label: "□ ÷ 4 = 8", kind: "divL", per: 8, plates: 4 },
        { label: "4 × □ = 32", kind: "mulR", per: 4, total: 32 },
        { label: "□ × 6 = 54", kind: "mulL", per: 6, total: 54 },
        { label: "48 ÷ □ = 8", kind: "divR", per: 8, total: 48 },
        { label: "□ ÷ 6 = 7", kind: "divL", per: 7, plates: 6 }
      ];
      var s = { kind: "mulR", per: 5, total: 35, plates: 7, added: 0, view: "plate" };
      if (params) {
        if (params.kind) s.kind = params.kind;
        if (params.per != null) s.per = params.per;
        if (params.total != null) s.total = params.total;
        if (params.plates != null) s.plates = params.plates;
        if (params.view) s.view = params.view;
      }

      function norm() {
        if (["mulR", "mulL", "divR", "divL"].indexOf(s.kind) < 0) s.kind = "mulR";
        if (s.view !== "grid") s.view = "plate";
        s.per = V.clamp(Math.round(s.per), 2, 9);
        if (s.kind === "divL") {
          s.plates = V.clamp(Math.round(s.plates), 2, 9);
          s.plates = Math.min(s.plates, Math.floor(81 / s.per));
        } else {
          s.total = V.clamp(Math.round(s.total), s.per * 2, s.per * 9);
          // total 이 per 로 나누어떨어지게
          s.total = Math.round(s.total / s.per) * s.per;
          s.total = V.clamp(s.total, s.per * 2, s.per * 9);
          s.plates = s.total / s.per;
        }
        s.added = V.clamp(Math.round(s.added), 0, s.plates);
      }

      function randomFor(kind) {
        var per = 2 + Math.floor(Math.random() * 8);   // 2~9
        var q = 2 + Math.floor(Math.random() * 8);     // 2~9
        s.kind = kind;
        s.per = per;
        if (kind === "divL") { s.plates = q; s.total = per * q; }
        else { s.total = per * q; s.plates = q; }
      }

      function derive() {
        var k = s.kind, d = {};
        d.per = s.per;
        d.platesGoal = s.plates;
        d.total = s.per * s.plates;
        d.unknown = (k === "divL") ? d.total : s.plates;   // □에 들어갈 답 (접시 수 또는 전체 수)
        d.goalType = (k === "divL") ? "plates" : "total";
        if (k === "mulR") {
          d.title = "접시마다 " + s.per + "개씩! " + d.total + "개가 되려면 접시가 몇 개일까요?";
          d.relation = d.total + " ÷ " + s.per + " = ";
          d.check = s.per + " × " + s.plates + " = " + d.total;
        } else if (k === "mulL") {
          d.title = "한 접시에 " + s.per + "개씩! " + d.total + "개가 되려면 접시가 몇 개일까요?";
          d.relation = d.total + " ÷ " + s.per + " = ";
          d.check = s.plates + " × " + s.per + " = " + d.total;
        } else if (k === "divR") {
          d.title = d.total + "개를 한 접시에 " + s.per + "개씩 담았어요. 접시는 몇 개일까요?";
          d.relation = d.total + " ÷ " + s.per + " = ";
          d.check = d.total + " ÷ " + s.plates + " = " + s.per;
        } else {
          d.title = "한 접시에 " + s.per + "개씩 " + s.plates + "접시! 모두 몇 개일까요?";
          d.relation = s.per + " × " + s.plates + " = ";
          d.check = d.total + " ÷ " + s.plates + " = " + s.per;
        }
        return d;
      }

      function plateHTML(per, idx) {
        var dots = "";
        for (var i = 0; i < per; i++) dots += '<span class="gb-dot"></span>';
        return '<div class="gb-plate fresh" aria-label="' + (idx + 1) + '번째 접시 ' + per + '개">' +
          '<div class="gb-plate-dots">' + dots + '</div>' +
          '<div class="gb-plate-num">' + (idx + 1) + '번째 · ' + per + '개</div>' +
          "</div>";
      }

      function html() {
        norm();
        var d = derive();
        var per = d.per, goal = d.platesGoal, added = s.added;
        var solved = added === goal;
        var currentTotal = added * per;
        var curShown = (d.goalType === "plates") ? added : currentTotal;
        var targetShown = (d.goalType === "plates") ? goal : d.total;
        var pct = Math.round((curShown / targetShown) * 100);

        // 수식
        var boxShown, boxCls = "eq-box";
        if (s.kind === "divL") {
          boxShown = added === 0 ? "?" : String(currentTotal);
          boxCls += solved ? " show" : (added > 0 ? " partial" : "");
        } else {
          boxShown = added === 0 ? "?" : String(added);
          boxCls += solved ? " show" : (added > 0 ? " partial" : "");
        }
        var boxHTML = '<span class="' + boxCls + '" aria-label="어떤 수">' + boxShown + "</span>";
        function num(t, cls) { return '<span class="eq-num' + (cls ? " " + cls : "") + '">' + t + "</span>"; }
        function op(t) { return '<span class="eq-op">' + t + "</span>"; }
        var eqInner;
        if (s.kind === "mulR") eqInner = num(per, "v") + op("×") + boxHTML + op("=") + num(d.total, "");
        else if (s.kind === "mulL") eqInner = boxHTML + op("×") + num(per, "o") + op("=") + num(d.total, "");
        else if (s.kind === "divR") eqInner = num(d.total, "") + op("÷") + boxHTML + op("=") + num(per, "o");
        else eqInner = boxHTML + op("÷") + num(goal, "o") + op("=") + num(per, "v");

        // 접시 또는 격자
        var board = "";
        if (s.view === "plate") {
          var plates = "";
          for (var i = 0; i < added; i++) plates += plateHTML(per, i);
          if (!solved) {
            plates += '<button type="button" class="gb-add-plate" data-act="addPlate" aria-label="한 접시 추가">' +
              '<span class="gb-plus">+</span><span class="gb-add-txt">한 접시 추가<br><small>' + per + '개씩</small></span></button>';
          }
          board = '<div class="gb-plates">' + plates + "</div>";
        } else {
          var rowsHtml = "";
          for (var r = 0; r < added; r++) {
            var rowDots = "";
            for (var c = 0; c < per; c++) rowDots += '<span class="gb-gdot"></span>';
            rowsHtml += '<div class="gb-grow fresh" aria-label="' + (r + 1) + '줄">' +
              '<span class="gb-grow-tag">' + (r + 1) + '줄</span><span class="gb-grow-dots">' + rowDots + "</span></div>";
          }
          for (var r2 = added; r2 < goal; r2++) {
            rowsHtml += '<div class="gb-grow ghost"><span class="gb-grow-tag">?줄</span><span class="gb-grow-dots">' +
              '<span class="gb-gq">?</span></span></div>';
          }
          board = '<div class="gb-grid-rows" style="--per:' + per + '">' + rowsHtml + "</div>";
        }

        // 게이지
        var gauge = '<div class="gb-gauge">' +
          '<div class="gb-gauge-head"><span class="gb-gauge-label">' + (d.goalType === "plates" ? "지금까지 접시" : "지금까지 모두") +
          '</span><span class="gb-gauge-now">' + curShown + "개</span>" +
          '<span class="gb-gauge-target">목표 ' + targetShown + (d.goalType === "plates" ? "접시" : "개") + '</span></div>' +
          '<div class="gb-gauge-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + targetShown + '" aria-valuenow="' + curShown + '"><span style="width:' + pct + '%"></span></div>' +
          '<div class="gb-gauge-steps">' + (d.goalType === "plates" ?
            "접시 " + added + " / " + goal + " · 한 접시 = " + per + "개" :
            "한 접시 = " + per + "개 → 지금 " + curShown + "개 / " + d.total + "개") + "</div>" +
          "</div>";

        var addBtnBig = (solved || s.view === "plate") ? "" :
          '<div class="gb-quick">' +
            '<button type="button" class="btn gb-add-btn" data-act="addPlate">＋ 한 줄 추가 (' + per + '개)</button>' +
          "</div>";

        var relation = '<div class="eq-strip box-rel"><span class="tag t">거꾸로 계산</span> ' + d.relation +
          (solved ? '<b>' + d.unknown + "</b>" : "?") + "</div>";

        var breakdown;
        if (solved) {
          breakdown = '<div class="solved-banner">🎉 딱 맞았다! <b>' + d.check + "</b> · □ = " + d.unknown + "</div>" +
            '<div class="hint-line">' + d.relation + "<b>" + d.unknown + "</b> → □ 자리에 " + d.unknown + "이 들어가요!</div>";
        } else {
          breakdown = '<div class="hint-line">' + d.title + "</div>" +
            '<div class="hint-line"><span class="tag t">힌트</span> ' + d.relation + "? → " + (d.goalType === "plates" ? "한 접시씩 " + goal + "접시까지!" : "한 접시씩 쌓아 " + d.total + "개를 만들어요!") + "</div>";
        }

        var stepIdx = solved ? 2 : (added > 0 ? 1 : 0);
        var steps = V.stepBar([
          { label: "처음", act: "reset" },
          { label: "① 한 접시 추가", act: "addPlate" },
          { label: "다 채우기", act: "fillAll" }
        ], stepIdx);

        var typeChips = TYPES.map(function (t) {
          return V.chip(t.label, "setKind", { kind: t.id }, s.kind === t.id);
        }).join("");
        var viewChips = V.chip("🍽️ 접시로 보기", "setView", { view: "plate" }, s.view === "plate") +
          V.chip("🔲 격자로 보기", "setView", { view: "grid" }, s.view === "grid");
        var presetHTML = PRESETS.map(function (p) {
          var act = s.kind === p.kind && s.per === p.per &&
            (p.kind === "divL" ? s.plates === p.plates : s.total === p.total);
          return V.chip(p.label, "preset", p, act);
        }).join("");

        return '<div class="lab-mod gbox-mod">' +
          head("🔎", "어떤 수 □", "접시에 묶음을 쌓으며 곱셈·나눗셈의 □를 찾아요") +
          '<div class="lab-controls">' +
            '<div class="chip-row">' + typeChips +
              '<button type="button" class="pil dice" data-act="random" aria-label="새 문제">🎲 새 문제</button>' +
            "</div>" +
            '<div class="chip-row">' + viewChips + "</div>" +
            '<div class="chip-row">' + presetHTML + "</div>" +
          "</div>" +
          '<div class="stage">' +
            '<div class="equation box-eq">' + eqInner + "</div>" +
            gauge +
            board + addBtnBig +
            '<div class="breakdown">' + relation + breakdown + "</div>" +
          "</div>" +
          steps +
        "</div>";
      }

      function onClick(act, el) {
        var d = derive();
        var goal = d.platesGoal;
        var wasSolved = s.added >= goal;
        if (act === "setKind") {
          randomFor(el.dataset.kind);
          s.added = 0;
        } else if (act === "setView") {
          s.view = el.dataset.view === "grid" ? "grid" : "plate";
        } else if (act === "preset") {
          s.kind = el.dataset.kind;
          s.per = Number(el.dataset.per);
          if (el.dataset.total != null) s.total = Number(el.dataset.total);
          if (el.dataset.plates != null) s.plates = Number(el.dataset.plates);
          s.added = 0;
        } else if (act === "random") {
          randomFor(s.kind);
          s.added = 0;
        } else if (act === "reset") {
          s.added = 0;
        } else if (act === "addPlate") {
          if (s.added < goal) s.added++;
        } else if (act === "fillAll") {
          s.added = goal;
        }
        if (!wasSolved && s.added >= goal && opts.chime) opts.chime();
        return html();
      }

      return { html: html, onClick: onClick };
    }
  };
})();
