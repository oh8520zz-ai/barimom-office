/* ===== 그림 수학 실험실 · 초3 세로셈 실험실 (곱셈 · 나눗셈) =====
 * g3-mul-vert : 곱셈 세로셈 (두 자리×한 자리, 세 자리×한 자리, 두 자리×두 자리)
 * g3-div-vert : 나눗셈 세로셈 (나머지 없음/있음, 세 자리÷한 자리, 중간 0 함정)
 * 공용 연산 엔진 window.MATHLAB_VERT 를 퀴즈(세로셈)에서도 그대로 씁니다.
 * 모든 그림은 HTML/CSS로만 그립니다. (이미지 생성 크레딧 0)
 */
(function () {
  "use strict";

  var V = window.MATHLAB_VIS;
  var LABS = window.MATHLAB_LABS;
  var VRT = (window.MATHLAB_VERT = {});

  /* ───────────────────────── 작은 도우미 ───────────────────────── */
  function toDigits(n) {
    return String(n).split("").map(Number);
  }
  function placeLabel(col, W) {
    var exp = W - 1 - col;
    return ["일", "십", "백", "천", "만"][exp] || "";
  }
  function placeCls(col, W) {
    var exp = W - 1 - col;
    return exp === 0 ? "pl-o" : (exp === 1 ? "pl-t" : (exp === 2 ? "pl-v" : "pl-a"));
  }
  function esc(s) { return V.esc(s); }
  function randInt(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }

  /* 숫자 읽기 받침: 0·1·3·6·7·8 은 받침이 있고, 2·4·5·9 는 없어요 */
  var BATCHIM = { "0": 1, "1": 1, "3": 1, "6": 1, "7": 1, "8": 1 };
  function josa(v, pair) {
    /* 받침에 맞는 조사만 돌려줍니다. (예: josa(2, "을를") -> "를") */
    var s = String(v);
    var last = s.charAt(s.length - 1);
    var has = !!BATCHIM[last];
    if (pair === "을를") return has ? "을" : "를";
    if (pair === "은는") return has ? "은" : "는";
    if (pair === "이가") return has ? "이" : "가";
    if (pair === "와과") return has ? "과" : "와";
    return has ? "으로" : "로";
  }

  function gcell(gc, gr, cls, inner) {
    return '<div class="vg' + (cls ? " " + cls : "") + '" style="grid-column:' + gc + ";grid-row:" + gr + '">' + inner + "</div>";
  }

  /* ───────────────────────── 곱셈 세로셈 모델 ───────────────────────── */
  function buildMul(a, b) {
    a = Math.round(a); b = Math.round(b);
    var A = toDigits(a), B = toDigits(b);
    var na = A.length, nb = B.length;
    var total = a * b;
    var b1 = B[nb - 1];
    var b2 = nb === 2 ? B[0] : null;
    var W = String(total).length;
    if (nb === 2) W = Math.max(W, String(a * b2).length + 1);
    W = Math.max(W, String(a * b1).length);

    var cells = {}, order = [], lanes = { c: {}, c1: {}, c2: {} };
    var p1v = {}, p2v = {};
    function add(c) { cells[c.key] = c; order.push(c.key); }

    var row1 = nb === 1 ? "r" : "p1";
    var lane1 = nb === 1 ? "c" : "c1";
    var b1col = W - 1;

    /* 첫째 줄: a × b의 일의 자리 (nb===1이면 이 줄이 답) */
    var carry = 0;
    for (var j = 0; j < na; j++) {
      var col = W - 1 - j;
      var d = A[na - 1 - j];
      var prod = d * b1;
      var t = prod + carry;
      var dig = t % 10, outC = Math.floor(t / 10);
      var fact = carry > 0
        ? (d + " × " + b1 + " = " + prod + ", " + prod + " + " + carry + " = " + t)
        : (d + " × " + b1 + " = " + prod);
      var pl = placeLabel(col, W);
      var wrong, stepT;
      if (j < na - 1) {
        wrong = fact + "! " + pl + "의 자리에는 " + dig + josa(dig, "을를") + " 쓰고" +
          (outC > 0 ? " " + outC + josa(outC, "을를") + " 위로 올려요." : ".");
        stepT = fact + " → " + pl + "의 자리에 " + dig + josa(dig, "을를") + " 써요.";
      } else if (outC > 0) {
        wrong = fact + "! " + pl + "의 자리에 " + dig + josa(dig, "을를") + " 쓰고, " + outC + josa(outC, "은는") + " " +
          placeLabel(col - 1, W) + "의 자리에 받아서 써요.";
        stepT = fact + " → " + pl + "에 " + dig + ", " + placeLabel(col - 1, W) + "에 " + outC + josa(outC, "을를") + " 써요.";
      } else {
        wrong = fact + "! " + pl + "의 자리에 " + dig + josa(dig, "을를") + " 써요.";
        stepT = fact + " → " + pl + "의 자리에 " + dig + josa(dig, "을를") + " 써요.";
      }
      add({
        key: row1 + "-" + col, row: row1, col: col, val: String(dig), lane: lane1,
        focus: { a: col, b: b1col, p1: null, p2: null },
        wrong: wrong, text: stepT, place: pl
      });
      p1v[col] = String(dig);

      if (j < na - 1) {
        if (outC > 0) {
          var cc = col - 1;
          add({
            key: lane1 + "-" + cc, row: lane1, col: cc, val: String(outC), carry: true, lane: lane1,
            focus: { a: col, b: b1col, p1: null, p2: null },
            wrong: fact + "! " + outC + josa(outC, "을를") + " " + placeLabel(cc, W) + "의 자리 위에 받아올림으로 적어요.",
            text: fact + " → 10이 넘으니 " + outC + josa(outC, "을를") + " " + placeLabel(cc, W) + " 위에 받아올림으로 적어요.",
            place: placeLabel(cc, W)
          });
          lanes[lane1][cc] = lane1 + "-" + cc;
        }
      } else if (outC > 0) {
        var lc = col - 1;
        add({
          key: row1 + "-" + lc, row: row1, col: lc, val: String(outC), lead: true, lane: lane1,
          focus: { a: col, b: b1col, p1: null, p2: null },
          wrong: fact + "! " + outC + josa(outC, "은는") + " " + placeLabel(lc, W) + "의 자리에 받아서 써요.",
          text: fact + " → " + placeLabel(lc, W) + "의 자리에 " + outC + josa(outC, "을를") + " 받아서 써요.",
          place: placeLabel(lc, W)
        });
        p1v[lc] = String(outC);
      }
      carry = outC;
    }

    /* 둘째 줄: a × b의 십의 자리 (한 칸 왼쪽부터, 일의 자리에는 0 자리 표시) */
    if (nb === 2) {
      var b2col = W - 2;
      carry = 0;
      for (var j2 = 0; j2 < na; j2++) {
        var srcCol = W - 1 - j2;
        var pcol = W - 2 - j2;
        var d2 = A[na - 1 - j2];
        var prod2 = d2 * b2;
        var t2 = prod2 + carry;
        var dig2 = t2 % 10, outC2 = Math.floor(t2 / 10);
        var fact2 = carry > 0
          ? (d2 + " × " + b2 + " = " + prod2 + ", " + prod2 + " + " + carry + " = " + t2)
          : (d2 + " × " + b2 + " = " + prod2);
        var pl2 = placeLabel(pcol, W);
        var wrong2, stepT2;
        if (j2 < na - 1) {
          wrong2 = fact2 + "! " + pl2 + "의 자리에는 " + dig2 + josa(dig2, "을를") + " 쓰고" +
            (outC2 > 0 ? " " + outC2 + josa(outC2, "을를") + " 위로 올려요." : ".") +
            (j2 === 0 ? " (일의 자리 0은 자리 표시로 그대로!)" : "");
          stepT2 = fact2 + " → 십의 자리 수 " + b2 + josa(b2, "와과") + " 곱하니 " + pl2 + "의 자리에 " + dig2 + josa(dig2, "을를") + " 써요." +
            (outC2 > 0 ? " " + outC2 + josa(outC2, "은는") + " 올려요." : "");
        } else if (outC2 > 0) {
          wrong2 = fact2 + "! " + pl2 + "의 자리에 " + dig2 + josa(dig2, "을를") + " 쓰고, " + outC2 + josa(outC2, "은는") + " " +
            placeLabel(pcol - 1, W) + "의 자리에 받아서 써요.";
          stepT2 = fact2 + " → " + pl2 + "에 " + dig2 + ", " + placeLabel(pcol - 1, W) + "에 " + outC2 + josa(outC2, "을를") + " 써요.";
        } else {
          wrong2 = fact2 + "! " + pl2 + "의 자리에 " + dig2 + josa(dig2, "을를") + " 써요.";
          stepT2 = fact2 + " → " + pl2 + "의 자리에 " + dig2 + josa(dig2, "을를") + " 써요.";
        }
        add({
          key: "p2-" + pcol, row: "p2", col: pcol, val: String(dig2), lane: "c2",
          focus: { a: srcCol, b: b2col, p1: null, p2: null },
          wrong: wrong2, text: stepT2, place: pl2
        });
        p2v[pcol] = String(dig2);

        if (j2 < na - 1) {
          if (outC2 > 0) {
            var cc2 = pcol;
            add({
              key: "c2-" + cc2, row: "c2", col: cc2, val: String(outC2), carry: true, lane: "c2",
              focus: { a: srcCol, b: b2col, p1: null, p2: null },
              wrong: fact2 + "! " + outC2 + josa(outC2, "을를") + " " + placeLabel(cc2, W) + "의 자리 위에 받아올림으로 적어요.",
              text: fact2 + " → 10이 넘으니 " + outC2 + josa(outC2, "을를") + " " + placeLabel(cc2, W) + " 위에 받아올림으로 적어요.",
              place: placeLabel(cc2, W)
            });
            lanes.c2[cc2] = "c2-" + cc2;
          }
        } else if (outC2 > 0) {
          var lc2 = pcol - 1;
          add({
            key: "p2-" + lc2, row: "p2", col: lc2, val: String(outC2), lead: true, lane: "c2",
            focus: { a: srcCol, b: b2col, p1: null, p2: null },
            wrong: fact2 + "! " + outC2 + josa(outC2, "은는") + " " + placeLabel(lc2, W) + "의 자리에 받아서 써요.",
            text: fact2 + " → " + placeLabel(lc2, W) + "의 자리에 " + outC2 + josa(outC2, "을를") + " 받아서 써요.",
            place: placeLabel(lc2, W)
          });
          p2v[lc2] = String(outC2);
        }
        carry = outC2;
      }
      p2v[W - 1] = "0"; /* 자리 표시 0 */
    }

    /* 합 줄: 두 부분곱을 같은 자리끼리 더하기 */
    if (nb === 2) {
      carry = 0;
      for (var col3 = W - 1; col3 >= 0; col3--) {
        var v1 = Number(p1v[col3] || 0), v2 = Number(p2v[col3] || 0);
        var s = v1 + v2 + carry;
        var sdig = s % 10, sOut = Math.floor(s / 10);
        var pl3 = placeLabel(col3, W);
        var expr, wrong3, stepT3;
        if (col3 === 0 && v1 === 0 && v2 === 0 && carry > 0) {
          expr = "받아올림 " + carry;
          wrong3 = "받아올린 " + carry + josa(carry, "을를") + " " + pl3 + "의 자리에 그대로 써요.";
          stepT3 = "받아올린 " + carry + josa(carry, "을를") + " " + pl3 + "의 자리에 써요.";
        } else {
          expr = v1 + " + " + v2 + (carry > 0 ? " + " + carry + "(받아올림)" : "");
          if (sOut > 0) {
            wrong3 = expr + " = " + s + "! " + pl3 + "의 자리에 " + sdig + josa(sdig, "을를") + " 쓰고, " + sOut + josa(sOut, "은는") + " " +
              placeLabel(col3 - 1, W) + "의 자리에 받아서 써요.";
            stepT3 = expr + " = " + s + " → " + pl3 + "에 " + sdig + ", " + placeLabel(col3 - 1, W) + "에 받아올림 " + sOut + josa(sOut, "을를") + " 써요.";
          } else {
            wrong3 = expr + " = " + s + "! " + pl3 + "의 자리에 " + sdig + josa(sdig, "을를") + " 써요.";
            stepT3 = expr + " = " + s + " → " + pl3 + "의 자리에 " + sdig + ".";
          }
        }
        add({
          key: "sum-" + col3, row: "sum", col: col3, val: String(sdig), lane: "c2",
          focus: { a: null, b: null, p1: col3, p2: col3 },
          wrong: wrong3, text: stepT3, place: pl3
        });
        carry = sOut;
      }
    }

    return {
      kind: "mul", a: a, b: b, total: total, na: na, nb: nb, W: W, A: A, B: B,
      b1: b1, b2: b2, cells: cells, order: order, p1v: p1v, p2v: p2v, lanes: lanes,
      row1: row1, lane1: lane1
    };
  }

  /* ───────────────────────── 나눗셈 세로셈 모델 ───────────────────────── */
  function buildDiv(N, d) {
    N = Math.round(N); d = Math.round(d);
    var D = toDigits(N), n = D.length;
    var k0 = D[0] < d ? 1 : 0;
    var Q = Math.floor(N / d), R = N % d;
    var cells = {}, order = [], cycles = [];
    function add(c) { cells[c.key] = c; order.push(c.key); }
    var prevDiff = 0;

    for (var k = k0; k < n; k++) {
      var j = k - k0;
      var work;
      if (k === k0) {
        work = 0;
        for (var i = 0; i <= k; i++) work = work * 10 + D[i];
      } else {
        work = prevDiff * 10 + D[k];
      }
      var q = Math.floor(work / d), diff = work % d, prod = q * d;
      var pd = toDigits(prod);
      var startCol = k - pd.length + 1;
      var isLast = k === n - 1;

      /* ① 몫 고르기 */
      var qWrong, qText;
      if (q === 0) {
        qWrong = work + josa(work, "은는") + " " + d + "보다 작아요! 몫에는 0을 써요.";
        qText = work + " < " + d + " → 몫에 0을 써요! (0을 꼭 써야 해요)";
      } else {
        qWrong = d + " × " + q + " = " + prod + "! " + work + " 안에 " + d + josa(d, "이가") + " " + q + "번 들어가요. 몫에 " + q + josa(q, "을를") + " 써요.";
        qText = d + " × " + q + " = " + prod + " (≤ " + work + ") → 몫에 " + q + ".";
      }
      add({
        key: "q-" + k, row: "q", col: k, val: String(q), rhythm: 1, cyc: j,
        work: work, q: q, prod: prod, trap: q === 0,
        wrong: qWrong, text: qText
      });

      /* ② 곱하기 */
      for (var pi = 0; pi < pd.length; pi++) {
        var pc = startCol + pi;
        var pval = String(pd[pi]);
        var pfact = d + " × " + q + " = " + prod;
        add({
          key: "p-" + j + "-" + pc, row: "prod", cyc: j, col: pc, val: pval, rhythm: 2,
          work: work, q: q, prod: prod,
          wrong: pfact + "! " + work + " 아래 " + placeLabel(pc, n) + "의 자리에 " + pval + josa(pval, "을를") + " 써요.",
          text: pfact + " → " + work + " 아래에 " + prod + josa(prod, "을를") + " 써요."
        });
      }

      /* ③ 빼기 */
      var dWrong, dText;
      if (q === 0) {
        dWrong = work + " − 0 = " + work + "! 빼도 그대로 " + work + josa(work, "이가") + " 돼요.";
        dText = work + " − 0 = " + work + (isLast ? "" : " → 빼도 그대로예요.");
      } else {
        dWrong = work + " − " + prod + " = " + diff + "!";
        dText = work + " − " + prod + " = " + diff;
      }
      if (isLast) {
        dText += diff > 0 ? " → 남은 수 " + diff + josa(diff, "이가") + " 나머지!" : " → 다 나누어떨어졌어요! (나머지 0)";
      } else {
        dWrong += " " + placeLabel(k, n) + "의 자리에 " + diff + josa(diff, "을를") + " 써요.";
        dText += " → " + diff + josa(diff, "을를") + " 쓰고 다음 숫자를 내려요.";
      }
      add({
        key: "df-" + j, row: "diff", cyc: j, col: k, val: String(diff), rhythm: 3,
        work: work, q: q, prod: prod, diff: diff, last: isLast, rem: isLast && diff > 0,
        wrong: dWrong, text: dText
      });

      /* ④ 내리기 */
      var bd = null;
      if (!isLast) {
        bd = D[k + 1];
        var nextWork = diff * 10 + bd;
        add({
          key: "bd-" + j, row: "bd", cyc: j, col: k + 1, val: String(bd), rhythm: 4,
          work: work, q: q, prod: prod, diff: diff,
          wrong: "위에 있는 " + placeLabel(k + 1, n) + "의 숫자 " + bd + josa(bd, "을를") + " 그대로 내려요! → " +
            nextWork + josa(nextWork, "이가") + " 돼요.",
          text: "다음 숫자 " + bd + josa(bd, "을를") + " 그대로 내려요 → " + nextWork + josa(nextWork, "이가") + " 만들어져요."
        });
      }

      var workSpan = [];
      if (k === k0) {
        for (var c = 0; c <= k; c++) workSpan.push(c);
      } else if (prevDiff === 0) {
        workSpan.push(k);
      } else {
        workSpan.push(k - 1); workSpan.push(k);
      }

      cycles.push({
        j: j, k: k, work: work, q: q, diff: diff, prod: prod, pd: pd,
        startCol: startCol, workSpan: workSpan, isLast: isLast, hasBring: !isLast, bringDigit: bd
      });
      prevDiff = diff;
    }

    return {
      kind: "div", n: n, N: N, d: d, D: D, k0: k0, Q: Q, R: R,
      cells: cells, order: order, cycles: cycles
    };
  }

  /* 문제의 작업 숫자(몫을 고를 때 보는 수)에 쓰이는 칸들 */
  function workCellsOf(m, cycIdx) {
    var cyc = m.cycles[cycIdx];
    if (cyc.j === 0) {
      return cyc.workSpan.map(function (c) { return "div-" + c; });
    }
    var prev = m.cycles[cycIdx - 1];
    var keys = [];
    if (prev.diff > 0) keys.push("df-" + prev.j);
    if (prev.hasBring) keys.push("bd-" + prev.j);
    return keys;
  }

  function divFocusOf(m, cell) {
    var f = { cells: {}, given: {}, dropSource: null, dropKey: null };
    if (!cell) return f;
    var cyc = m.cycles[cell.cyc];
    var wc = workCellsOf(m, cell.cyc);
    function mark(list) {
      list.forEach(function (k) {
        if (k.indexOf("div-") === 0) f.given[k] = 1;
        else f.cells[k] = 1;
      });
    }
    if (cell.rhythm === 1) {
      mark(wc);
    } else if (cell.rhythm === 2) {
      mark(wc);
      f.cells["q-" + cyc.k] = 1;
    } else if (cell.rhythm === 3) {
      mark(wc);
      cyc.pd.forEach(function (_, pi) { f.cells["p-" + cyc.j + "-" + (cyc.startCol + pi)] = 1; });
    } else if (cell.rhythm === 4) {
      f.cells["df-" + cyc.j] = 1;
      f.given["div-" + (cyc.k + 1)] = 1;
      f.dropSource = cyc.k + 1;
      f.dropKey = cell.key;
    }
    return f;
  }

  /* ───────────────────────── 판 그리기 ───────────────────────── */
  function cellHTML(c, view) {
    var val = view.filled[c.key];
    var cls = "vcell";
    if (c.carry) cls += " vcarry";
    if (c.lead) cls += " vlead";
    if (c.trap) cls += " vtrap";
    if (c.rem) cls += " vrem";
    if (view.given && view.given[c.key] != null) cls += " vgiven";
    if (val != null) cls += " filled";
    if (view.tapAction) cls += " vcell-tap";
    if (view.detNope && view.detNope === c.key) cls += " det-nope";
    if (view.detCaught && view.detCaught === c.key) cls += " det-caught";
    if (c.key === view.activeKey) cls += " active";
    if (c.key === view.activeKey && c.key === view.wrongKey) cls += " shake";
    if (c.key === view.freshKey) cls += " fresh";
    if (view.focusCells && view.focusCells[c.key]) cls += " focus";
    if (view.focus && c.row === "p1" && view.focus.p1 === c.col) cls += " focus";
    if (view.focus && c.row === "p2" && view.focus.p2 === c.col) cls += " focus";
    var inner = val != null ? esc(val) : "";
    if (c.key === view.dropKey) inner = '<span class="drop-arrow" aria-hidden="true">↓</span>' + inner;
    if (c.rem && val != null) inner += '<span class="vrem-tag">나머지</span>';
    var attrs = ' data-key="' + esc(c.key) + '"';
    if (view.tapAction) attrs += ' data-act="' + esc(view.tapAction) + '" role="button" tabindex="0"';
    return '<div class="' + cls + '"' + attrs + ">" + inner + "</div>";
  }

  function renderMulBoard(m, view) {
    var W = m.W, nb = m.nb;
    var rHead = 1, rCarry = 2, rA = 3, rB = 4, rLine = 5, rP1 = 6;
    var rP2 = 7, rAddLine = 8, rSum = 9;
    var nRows = nb === 2 ? 9 : 6;
    var h = '<div class="vboard vmul' + (view.mini ? " mini" : "") +
      '" style="grid-template-columns:var(--vlab) repeat(' + W + ',var(--vcell))" role="group" aria-label="곱셈 세로셈 판">';

    /* 자릿값 세로 안내선 */
    for (var g = 0; g < W; g++) {
      h += '<div class="vguide" style="grid-column:' + (2 + g) + ";grid-row:1 / span " + nRows + '"></div>';
    }

    /* 자리 이름 머리글 */
    if (!view.mini) {
      for (var hc = 0; hc < W; hc++) {
        h += gcell(2 + hc, rHead, "vhead " + placeCls(hc, W), placeLabel(hc, W));
      }
    }

    /* 받아올림 메모 칸 */
    var lane = view.lane;
    if (lane && m.lanes[lane]) {
      for (var c = 0; c < W; c++) {
        var lk = m.lanes[lane][c];
        if (!lk) continue;
        h += gcell(2 + c, rCarry, "", cellHTML(m.cells[lk], view));
      }
    }

    /* 곱해지는 수 */
    for (var i = 0; i < m.na; i++) {
      var col = W - m.na + i;
      var acls = "vdig a" + (view.focus && view.focus.a === col ? " hi" : "");
      h += gcell(2 + col, rA, "", '<div class="' + acls + '">' + m.A[i] + "</div>");
    }

    /* 곱하는 수 */
    h += gcell(1, rB, "vlab", "×");
    for (var k = 0; k < m.nb; k++) {
      var col2 = W - m.nb + k;
      var bcls = "vdig b" + (view.focus && view.focus.b === col2 ? " hi" : "");
      h += gcell(2 + col2, rB, "", '<div class="' + bcls + '">' + m.B[k] + "</div>");
    }

    /* 가로줄 */
    h += '<div class="vline" style="grid-column:2 / span ' + W + ";grid-row:" + rLine + '"></div>';

    /* 첫째 줄 (한 자리면 답) */
    for (var c1 = 0; c1 < W; c1++) {
      var key1 = (nb === 1 ? "r-" : "p1-") + c1;
      if (m.cells[key1]) h += gcell(2 + c1, rP1, "", cellHTML(m.cells[key1], view));
    }

    /* 두 자리×두 자리: 둘째 줄 + 자리 표시 0 + 합 */
    if (nb === 2) {
      for (var c2 = 0; c2 < W; c2++) {
        if (c2 === W - 1) {
          var zcls = "vcell zero-holder" + (view.focus && view.focus.p2 === c2 ? " focus" : "") +
            (view.tapAction ? " vcell-tap" : "") +
            (view.detNope === "p2-zero" ? " det-nope" : "");
          var zattrs = view.tapAction ? ' data-key="p2-zero" data-act="' + esc(view.tapAction) + '" role="button" tabindex="0"' : "";
          h += gcell(2 + c2, rP2, "", '<div class="' + zcls + '" aria-label="일의 자리 0 자리 표시"' + zattrs + ">0</div>");
          continue;
        }
        var key2 = "p2-" + c2;
        if (m.cells[key2]) h += gcell(2 + c2, rP2, "", cellHTML(m.cells[key2], view));
      }
      h += gcell(1, rAddLine, "vlab vplus", "+");
      h += '<div class="vline" style="grid-column:2 / span ' + W + ";grid-row:" + rAddLine + '"></div>';
      for (var c3 = 0; c3 < W; c3++) {
        var key3 = "sum-" + c3;
        if (m.cells[key3]) h += gcell(2 + c3, rSum, "", cellHTML(m.cells[key3], view));
      }
    }

    return h + "</div>";
  }

  function renderDivBoard(m, view) {
    var n = m.n, nCycles = m.cycles.length;
    var rQ = 1, rBar = 2, rDiv = 3;
    var nRows = 3 + nCycles * 2;
    var h = '<div class="vboard vdiv' + (view.mini ? " mini" : "") +
      '" style="grid-template-columns:auto auto repeat(' + n + ',var(--vcell))" role="group" aria-label="나눗셈 세로셈 판">';

    for (var g = 0; g < n; g++) {
      h += '<div class="vguide" style="grid-column:' + (3 + g) + ";grid-row:1 / span " + nRows + '"></div>';
    }

    /* 몫 줄 — 나누어지는 수의 각 자리 바로 위에! */
    for (var col = 0; col < n; col++) {
      if (col < m.k0) continue;
      var qk = "q-" + col;
      h += gcell(3 + col, rQ, "", cellHTML(m.cells[qk], view));
    }

    /* 위 가로선 */
    h += '<div class="vdtopbar" style="grid-column:2 / span ' + (n + 1) + ";grid-row:" + rBar + '"></div>';

    /* 나누는 수 ) 나누어지는 수 */
    h += gcell(1, rDiv, "vdivisor", String(m.d));
    h += gcell(2, rDiv, "vrbrack", ")");
    for (var dc = 0; dc < n; dc++) {
      var gid = "div-" + dc;
      var dcls = "vdig d" + (view.focusGiven && view.focusGiven[gid] ? " hi" : "") +
        (view.dropSource === dc ? " drop-src" : "");
      h += gcell(3 + dc, rDiv, "", '<div class="' + dcls + '" data-gid="' + gid + '">' + m.D[dc] + "</div>");
    }

    /* 풀이 줄 */
    m.cycles.forEach(function (cyc) {
      var rProd = 4 + 2 * cyc.j, rDiff = 5 + 2 * cyc.j;
      for (var pi = 0; pi < cyc.pd.length; pi++) {
        var pcol = cyc.startCol + pi;
        var pk = "p-" + cyc.j + "-" + pcol;
        h += gcell(3 + pcol, rProd, "", cellHTML(m.cells[pk], view));
      }
      /* 곱한 수 아래 가로줄 */
      h += '<div class="vplline" style="grid-column:' + (3 + cyc.startCol) + " / span " + cyc.pd.length +
        ";grid-row:" + rProd + '"></div>';
      h += gcell(3 + cyc.k, rDiff, "", cellHTML(m.cells["df-" + cyc.j], view));
      if (cyc.hasBring) {
        h += gcell(3 + cyc.k + 1, rDiff, "", cellHTML(m.cells["bd-" + cyc.j], view));
      }
    });

    return h + "</div>";
  }

  /* ───────────────────────── 생각 힌트 (곱셈표) ───────────────────────── */
  function multiplesHTML(d, work) {
    var q = Math.floor(work / d);
    var maxM = Math.min(9, Math.max(q + 2, 3));
    var rows = "";
    for (var m = 1; m <= maxM; m++) {
      var v = d * m;
      var cls = "vh-row", tag;
      if (m === q && q > 0) { cls += " pick"; tag = "≤ " + work + " · 몫!"; }
      else if (m > q) { cls += " over"; tag = "커요! > " + work; }
      else { cls += " ok"; tag = "≤ " + work; }
      rows += '<div class="' + cls + '"><span class="vh-fact">' + d + " × " + m + " = " + v +
        '</span><span class="vh-tag">' + tag + "</span></div>";
    }
    if (q === 0) rows += '<div class="vh-note">' + work + josa(work, "은는") + " " + d + "보다 작아요 → 몫에 <b>0</b>을 써요!</div>";
    return '<div class="vh-rows">' + rows + "</div>";
  }
  VRT.multiplesHTML = multiplesHTML;

  /* ───────────────────────── 4단 리듬 막대 ───────────────────────── */
  var RHYTHM = ["① 몫 고르기", "② 곱하기", "③ 빼기", "④ 내리기"];
  function rhythmHTML(active, noLastStep) {
    var h = '<div class="vrhythm" role="group" aria-label="나눗셈 4단계 리듬">';
    for (var i = 0; i < 4; i++) {
      var cls = "vr-item s" + (i + 1);
      if (active === i + 1) cls += " active";
      if (noLastStep && i === 3) cls += " off";
      h += '<span class="' + cls + '" aria-current="' + (active === i + 1 ? "step" : "false") + '">' + RHYTHM[i] + "</span>";
      if (i < 3) h += '<span class="vr-ad" aria-hidden="true">→</span>';
    }
    return h + "</div>";
  }

  /* ───────────────────────── 공용 엔진 ───────────────────────── */
  VRT.engine = function (spec) {
    var kind = spec.kind;
    var m = kind === "mul" ? buildMul(spec.a, spec.b) : buildDiv(spec.n, spec.d);
    var quiz = !!spec.quiz;
    var GIVEN = spec.given || {};
    var hideModes = spec.hideModes != null ? !!spec.hideModes : quiz;
    var hideTools = !!spec.hideTools;
    /* given: 미리 보여 주는(이미 채워진) 칸 — 빈칸 세로셈·탐정 모드에서 씀 */
    var ORDER = m.order.filter(function (k) { return GIVEN[k] == null; });
    var st = { mode: "direct", filled: {}, step: 0, hintOn: false, wrongKey: null, wrongMsg: "", freshKey: null, solved: false, clean: true };
    var TOTAL = ORDER.length;

    function filledValues() {
      var f = {};
      Object.keys(GIVEN).forEach(function (k) { f[k] = GIVEN[k]; });
      if (st.mode === "steps") {
        for (var i = 0; i < st.step && i < TOTAL; i++) f[ORDER[i]] = m.cells[ORDER[i]].val;
        return f;
      }
      Object.keys(st.filled).forEach(function (k2) { f[k2] = st.filled[k2]; });
      return f;
    }
    function isSolved() {
      if (st.mode === "steps") return st.step >= TOTAL;
      return st.solved;
    }
    function activeKey() {
      if (isSolved()) return null;
      if (st.mode === "steps") return ORDER[st.step];
      for (var i = 0; i < TOTAL; i++) {
        if (st.filled[ORDER[i]] == null) return ORDER[i];
      }
      return null;
    }
    function lastFilledKey() {
      for (var i = TOTAL - 1; i >= 0; i--) {
        if (st.filled[ORDER[i]] != null) return ORDER[i];
      }
      return null;
    }

    function doKey(digit) {
      if (st.solved) return;
      if (isSolved()) return;
      var key = activeKey();
      if (!key) return;
      var cell = m.cells[key];
      if (String(digit) === cell.val) {
        st.filled[key] = cell.val;
        st.wrongKey = null; st.wrongMsg = ""; st.hintOn = false; st.freshKey = key;
        if (spec.pop) spec.pop();
        if (TOTAL && Object.keys(st.filled).length >= TOTAL) {
          st.solved = true;
          if (spec.chime) spec.chime();
          if (spec.onSolved) spec.onSolved();
        }
      } else {
        st.wrongKey = key;
        st.wrongMsg = cell.wrong;
        st.hintOn = false;
        st.clean = false;
        if (spec.onWrong) spec.onWrong({ key: key, digit: digit, cell: cell });
      }
    }

    function doBack() {
      if (isSolved()) return;
      if (st.mode === "steps") { if (st.step > 0) st.step--; }
      else {
        var lk = lastFilledKey();
        if (lk) delete st.filled[lk];
      }
      st.wrongKey = null; st.wrongMsg = ""; st.hintOn = false; st.freshKey = null;
    }

    function doReset() {
      st.filled = {}; st.step = 0; st.hintOn = false; st.wrongKey = null; st.wrongMsg = ""; st.freshKey = null; st.solved = false; st.clean = true;
    }

    function doHint() {
      if (isSolved()) return;
      st.hintOn = !st.hintOn;
      st.wrongKey = null; st.wrongMsg = "";
    }

    function doMode(mode) {
      if (quiz) return;
      if (mode !== "direct" && mode !== "steps") return;
      if (st.mode === mode) return;
      st.mode = mode;
      doReset();
    }

    function doStep(dir) {
      if (st.mode !== "steps") return;
      var before = st.step;
      st.step = V.clamp(st.step + dir, 0, TOTAL);
      st.hintOn = false;
      if (st.step > before) st.freshKey = ORDER[st.step - 1];
      else st.freshKey = null;
      if (st.step === TOTAL && before < TOTAL && spec.chime) spec.chime();
    }
    function doAll() {
      if (st.mode !== "steps") return;
      var before = st.step;
      st.step = TOTAL;
      st.freshKey = TOTAL > 0 ? ORDER[TOTAL - 1] : null;
      if (before < TOTAL && spec.chime) spec.chime();
    }

    function act(a, el) {
      if (a === "vkey") { doKey(el && el.dataset ? el.dataset.d : ""); return true; }
      if (a === "vback") { doBack(); return true; }
      if (a === "vreset") { doReset(); return true; }
      if (a === "vhint") { doHint(); return true; }
      if (a === "vmode") { doMode(el && el.dataset ? el.dataset.mode : ""); return true; }
      if (a === "vprev") { doStep(-1); return true; }
      if (a === "vnext") { doStep(1); return true; }
      if (a === "vall") { doAll(); return true; }
      return false;
    }

    /* 현재 화면에 무엇을 강조할지 */
    function computeView() {
      var solved = isSolved();
      var filled = filledValues();
      var akey = activeKey();
      var activeCell = akey ? m.cells[akey] : null;
      var previousCell = null;
      if (st.mode === "steps" && st.step > 0) previousCell = m.cells[ORDER[Math.min(st.step, TOTAL) - 1]];
      var lastDirect = st.mode !== "steps" ? (lastFilledKey() ? m.cells[lastFilledKey()] : null) : null;
      var focusCell = null;
      if (st.hintOn && activeCell) focusCell = activeCell;
      else if (st.wrongKey && st.wrongKey === akey && activeCell) focusCell = activeCell;
      else if (st.mode === "steps" && previousCell) focusCell = previousCell;

      var view = {
        filled: filled, activeKey: akey, freshKey: st.freshKey,
        wrongKey: (st.wrongKey === akey ? st.wrongKey : null),
        given: GIVEN, tapAction: null, detNope: null, detCaught: null,
        focus: null, focusCells: null, focusGiven: null, dropKey: null, dropSource: null, lane: null,
        mini: false
      };

      if (kind === "mul") {
        if (focusCell) {
          view.focus = {
            a: focusCell.focus.a, b: focusCell.focus.b,
            p1: focusCell.focus.p1, p2: focusCell.focus.p2
          };
        }
        var laneCell = activeCell || previousCell || lastDirect || (solved ? m.cells[ORDER[TOTAL - 1]] : null);
        view.lane = laneCell ? laneCell.lane : null;
      } else {
        var f = divFocusOf(m, focusCell);
        view.focusCells = f.cells;
        view.focusGiven = f.given;
        view.dropSource = f.dropSource;
        view.dropKey = f.dropKey;
        /* 직접 채우기에서 ‘내리기’ 칸이 지금 차례면 내려오는 화살표를 보여 줌 */
        if (activeCell && activeCell.row === "bd") {
          view.dropKey = akey;
          view.dropSource = activeCell.col;
        }
      }
      return { view: view, activeCell: activeCell, previousCell: previousCell, solved: solved, akey: akey };
    }

    function tipFor(cell) {
      if (!cell) return "";
      if (kind === "mul") {
        if (cell.carry) return "받아올림: " + cell.place + "의 자리 위 동그라미에 올린 수를 써요.";
        if (cell.row === "sum") return "합: 두 줄을 같은 자리끼리 더해요.";
        if (cell.row === "p2" && cell.col === m.W - 2) return "십의 자리 수를 곱해요. 일의 자리 0은 자리 표시로 두고 한 칸 왼쪽부터 써요.";
        if (cell.row === "p2") return "둘째 줄: 십의 자리 수를 곱해 한 칸 왼쪽부터 써요.";
        return cell.place + "의 자리부터 곱해요.";
      }
      if (cell.rhythm === 1) {
        if (cell.q === 0) return "① 몫 고르기: " + cell.work + josa(cell.work, "은는") + " " + m.d + "보다 작아요! 몫에는 0을 써요.";
        return "① 몫 고르기: " + cell.work + " 안에 " + m.d + josa(m.d, "이가") + " 몇 번 들어갈까요?";
      }
      if (cell.rhythm === 2) return "② 곱하기: " + m.d + " × " + cell.q + josa(cell.q, "을를") + " " + cell.work + " 아래에 써요.";
      if (cell.rhythm === 3) return "③ 빼기: " + cell.work + " − " + cell.prod + " = ?";
      return "④ 내리기: 다음 숫자를 그대로 내려요.";
    }

    function messageHTML(info) {
      var akey = info.akey, cell = info.activeCell, solved = info.solved;
      var msg = "", cls = "vmsg";
      if (solved && !quiz) return "";
      if (st.wrongMsg && st.wrongKey === akey) { msg = "❗ " + st.wrongMsg; cls += " bad"; }
      else if (st.hintOn && cell) { msg = "💡 " + cell.wrong; cls += " hint"; }
      else if (st.mode === "steps") {
        if (st.step === 0) { msg = "👀 단계별 보기: ‘다음 ▸’을 눌러 한 칸씩 채워 봐요."; cls += " tip"; }
        else { msg = info.previousCell ? info.previousCell.text : ""; cls += " info"; }
      } else if (cell) { msg = tipFor(cell); cls += " tip"; }
      if (!msg) return "";
      return '<div class="' + cls + '" role="status" aria-live="polite">' + msg + "</div>";
    }

    function solvedBannerHTML() {
      if (kind === "mul") {
        var note = m.nb === 2 ? "일의 자리 0 자리 표시까지 꼭 챙겼어요!" : "받아올림을 잘 챙겼어요!";
        return '<div class="solved-banner">🎉 딱 맞았어! <b>' + m.a + " × " + m.b + " = " + m.total + "</b><br>" +
          '<span class="vsolved-sub">' + note + "</span></div>";
      }
      var qText = m.N + " ÷ " + m.d + " = <b>" + m.Q + "</b>" + (m.R > 0 ? " · 나머지 <b>" + m.R + "</b>" : " (딱 맞아떨어져요)");
      var verify = "검산: " + m.Q + " × " + m.d + (m.R > 0 ? " + " + m.R : "") + " = " + m.N + " ✓";
      return '<div class="solved-banner">🎉 딱 맞았어! <b>' + qText + "</b>" +
        '<div class="vverify"><span class="tag t">검산</span> ' + verify + "</div></div>";
    }

    function keypadHTML() {
      var keys = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0];
      var h = '<div class="vkeypad" role="group" aria-label="숫자 키패드">';
      keys.forEach(function (d) {
        h += '<button type="button" class="vkey" data-act="vkey" data-d="' + d + '" aria-label="' + d + '">' + d + "</button>";
      });
      return h + "</div>";
    }

    function toolsHTML(solved) {
      if (st.mode === "steps") {
        var h = '<div class="vstepwrap">' +
          '<div class="vstep-count">단계 <b>' + st.step + "</b> / " + TOTAL + "</div>" +
          '<div class="vstepbar">' +
          '<button type="button" class="step-btn" data-act="vprev"' + (st.step <= 0 ? " disabled" : "") + ">◀ 이전</button>" +
          '<button type="button" class="step-btn' + (st.step < TOTAL ? " active" : "") + '" data-act="vnext"' + (st.step >= TOTAL ? " disabled" : "") + ">다음 ▸</button>" +
          '<button type="button" class="step-btn' + (st.step >= TOTAL ? " active" : "") + '" data-act="vall">전체 보기</button>' +
          "</div></div>";
        return h;
      }
      return '<div class="vtools">' +
        '<button type="button" class="pil dice' + (st.hintOn ? " on" : "") + '" data-act="vhint" aria-pressed="' + (st.hintOn ? "true" : "false") + '">💡 한 단계 힌트</button>' +
        '<button type="button" class="pil dice" data-act="vback"' + (solved ? " disabled" : "") + ">⌫ 지우기</button>" +
        '<button type="button" class="pil dice" data-act="vreset">🧹 초기화</button>' +
        "</div>";
    }

    function helperHTML(cycIdx, workOverride) {
      var cyc = m.cycles[cycIdx] || m.cycles[0];
      var work = workOverride != null ? workOverride : cyc.work;
      return '<div class="vhelper" aria-label="생각 힌트 곱셈표">' +
        '<div class="vhelper-title">💡 생각 힌트 · ' + m.d + "의 곱셈표</div>" +
        '<div class="vhelper-work">지금 숫자 <b>' + work + "</b></div>" +
        multiplesHTML(m.d, work) +
        "</div>";
    }

    function html() {
      var info = computeView();
      var view = info.view, solved = info.solved, activeCell = info.activeCell;
      var board = kind === "mul" ? renderMulBoard(m, view) : renderDivBoard(m, view);

      var h = '<div class="vert-widget vert-' + kind + (quiz ? " quiz-vert-widget" : "") + '">';
      if (!quiz && !hideModes) {
        h += '<div class="chip-row vmodes" role="group" aria-label="풀이 방법">' +
          '<button type="button" class="pil' + (st.mode === "direct" ? " active" : "") + '" data-act="vmode" data-mode="direct" aria-pressed="' + (st.mode === "direct" ? "true" : "false") + '">✍️ 직접 채우기</button>' +
          '<button type="button" class="pil' + (st.mode === "steps" ? " active" : "") + '" data-act="vmode" data-mode="steps" aria-pressed="' + (st.mode === "steps" ? "true" : "false") + '">👀 단계별 보기</button>' +
          "</div>";
      }

      var curCycIdx = 0;
      var rhythmActive = 0, noLast = false, helperWork = null;
      if (kind === "div") {
        var refCell = activeCell || info.previousCell || (solved && TOTAL ? m.cells[ORDER[TOTAL - 1]] : null);
        if (refCell) {
          curCycIdx = refCell.cyc; rhythmActive = refCell.rhythm;
          noLast = !!(m.cycles[refCell.cyc] && m.cycles[refCell.cyc].isLast);
          /* 내리기 차례에는 내린 다음 숫자로 몫을 고르게 되니 그 수를 보여 줌 */
          var rcyc = m.cycles[refCell.cyc];
          if (refCell.rhythm === 4 && rcyc && rcyc.hasBring) helperWork = rcyc.diff * 10 + rcyc.bringDigit;
        }
        h += rhythmHTML(rhythmActive, noLast);
      }

      h += '<div class="vlayout' + (kind === "div" ? " two" : "") + '">' +
        '<div class="vwrap">' + board + messageHTML(info) +
        (kind === "mul" && m.nb === 2 ? '<div class="vnote-zero"><span class="zdot" aria-hidden="true">0</span><span>일의 자리 <b>0</b>은 자리 표시! 십의 자리부터 곱해서 한 칸 왼쪽에 써요.</span></div>' : "") +
        (solved && !quiz ? solvedBannerHTML() : "") +
        "</div>" +
        (kind === "div" && !quiz ? helperHTML(curCycIdx, helperWork) : "") +
        "</div>";

      if (!quiz && !hideTools) h += toolsHTML(solved);
      if (!solved && (quiz || st.mode === "direct")) h += keypadHTML();

      return h + "</div>";
    }

    return {
      html: html, act: act, isSolved: isSolved, model: m,
      state: function () { return { mode: st.mode, step: st.step, solved: isSolved(), activeKey: activeKey(), clean: st.clean, order: ORDER.slice(), total: TOTAL }; }
    };
  };

  /* ───────────────────────── 개념 카드 미니 그림 ───────────────────────── */
  VRT.conceptVisual = function (id) {
    if (id === "mul-vert") {
      var m = buildMul(47, 6);
      var filled = {};
      m.order.forEach(function (k) { filled[k] = m.cells[k].val; });
      var view = { filled: filled, activeKey: null, freshKey: null, wrongKey: null, focus: null, lane: "c", mini: true };
      return '<div class="cv-vert">' + renderMulBoard(m, view) + "</div>" +
        '<div class="cv-note">7 × 6 = 42 → 2 쓰고 4 올림 · 4 × 6 + 4 = 28</div>';
    }
    if (id === "div-vert") {
      var dm = buildDiv(412, 4);
      var f2 = {};
      dm.order.forEach(function (k) { f2[k] = dm.cells[k].val; });
      var view2 = { filled: f2, activeKey: null, freshKey: null, wrongKey: null, focusCells: null, focusGiven: null, mini: true };
      return '<div class="cv-vert">' + renderDivBoard(dm, view2) + "</div>" +
        '<div class="cv-note">① 몫 → ② 곱하기 → ③ 빼기 → ④ 내리기 · 1 &lt; 4 라서 몫 0!</div>';
    }
    return "";
  };

  /* ───────────────────────── 실험실 공통 도우미 ───────────────────────── */
  function head(icon, title, sub) {
    return '<div class="lab-head"><div class="lab-title">' + icon + " " + title + '</div><div class="lab-sub">' + sub + "</div></div>";
  }
  function mulHasCarry(a, b) {
    var A = toDigits(a), B = toDigits(b), b1 = B[B.length - 1];
    var carry = 0;
    for (var j = 0; j < A.length; j++) {
      var t = A[A.length - 1 - j] * b1 + carry;
      if (Math.floor(t / 10) > 0) return true;
      carry = Math.floor(t / 10);
    }
    return false;
  }

  /* ───────────────────────── g3-mul-vert : 곱셈 세로셈 ───────────────────────── */
  LABS["g3-mul-vert"] = {
    track: "g3",
    topic: "mul",
    name: "곱셈 세로셈",
    icon: "📐",
    sub: "자릿수 칸에 맞춰 곱하고 받아올림을 메모해요",
    create: function (params, opts) {
      opts = opts || {};
      var TYPES = [
        { id: "2x1", label: "두 자리 × 한 자리", samples: [[47, 6], [38, 4], [65, 7]] },
        { id: "3x1", label: "세 자리 × 한 자리", samples: [[368, 4], [245, 3], [517, 6]] },
        { id: "2x2", label: "두 자리 × 두 자리", samples: [[28, 34], [46, 27], [35, 16]] }
      ];
      function findType(id) {
        for (var i = 0; i < TYPES.length; i++) if (TYPES[i].id === id) return TYPES[i];
        return null;
      }
      function typeOf(a, b) {
        return String(a).length >= 3 ? "3x1" : (String(b).length === 2 ? "2x2" : "2x1");
      }
      var s = { type: "2x1", a: 47, b: 6 };
      if (params) {
        var pa = params.a != null ? Math.round(Number(params.a)) : null;
        var pb = params.b != null ? Math.round(Number(params.b)) : null;
        if (pa != null && pb != null && pa > 0 && pb > 0) {
          s.a = pa; s.b = pb; s.type = typeOf(pa, pb);
        } else if (params.type && findType(params.type)) {
          s.type = params.type;
          s.a = findType(s.type).samples[0][0];
          s.b = findType(s.type).samples[0][1];
        }
      }
      function norm() {
        if (!findType(s.type)) s.type = typeOf(s.a, s.b);
        if (s.type === "3x1") { s.a = V.clamp(s.a, 101, 999); s.b = V.clamp(s.b, 2, 9); }
        else if (s.type === "2x2") { s.a = V.clamp(s.a, 11, 99); s.b = V.clamp(s.b, 11, 99); }
        else { s.a = V.clamp(s.a, 11, 99); s.b = V.clamp(s.b, 2, 9); }
      }
      var eng = null, clean = true, counted = false;
      function rebuild() {
        norm();
        clean = true; counted = false;
        eng = VRT.engine({
          kind: "mul", a: s.a, b: s.b, pop: opts.pop || null, chime: null,
          onWrong: function () {
            if (!clean) return;
            clean = false;
            if (opts.onWrong) opts.onWrong({ kind: "mul", a: s.a, b: s.b }, false);
          },
          onSolved: function () {
            if (counted) return;
            counted = true;
            if (opts.onSolved) opts.onSolved({ kind: "mul", a: s.a, b: s.b }, clean);
          }
        });
      }
      rebuild();

      function randomize() {
        var a = s.a, b = s.b, tries = 0;
        do {
          if (s.type === "2x1") { a = randInt(13, 98); b = randInt(3, 9); }
          else if (s.type === "3x1") { a = randInt(115, 986); b = randInt(3, 9); }
          else { a = randInt(13, 49); b = randInt(12, 39); }
          tries++;
          if (a % 10 === 0) continue;
          if (s.type === "2x2" && b % 10 === 0) continue;
          if (s.type !== "2x2" && Math.random() < 0.8 && !mulHasCarry(a, b)) continue;
          break;
        } while (tries < 80);
        s.a = a; s.b = b;
      }

      function html() {
        norm();
        var T = findType(s.type);
        var typeChips = TYPES.map(function (t) {
          return V.chip(t.label, "type", { id: t.id }, s.type === t.id);
        }).join("");
        var sampleChips = T.samples.map(function (p) {
          return V.chip(p[0] + " × " + p[1], "preset", { a: p[0], b: p[1] }, s.a === p[0] && s.b === p[1]);
        }).join("");
        return '<div class="lab-mod vert-mod">' +
          head("📐", "곱셈 세로셈", "자릿수 칸에 맞춰 일의 자리부터 곱하고, 받아올림은 위 동그라미에 적어요") +
          '<div class="lab-controls">' +
            '<div class="chip-row">' + typeChips +
              '<button type="button" class="pil dice" data-act="random" aria-label="새 문제">🎲 새 문제</button>' +
            "</div>" +
            '<div class="chip-row vtype-samples">' + sampleChips + "</div>" +
          "</div>" +
          eng.html() +
          "</div>";
      }

      function onClick(act, el) {
        if (act === "type") {
          var T = findType(el.dataset.id);
          if (T) {
            s.type = T.id;
            s.a = T.samples[0][0]; s.b = T.samples[0][1];
            rebuild();
          }
          return html();
        }
        if (act === "preset") {
          s.a = Number(el.dataset.a); s.b = Number(el.dataset.b);
          s.type = typeOf(s.a, s.b);
          rebuild();
          return html();
        }
        if (act === "random") {
          randomize();
          rebuild();
          return html();
        }
        eng.act(act, el);
        return html();
      }

      return { html: html, onClick: onClick };
    }
  };

  /* ───────────────────────── g3-div-vert : 나눗셈 세로셈 ───────────────────────── */
  LABS["g3-div-vert"] = {
    track: "g3",
    topic: "div",
    name: "나눗셈 세로셈",
    icon: "➗",
    sub: "몫 고르기 → 곱하기 → 빼기 → 내리기 4단 리듬으로",
    create: function (params, opts) {
      opts = opts || {};
      var TYPES = [
        { id: "exact", label: "두 자리 ÷ 한 자리 (나머지 없음)", short: "나머지 없음", samples: [[84, 3], [96, 4], [75, 5]] },
        { id: "rem", label: "나머지 있음", short: "나머지 있음", samples: [[74, 3], [89, 4], [95, 6]] },
        { id: "three", label: "세 자리 ÷ 한 자리", short: "세 자리", samples: [[425, 5], [738, 6]] },
        { id: "zero", label: "중간 0 함정", short: "중간 0 함정", samples: [[412, 4], [618, 3]] }
      ];
      function findType(id) {
        for (var i = 0; i < TYPES.length; i++) if (TYPES[i].id === id) return TYPES[i];
        return null;
      }
      function hasZeroDigit(x) { return String(x).indexOf("0") >= 0; }
      function classify(N, d) {
        var q = Math.floor(N / d);
        if (hasZeroDigit(q)) return "zero";
        if (N >= 100) return "three";
        return (N % d > 0) ? "rem" : "exact";
      }
      var s = { type: "exact", n: 84, d: 3 };
      if (params) {
        var pn = params.n != null ? Math.round(Number(params.n)) : (params.N != null ? Math.round(Number(params.N)) : null);
        var pd = params.d != null ? Math.round(Number(params.d)) : null;
        if (pn != null && pd != null && pn > 0 && pd > 1) {
          s.n = pn; s.d = pd; s.type = classify(pn, pd);
        } else if (params.type && findType(params.type)) {
          s.type = params.type;
          s.n = findType(s.type).samples[0][0];
          s.d = findType(s.type).samples[0][1];
        }
      }
      function norm() {
        if (!findType(s.type)) s.type = classify(s.n, s.d);
        s.d = V.clamp(s.d, 2, 9);
        s.n = V.clamp(s.n, 10, 999);
        if (s.n % s.d === 0 && s.type === "rem") { /* 남겨 두어도 계산은 그대로 */ }
      }
      var eng = null, clean = true, counted = false;
      function rebuild() {
        norm();
        clean = true; counted = false;
        eng = VRT.engine({
          kind: "div", n: s.n, d: s.d, pop: opts.pop || null, chime: null,
          onWrong: function () {
            if (!clean) return;
            clean = false;
            if (opts.onWrong) opts.onWrong({ kind: "div", n: s.n, d: s.d }, false);
          },
          onSolved: function () {
            if (counted) return;
            counted = true;
            if (opts.onSolved) opts.onSolved({ kind: "div", n: s.n, d: s.d }, clean);
          }
        });
      }
      rebuild();

      function randomize() {
        var n = s.n, d = s.d, tries = 0;
        do {
          tries++;
          if (s.type === "exact") {
            d = randInt(2, 9);
            var qMax = Math.floor(99 / d);
            if (qMax < 11) continue;
            var q = randInt(11, qMax);
            if (hasZeroDigit(q) || q % 10 === 0) continue;
            n = d * q;
            if (n < 10 || n > 99) continue;
          } else if (s.type === "rem") {
            d = randInt(3, 7);
            var q2 = randInt(11, Math.floor(98 / d));
            if (hasZeroDigit(q2) || q2 % 10 === 0) continue;
            var r = randInt(1, d - 1);
            n = d * q2 + r;
            if (n > 99 || n < 20) continue;
          } else if (s.type === "three") {
            d = randInt(3, 9);
            n = randInt(120, 999);
            var q3 = Math.floor(n / d);
            if (q3 < 12 || hasZeroDigit(q3)) continue;
            if (q3 % 10 === 0) continue;
          } else {
            /* 중간 0 함정: 십의 자리 몫이 0이 되도록 */
            d = randInt(3, 8);
            var k = randInt(1, Math.floor(9 / d));
            var h = d * k;
            var t = randInt(1, d - 1);
            var o = randInt(0, 9);
            n = 100 * h + 10 * t + o;
            if (!hasZeroDigit(Math.floor(n / d)) || String(Math.floor(n / d)).indexOf("0") < 0) continue;
            if (String(Math.floor(n / d)).charAt(1) !== "0") continue;
          }
          break;
        } while (tries < 120);
        s.n = n; s.d = d;
      }

      function html() {
        norm();
        var T = findType(s.type);
        var typeChips = TYPES.map(function (t) {
          return V.chip(t.label, "type", { id: t.id }, s.type === t.id);
        }).join("");
        var sampleChips = T.samples.map(function (p) {
          return V.chip(p[0] + " ÷ " + p[1], "preset", { n: p[0], d: p[1] }, s.n === p[0] && s.d === p[1]);
        }).join("");
        return '<div class="lab-mod vert-mod">' +
          head("➗", "나눗셈 세로셈", "① 몫 고르기 → ② 곱하기 → ③ 빼기 → ④ 내리기, 4단 리듬으로 차근차근") +
          '<div class="lab-controls">' +
            '<div class="chip-row">' + typeChips +
              '<button type="button" class="pil dice" data-act="random" aria-label="새 문제">🎲 새 문제</button>' +
            "</div>" +
            '<div class="chip-row vtype-samples">' + sampleChips + "</div>" +
          "</div>" +
          eng.html() +
          "</div>";
      }

      function onClick(act, el) {
        if (act === "type") {
          var T = findType(el.dataset.id);
          if (T) {
            s.type = T.id;
            s.n = T.samples[0][0]; s.d = T.samples[0][1];
            rebuild();
          }
          return html();
        }
        if (act === "preset") {
          s.n = Number(el.dataset.n); s.d = Number(el.dataset.d);
          s.type = classify(s.n, s.d);
          rebuild();
          return html();
        }
        if (act === "random") {
          randomize();
          rebuild();
          return html();
        }
        eng.act(act, el);
        return html();
      }

      return { html: html, onClick: onClick };
    }
  };

  /* ───────────────────────── 세로셈 문제 무작위 생성 (연속 도전·빈칸·탐정 공용) ───────────────────────── */
  function hasZeroDigit(x) { return String(x).indexOf("0") >= 0; }
  function randomVertProblem(diff, kindPref) {
    var fixed = (kindPref === "mul" || kindPref === "div") ? kindPref : null;
    var kind = fixed || (Math.random() < 0.5 ? "mul" : "div");
    var a, b, n, d, guard = 0;
    if (diff === "easy") {
      if (kind === "mul") {
        a = randInt(12, 49); b = randInt(2, 5);
        while (a % 10 === 0) a = randInt(12, 49);
      } else {
        do {
          d = randInt(2, 5);
          var q0 = randInt(Math.ceil(10 / d), 9);
          n = d * q0; guard++;
        } while ((n < 10 || n > 45 || hasZeroDigit(n)) && guard < 60);
      }
    } else if (diff === "normal") {
      var r = Math.random();
      if (kind === "mul") {
        if (r < 0.62) {
          a = randInt(21, 89); b = randInt(3, 9);
          while (a % 10 === 0) a = randInt(21, 89);
        } else {
          a = randInt(112, 489); b = randInt(2, 5);
          while (a % 10 === 0) a = randInt(112, 489);
        }
      } else if (r < 0.65) {
        do {
          d = randInt(3, 7);
          var q1 = randInt(11, Math.floor(98 / d));
          n = d * q1 + randInt(1, d - 1); guard++;
        } while ((n > 99 || n % d === 0 || hasZeroDigit(Math.floor(n / d))) && guard < 60);
      } else {
        do {
          d = randInt(3, 5);
          var q2 = randInt(21, Math.floor(999 / d));
          n = d * q2; guard++;
        } while ((n > 999 || n < 100 || hasZeroDigit(Math.floor(n / d))) && guard < 60);
      }
    } else {
      var r2 = Math.random();
      if (kind === "mul") {
        if (r2 < 0.62) {
          a = randInt(13, 49); b = randInt(12, 39);
          while (b % 10 === 0) b = randInt(12, 39);
        } else {
          a = randInt(123, 789); b = randInt(4, 9);
          while (a % 10 === 0) a = randInt(123, 789);
        }
      } else if (r2 < 0.62) {
        do {
          d = randInt(3, 8);
          var q3 = randInt(21, Math.floor(999 / d));
          n = d * q3 + randInt(0, d - 1); guard++;
        } while ((n > 999 || n < 120 || hasZeroDigit(Math.floor(n / d))) && guard < 60);
      } else {
        do {
          d = randInt(3, 8);
          var kk = randInt(1, Math.floor(9 / d));
          if (kk < 1) kk = 1;
          var hh = d * kk;
          var tt = randInt(1, d - 1);
          var oo = randInt(0, 9);
          n = 100 * hh + 10 * tt + oo; guard++;
          var qq = Math.floor(n / d);
        } while (!(qq >= 100 && qq <= 999 && String(qq).charAt(1) === "0" && String(qq).charAt(2) !== "0") && guard < 80);
      }
    }
    return kind === "mul" ? { kind: "mul", a: a, b: b } : { kind: "div", n: n, d: d };
  }
  VRT.randomProblem = randomVertProblem;

  /* 판 그리기·모델 만들기 노출 (탐정 모드·빈칸 세로셈에서 그대로 씀) */
  VRT.renderBoard = function (kind, model, view) {
    return kind === "mul" ? renderMulBoard(model, view) : renderDivBoard(model, view);
  };
  VRT.modelFor = function (p) {
    return p.kind === "mul" ? buildMul(p.a, p.b) : buildDiv(p.n, p.d);
  };

  /* 검증용 순수 함수 노출 */
  VRT.buildMul = buildMul;
  VRT.buildDiv = buildDiv;
  VRT.josa = josa;
})();
