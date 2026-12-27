/* ===== 그림 수학 실험실 · 초3 세로셈 놀이터 (콤보 · 빈칸 □ · 틀린 곳 탐정 · 오답 노트 · 내 문제) =====
 * labs-g3-vert.js 의 공용 연산 엔진(window.MATHLAB_VERT)을 그대로 이어 씁니다.
 *  - g3-vert-combo     : 🔥 5·10문제 연속 도전(콤보) 모드
 *  - g3-vert-blank     : 🕵️ 빈칸 □ 세로셈
 *  - g3-vert-detective : 🕵️ 틀린 곳 탐정 (한 군데 실수 찾아 고치기)
 *  - g3-vert-wrong     : 🔁 오답 다시 풀기 (오답 노트)
 *  - g3-vert-custom    : ✏️ 내 문제 직접 입력
 * 모든 그림은 HTML/CSS/SVG로만 그립니다. (이미지 생성 크레딧 0)
 */
(function () {
  "use strict";

  var V = window.MATHLAB_VIS;
  var LABS = window.MATHLAB_LABS;
  var VRT = window.MATHLAB_VERT;

  var DIFF_LABEL = { easy: "쉬움", normal: "보통", hard: "도전" };
  var KIND_LABEL = { mix: "섞어서", mul: "곱셈", div: "나눗셈" };
  var SOURCE_LABEL = {
    combo: "🔥 연속 도전", blank: "🕵️ 빈칸 세로셈", detective: "🕵️ 틀린 곳 탐정",
    quiz: "📐 세로셈 퀴즈", lab: "📐 실험실", retry: "🔁 오답 다시 풀기", custom: "✏️ 내 문제"
  };

  function esc(s) { return V.esc(s); }
  function randInt(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function josa(v, pair) { return VRT.josa ? VRT.josa(v, pair) : ""; }

  function problemId(p) {
    return p.kind === "mul" ? ("mul:" + p.a + "x" + p.b) : ("div:" + p.n + "/" + p.d);
  }
  function problemLabel(p) {
    return p.kind === "mul" ? (p.a + " × " + p.b) : (p.n + " ÷ " + p.d);
  }
  function validProblem(p) {
    if (!p || typeof p !== "object") return false;
    if (p.kind === "mul") {
      return isFinite(p.a) && isFinite(p.b) && p.a > 0 && p.b > 0 && String(p.a).length <= 3 && String(p.b).length <= 2;
    }
    if (p.kind === "div") {
      return isFinite(p.n) && isFinite(p.d) && p.n >= 10 && p.n <= 999 && p.d >= 2 && p.d <= 9 && p.n >= p.d;
    }
    return false;
  }
  function problemFromItem(it) {
    return it.kind === "mul" ? { kind: "mul", a: Number(it.a), b: Number(it.b) } : { kind: "div", n: Number(it.n), d: Number(it.d) };
  }

  function head(icon, title, sub) {
    return '<div class="lab-head"><div class="lab-title">' + icon + " " + title + '</div><div class="lab-sub">' + sub + "</div></div>";
  }
  function diffChips(act, cur) {
    return ["easy", "normal", "hard"].map(function (d) {
      return V.chip(DIFF_LABEL[d], act, { id: d }, cur === d);
    }).join("");
  }
  function kindChips(act, cur) {
    return ["mul", "div", "mix"].map(function (k) {
      return V.chip(KIND_LABEL[k], act, { id: k }, cur === k);
    }).join("");
  }

  /* 엔진 만들기 도우미 — 문제 종류에 맞게 인자를 채웁니다 */
  function makeEngine(p, extra) {
    var spec = { kind: p.kind, pop: null, chime: null };
    if (p.kind === "mul") { spec.a = p.a; spec.b = p.b; } else { spec.n = p.n; spec.d = p.d; }
    Object.keys(extra || {}).forEach(function (k) { spec[k] = extra[k]; });
    return VRT.engine(spec);
  }

  /* ═════════════════════════════════════════════════════════════
     1) 🔥 연속 도전 (콤보) 모드
     ═════════════════════════════════════════════════════════════ */
  LABS["g3-vert-combo"] = {
    track: "g3", topic: "vert", name: "연속 도전", icon: "🔥",
    sub: "5문제·10문제 연속 도전으로 콤보를 쌓아요",
    create: function (params, opts) {
      opts = opts || {};
      var diff = "easy", kindPref = "mix", total = 5;
      var s = null; /* 진행 중인 도전 세션 */

      function newSession() {
        return {
          diff: diff, kindPref: kindPref, total: total,
          results: [], streak: 0, best: 0,
          problem: null, eng: null, cleanNow: true, wrongAdded: false, solvedThis: false,
          startSteps: (opts.getSteps ? opts.getSteps() : 0), finished: false
        };
      }

      function persist() {
        if (opts.state) {
          if (s && !s.finished && s.results.length < s.total) {
            opts.state.comboSession = {
              diff: s.diff, kindPref: s.kindPref, total: s.total, results: s.results,
              streak: s.streak, best: s.best, startSteps: s.startSteps,
              problem: s.solvedThis ? null : s.problem,
              cleanNow: s.cleanNow, wrongAdded: s.wrongAdded
            };
          } else {
            opts.state.comboSession = null;
          }
        }
        if (opts.save) opts.save();
      }

      function startProblem(p, cleanInit, doPersist) {
        s.problem = p;
        s.cleanNow = cleanInit !== false;
        s.wrongAdded = cleanInit === false;
        s.solvedThis = false;
        s.eng = makeEngine(p, {
          hideModes: true,
          pop: opts.pop || null,
          onWrong: function () {
            if (s.solvedThis || !s.cleanNow) return;
            s.cleanNow = false;
            if (!s.wrongAdded) {
              s.wrongAdded = true;
              if (opts.wrongAdd) opts.wrongAdd(p, s.diff, "combo");
            }
            s.streak = 0;
            persist();
          },
          onSolved: function () {
            if (s.solvedThis) return;
            s.solvedThis = true;
            var clean = s.cleanNow;
            if (clean) {
              s.streak = s.streak + 1;
              if (s.streak > s.best) s.best = s.streak;
              if (opts.wrongRemove) opts.wrongRemove(problemId(p));
            } else {
              s.streak = 0;
            }
            s.results.push({ id: problemId(p), clean: clean });
            if (opts.state && opts.state.comboBest) {
              var b = opts.state.comboBest[s.diff] || 0;
              if (s.best > b) opts.state.comboBest[s.diff] = s.best;
            }
            var res = null;
            if (opts.recordVert) {
              res = opts.recordVert({ statKey: "g3:vert:combo:" + s.diff, clean: clean, problem: p, diff: s.diff, mode: "combo" });
            }
            if (clean && !(res && res.unlocked) && opts.chime) opts.chime();
            persist();
          }
        });
        if (doPersist !== false) persist();
      }

      function nextProblem() {
        var p = VRT.randomProblem(s.diff, s.kindPref);
        startProblem(p, true, true);
      }

      function restore() {
        var sv = opts.state && opts.state.comboSession;
        if (!sv || typeof sv !== "object") return false;
        if (!DIFF_LABEL[sv.diff] || (sv.total !== 5 && sv.total !== 10) || !Array.isArray(sv.results)) return false;
        s = newSession();
        s.diff = diff = sv.diff;
        s.kindPref = kindPref = KIND_LABEL[sv.kindPref] ? sv.kindPref : "mix";
        s.total = total = sv.total;
        s.results = sv.results.slice(0);
        s.streak = Number(sv.streak) || 0;
        s.best = Number(sv.best) || 0;
        s.startSteps = isFinite(sv.startSteps) ? Number(sv.startSteps) : (opts.getSteps ? opts.getSteps() : 0);
        if (s.results.length >= s.total) { s.finished = true; return true; }
        if (validProblem(sv.problem)) {
          startProblem(sv.problem, sv.cleanNow !== false, false);
        } else {
          nextProblem();
        }
        return true;
      }

      function setupHTML() {
        var cb = (opts.state && opts.state.comboBest) || {};
        return '<div class="lab-mod vert-mod combo-mod">' +
          head("🔥", "연속 도전 (콤보)", "5문제 또는 10문제에 도전! 첫 시도에 맞힐 때마다 🔥 콤보가 올라가고, 맞힌 문제는 퀴즈 기록으로 쌓여 내 섬 구역이 열려요.") +
          '<div class="combo-setup">' +
            '<div class="setup-row"><span class="setup-label">난이도</span><div class="chip-row">' + diffChips("cDiff", diff) + "</div></div>" +
            '<div class="setup-row"><span class="setup-label">종류</span><div class="chip-row">' + kindChips("cKind", kindPref) + "</div></div>" +
            '<div class="setup-row"><span class="setup-label">문제 수</span><div class="chip-row">' +
              V.chip("5문제 도전", "cTotal", { id: "5" }, total === 5) +
              V.chip("10문제 도전", "cTotal", { id: "10" }, total === 10) +
            "</div></div>" +
          "</div>" +
          '<div class="combo-bestline">👑 내 최고 콤보 — 쉬움 <b>' + (cb.easy || 0) + "</b> · 보통 <b>" + (cb.normal || 0) + "</b> · 도전 <b>" + (cb.hard || 0) + "</b></div>" +
          '<button type="button" class="btn primary combo-start" data-act="cStart">🔥 ' + total + "문제 도전 시작!</button>" +
          "</div>";
      }

      function playHTML() {
        var done = s.results.length;
        var cleanN = s.results.filter(function (r) { return r.clean; }).length;
        var acc = done ? Math.round(cleanN / done * 100) : 0;
        var cb = (opts.state && opts.state.comboBest) || {};
        var bestEver = Math.max(cb[s.diff] || 0, s.best);
        var pct = Math.round(done / s.total * 100);
        return '<div class="lab-mod vert-mod combo-mod">' +
          head("🔥", "연속 도전 · " + DIFF_LABEL[s.diff] + " · " + KIND_LABEL[s.kindPref],
            "첫 시도에 맞히면 콤보가 올라가요! 틀려도 멈추지 않고 끝까지 도전해요.") +
          '<div class="combo-top">' +
            '<div class="combo-num"><b>' + done + "</b> / " + s.total + " 문제</div>" +
            '<div class="combo-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + s.total + '" aria-valuenow="' + done + '"><span style="width:' + pct + '%"></span></div>' +
          "</div>" +
          '<div class="quiz-stats combo-stats">' +
            '<span class="stat-pill combo-streak' + (s.streak > 0 ? " on" : "") + '">🔥 <b>' + s.streak + "</b>연속!</span>" +
            '<span class="stat-pill">🎯 정확도 <b>' + acc + "%</b></span>" +
            '<span class="stat-pill">🏆 이번 최고 <b>' + s.best + "</b>연속</span>" +
            '<span class="stat-pill">👑 내 기록 <b>' + bestEver + "</b>연속</span>" +
          "</div>" +
          '<div class="combo-problem">' +
            '<div class="combo-plabel">' + (done + 1) + "번째 문제 · " + (s.problem ? problemLabel(s.problem) : "") + "</div>" +
            '<div class="quiz-vert">' + (s.eng ? s.eng.html() : "") + "</div>" +
          "</div>" +
          (s.solvedThis
            ? '<button type="button" class="btn primary next-btn combo-next" data-act="cNext">' +
              (done >= s.total ? "🏁 결과 보기" : "다음 문제 ▸") + "</button>"
            : "") +
          '<div class="combo-quit"><button type="button" class="pil dice" data-act="cQuit">그만두기</button></div>' +
          "</div>";
      }

      function doneHTML() {
        var done = s.results.length;
        var cleanN = s.results.filter(function (r) { return r.clean; }).length;
        var acc = done ? Math.round(cleanN / done * 100) : 0;
        var cb = (opts.state && opts.state.comboBest) || {};
        var bestEver = Math.max(cb[s.diff] || 0, s.best);
        var nowSteps = opts.getSteps ? opts.getSteps() : s.startSteps;
        var gained = Math.max(0, nowSteps - s.startSteps);
        var emoji = acc === 100 ? "🏆✨" : (acc >= 60 ? "🎉" : "💪");
        var msg = acc === 100 ? "전부 첫 도전에 맞혔어요! 완벽해요!" : (acc >= 60 ? "정말 잘했어요! 한 번 더 하면 콤보가 더 길어져요." : "끝까지 해낸 게 멋져요! 다시 하면 분명 더 잘해요.");
        return '<div class="lab-mod vert-mod combo-mod">' +
          head("🏁", "도전 완성!", s.total + "문제를 끝까지 풀었어요.") +
          '<div class="combo-done">' +
            '<div class="combo-done-emoji" aria-hidden="true">' + emoji + "</div>" +
            '<div class="combo-done-title">' + s.total + "문제 완성! · " + DIFF_LABEL[s.diff] + " · " + KIND_LABEL[s.kindPref] + "</div>" +
            '<div class="combo-done-grid">' +
              '<div class="done-stat"><span>첫 도전 정답</span><b>' + cleanN + " / " + done + "</b></div>" +
              '<div class="done-stat"><span>정확도</span><b>' + acc + "%</b></div>" +
              '<div class="done-stat"><span>이번 최고 콤보</span><b>🔥 ' + s.best + "</b></div>" +
              '<div class="done-stat"><span>👑 내 최고 기록</span><b>' + bestEver + "</b></div>" +
            "</div>" +
            '<div class="combo-done-msg">' + msg + "</div>" +
            (gained > 0 ? '<div class="combo-done-gain">🌱 새 구역 +' + gained + " 열렸어요!</div>" : "") +
            '<div class="combo-done-note">맞힌 문제는 퀴즈 기록에 저장돼요 · 이 기기에도 바로 저장했어요.</div>' +
            '<div class="modal-actions combo-done-actions">' +
              '<button type="button" class="btn primary" data-act="cAgain">🔁 한 번 더 도전</button>' +
              '<button type="button" class="btn" data-act="cSetup">⚙️ 설정 바꾸기</button>' +
            "</div>" +
          "</div>" +
          "</div>";
      }

      function html() {
        if (s && s.finished) return doneHTML();
        if (s && s.results.length >= s.total && !s.solvedThis) { s.finished = true; return doneHTML(); }
        if (s) return playHTML();
        return setupHTML();
      }

      function onClick(act, el) {
        var d = el && el.dataset ? el.dataset : {};
        if (!s) {
          if (act === "cDiff") { diff = DIFF_LABEL[d.id] ? d.id : "easy"; return html(); }
          if (act === "cKind") { kindPref = KIND_LABEL[d.id] ? d.id : "mix"; return html(); }
          if (act === "cTotal") { total = d.id === "10" ? 10 : 5; return html(); }
          if (act === "cStart") {
            s = newSession();
            startProblem(VRT.randomProblem(s.diff, s.kindPref), true, false);
            persist();
            if (opts.pop) opts.pop();
            return html();
          }
          return html();
        }
        if (act === "cQuit") {
          s = null;
          persist();
          if (opts.toast) opts.toast("연속 도전을 그만뒀어요. 다시 시작하면 처음부터예요");
          return html();
        }
        if (act === "cSetup") {
          if (s) { diff = s.diff; kindPref = s.kindPref; total = s.total; }
          s = null;
          persist();
          return html();
        }
        if (act === "cAgain") {
          s = newSession();
          startProblem(VRT.randomProblem(s.diff, s.kindPref), true, false);
          persist();
          return html();
        }
        if (act === "cNext") {
          if (s.results.length >= s.total) { s.finished = true; s.eng = null; s.problem = null; persist(); return html(); }
          s.solvedThis = false;
          nextProblem();
          return html();
        }
        if (act === "vkey" || act === "vback" || act === "vhint" || act === "vreset" || act === "vprev" || act === "vnext" || act === "vall") {
          if (s.solvedThis || !s.eng) return html();
          s.eng.act(act, el);
          return html();
        }
        return html();
      }

      restore();
      return { html: html, onClick: onClick };
    }
  };

  /* ═════════════════════════════════════════════════════════════
     2-1) 🕵️ 빈칸 □ 세로셈
     ═════════════════════════════════════════════════════════════ */
  function maskWeight(c) {
    if (c.carry) return 1;
    if (c.trap) return 4;
    if (c.row === "q") return 3;
    if (c.row === "r" || c.row === "sum") return 3;
    if (c.row === "p1" || c.row === "p2" || c.row === "prod") return 2;
    if (c.row === "diff" || c.row === "bd") return 1;
    return 2;
  }
  function pickMask(model) {
    var pool = model.order.slice();
    var n = pool.length;
    var want = V.clamp(Math.round(n * 0.45), 2, 5);
    want = Math.min(want, Math.max(2, n - 1));
    if (n <= 2) want = n;
    var out = [];
    while (out.length < want && pool.length) {
      var totalW = 0;
      pool.forEach(function (k) { totalW += maskWeight(model.cells[k]); });
      var r = Math.random() * totalW, acc = 0, idx = pool.length - 1;
      for (var i = 0; i < pool.length; i++) {
        acc += maskWeight(model.cells[pool[i]]);
        if (r <= acc) { idx = i; break; }
      }
      out.push(pool[idx]);
      pool.splice(idx, 1);
    }
    return out;
  }

  LABS["g3-vert-blank"] = {
    track: "g3", topic: "vert", name: "빈칸 □ 세로셈", icon: "🕵️",
    sub: "숨은 숫자 □를 채워 세로셈을 완성해요",
    create: function (params, opts) {
      opts = opts || {};
      var diff = "easy", kindPref = "mix";
      var s = {
        problem: null, eng: null, mask: [], solvedThis: false, cleanNow: true, wrongAdded: false,
        solvedCount: 0, cleanCount: 0
      };

      function startProblem(p) {
        s.problem = p;
        s.solvedThis = false; s.cleanNow = true; s.wrongAdded = false;
        var model = VRT.modelFor(p);
        var mask = pickMask(model);
        var maskMap = {};
        mask.forEach(function (k) { maskMap[k] = true; });
        var given = {};
        model.order.forEach(function (k) { if (!maskMap[k]) given[k] = model.cells[k].val; });
        s.mask = mask;
        s.eng = makeEngine(p, {
          given: given, hideModes: true, pop: opts.pop || null,
          onWrong: function () {
            if (s.solvedThis || !s.cleanNow) return;
            s.cleanNow = false;
            if (!s.wrongAdded) { s.wrongAdded = true; if (opts.wrongAdd) opts.wrongAdd(p, diff, "blank"); }
          },
          onSolved: function () {
            if (s.solvedThis) return;
            s.solvedThis = true;
            var clean = s.cleanNow;
            s.solvedCount++; if (clean) s.cleanCount++;
            if (clean && opts.wrongRemove) opts.wrongRemove(problemId(p));
            var res = opts.recordVert ? opts.recordVert({ statKey: "g3:vert:blank:" + diff, clean: clean, problem: p, diff: diff, mode: "blank" }) : null;
            if (clean && !(res && res.unlocked) && opts.chime) opts.chime();
          }
        });
      }

      function html() {
        var p = s.problem;
        var acc = s.solvedCount ? Math.round(s.cleanCount / s.solvedCount * 100) : 0;
        return '<div class="lab-mod vert-mod blank-mod">' +
          head("🕵️", "빈칸 □ 세로셈", "연한 칸은 이미 채워진 숫자, □ 빈칸에 들어갈 숫자를 화면 키패드로 눌러 채워요") +
          '<div class="lab-controls">' +
            '<div class="chip-row"><span class="setup-label">난이도</span>' + diffChips("bDiff", diff) + "</div>" +
            '<div class="chip-row"><span class="setup-label">종류</span>' + kindChips("bKind", kindPref) +
              '<button type="button" class="pil dice" data-act="bNext" aria-label="다음 문제">🎲 다음 문제</button></div>' +
          "</div>" +
          '<div class="quiz-stats">' +
            '<span class="stat-pill">🧩 빈칸 <b>' + s.mask.length + "</b>개</span>" +
            '<span class="stat-pill">✅ 맞힌 문제 <b>' + s.solvedCount + "</b>개</span>" +
            '<span class="stat-pill">🎯 첫 도전 정답률 <b>' + acc + "%</b></span>" +
          "</div>" +
          '<div class="blank-prompt">' + (s.solvedThis ? "🎉 빈칸을 모두 채웠어요!" : "□ 빈칸을 차례로 채워 세로셈을 완성해 보세요!") + "</div>" +
          '<div class="quiz-vert">' + (s.eng ? s.eng.html() : "") + "</div>" +
          '<div class="combo-quit"><button type="button" class="pil dice" data-act="bNext">🎲 다음 문제</button></div>' +
          "</div>";
      }

      function onClick(act, el) {
        var d = el && el.dataset ? el.dataset : {};
        if (act === "bDiff") { diff = DIFF_LABEL[d.id] ? d.id : "easy"; startProblem(VRT.randomProblem(diff, kindPref)); return html(); }
        if (act === "bKind") { kindPref = KIND_LABEL[d.id] ? d.id : "mix"; startProblem(VRT.randomProblem(diff, kindPref)); return html(); }
        if (act === "bNext") { startProblem(VRT.randomProblem(diff, kindPref)); return html(); }
        if (act === "vkey" || act === "vback" || act === "vhint" || act === "vreset") {
          if (s.solvedThis || !s.eng) return html();
          s.eng.act(act, el);
          return html();
        }
        return html();
      }

      startProblem(VRT.randomProblem(diff, kindPref));
      return { html: html, onClick: onClick };
    }
  };

  /* ═════════════════════════════════════════════════════════════
     2-2) 🕵️ 틀린 곳 탐정
     ═════════════════════════════════════════════════════════════ */
  function mulMistakes(m) {
    var out = [];
    var W = m.W, A = m.A, na = m.na;
    function consider(key, d, mult, carry, prod) {
      var cell = m.cells[key];
      if (!cell || cell.carry || cell.lead) return;
      var tot = prod + carry;
      var withDig = String(tot % 10), withoutDig = String(prod % 10);
      if (carry > 0 && withDig !== withoutDig && withDig === String(cell.val) && Math.floor(tot / 10) === Math.floor(prod / 10)) {
        out.push({
          key: key, wrong: withoutDig, correct: String(cell.val),
          explain: d + " × " + mult + " = " + prod + "인데, 아래 자리에서 올린 받아올림 " + carry + josa(carry, "을를") + " 더하지 않고 " + withoutDig + josa(withoutDig, "을를") + " 써 버렸어요!"
        });
      }
    }
    var rowA = m.row1, laneA = m.lane1;
    for (var col = 0; col < W; col++) {
      var key = rowA + "-" + col;
      if (!m.cells[key]) continue;
      var j = W - 1 - col;
      if (j < 0 || j >= na) continue;
      var d = A[na - 1 - j];
      var cc = m.cells[laneA + "-" + col];
      var carry = cc ? Number(cc.val) : 0;
      consider(key, d, m.b1, carry, d * m.b1);
    }
    if (m.nb === 2) {
      for (var col2 = 0; col2 < W; col2++) {
        var key2 = "p2-" + col2;
        if (!m.cells[key2]) continue;
        var j2 = W - 2 - col2;
        if (j2 < 0 || j2 >= na) continue;
        var d2 = A[na - 1 - j2];
        var cc2 = m.cells["c2-" + col2];
        var carry2 = cc2 ? Number(cc2.val) : 0;
        consider(key2, d2, m.b2, carry2, d2 * m.b2);
      }
      var carrySum = 0;
      for (var c3 = W - 1; c3 >= 0; c3--) {
        var cell3 = m.cells["sum-" + c3];
        if (!cell3) continue;
        var v1 = Number(m.p1v[c3] || 0), v2 = Number(m.p2v[c3] || 0);
        var withC = v1 + v2 + carrySum, withoutC = v1 + v2;
        if (carrySum > 0 && (withC % 10) !== (withoutC % 10) && String(withC % 10) === String(cell3.val) && Math.floor(withC / 10) === Math.floor(withoutC / 10)) {
          out.push({
            key: "sum-" + c3, wrong: String(withoutC % 10), correct: String(cell3.val),
            explain: v1 + " + " + v2 + " = " + withoutC + "인데, 아랫자리에서 올린 받아올림 " + carrySum + josa(carrySum, "을를") + " 더하지 않았어요!"
          });
        }
        carrySum = Math.floor(withC / 10);
      }
    }
    return out;
  }

  function fallbackMulMistake(m) {
    var rows = m.nb === 2 ? ["sum", "p1", "p2"] : [m.row1];
    for (var r = 0; r < rows.length; r++) {
      var keys = m.order.filter(function (k) { return m.cells[k].row === rows[r] && !m.cells[k].carry; });
      if (!keys.length) continue;
      var cell = m.cells[keys[Math.floor(Math.random() * keys.length)]];
      var v = Number(cell.val);
      var delta = Math.random() < 0.5 ? 1 : 2;
      var wrong = String((v + (Math.random() < 0.5 ? delta : -delta) + 10) % 10);
      if (wrong === cell.val) wrong = String((v + 1) % 10);
      return {
        key: cell.key, wrong: wrong, correct: String(cell.val),
        explain: "한 자리 계산이 조금 어긋났어요. " + cell.text + " 다시 계산해 볼까요?"
      };
    }
    return null;
  }

  function divMistake(m) {
    if (!m.cycles || !m.cycles.length) return null;
    var last = m.cycles[m.cycles.length - 1];
    var key = "df-" + last.j;
    var cell = m.cells[key];
    if (!cell) return null;
    var correct = String(last.diff);
    var wrongNum;
    if (last.diff === 0) wrongNum = randInt(1, Math.max(1, Math.min(9, m.d - 1)));
    else wrongNum = last.diff + 1 <= 9 ? last.diff + 1 : last.diff - 1;
    if (String(wrongNum) === correct) return null;
    var explain = last.work + " − " + last.prod + " = " + last.diff + "인데, 뺄셈을 잘못해서 " + wrongNum + josa(wrongNum, "을를") + " 써 버렸어요!" +
      (last.diff === 0 ? " (딱 나누어떨어져서 나머지가 0이어야 해요)" : " (나머지는 " + last.diff + josa(last.diff, "이가") + " 되어야 해요)");
    return { key: key, wrong: String(wrongNum), correct: correct, explain: explain };
  }

  function makeDetectivePuzzle(diff, kindPref) {
    for (var t = 0; t < 14; t++) {
      var p = VRT.randomProblem(diff, kindPref);
      var m = VRT.modelFor(p);
      var mistake = null;
      if (p.kind === "mul") {
        var list = mulMistakes(m);
        if (list.length) mistake = list[Math.floor(Math.random() * list.length)];
        else if (diff === "easy" && t < 8) continue; /* 쉬움은 받아올림 실수가 있는 문제로 */
        else mistake = fallbackMulMistake(m);
      } else {
        mistake = divMistake(m);
      }
      if (mistake && m.cells[mistake.key] && mistake.wrong !== mistake.correct) {
        return { problem: p, model: m, mistake: mistake };
      }
    }
    /* 최후의 안전판 */
    var p2 = VRT.randomProblem(diff, "mul");
    var m2 = VRT.modelFor(p2);
    return { problem: p2, model: m2, mistake: fallbackMulMistake(m2) };
  }

  LABS["g3-vert-detective"] = {
    track: "g3", topic: "vert", name: "틀린 곳 탐정", icon: "🕵️",
    sub: "딱 한 군데 숨은 실수를 찾아 고쳐요",
    create: function (params, opts) {
      opts = opts || {};
      var diff = "easy", kindPref = "mix";
      var s = {
        problem: null, model: null, mistake: null, phase: "find", nopeKey: null, attempts: 0,
        cleanNow: true, wrongAdded: false, fixEng: null, solvedThis: false, lastSolved: false,
        solvedCount: 0, cleanCount: 0, msg: "", msgCls: "info"
      };

      function maybeWrong() {
        if (!s.cleanNow) return;
        s.cleanNow = false;
        if (!s.wrongAdded) { s.wrongAdded = true; if (opts.wrongAdd) opts.wrongAdd(s.problem, diff, "detective"); }
      }

      function newPuzzle() {
        var pz = makeDetectivePuzzle(diff, kindPref);
        s.problem = pz.problem; s.model = pz.model; s.mistake = pz.mistake;
        s.phase = "find"; s.nopeKey = null; s.attempts = 0; s.cleanNow = true; s.wrongAdded = false;
        s.fixEng = null; s.solvedThis = false;
        s.msg = "세로셈에 딱 한 군데 실수가 숨어 있어요. 틀린 칸을 콕 눌러 잡아 보세요!";
        s.msgCls = "info";
      }

      function buildFixEngine() {
        var given = {};
        s.model.order.forEach(function (k) { if (k !== s.mistake.key) given[k] = s.model.cells[k].val; });
        s.fixEng = makeEngine(s.problem, {
          given: given, hideModes: true, hideTools: true, pop: opts.pop || null,
          onWrong: function () {
            maybeWrong();
            s.msg = "아직 아니에요! 다시 한번 계산해 보세요.";
            s.msgCls = "bad";
          },
          onSolved: function () {
            if (s.solvedThis) return;
            s.solvedThis = true; s.phase = "done"; s.lastSolved = true;
            var clean = s.cleanNow;
            s.solvedCount++; if (clean) s.cleanCount++;
            if (clean && opts.wrongRemove) opts.wrongRemove(problemId(s.problem));
            var res = opts.recordVert ? opts.recordVert({ statKey: "g3:vert:detective:" + diff, clean: clean, problem: s.problem, diff: diff, mode: "detective" }) : null;
            if (clean && !(res && res.unlocked) && opts.chime) opts.chime();
          }
        });
      }

      function boardHTML() {
        if (s.phase === "find") {
          var full = {};
          s.model.order.forEach(function (k) { full[k] = s.model.cells[k].val; });
          full[s.mistake.key] = s.mistake.wrong;
          var view = {
            filled: full, activeKey: null, freshKey: null, wrongKey: null,
            focus: null, focusCells: null, focusGiven: null, dropKey: null, dropSource: null,
            lane: s.problem.kind === "mul"
              ? ((s.mistake.key.indexOf("p2-") === 0 || s.mistake.key.indexOf("sum-") === 0) ? "c2" : s.model.lane1)
              : null,
            mini: false,
            tapAction: "detTap", detNope: s.nopeKey, detCaught: null
          };
          return '<div class="vert-widget vert-' + s.problem.kind + ' det-widget"><div class="vwrap">' +
            VRT.renderBoard(s.problem.kind, s.model, view) + "</div></div>";
        }
        if (s.phase === "fix" && s.fixEng) return s.fixEng.html();
        if (s.phase === "done" && s.fixEng) return s.fixEng.html();
        return "";
      }

      function html() {
        var acc = s.solvedCount ? Math.round(s.cleanCount / s.solvedCount * 100) : 0;
        var showMsg = s.msg;
        var mcls = s.msgCls;
        if (s.phase === "fix") {
          showMsg = "🎯 여기를 찾았어요! " + s.mistake.explain + " 이제 올바른 숫자를 눌러 고쳐 보세요.";
          mcls = "hint";
        } else if (s.phase === "done") {
          showMsg = "🎉 사건 해결! " + s.mistake.explain;
          mcls = "ok";
        } else if (s.attempts >= 4 && s.phase === "find") {
          showMsg = s.msg + " 힌트: 맨 아랫줄(합·나머지)부터 다시 계산해 보세요!";
        }
        return '<div class="lab-mod vert-mod det-mod">' +
          head("🕵️", "틀린 곳 탐정", "완성된 세로셈에 딱 한 군데 실수가 있어요. 틀린 칸을 찾아 누르고, 바른 숫자로 고쳐요") +
          '<div class="lab-controls">' +
            '<div class="chip-row"><span class="setup-label">난이도</span>' + diffChips("dDiff", diff) + "</div>" +
            '<div class="chip-row"><span class="setup-label">종류</span>' + kindChips("dKind", kindPref) +
              '<button type="button" class="pil dice" data-act="dNext" aria-label="다음 사건">🎲 다음 사건</button></div>' +
          "</div>" +
          '<div class="quiz-stats">' +
            '<span class="stat-pill">🔎 해결한 사건 <b>' + s.solvedCount + "</b>건</span>" +
            '<span class="stat-pill">🎯 첫 탐정 정답률 <b>' + acc + "%</b></span>" +
          "</div>" +
          '<div class="det-msg ' + mcls + '" role="status" aria-live="polite">' + showMsg + "</div>" +
          '<div class="quiz-vert">' + boardHTML() + "</div>" +
          (s.phase === "done" ? '<button type="button" class="btn primary next-btn combo-next" data-act="dNext">다음 사건 ▸</button>' : "") +
          '<div class="combo-quit"><button type="button" class="pil dice" data-act="dNext">🎲 다음 사건</button></div>' +
          "</div>";
      }

      function onClick(act, el) {
        var d = el && el.dataset ? el.dataset : {};
        if (act === "dDiff") { diff = DIFF_LABEL[d.id] ? d.id : "easy"; newPuzzle(); return html(); }
        if (act === "dKind") { kindPref = KIND_LABEL[d.id] ? d.id : "mix"; newPuzzle(); return html(); }
        if (act === "dNext") { newPuzzle(); return html(); }
        if (act === "detTap" && s.phase === "find") {
          var key = d.key || "";
          s.attempts++;
          if (key === s.mistake.key) {
            s.phase = "fix"; s.nopeKey = null;
            if (s.attempts > 1) maybeWrong();
            buildFixEngine();
            if (opts.pop) opts.pop();
            return html();
          }
          s.nopeKey = key;
          if (s.attempts === 1) maybeWrong();
          s.msg = key === "p2-zero"
            ? "그 0은 자리 표시라 맞아요! 다른 칸을 살펴봐요."
            : "여기는 맞아요! 다른 칸을 다시 살펴봐요.";
          s.msgCls = "bad";
          return html();
        }
        if (act === "vkey" && (s.phase === "fix" || s.phase === "done") && s.fixEng && !s.solvedThis) {
          s.msgCls = "hint";
          s.fixEng.act(act, el);
          return html();
        }
        return html();
      }

      newPuzzle();
      return { html: html, onClick: onClick };
    }
  };

  /* ═════════════════════════════════════════════════════════════
     3-1) 🔁 오답 다시 풀기 (오답 노트)
     ═════════════════════════════════════════════════════════════ */
  LABS["g3-vert-wrong"] = {
    track: "g3", topic: "vert", name: "오답 다시 풀기", icon: "🔁",
    sub: "틀린 세로셈만 모아 다시 풀고, 깔끔하게 맞히면 지워져요",
    create: function (params, opts) {
      opts = opts || {};
      var active = null; /* { item, p, eng, cleanNow, solvedThis, clean } */

      function bank() {
        var list = (opts.state && opts.state.wrongBank) || [];
        return list.filter(function (it) { return validProblem({ kind: it.kind, a: it.a, b: it.b, n: it.n, d: it.d }); });
      }

      function startItem(item) {
        var p = problemFromItem(item);
        active = { item: item, p: p, cleanNow: true, solvedThis: false, clean: false, eng: null };
        active.eng = makeEngine(p, {
          pop: opts.pop || null,
          onWrong: function () {
            if (active.solvedThis || !active.cleanNow) return;
            active.cleanNow = false;
          },
          onSolved: function () {
            if (active.solvedThis) return;
            active.solvedThis = true;
            active.clean = active.cleanNow;
            var res = null;
            if (active.clean) {
              if (opts.wrongRemove) opts.wrongRemove(active.item.id);
              res = opts.recordVert ? opts.recordVert({ statKey: "g3:vert:retry", clean: true, problem: p, diff: active.item.diff, mode: "retry" }) : null;
              if (!(res && res.unlocked) && opts.chime) opts.chime();
            } else {
              opts.recordVert ? opts.recordVert({ statKey: "g3:vert:retry", clean: false, problem: p, diff: active.item.diff, mode: "retry" }) : null;
            }
          }
        });
      }

      function html() {
        if (active) return activeHTML();
        return listHTML();
      }

      function listHTML() {
        var list = bank();
        var rows = list.map(function (it, i) {
          var p = problemFromItem(it);
          var src = SOURCE_LABEL[it.source] || "세로셈";
          var dl = DIFF_LABEL[it.diff] || "";
          return '<div class="wrong-item">' +
            '<div class="wrong-main"><div class="wrong-label">' + problemLabel(p) + '</div>' +
            '<div class="wrong-meta"><span class="wrong-src">' + src + "</span>" + (dl ? '<span class="wrong-diff">' + dl + "</span>" : "") + "</div></div>" +
            '<button type="button" class="btn wrong-go" data-act="wStart" data-id="' + esc(it.id) + '">다시 풀기 ▸</button>' +
            "</div>";
        }).join("");
        var body;
        if (!list.length) {
          body = '<div class="wrong-empty">' +
            '<div class="wrong-empty-emoji" aria-hidden="true">🎉</div>' +
            '<div class="wrong-empty-title">오답 노트가 비어 있어요!</div>' +
            '<div class="wrong-empty-sub">퀴즈 · 연속 도전 · 빈칸 세로셈 · 탐정에서 틀린 세로셈이 여기에 모여요.<br>다시 풀어서 깔끔하게 맞히면 하나씩 사라져요.</div>' +
            (opts.goModule ? '<button type="button" class="btn primary" data-act="wGoCombo">🔥 연속 도전 하러 가기</button>' : "") +
            "</div>";
        } else {
          body = '<button type="button" class="btn primary wrong-start-all" data-act="wStartAll">🔁 오답 다시 풀기 (' + list.length + ")</button>" +
            '<div class="wrong-list">' + rows + "</div>" +
            '<div class="wrong-note">한 번에 맞히면 오답 노트에서 지워져요. 틀리면 그대로 남아서 다시 도전할 수 있어요.</div>';
        }
        return '<div class="lab-mod vert-mod wrong-mod">' +
          head("🔁", "오답 다시 풀기 (오답 노트)", "틀린 세로셈만 모아서 다시 풀어요. 오답 " + list.length + "개가 기다리고 있어요.") +
          body +
          "</div>";
      }

      function activeHTML() {
        var p = active.p;
        var src = SOURCE_LABEL[active.item.source] || "세로셈";
        var N = bank().length;
        var msg = "";
        var msgCls = "info";
        if (active.solvedThis && active.clean) {
          msg = "🎉 깔끔하게 맞혔어요! 오답 노트에서 지웠어요. (남은 오답 " + N + "개)";
          msgCls = "ok";
        } else if (active.solvedThis) {
          msg = "👏 맞혔어요! 그런데 중간에 한 번 틀렸으니 오답 노트에 남아 있어요. 한 번 더 도전해 볼까요?";
          msgCls = "hint";
        }
        var actions = "";
        if (active.solvedThis && active.clean) {
          actions = N > 0
            ? '<button type="button" class="btn primary next-btn" data-act="wNext">다음 오답 ▸ (' + N + "개 남음)</button>"
            : '<button type="button" class="btn primary next-btn" data-act="wList">🎉 오답 노트 모두 끝! 목록으로</button>';
        } else if (active.solvedThis) {
          actions = '<div class="modal-actions wrong-actions">' +
            '<button type="button" class="btn primary" data-act="wAgain">🔁 한 번 더 풀기</button>' +
            (N > 0 ? '<button type="button" class="btn" data-act="wNext">다음 오답 ▸</button>' : "") +
            "</div>";
        }
        return '<div class="lab-mod vert-mod wrong-mod">' +
          head("🔁", "오답 다시 풀기", "오답 노트 · " + problemLabel(p) + " · " + src) +
          '<div class="wrong-active-top">' +
            '<button type="button" class="pil dice" data-act="wList">← 오답 목록</button>' +
            '<span class="stat-pill">🔁 오답 다시 풀기</span>' +
          "</div>" +
          (msg ? '<div class="det-msg ' + msgCls + '" role="status" aria-live="polite">' + msg + "</div>" : "") +
          '<div class="quiz-vert">' + (active.eng ? active.eng.html() : "") + "</div>" +
          actions +
          "</div>";
      }

      function onClick(act, el) {
        var d = el && el.dataset ? el.dataset : {};
        if (act === "wGoCombo") { if (opts.goModule) opts.goModule("g3-vert-combo"); return html(); }
        if (act === "wStartAll") {
          var list = bank();
          if (list.length) startItem(list[0]);
          return html();
        }
        if (act === "wStart") {
          var it = bank().filter(function (x) { return x.id === d.id; })[0];
          if (it) startItem(it);
          return html();
        }
        if (act === "wList") { active = null; return html(); }
        if (act === "wNext") {
          var list2 = bank();
          if (list2.length) startItem(list2[0]); else active = null;
          return html();
        }
        if (act === "wAgain") {
          if (active) {
            var item = active.item;
            var still = bank().filter(function (x) { return x.id === item.id; })[0];
            startItem(still || item);
          }
          return html();
        }
        if (act === "vkey" || act === "vback" || act === "vhint" || act === "vreset" || act === "vmode" || act === "vprev" || act === "vnext" || act === "vall") {
          if (!active || !active.eng || active.solvedThis) return html();
          active.eng.act(act, el);
          return html();
        }
        return html();
      }

      return { html: html, onClick: onClick };
    }
  };

  /* ═════════════════════════════════════════════════════════════
     3-2) ✏️ 내 문제 직접 입력
     ═════════════════════════════════════════════════════════════ */
  var CUSTOM_EXAMPLES = {
    mul: [[243, 4], [56, 23], [78, 6]],
    div: [[408, 4], [84, 3], [95, 6]]
  };

  LABS["g3-vert-custom"] = {
    track: "g3", topic: "vert", name: "내 문제 직접 입력", icon: "✏️",
    sub: "문제집 숫자를 그대로 넣어 세로셈으로 풀어요",
    create: function (params, opts) {
      opts = opts || {};
      var s = {
        kind: "mul", vals: { a: "", b: "" }, field: "a",
        phase: "input", problem: null, eng: null,
        cleanNow: true, wrongAdded: false, solvedThis: false, err: "", solvedCount: 0
      };

      function maxLen(f) {
        if (s.kind === "mul") return f === "a" ? 3 : 2;
        return f === "a" ? 3 : 1;
      }
      function fieldLabel(f) {
        if (s.kind === "mul") return f === "a" ? "곱해지는 수 (위)" : "곱하는 수 (아래)";
        return f === "a" ? "나누어지는 수 (안)" : "나누는 수 (밖)";
      }
      function parseProblem() {
        var aN = Number(s.vals.a), bN = Number(s.vals.b);
        if (s.vals.a === "" || s.vals.b === "") return { err: "두 칸에 숫자를 모두 넣어 주세요!" };
        if (s.kind === "mul") {
          if (!(aN >= 1 && aN <= 999) || !(bN >= 1 && bN <= 99)) return { err: "곱해지는 수는 1~999, 곱하는 수는 1~99까지 넣을 수 있어요." };
          if (aN < 2 || bN < 2) return { err: "0이나 1은 너무 쉬워요! 2 이상으로 넣어 주세요." };
          var a = aN, b = bN;
          if (String(a).length < String(b).length) { var t = a; a = b; b = t; }
          return { problem: { kind: "mul", a: a, b: b }, swapped: a !== aN };
        }
        if (!(aN >= 10 && aN <= 999)) return { err: "나누어지는 수는 두 자리(10)부터 세 자리(999)까지 넣어 주세요." };
        if (!(bN >= 2 && bN <= 9)) return { err: "나누는 수(÷ 옆 숫자)는 한 자리 2~9로 넣어 주세요." };
        if (aN < bN * 2) return { err: "나누어지는 수가 나누는 수보다 훨씬 커야 해요! (몫이 2 이상)" };
        return { problem: { kind: "div", n: aN, d: bN } };
      }

      function remember(p) {
        if (!opts.state) return;
        var list = Array.isArray(opts.state.myProblems) ? opts.state.myProblems.slice() : [];
        var id = problemId(p);
        list = list.filter(function (x) { return x && x.id !== id; });
        list.unshift({ id: id, kind: p.kind, a: p.a, b: p.b, n: p.n, d: p.d });
        opts.state.myProblems = list.slice(0, 12);
        if (opts.save) opts.save();
      }

      function buildEngine(p) {
        s.cleanNow = true; s.solvedThis = false; s.wrongAdded = false;
        s.eng = makeEngine(p, {
          pop: opts.pop || null,
          onWrong: function () {
            if (s.solvedThis || !s.cleanNow) return;
            s.cleanNow = false;
            if (!s.wrongAdded) { s.wrongAdded = true; if (opts.wrongAdd) opts.wrongAdd(p, "normal", "custom"); }
          },
          onSolved: function () {
            if (s.solvedThis) return;
            s.solvedThis = true;
            s.solvedCount++;
            var clean = s.cleanNow;
            if (clean && opts.wrongRemove) opts.wrongRemove(problemId(p));
            var res = opts.recordVert ? opts.recordVert({ statKey: "g3:vert:my", clean: clean, problem: p, diff: "normal", mode: "custom" }) : null;
            if (clean && !(res && res.unlocked) && opts.chime) opts.chime();
          }
        });
      }

      function startSolve(p) {
        s.problem = p; s.phase = "solve"; s.err = "";
        buildEngine(p);
        remember(p);
      }

      function inputHTML() {
        var op = s.kind === "mul" ? "×" : "÷";
        var aTxt = s.vals.a !== "" ? esc(s.vals.a) : "＿";
        var bTxt = s.vals.b !== "" ? esc(s.vals.b) : "＿";
        var keys = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(function (d) {
          return '<button type="button" class="vkey" data-act="cuKey" data-d="' + d + '" aria-label="' + d + '">' + d + "</button>";
        }).join("");
        var recents = ((opts.state && opts.state.myProblems) || []).slice(0, 8).map(function (it, i) {
          var p = problemFromItem(it);
          return V.chip(problemLabel(p), "cuUse", { idx: i }, false);
        }).join("");
        var examples = CUSTOM_EXAMPLES[s.kind].map(function (ex) {
          var lab = s.kind === "mul" ? (ex[0] + " × " + ex[1]) : (ex[0] + " ÷ " + ex[1]);
          return V.chip(lab, "cuExample", { a: ex[0], b: ex[1] }, false);
        }).join("");
        return '<div class="lab-mod vert-mod custom-mod">' +
          head("✏️", "내 문제 직접 입력", "문제집에 있는 숫자를 그대로 넣어 세로셈으로 풀어 봐요! 화면 키패드로 숫자를 눌러요") +
          '<div class="chip-row cu-kind">' +
            V.chip("✖️ 곱셈", "cuKind", { id: "mul" }, s.kind === "mul") +
            V.chip("➗ 나눗셈", "cuKind", { id: "div" }, s.kind === "div") +
          "</div>" +
          '<div class="cu-fields">' +
            '<button type="button" class="cu-field' + (s.field === "a" ? " active" : "") + '" data-act="cuField" data-f="a" aria-pressed="' + (s.field === "a" ? "true" : "false") + '">' +
              '<span class="cu-label">' + fieldLabel("a") + '</span><span class="cu-val">' + aTxt + "</span></button>" +
            '<span class="cu-op" aria-hidden="true">' + op + "</span>" +
            '<button type="button" class="cu-field' + (s.field === "b" ? " active" : "") + '" data-act="cuField" data-f="b" aria-pressed="' + (s.field === "b" ? "true" : "false") + '">' +
              '<span class="cu-label">' + fieldLabel("b") + '</span><span class="cu-val">' + bTxt + "</span></button>" +
            '<span class="cu-op" aria-hidden="true">=</span><span class="cu-ans" aria-hidden="true">?</span>' +
          "</div>" +
          (s.err ? '<div class="cu-err" role="alert">⚠️ ' + s.err + "</div>" : '<div class="cu-hint">넣고 싶은 칸을 누른 뒤 숫자를 눌러요 · 지금 <b>' + fieldLabel(s.field) + "</b> 칸에 쓰는 중</div>") +
          '<div class="vkeypad cu-pad" role="group" aria-label="숫자 키패드">' + keys + "</div>" +
          '<div class="vtools cu-tools">' +
            '<button type="button" class="pil dice" data-act="cuBack">⌫ 지우기</button>' +
            '<button type="button" class="pil dice" data-act="cuSwap">⇄ 칸 바꾸기</button>' +
            '<button type="button" class="pil dice" data-act="cuClear">🧹 비우기</button>' +
          "</div>" +
          '<button type="button" class="btn primary cu-go" data-act="cuGo">▶ 세로셈으로 풀어 보기</button>' +
          '<div class="cu-samples"><div class="setup-label">예시</div><div class="chip-row">' + examples + "</div></div>" +
          (recents ? '<div class="cu-samples"><div class="setup-label">내가 만든 문제</div><div class="chip-row">' + recents + "</div></div>" : "") +
          "</div>";
      }

      function solveHTML() {
        var p = s.problem;
        return '<div class="lab-mod vert-mod custom-mod">' +
          head("✏️", "내가 낸 문제 · " + problemLabel(p), "직접 채우기 또는 단계별 보기로 차근차근 풀어 봐요!") +
          '<div class="wrong-active-top">' +
            '<button type="button" class="pil dice" data-act="cuBack">← 다른 문제 내기</button>' +
            '<span class="stat-pill">✅ 오늘 낸 문제 <b>' + s.solvedCount + "</b>개</span>" +
          "</div>" +
          (s.solvedThis ? '<div class="det-msg ok" role="status" aria-live="polite">🎉 내가 낸 문제를 모두 풀었어요! 또 낼까요?</div>' : "") +
          '<div class="quiz-vert">' + (s.eng ? s.eng.html() : "") + "</div>" +
          (s.solvedThis
            ? '<div class="modal-actions wrong-actions"><button type="button" class="btn primary" data-act="cuNew">✏️ 또 내기</button>' + (opts.goModule ? '<button type="button" class="btn" data-act="cuGoCombo">🔥 연속 도전</button>' : "") + "</div>"
            : "") +
          "</div>";
      }

      function html() {
        return s.phase === "solve" && s.problem ? solveHTML() : inputHTML();
      }

      function onClick(act, el) {
        var d = el && el.dataset ? el.dataset : {};
        if (s.phase === "solve") {
          if (act === "cuBack" || act === "cuNew") { s.phase = "input"; s.err = ""; return html(); }
          if (act === "cuGoCombo") { if (opts.goModule) opts.goModule("g3-vert-combo"); return html(); }
          if (act === "vkey" || act === "vback" || act === "vhint" || act === "vreset" || act === "vmode" || act === "vprev" || act === "vnext" || act === "vall") {
            if (!s.eng || s.solvedThis) return html();
            s.eng.act(act, el);
            return html();
          }
          return html();
        }
        if (act === "cuKind") {
          var k = d.id === "div" ? "div" : "mul";
          if (k !== s.kind) { s.kind = k; s.vals = { a: "", b: "" }; s.field = "a"; s.err = ""; }
          return html();
        }
        if (act === "cuField") { s.field = d.f === "b" ? "b" : "a"; return html(); }
        if (act === "cuSwap") { s.field = s.field === "a" ? "b" : "a"; return html(); }
        if (act === "cuClear") { s.vals = { a: "", b: "" }; s.field = "a"; s.err = ""; return html(); }
        if (act === "cuBack") {
          var cur = s.vals[s.field];
          s.vals[s.field] = cur.slice(0, -1);
          s.err = "";
          return html();
        }
        if (act === "cuKey") {
          var digit = d.d;
          if (!/^[0-9]$/.test(digit)) return html();
          var f = s.field, limit = maxLen(f);
          var now = s.vals[f];
          if (now.length >= limit) { s.err = fieldLabel(f) + " 칸은 " + limit + "자리까지 넣을 수 있어요."; return html(); }
          if (now === "0") now = "";
          s.vals[f] = now + digit;
          s.err = "";
          return html();
        }
        if (act === "cuExample") {
          s.vals.a = String(d.a); s.vals.b = String(d.b); s.field = "a"; s.err = "";
          var r0 = parseProblem();
          if (r0.problem) startSolve(r0.problem);
          return html();
        }
        if (act === "cuUse") {
          var list = (opts.state && opts.state.myProblems) || [];
          var it = list[Number(d.idx)];
          if (it) {
            var pp = problemFromItem(it);
            s.kind = pp.kind;
            s.vals.a = String(pp.kind === "mul" ? pp.a : pp.n);
            s.vals.b = String(pp.kind === "mul" ? pp.b : pp.d);
            s.err = "";
            startSolve(pp);
          }
          return html();
        }
        if (act === "cuGo") {
          var r = parseProblem();
          if (r.err) { s.err = r.err; return html(); }
          if (r.swapped && opts.toast) opts.toast("위에 더 긴 수를 놓았어요!");
          startSolve(r.problem);
          return html();
        }
        return html();
      }

      return { html: html, onClick: onClick };
    }
  };
})();
