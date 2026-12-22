/* ===== 그림 수학 실험실 · 기초 (6~7세) 실험실 모듈 =====
 * b-teen  : 십몇 + 몇  (기본 모듈)
 * b-add   : 모으기와 덧셈 (10칸 채우기)
 * b-sub   : 가르기와 뺄셈 (터치해서 지우기)
 * b-group : 묶어 세기 (2·3·5씩 묶기)
 */
(function () {
  "use strict";

  var V = window.MATHLAB_VIS;
  var LABS = (window.MATHLAB_LABS = window.MATHLAB_LABS || {});

  function head(icon, title, sub) {
    return '<div class="lab-head"><div class="lab-title">' + icon + " " + title + '</div><div class="lab-sub">' + sub + "</div></div>";
  }

  /* ───────────────────────── b-teen : 십몇 + 몇 ───────────────────────── */
  LABS["b-teen"] = {
    track: "basic",
    topic: "teen",
    name: "십몇 + 몇",
    icon: "➕",
    sub: "10은 그대로! 낱개끼리 먼저 더해요",
    create: function (params) {
      var s = { a: 13, b: 4, carry: false, step: 0 };
      if (params) {
        if (params.a != null) s.a = V.clamp(params.a, 11, 19);
        if (params.b != null) s.b = V.clamp(params.b, 1, 9);
        if (params.carry) s.carry = true;
      }

      function norm() {
        s.a = V.clamp(Math.round(s.a), 11, 19);
        s.b = V.clamp(Math.round(s.b), 1, 9);
        if (!s.carry && s.a + s.b > 20) s.b = Math.max(1, 20 - s.a);
        s.step = V.clamp(s.step, 0, 2);
      }

      var PRESETS = [[12, 5], [13, 4], [14, 3], [15, 4], [17, 5], [18, 3], [16, 6], [19, 4]];

      function html() {
        norm();
        var a = s.a, b = s.b, ones = a - 10, total = a + b;
        var carry = total > 20;
        var need = 20 - a; // 낱개 몇 개를 더하면 20이 될까
        var left = total - 20;
        var step = s.step;

        // 첫 번째 10칸: 10은 그대로
        var f1 = V.fillCells(10, "keep");

        // 두 번째 10칸: 십몇의 낱개(초록) + 더하는 수(주황)
        var f2 = [];
        for (var i = 0; i < 10; i++) {
          if (i < ones) {
            f2.push({ k: "keep" });
          } else if (!carry) {
            if (i - ones < b) f2.push({ k: step >= 1 ? "add" : "add-ghost" });
            else f2.push(null);
          } else {
            f2.push({ k: step >= 1 ? "add" : "add-ghost" });
          }
        }

        var frames = V.tenFrame(f1, { label: "10", cls: "mini", aria: "10 모형" }) +
          V.tenFrame(f2, {
            label: carry ? (step >= 1 ? "20 완성!" : "20 만들기") : "낱개",
            cls: "mini",
            aria: "낱개 모형"
          });

        if (carry) {
          var f3 = [];
          for (var j = 0; j < 10; j++) {
            if (j < left) f3.push({ k: step >= 2 ? "add" : "add-ghost" });
            else f3.push(null);
          }
          frames += V.tenFrame(f3, {
            label: step >= 2 ? "남은 " + left + "개" : "남은 수",
            cls: "mini",
            aria: "남은 낱개"
          });
        }

        var breakdown;
        if (!carry) {
          if (step === 0) {
            breakdown = '<div class="hint-line">10은 그대로! 낱개 <b>' + ones + "개</b>와 <b>" + b + "개</b>를 모으면 몇 개일까요?</div>";
          } else if (step === 1) {
            breakdown = '<div class="eq-strip"><span class="tag t">낱개끼리</span> ' + ones + " + " + b + " = <b>" + (ones + b) + "</b></div>";
          } else {
            breakdown = '<div class="eq-strip"><span class="tag">10 + ' + (ones + b) + " = <b>" + total + "</b></span></div>" +
              '<div class="hint-line">' + a + " + " + b + " = 10 + (" + ones + " + " + b + ") = " + total + " · 10은 그대로 두고 낱개끼리 더했어요!</div>";
          }
        } else {
          if (step === 0) {
            breakdown = '<div class="hint-line">20을 먼저 만들어요! 낱개 <b>' + ones + "개</b>에 몇 개를 더하면 10개가 될까요?</div>";
          } else if (step === 1) {
            breakdown = '<div class="eq-strip"><span class="tag t">20 만들기</span> ' + a + " + " + need + " = <b>20</b> <span class=\"muted\">(낱개 " + ones + " + " + need + " = 10)</span></div>";
          } else {
            breakdown = '<div class="eq-strip"><span class="tag">20 + ' + left + " = <b>" + total + "</b></span></div>" +
              '<div class="hint-line">' + a + " + " + b + " = " + a + " + " + need + " + " + left + " = 20 + " + left + " = " + total + "</div>";
          }
        }

        var stepLabels = carry
          ? ["처음", "① 20 만들기", "② 남은 수 더하기"]
          : ["처음", "① 낱개 모으기", "다 보기"];
        var steps = V.stepBar(stepLabels.map(function (lb, idx) {
          return { label: lb, act: "setStep", step: idx };
        }), step);

        var presetHTML = PRESETS.map(function (p) {
          var c = p[0] + p[1] > 20;
          return V.chip(p[0] + " + " + p[1], "preset", { a: p[0], b: p[1], carry: c ? "1" : "0" }, a === p[0] && b === p[1]);
        }).join("");

        return '<div class="lab-mod">' +
          head("➕", "십몇 + 몇", "10은 그대로! 낱개끼리 먼저 더해요") +
          '<div class="lab-controls">' +
            '<div class="chip-row">' + presetHTML + "</div>" +
            '<div class="control-row">' +
              V.stepper("십몇", "a", a, { noMinus: a <= 11, noPlus: a >= 19 }) +
              V.stepper("더할 수", "b", b, { noMinus: b <= 1 }) +
              V.chip("20 이하", "setCarry", { carry: "0" }, !s.carry) +
              V.chip("20 넘기기", "setCarry", { carry: "1" }, s.carry) +
              '<button type="button" class="pil dice" data-act="random" aria-label="새 문제">🎲 새 문제</button>' +
            "</div>" +
          "</div>" +
          '<div class="stage">' +
            '<div class="equation">' +
              '<span class="eq-num v">' + a + "</span>" +
              '<span class="eq-op">+</span>' +
              '<span class="eq-num o">' + b + "</span>" +
              '<span class="eq-op">=</span>' +
              '<span class="eq-ans' + (step >= 2 ? " show" : "") + '">' + (step >= 2 ? total : "?") + "</span>" +
            "</div>" +
            '<div class="tf-row">' + frames + "</div>" +
            '<div class="breakdown">' + breakdown + "</div>" +
          "</div>" +
          steps +
        "</div>";
      }

      function onClick(act, el) {
        if (act === "a" || act === "b") {
          var dir = Number(el.dataset.dir);
          if (act === "a") {
            s.a = V.clamp(s.a + dir, 11, 19);
          } else if (s.carry) {
            s.b = V.clamp(s.b + dir, 1, 9);
          } else {
            s.b = V.clamp(s.b + dir, 1, Math.min(9, 20 - s.a));
          }
          s.step = 0;
        } else if (act === "setCarry") {
          s.carry = el.dataset.carry === "1";
          if (s.carry) {
            s.a = Math.max(s.a, 12);
            if (s.a + s.b <= 20) s.b = V.clamp(20 - s.a + 2, 2, 9);
          } else if (s.a + s.b > 20) {
            s.b = Math.max(1, 20 - s.a);
          }
          s.step = 0;
        } else if (act === "preset") {
          s.a = Number(el.dataset.a);
          s.b = Number(el.dataset.b);
          s.carry = el.dataset.carry === "1";
          s.step = 0;
        } else if (act === "random") {
          s.a = 12 + Math.floor(Math.random() * 8); // 12~19
          if (s.carry) {
            var minB = Math.max(2, 21 - s.a);
            s.b = minB + Math.floor(Math.random() * (10 - minB));
          } else {
            s.b = 1 + Math.floor(Math.random() * Math.min(9, 20 - s.a));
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

  /* ───────────────────────── b-add : 모으기와 덧셈 ───────────────────────── */
  LABS["b-add"] = {
    track: "basic",
    topic: "add10",
    name: "모으기와 덧셈",
    icon: "🔟",
    sub: "10칸을 가득 채우면 10! 남은 수를 더해요",
    create: function (params) {
      var s = { a: 7, b: 5, added: 0 };
      if (params) {
        if (params.a != null) s.a = V.clamp(params.a, 1, 9);
        if (params.b != null) s.b = V.clamp(params.b, 1, 9);
      }
      var PRESETS = [[5, 3], [6, 4], [7, 5], [8, 6], [9, 3], [4, 4]];

      function norm() {
        s.a = V.clamp(Math.round(s.a), 1, 9);
        s.b = V.clamp(Math.round(s.b), 1, 9);
        s.added = V.clamp(Math.round(s.added), 0, s.b);
      }

      function cellSpec(idx) {
        if (idx < s.a) return { k: "keep" };
        var pos = idx - s.a;
        if (pos < s.added) return { k: "add", act: "tapRemove", i: idx };
        return { k: "add-ghost", act: "tapAdd", i: idx };
      }

      function frameFor(frameIdx) {
        var cells = [];
        var total = s.a + s.b;
        for (var c = 0; c < 10; c++) {
          var idx = frameIdx * 10 + c;
          cells.push(idx < total ? cellSpec(idx) : null);
        }
        return cells;
      }

      function html() {
        norm();
        var a = s.a, b = s.b, added = s.added, total = a + b;
        var solved = added === b;

        var frames = V.tenFrame(frameFor(0), { label: "10칸", cls: "mini", aria: "첫 번째 10칸" });
        if (total > 10) frames += V.tenFrame(frameFor(1), { label: "두 번째 10칸", cls: "mini", aria: "두 번째 10칸" });

        var eq = '<div class="equation">' +
          '<span class="eq-num v">' + a + "</span>" +
          '<span class="eq-op">+</span>' +
          '<span class="eq-num o">' + b + "</span>" +
          '<span class="eq-op">=</span>' +
          '<span class="eq-ans' + (solved ? " show" : "") + '">' + (solved ? total : "?") + "</span>" +
          "</div>";

        var dots = "";
        for (var k = 0; k < b; k++) dots += '<span class="add-dot' + (k < added ? " on" : "") + '"></span>';
        var counter = '<div class="dot-counter"><span class="dot-counter-label">더한 수</span><span class="dot-counter-dots">' + dots + "</span><span class=\"counter\">" + added + " / " + b + "</span></div>";

        var breakdown;
        if (solved) {
          if (total <= 10) {
            breakdown = '<div class="solved-banner">🎉 10칸을 가득 채웠어요! <b>' + a + " + " + b + " = " + total + "</b></div>";
          } else {
            breakdown = '<div class="solved-banner">🎉 10을 먼저 만들었어요! <b>10 + ' + (total - 10) + ' = ' + total + '</b></div>' +
              '<div class="hint-line">' + a + " + " + b + " → " + a + " + " + (10 - a) + " = 10, 10 + " + (total - 10) + " = " + total + "</div>";
          }
        } else {
          breakdown = '<div class="hint-line">빈 칸을 눌러 <b>' + b + "개</b>를 더해 보세요 · 10칸을 먼저 가득 채워요!</div>" +
            (total > 10 && added >= 10 - a && added < b ? '<div class="hint-line"><span class="tag t">10 완성!</span> 이제 남은 ' + (total - 10) + "개를 두 번째 칸에 채워요</div>" : "");
        }

        var stepIdx = solved ? 2 : (added > 0 ? 1 : 0);
        var steps = V.stepBar([
          { label: "처음", act: "reset" },
          { label: "① 10 채우기", act: "fillTen" },
          { label: "다 보기", act: "fillAll" }
        ], stepIdx);

        var presetHTML = PRESETS.map(function (p) {
          return V.chip(p[0] + " + " + p[1], "preset", { a: p[0], b: p[1] }, a === p[0] && b === p[1]);
        }).join("");

        return '<div class="lab-mod">' +
          head("🔟", "모으기와 덧셈", "10칸을 가득 채우면 10! 남은 수를 더해요") +
          '<div class="lab-controls">' +
            '<div class="chip-row">' + presetHTML + "</div>" +
            '<div class="control-row">' +
              V.stepper("처음 수", "a", a, { noMinus: a <= 1, noPlus: a >= 9 }) +
              V.stepper("더할 수", "b", b, { noMinus: b <= 1, noPlus: b >= 9 }) +
              '<button type="button" class="pil dice" data-act="random" aria-label="새 문제">🎲 새 문제</button>' +
            "</div>" +
          "</div>" +
          '<div class="stage">' +
            eq +
            '<div class="tf-row">' + frames + "</div>" +
            counter +
            '<div class="breakdown">' + breakdown + "</div>" +
          "</div>" +
          steps +
        "</div>";
      }

      function onClick(act, el) {
        if (act === "a" || act === "b") {
          var dir = Number(el.dataset.dir);
          if (act === "a") s.a = V.clamp(s.a + dir, 1, 9);
          else s.b = V.clamp(s.b + dir, 1, 9);
          s.added = 0;
        } else if (act === "tapAdd") {
          if (s.added < s.b) s.added++;
        } else if (act === "tapRemove") {
          if (s.added > 0) s.added--;
        } else if (act === "reset") {
          s.added = 0;
        } else if (act === "fillTen") {
          var toTen = Math.max(0, 10 - s.a);
          s.added = Math.min(s.b, toTen);
          if (s.a + s.b <= 10) s.added = s.b;
        } else if (act === "fillAll") {
          s.added = s.b;
        } else if (act === "preset") {
          s.a = Number(el.dataset.a);
          s.b = Number(el.dataset.b);
          s.added = 0;
        } else if (act === "random") {
          s.a = 2 + Math.floor(Math.random() * 8);
          s.b = 2 + Math.floor(Math.random() * 8);
          s.added = 0;
        }
        return html();
      }

      return { html: html, onClick: onClick };
    }
  };

  /* ───────────────────────── b-sub : 가르기와 뺄셈 ───────────────────────── */
  LABS["b-sub"] = {
    track: "basic",
    topic: "sub",
    name: "가르기와 뺄셈",
    icon: "➖",
    sub: "하나씩 지우고 남은 수를 세요",
    create: function (params) {
      var s = { total: 15, take: 7, rem: [] };
      if (params) {
        if (params.total != null) s.total = V.clamp(params.total, 2, 19);
        if (params.take != null) s.take = V.clamp(params.take, 1, 9);
      }
      var PRESETS = [[8, 3], [10, 4], [15, 3], [15, 7], [18, 6], [13, 5], [17, 8]];

      function resetRem() {
        s.rem = [];
        for (var i = 0; i < s.total; i++) s.rem.push(false);
      }
      function norm() {
        s.total = V.clamp(Math.round(s.total), 2, 19);
        s.take = V.clamp(Math.round(s.take), 1, Math.min(9, s.total - 1));
        if (s.rem.length !== s.total) resetRem();
      }
      function removedCount() {
        var c = 0;
        for (var i = 0; i < s.total; i++) if (s.rem[i]) c++;
        return c;
      }
      function removeOne() {
        for (var i = s.total - 1; i >= 10; i--) {
          if (!s.rem[i]) { s.rem[i] = true; return true; }
        }
        for (var j = Math.min(s.total, 10) - 1; j >= 0; j--) {
          if (!s.rem[j]) { s.rem[j] = true; return true; }
        }
        return false;
      }

      function html() {
        norm();
        var total = s.total, take = s.take, removed = removedCount();
        var remaining = total - take;
        var solved = removed === take;
        var ones = Math.min(total, 10) === 10 ? total - 10 : total; // 십몇이면 낱개 수
        var hasTen = total > 10;
        var borrow = hasTen && take > ones ? take - ones : 0;

        function spec(idx) {
          return { k: s.rem[idx] ? "hit" : "keep", act: "tap", i: idx };
        }

        var f1 = [];
        for (var i = 0; i < 10; i++) f1.push(i < total ? spec(i) : null);
        var frames = V.tenFrame(f1, {
          label: hasTen ? "10개" : "10칸",
          cls: "mini",
          aria: "수 모형"
        });
        if (hasTen) {
          var f2 = [];
          for (var j = 0; j < 10; j++) {
            var idx = 10 + j;
            f2.push(idx < total ? spec(idx) : null);
          }
          frames += V.tenFrame(f2, { label: (total - 10) + "개", cls: "mini", aria: "낱개" });
        }

        var eq = '<div class="equation">' +
          '<span class="eq-num v">' + total + "</span>" +
          '<span class="eq-op">−</span>' +
          '<span class="eq-num o">' + take + "</span>" +
          '<span class="eq-op">=</span>' +
          '<span class="eq-ans' + (solved ? " show" : "") + '">' + (solved ? remaining : "?") + "</span>" +
          "</div>";

        var breakdown;
        if (solved) {
          var strategy;
          if (hasTen && borrow > 0) {
            strategy = total + " − " + take + " = " + total + " − " + ones + " − " + borrow + " = 10 − " + borrow + " = " + remaining;
          } else if (hasTen) {
            strategy = total + " − " + take + " = 10 + (" + ones + " − " + take + ") = " + remaining;
          } else {
            strategy = "10칸에서 " + take + "개를 지우면 " + remaining + "개 남아요!";
          }
          breakdown = '<div class="solved-banner">🎉 <b>' + total + " − " + take + " = " + remaining + "</b></div>" +
            '<div class="hint-line">' + strategy + "</div>" +
            '<div class="partwhole">' +
              '<div class="pw-box whole">' + total + "</div>" +
              '<div class="pw-lines"><span></span><span></span></div>' +
              '<div class="pw-bottom"><span class="pw-box minus">' + take + '</span><span class="pw-box remain">' + remaining + "</span></div>" +
              '<div class="pw-caption">' + total + "는 " + take + "와 " + remaining + "로 가를 수 있어요 · " + take + " + " + remaining + " = " + total + "</div>" +
            "</div>";
        } else {
          breakdown = '<div class="hint-line">점을 눌러 <b>' + take + "개</b>를 지워 보세요 <span class=\"counter\">(지운 개수 " + removed + " / " + take + ")</span></div>";
          if (hasTen && borrow > 0 && removed >= ones) {
            breakdown += '<div class="hint-line"><span class="tag t">10에서 빼기</span> 낱개를 다 지웠어요. 10칸에서 ' + borrow + "개를 더 지워요!</div>";
          } else if (hasTen && borrow > 0) {
            breakdown += '<div class="hint-line">낱개 ' + ones + "개로는 모자라요. 낱개부터 지우고 10칸에서도 빼요!</div>";
          }
        }

        var stepIdx = solved ? 2 : (removed > 0 ? 1 : 0);
        var steps = V.stepBar([
          { label: "처음", act: "reset" },
          { label: "① 하나씩 빼기", act: "removeOne" },
          { label: "다 보기", act: "fillAll" }
        ], stepIdx);

        var presetHTML = PRESETS.map(function (p) {
          return V.chip(p[0] + " − " + p[1], "preset", { total: p[0], take: p[1] }, total === p[0] && take === p[1]);
        }).join("");

        return '<div class="lab-mod">' +
          head("➖", "가르기와 뺄셈", "하나씩 지우고 남은 수를 세요") +
          '<div class="lab-controls">' +
            '<div class="chip-row">' + presetHTML + "</div>" +
            '<div class="control-row">' +
              V.stepper("처음 수", "total", total, { noMinus: total <= 2, noPlus: total >= 19 }) +
              V.stepper("뺄 수", "take", take, { noMinus: take <= 1, noPlus: take >= Math.min(9, total - 1) }) +
              '<button type="button" class="pil dice" data-act="random" aria-label="새 문제">🎲 새 문제</button>' +
            "</div>" +
          "</div>" +
          '<div class="stage">' +
            eq +
            '<div class="tf-row">' + frames + "</div>" +
            '<div class="breakdown">' + breakdown + "</div>" +
          "</div>" +
          steps +
        "</div>";
      }

      function onClick(act, el) {
        if (act === "total" || act === "take") {
          var dir = Number(el.dataset.dir);
          if (act === "total") s.total = V.clamp(s.total + dir, 2, 19);
          else s.take = V.clamp(s.take + dir, 1, Math.min(9, s.total - 1));
          s.take = V.clamp(s.take, 1, Math.min(9, s.total - 1));
          resetRem();
        } else if (act === "tap") {
          var idx = Number(el.dataset.i);
          if (s.rem[idx]) {
            s.rem[idx] = false;
          } else if (removedCount() < s.take) {
            s.rem[idx] = true;
          }
        } else if (act === "reset") {
          resetRem();
        } else if (act === "removeOne") {
          if (removedCount() < s.take) removeOne();
        } else if (act === "fillAll") {
          while (removedCount() < s.take) {
            if (!removeOne()) break;
          }
        } else if (act === "preset") {
          s.total = Number(el.dataset.total);
          s.take = Number(el.dataset.take);
          resetRem();
        } else if (act === "random") {
          s.total = 5 + Math.floor(Math.random() * 15); // 5~19
          s.take = 1 + Math.floor(Math.random() * Math.min(9, s.total - 1));
          resetRem();
        }
        return html();
      }

      return { html: html, onClick: onClick };
    }
  };

  /* ───────────────────────── b-group : 묶어 세기 ───────────────────────── */
  LABS["b-group"] = {
    track: "basic",
    topic: "group",
    name: "묶어 세기",
    icon: "🧺",
    sub: "몇씩 묶음이 몇 개면 모두 몇 개!",
    create: function (params) {
      var ICONS = [
        { e: "🍪", sub: "쿠키가" },
        { e: "🍎", sub: "사과가" },
        { e: "⭐", sub: "별이" },
        { e: "🐟", sub: "물고기가" },
        { e: "🍓", sub: "딸기가" },
        { e: "🎈", sub: "풍선이" }
      ];
      var s = { size: 2, count: 4, iconIdx: 0, step: 0 };
      if (params) {
        if ([2, 3, 5].indexOf(Number(params.size)) >= 0) s.size = Number(params.size);
        if (params.count != null) s.count = V.clamp(params.count, 1, 6);
      }

      function norm() {
        if ([2, 3, 5].indexOf(s.size) < 0) s.size = 2;
        s.count = V.clamp(Math.round(s.count), 1, 6);
        s.step = V.clamp(s.step, 0, 3);
        s.iconIdx = V.clamp(s.iconIdx, 0, ICONS.length - 1);
      }

      function html() {
        norm();
        var size = s.size, count = s.count, ic = ICONS[s.iconIdx], step = s.step;
        var total = size * count;

        var groupsHTML = "";
        var counter = 0;
        for (var g = 0; g < count; g++) {
          var items = "";
          for (var k = 0; k < size; k++) {
            counter++;
            items += '<span class="gi"><span class="gi-emoji">' + ic.e + "</span>" +
              (step === 1 ? '<span class="gi-num">' + counter + "</span>" : "") + "</span>";
          }
          groupsHTML += '<div class="group-box"><div class="group-items">' + items + "</div>" +
            (step >= 2 ? '<div class="group-tag">= ' + size + "</div>" : "") + "</div>";
        }

        var eq = '<div class="equation"><span class="eq-num v">' + size + '</span><span class="eq-op">×</span><span class="eq-num o">' + count + '</span><span class="eq-op">=</span><span class="eq-ans' + (step >= 3 ? " show" : "") + '">' + (step >= 3 ? total : "?") + "</span></div>";

        var breakdown;
        if (step === 0) {
          breakdown = '<div class="hint-line">' + ic.sub + " <b>" + size + "개씩 " + count + "묶음</b> 있어요. 모두 몇 개일까요?</div>";
        } else if (step === 1) {
          breakdown = '<div class="hint-line">하나씩 세면 모두 <b>' + total + "개</b>!</div>";
        } else if (step === 2) {
          var parts = [];
          for (var p = 0; p < count; p++) parts.push(size);
          breakdown = '<div class="eq-strip"><span class="tag t">묶어 세기</span> ' + parts.join(" + ") + " = <b>" + total + "</b></div>";
        } else {
          breakdown = '<div class="eq-strip"><span class="tag">' + size + " × " + count + " = <b>" + total + "</b></span></div>" +
            '<div class="hint-line">' + size + "씩 " + count + "묶음이면 " + total + "개! 같은 수를 묶어 세면 곱셈이 돼요.</div>";
        }

        var steps = V.stepBar([
          { label: "처음", act: "setStep", step: 0 },
          { label: "① 하나씩 세기", act: "setStep", step: 1 },
          { label: "② 묶어 세기", act: "setStep", step: 2 },
          { label: "다 보기", act: "setStep", step: 3 }
        ], step);

        var sizeChips = [2, 3, 5].map(function (n) {
          return V.chip(n + "씩", "setSize", { size: n }, size === n);
        }).join("");
        var iconChips = ICONS.map(function (it, idx) {
          return V.chip(it.e, "setIcon", { idx: idx }, s.iconIdx === idx);
        }).join("");

        return '<div class="lab-mod">' +
          head("🧺", "묶어 세기", "몇씩 묶음이 몇 개면 모두 몇 개!") +
          '<div class="lab-controls">' +
            '<div class="control-row">' +
              '<div class="chip-group">' + sizeChips + "</div>" +
              V.stepper("묶음 수", "count", count, { noMinus: count <= 1, noPlus: count >= 6 }) +
              '<button type="button" class="pil dice" data-act="random" aria-label="새 문제">🎲 새 문제</button>' +
            "</div>" +
            '<div class="chip-row">' + iconChips + "</div>" +
          "</div>" +
          '<div class="stage">' +
            eq +
            '<div class="group-grid">' + groupsHTML + "</div>" +
            '<div class="breakdown">' + breakdown + "</div>" +
          "</div>" +
          steps +
        "</div>";
      }

      function onClick(act, el) {
        if (act === "setSize") {
          s.size = Number(el.dataset.size);
          s.step = 0;
        } else if (act === "count") {
          s.count = V.clamp(s.count + Number(el.dataset.dir), 1, 6);
          s.step = 0;
        } else if (act === "setIcon") {
          s.iconIdx = Number(el.dataset.idx);
        } else if (act === "setStep") {
          s.step = Number(el.dataset.step);
        } else if (act === "random") {
          var sizes = [2, 3, 5];
          s.size = sizes[Math.floor(Math.random() * sizes.length)];
          s.count = 2 + Math.floor(Math.random() * 4);
          s.iconIdx = Math.floor(Math.random() * ICONS.length);
          s.step = 0;
        }
        return html();
      }

      return { html: html, onClick: onClick };
    }
  };
})();
