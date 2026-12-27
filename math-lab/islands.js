/* ===== 그림 수학 실험실 · 블록 섬 컬렉션 (인라인 SVG · 이미지 생성 크레딧 0) =====
 * 마인크래프트 풍 아이소메트릭 블록 섬 10종 × 6구역 = 60구역.
 * 구역(zone) 이 열릴 때마다 회색 블록에 색이 차고, 6/6 이 되면 다음 섬이 열린다.
 * 모든 그림은 문자열 SVG 로 즉석에서 그린다.
 */
(function () {
  "use strict";

  var OX = 160, OY = 152, TW = 17.5, TH = 9.1, BH = 13;
  var GREY = { top: "#EFECE7", left: "#DAD6CE", right: "#CCC7BF", stroke: "#9C968E" };
  var GREY_SKY = "#F6F3EE";

  function f1(n) { return (Math.round(n * 10) / 10).toFixed(1); }
  function pts(a, b, c, d) { return f1(a[0]) + "," + f1(a[1]) + " " + f1(b[0]) + "," + f1(b[1]) + " " + f1(c[0]) + "," + f1(c[1]) + " " + f1(d[0]) + "," + f1(d[1]); }

  function isoCube(cx, cy, w, h, top, left, right, stroke, sw) {
    var hw = w, hh = w * 0.52;
    var t_n = [cx, cy - hh], t_e = [cx + hw, cy], t_s = [cx, cy + hh], t_w = [cx - hw, cy];
    var b_e = [cx + hw, cy + h], b_s = [cx, cy + hh + h], b_w = [cx - hw, cy + h];
    sw = sw || 1.05;
    return '<polygon points="' + pts(t_w, t_s, b_s, b_w) + '" fill="' + left + '" stroke="' + stroke + '" stroke-width="' + sw + '" stroke-linejoin="round"/>' +
      '<polygon points="' + pts(t_s, t_e, b_e, b_s) + '" fill="' + right + '" stroke="' + stroke + '" stroke-width="' + sw + '" stroke-linejoin="round"/>' +
      '<polygon points="' + pts(t_n, t_e, t_s, t_w) + '" fill="' + top + '" stroke="' + stroke + '" stroke-width="' + sw + '" stroke-linejoin="round"/>';
  }

  /* ── 건물 정면(문 · 창문) 좌표 도우미 ── */
  function facePoint(x, y, hw, hh, h, side, s, v) {
    if (side === "L") return [x - hw + s * hw, y + s * hh + v * h];
    return [x + s * hw, y + hh - s * hh + v * h];
  }
  function faceQuad(x, y, hw, hh, h, side, s1, v1, s2, v2, fill, stroke, sw) {
    var a = facePoint(x, y, hw, hh, h, side, s1, v1), b = facePoint(x, y, hw, hh, h, side, s2, v1);
    var c = facePoint(x, y, hw, hh, h, side, s2, v2), d = facePoint(x, y, hw, hh, h, side, s1, v2);
    return '<polygon points="' + pts(a, b, c, d) + '" fill="' + fill + '" stroke="' + (stroke || "#4E331E") + '" stroke-width="' + (sw || 0.9) + '" stroke-linejoin="round"/>';
  }
  function faceLine(x, y, hw, hh, h, side, s1, v1, s2, v2, stroke, sw) {
    var a = facePoint(x, y, hw, hh, h, side, s1, v1), b = facePoint(x, y, hw, hh, h, side, s2, v2);
    return '<line x1="' + f1(a[0]) + '" y1="' + f1(a[1]) + '" x2="' + f1(b[0]) + '" y2="' + f1(b[1]) + '" stroke="' + stroke + '" stroke-width="' + (sw || 0.9) + '" stroke-linecap="round"/>';
  }

  /* ── 빌더 ── */
  function makeBuilder(stage) {
    var blocks = [];
    function pos(gx, gy, gz) { return [OX + (gx - gy) * TW, OY + (gx + gy) * TH - gz * BH]; }
    function add(gx, gy, gz, zone, cols, o) {
      o = o || {};
      var on = stage >= zone;
      var top = on ? cols[0] : GREY.top, left = on ? cols[1] : GREY.left, right = on ? cols[2] : GREY.right;
      var stroke = on ? (o.stroke || "#49413A") : GREY.stroke;
      var p = pos(gx, gy, gz);
      var w = o.wPx != null ? o.wPx : TW * (o.w || 1);
      var h = o.hPx != null ? o.hPx : BH * (o.h || 1);
      var svg = isoCube(p[0], p[1], w, h, top, left, right, stroke, o.sw || 1.05) +
        (o.after ? (on ? o.after(p[0], p[1], w, h) : "") : "");
      blocks.push({
        key: [o.depth != null ? o.depth : (gx + gy), gz, o.keyX != null ? o.keyX : gx],
        zone: zone, svg: svg
      });
      return { x: p[0], y: p[1], w: w, h: h };
    }
    function addRaw(depthKey, gz, gx, zone, svg, order) {
      // 구역이 아직 안 열렸으면 장식 스프라이트(동물·반짝이·등불 등)는 그리지 않음
      if (stage < zone) return;
      blocks.push({ key: [depthKey, gz, gx, order || 0], zone: zone, svg: svg });
    }
    return { add: add, addRaw: addRaw, pos: pos, blocks: blocks };
  }

  /* ───────────────────────── 공통 바닥 ───────────────────────── */
  function buildBase(ctx, W) {
    var gx, gy;
    // z=0 : 바다 테두리 + 흙 기단
    for (gx = 0; gx < 6; gx++) {
      for (gy = 0; gy < 6; gy++) {
        if ((gx === 0 && gy === 0) || (gx === 5 && gy === 0) || (gx === 0 && gy === 5) || (gx === 5 && gy === 5)) continue;
        if (gy === 5 || gx === 5 || (gx === 4 && gy === 4)) ctx.add(gx, gy, 0, 1, [W.water, W.waterL, W.waterR]);
        else ctx.add(gx, gy, 0, 2, [W.dirt, W.dirtL, W.dirtR]);
      }
    }
    // z=1 : 모래 해변 + 잔디/눈/사막 윗면
    for (gx = 0; gx < 5; gx++) {
      for (gy = 0; gy < 5; gy++) {
        if ((gx === 0 && gy === 0) || (gx === 4 && gy === 0) || (gx === 0 && gy === 4) || (gx === 4 && gy === 4)) continue;
        if (gy === 4 || gx === 4) ctx.add(gx, gy, 1, 1, [W.sand, W.sandL, W.sandR]);
        else ctx.add(gx, gy, 1, 2, [W.top, W.topL, W.topR]);
      }
    }
  }

  /* ───────────────────────── 작은 소품 · 나무 ───────────────────────── */
  function flower(ctx, gx, gy, zone, top, side) {
    ctx.add(gx, gy, 1.02, zone, [top, side || top, side || top], { wPx: 4.6, hPx: 4.4, sw: 0.8 });
  }

  function oakTree(ctx, gx, gy, zone, col) {
    var c = col || { t: ["#8C6239", "#734E2B", "#5E3E21"], l1: ["#58B34A", "#46943B", "#397D30"], l2: ["#6BC459", "#51A344", "#428937"] };
    ctx.add(gx, gy, 2, zone, c.t);
    ctx.add(gx, gy, 3, zone, c.t);
    var d = 0.62;
    for (var ix = -1; ix <= 1; ix++) {
      for (var iy = -1; iy <= 1; iy++) {
        if (ix !== 0 && iy !== 0) continue;
        ctx.add(gx + ix * d, gy + iy * d, 4, zone, c.l1, { depth: gx + gy + ix * d + iy * d });
      }
    }
    ctx.add(gx, gy, 5, zone, c.l2);
  }

  function spruce(ctx, gx, gy, zone) {
    var trunk = ["#7B573B", "#654630", "#523826"];
    ctx.add(gx, gy, 2, zone, trunk, { h: 0.8 });
    ctx.add(gx, gy, 2.8, zone, ["#3F8F6B", "#2F7657", "#265F46"], { w: 1.25, h: 0.7, depth: gx + gy });
    ctx.add(gx, gy, 3.5, zone, ["#E9F5FF", "#4C9E79", "#3C8563"], { w: 1.02, h: 0.7, depth: gx + gy });
    ctx.add(gx, gy, 4.2, zone, ["#3F8F6B", "#2F7657", "#265F46"], { w: 0.8, h: 0.65, depth: gx + gy });
    ctx.add(gx, gy, 4.85, zone, ["#F4FAFF", "#5CAF8A", "#4A9673"], { w: 0.52, h: 0.6, depth: gx + gy });
  }

  function palm(ctx, gx, gy, zone) {
    var trunk = ["#B5895A", "#97714A", "#7C5B3A"];
    ctx.add(gx, gy, 2, zone, trunk, { w: 0.45, h: 0.9 });
    ctx.add(gx, gy + 0.18, 2.9, zone, trunk, { w: 0.4, h: 0.9, depth: gx + gy + 0.18 });
    ctx.add(gx, gy + 0.32, 3.8, zone, trunk, { w: 0.36, h: 0.8, depth: gx + gy + 0.32 });
    var leaf = ["#4FB15A", "#3F964B", "#337D3E"];
    var offs = [[-0.55, 0.1], [0.55, 0.1], [0.18, -0.55], [0.18, 0.6], [0, 0]];
    offs.forEach(function (o) {
      ctx.add(gx + o[0], gy + 0.32 + o[1], 4.55, zone, leaf, { w: 0.52, h: 0.3, depth: gx + gy + 0.32 + o[0] + o[1] });
    });
  }

  function cactus(ctx, gx, gy, zone) {
    var c = ["#5FBF73", "#489E5B", "#3B8450"];
    ctx.add(gx, gy, 1.02, zone, c, { w: 0.24, h: 0.9 });
    ctx.add(gx + 0.22, gy, 1.05, zone, c, { w: 0.19, h: 0.45 });
  }

  function kelp(ctx, gx, gy, zone) {
    var c = ["#3EAE7A", "#2E9165", "#257A54"];
    ctx.add(gx, gy, 1.0, zone, c, { w: 0.2, h: 1.0 });
    ctx.add(gx + 0.05, gy + 0.12, 2.0, zone, c, { w: 0.18, h: 0.9, depth: gx + gy + 0.05 });
    ctx.add(gx - 0.28, gy - 0.05, 1.0, zone, ["#4FC48F", "#39A275", "#2E8A62"], { w: 0.17, h: 0.75, depth: gx + gy - 0.33 });
  }

  function coral(ctx, gx, gy, zone, col) {
    var c = col || ["#FF8FB5", "#EE6F9B", "#D55684"];
    ctx.add(gx, gy, 1.02, zone, c, { w: 0.24, h: 0.55, sw: 0.8 });
    ctx.add(gx + 0.2, gy + 0.05, 1.02, zone, c, { w: 0.17, h: 0.34, sw: 0.8 });
  }

  /* ───────────────────────── 집 · 등대 · 천막 ───────────────────────── */
  function facade(x, y, w, h, o) {
    var hw = w, hh = w * 0.52, s = "";
    if (o.door) {
      var d = o.door;
      s += faceQuad(x, y, hw, hh, h, "L", d.s1, d.v1, d.s2, d.v2, d.fill, d.stroke || "#4E331E", 0.9);
      if (d.knob !== false) {
        var k = facePoint(x, y, hw, hh, h, "L", d.s2 - 0.11, (d.v1 + d.v2) / 2 + 0.04);
        s += '<circle cx="' + f1(k[0]) + '" cy="' + f1(k[1]) + '" r="1.1" fill="' + (d.knobCol || "#FFD54A") + '"/>';
      }
      if (d.stripe) s += faceLine(x, y, hw, hh, h, "L", (d.s1 + d.s2) / 2, d.v1 + 0.05, (d.s1 + d.s2) / 2, d.v2 - 0.02, d.stripe, 0.7);
    }
    if (o.window) {
      var wn = o.window;
      var c0 = facePoint(x, y, hw, hh, h, "R", (wn.s1 + wn.s2) / 2, (wn.v1 + wn.v2) / 2);
      if (wn.glow) s += '<circle cx="' + f1(c0[0]) + '" cy="' + f1(c0[1]) + '" r="' + f1(w * 0.46) + '" fill="' + wn.glow + '" opacity="0.28"/>';
      s += faceQuad(x, y, hw, hh, h, "R", wn.s1, wn.v1, wn.s2, wn.v2, wn.fill, wn.stroke || "#6B4A2E", 0.95);
      if (wn.cross !== false) {
        var sm = (wn.s1 + wn.s2) / 2, vm = (wn.v1 + wn.v2) / 2;
        s += faceLine(x, y, hw, hh, h, "R", sm, wn.v1, sm, wn.v2, wn.stroke || "#6B4A2E", 0.8);
        s += faceLine(x, y, hw, hh, h, "R", wn.s1, vm, wn.s2, vm, wn.stroke || "#6B4A2E", 0.8);
      }
    }
    if (o.extra) s += o.extra(x, y, hw, hh, h);
    return s;
  }

  function house(ctx, zone, o) {
    var depth = o.depth != null ? o.depth : 4;
    var bh = o.bodyH || 1.12;
    ctx.add(o.gx != null ? o.gx : 2, o.gy != null ? o.gy : 2, o.z || 2, zone, o.wall, {
      h: bh, depth: depth, keyX: 2,
      after: function (x, y, w, h) { return facade(x, y, w, h, o); }
    });
    if (o.trim) {
      ctx.add(o.gx != null ? o.gx : 2, o.gy != null ? o.gy : 2, (o.z || 2) + bh, zone, o.trim, { w: 1.03, h: 0.18, depth: depth, keyX: 2 });
    }
    ctx.add(o.gx != null ? o.gx : 2, o.gy != null ? o.gy : 2, (o.z || 2) + bh + (o.trim ? 0.12 : 0), zone, o.roof, {
      w: o.roofW || 1.2, h: o.roofH || 0.85, depth: depth, keyX: 2,
      after: o.roofAfter
    });
    if (o.top) {
      ctx.add((o.gx != null ? o.gx : 2), (o.gy != null ? o.gy : 2), (o.z || 2) + bh + (o.trim ? 0.12 : 0) + (o.roofH || 0.85), zone, o.top, {
        w: o.topW || 0.72, h: o.topH || 0.5, depth: depth, keyX: 2, after: o.topAfter
      });
    }
  }

  function lighthouse(ctx, zone) {
    var x = 2, y = 2, depth = 4;
    ctx.add(x, y, 2, zone, ["#FFFFFF", "#EAE4DA", "#D3CCC1"], {
      w: 0.92, h: 1.15, depth: depth, keyX: 2,
      after: function (px, py, w, h) {
        return facade(px, py, w, h, {
          door: { s1: 0.34, s2: 0.68, v1: 0.52, v2: 1.0, fill: "#3F6C9E", stroke: "#27496E", knobCol: "#FFE066" },
          window: { s1: 0.34, s2: 0.68, v1: 0.18, v2: 0.42, fill: "#FFE782", glow: "#FFE066", stroke: "#8B6B2E" }
        });
      }
    });
    ctx.add(x, y, 3.15, zone, ["#EC6B5A", "#CF4F41", "#B33D32"], { w: 0.86, h: 0.8, depth: depth, keyX: 2 });
    ctx.add(x, y, 3.95, zone, ["#FFFFFF", "#EAE4DA", "#D3CCC1"], {
      w: 0.8, h: 0.85, depth: depth, keyX: 2,
      after: function (px, py, w, h) {
        return facade(px, py, w, h, {
          window: { s1: 0.3, s2: 0.7, v1: 0.24, v2: 0.62, fill: "#FFE782", glow: "#FFE066", stroke: "#8B6B2E" }
        });
      }
    });
    // 등불 방 (노란 빛)
    var lamp = ctx.add(x, y, 4.8, zone, ["#FFF2A8", "#FFD95A", "#F2BF3A"], { w: 0.66, h: 0.62, depth: depth, keyX: 2 });
    ctx.add(x, y, 5.42, zone, ["#EC6B5A", "#CF4F41", "#B33D32"], { w: 0.82, h: 0.34, depth: depth, keyX: 2 });
    ctx.add(x, y, 5.76, zone, ["#EC6B5A", "#CF4F41", "#B33D32"], { w: 0.38, h: 0.3, depth: depth, keyX: 2 });
    return lamp;
  }

  /* ───────────────────────── 바위 · 폭포 · 봉우리 · 피라미드 ───────────────────────── */
  function cliff(ctx, zone, W) {
    var stone = ["#9BA0A6", "#81868C", "#6C7177"];
    var grassTop = W.cliffTop;
    ctx.add(3.0, 0.35, 1, zone, stone);
    ctx.add(3.0, 0.35, 2, zone, [grassTop, stone[1], stone[2]]);
    ctx.add(3.0, 0.35, 2.95, zone, stone, { w: 0.72, h: 0.45 });
    // 폭포
    ctx.add(3.52, 0.86, 1, zone, [W.fallTop, W.fallL, W.fallR]);
    ctx.add(3.36, 0.98, 2.05, zone, [W.fallTop, W.waterL, W.waterR], { w: 0.62, h: 1.15 });
    ctx.add(3.2, 1.02, 1.62, zone, [W.fallTop, W.fallL, W.fallR], { w: 0.34, h: 0.95, depth: 4.5 });
  }

  function pyramid(ctx, zone) {
    var a = ["#F3D48A", "#DCB968", "#C29F53"];
    var b = ["#F8DFA0", "#E6C67A", "#CCAB60"];
    ctx.add(3.3, 0.4, 1.0, zone, a, { w: 1.65, h: 0.95, depth: 3.6, keyX: 3.3 });
    ctx.add(3.3, 0.4, 1.95, zone, b, { w: 1.28, h: 0.85, depth: 3.6, keyX: 3.3 });
    ctx.add(3.3, 0.4, 2.8, zone, a, { w: 0.9, h: 0.8, depth: 3.6, keyX: 3.3 });
    ctx.add(3.3, 0.4, 3.6, zone, b, { w: 0.54, h: 0.72, depth: 3.6, keyX: 3.3 });
    ctx.add(3.3, 0.4, 4.32, zone, ["#FFE27A", "#F0C445", "#D9A92C"], { w: 0.3, h: 0.55, depth: 3.6, keyX: 3.3 });
    // 입구
    var p = ctx.pos(3.3, 0.4, 1.0);
    var x = p[0], y = p[1], w = 1.65 * TW, h = 0.95 * BH, hw = w, hh = w * 0.52;
    ctx.addRaw(3.8, 1.0, 3.35, zone,
      faceQuad(x, y, hw, hh, h, "L", 0.4, 0.52, 0.6, 1.0, "#7A5A2D", "#5B3F1B", 0.9) +
      faceQuad(x, y, hw, hh, h, "L", 0.47, 0.8, 0.57, 1.0, "#4B3315", "#4B3315", 0.7));
  }

  function icePeak(ctx, zone) {
    var ice = ["#EAF7FF", "#C9E6F7", "#A9D2EA"];
    var snow = ["#FFFFFF", "#DCEFFA", "#BFDDF0"];
    ctx.add(3.0, 0.35, 1, zone, ice);
    ctx.add(3.0, 0.35, 2, zone, snow, { w: 0.95, h: 0.8, depth: 4.02, keyX: 3 });
    ctx.add(3.0, 0.35, 2.8, zone, ice, { w: 0.72, h: 0.75, depth: 4.02, keyX: 3 });
    ctx.add(3.0, 0.35, 3.55, zone, snow, { w: 0.46, h: 0.7, depth: 4.02, keyX: 3 });
    // 얼음 폭포
    ctx.add(3.52, 0.86, 1, zone, ["#D8F4FF", "#9AD4F0", "#7FBEE0"]);
    ctx.add(3.36, 0.98, 2.05, zone, ["#E8FAFF", "#B4E2F7", "#93CBE8"], { w: 0.62, h: 1.1 });
  }

  function crystalRock(ctx, zone) {
    var rock = ["#7E7A9B", "#666285", "#524E6E"];
    ctx.add(3.05, 0.35, 1, zone, rock);
    ctx.add(3.05, 0.35, 2, zone, ["#A6A1C9", rock[1], rock[2]], { w: 0.8, h: 0.7 });
    var g1 = ["#8FF2FF", "#5ED3E8", "#3FB5CE"];
    var g2 = ["#D6B4FF", "#B48CF2", "#946FDB"];
    var g3 = ["#FFE38A", "#F5C84F", "#DCAA36"];
    ctx.add(3.0, 0.35, 2.65, zone, g1, { w: 0.36, h: 0.9, depth: 4.05, keyX: 3 });
    ctx.add(3.32, 0.52, 2.65, zone, g2, { w: 0.3, h: 0.7, depth: 4.2, keyX: 3.32 });
    ctx.add(2.82, 0.6, 2.65, zone, g3, { w: 0.28, h: 0.6, depth: 4.0, keyX: 2.82 });
  }

  function chest(ctx, gx, gy, zone) {
    ctx.add(gx, gy, 1.02, zone, ["#C98B47", "#9C6A33", "#82562A"], { wPx: 15, hPx: 9.5, sw: 0.9 });
    ctx.add(gx, gy, 1.02 + 9.5 / 36, zone, ["#FFD65C", "#E3B23B", "#C49526"], { wPx: 15.5, hPx: 3.4, sw: 0.9, depth: gx + gy + 0.02, keyX: gx });
    ctx.add(gx, gy, 1.02 + 0.32, zone, ["#FFF3A8", "#FFD65C", "#E3B23B"], { wPx: 4.2, hPx: 3.6, sw: 0.7, depth: gx + gy + 0.03, keyX: gx });
  }

  function torii(ctx, gx, gy, zone) {
    var red = ["#E8504B", "#C73C38", "#A82E2B"];
    var x = gx, y = gy;
    ctx.add(x - 0.28, y, 1.02, zone, red, { wPx: 5.2, hPx: 22, depth: x + y - 0.28, keyX: x });
    ctx.add(x + 0.3, y + 0.22, 1.02, zone, red, { wPx: 5.2, hPx: 22, depth: x + y + 0.52, keyX: x });
    ctx.add(x + 0.01, y + 0.11, 1.02 + 22 / BH * 0.98, zone, red, { wPx: 17, hPx: 4.4, depth: x + y + 0.12, keyX: x });
    ctx.add(x + 0.01, y + 0.11, 1.02 + 22 / BH * 0.82, zone, red, { wPx: 12, hPx: 3.2, depth: x + y + 0.12, keyX: x });
  }

  /* ───────────────────────── 동물 친구들 ───────────────────────── */
  function sheep(ctx, gx, gy, zone) {
    var p = ctx.pos(gx, gy, 2.05);
    var px = p[0], py = p[1];
    var svg = isoCube(px, py, 7.4, 6.6, "#FFFDF9", "#EDE7DC", "#DCD4C7", "#7D7368", 0.9) +
      isoCube(px + 5.6, py + 2.4, 4.9, 5.2, "#F2C8B6", "#E0B09D", "#CC9985", "#7D7368", 0.9) +
      '<circle cx="' + f1(px + 5.2) + '" cy="' + f1(py + 5.3) + '" r="1.05" fill="#3C342E"/>' +
      '<circle cx="' + f1(px + 8.4) + '" cy="' + f1(py + 3.8) + '" r="1.05" fill="#3C342E"/>' +
      '<circle cx="' + f1(px + 1.6) + '" cy="' + f1(py + 2.5) + '" r="1.7" fill="#FFFFFF" opacity="0.85"/>' +
      '<circle cx="' + f1(px - 1.8) + '" cy="' + f1(py + 4.6) + '" r="1.5" fill="#FFFFFF" opacity="0.8"/>';
    ctx.addRaw(gx + gy, 2.05, gx, zone, svg);
  }

  function snowman(ctx, gx, gy, zone) {
    var p = ctx.pos(gx, gy, 2.05);
    var px = p[0], py = p[1];
    var svg = isoCube(px, py, 8.2, 7.2, "#FFFFFF", "#E3EEF7", "#C9DEEE", "#6D8AA3", 0.9) +
      isoCube(px, py - 7, 6.2, 5.8, "#FFFFFF", "#E7F1F9", "#CEDFED", "#6D8AA3", 0.9) +
      isoCube(px, py - 13, 4.4, 4.4, "#FFFFFF", "#EAF3FA", "#D4E3F0", "#6D8AA3", 0.9) +
      '<circle cx="' + f1(px - 1.2) + '" cy="' + f1(py - 11.6) + '" r="0.85" fill="#353B45"/>' +
      '<circle cx="' + f1(px + 1.4) + '" cy="' + f1(py - 11.9) + '" r="0.85" fill="#353B45"/>' +
      '<polygon points="' + f1(px - 0.4) + ',' + f1(py - 10.4) + ' ' + f1(px + 3.6) + ',' + f1(py - 9.4) + ' ' + f1(px - 0.2) + ',' + f1(py - 9.2) + '" fill="#FF9A3E"/>' +
      '<circle cx="' + f1(px - 0.2) + '" cy="' + f1(py - 3.4) + '" r="0.95" fill="#353B45"/>' +
      '<circle cx="' + f1(px - 0.2) + '" cy="' + f1(py - 1.2) + '" r="0.95" fill="#353B45"/>' +
      '<polygon points="' + f1(px - 5.5) + ',' + f1(py - 16.5) + ' ' + f1(px + 5.5) + ',' + f1(py - 16.5) + ' ' + f1(px + 5.5) + ',' + f1(py - 14.6) + ' ' + f1(px - 5.5) + ',' + f1(py - 14.6) + '" fill="#E8504B" stroke="#B83732" stroke-width="0.8"/>' +
      '<rect x="' + f1(px - 3.6) + '" y="' + f1(py - 22.6) + '" width="7.2" height="6" rx="1.2" fill="#E8504B" stroke="#B83732" stroke-width="0.8"/>';
    ctx.addRaw(gx + gy, 2.05, gx, zone, svg);
  }

  function camel(ctx, gx, gy, zone) {
    var p = ctx.pos(gx, gy, 2.05);
    var px = p[0], py = p[1];
    var body = ["#E6B272", "#CF9858", "#B47F44"];
    var svg = isoCube(px, py, 8.6, 5.4, body[0], body[1], body[2], "#7C5A31", 0.9) +
      isoCube(px - 1.4, py - 5.2, 4.4, 4, body[0], body[1], body[2], "#7C5A31", 0.9) +
      isoCube(px + 7, py + 1.4, 3.4, 4.6, body[0], body[1], body[2], "#7C5A31", 0.9) +
      isoCube(px + 8.4, py + 2.8, 2.8, 3.2, body[0], body[1], body[2], "#7C5A31", 0.8) +
      '<circle cx="' + f1(px + 9.4) + '" cy="' + f1(py + 4.2) + '" r="0.9" fill="#353B45"/>' +
      '<rect x="' + f1(px - 4.6) + '" y="' + f1(py + 7.4) + '" width="2.2" height="5.4" rx="0.8" fill="#B47F44"/>' +
      '<rect x="' + f1(px + 2.2) + '" y="' + f1(py + 7.4) + '" width="2.2" height="5.4" rx="0.8" fill="#B47F44"/>';
    ctx.addRaw(gx + gy, 2.05, gx, zone, svg);
  }

  function cat(ctx, gx, gy, zone) {
    var p = ctx.pos(gx, gy, 2.05);
    var px = p[0], py = p[1];
    var body = ["#FFF7F0", "#F3E4DA", "#E2CFC2"];
    var svg = isoCube(px, py, 7, 6, body[0], body[1], body[2], "#9C7F6E", 0.9) +
      isoCube(px + 0.4, py - 6.6, 5.2, 5, body[0], body[1], body[2], "#9C7F6E", 0.9) +
      '<polygon points="' + f1(px - 4) + ',' + f1(py - 12) + ' ' + f1(px - 3.4) + ',' + f1(py - 17.4) + ' ' + f1(px - 0.6) + ',' + f1(py - 13.2) + '" fill="#FFB7CF" stroke="#D986A5" stroke-width="0.8"/>' +
      '<polygon points="' + f1(px + 4.2) + ',' + f1(py - 13) + ' ' + f1(px + 4) + ',' + f1(py - 18) + ' ' + f1(px + 1.2) + ',' + f1(py - 13.6) + '" fill="#FFB7CF" stroke="#D986A5" stroke-width="0.8"/>' +
      '<circle cx="' + f1(px - 1.4) + '" cy="' + f1(py - 8.6) + '" r="0.95" fill="#3C342E"/>' +
      '<circle cx="' + f1(px + 2.2) + '" cy="' + f1(py - 9) + '" r="0.95" fill="#3C342E"/>' +
      '<polygon points="' + f1(px + 0.2) + ',' + f1(py - 7.4) + ' ' + f1(px + 1.4) + ',' + f1(py - 7.4) + ' ' + f1(px + 0.8) + ',' + f1(py - 6.4) + '" fill="#FF8FB5"/>';
    ctx.addRaw(gx + gy, 2.05, gx, zone, svg);
  }

  function dolphinSVG(px, py) {
    return '<g transform="translate(' + f1(px) + ',' + f1(py) + ')">' +
      '<path d="M -16 2 Q -4 -16 14 -8 Q 6 -4 4 2 Q -2 8 -12 6 Z" fill="#5BC6F0" stroke="#2D8DB5" stroke-width="1.2" stroke-linejoin="round"/>' +
      '<path d="M -2 -6 L 2 -15 L 6 -6 Z" fill="#5BC6F0" stroke="#2D8DB5" stroke-width="1.1"/>' +
      '<path d="M 12 -7 L 20 -11 L 18 -2 Z" fill="#5BC6F0" stroke="#2D8DB5" stroke-width="1.1"/>' +
      '<circle cx="-7" cy="-3" r="1.2" fill="#1F3B4A"/>' +
      '<path d="M -22 6 Q -27 0 -24 -4 M -22 6 Q -27 10 -26 14" fill="none" stroke="#9BE0F7" stroke-width="1.6" stroke-linecap="round"/>' +
      '</g>';
  }

  /* ───────────────────────── 새 섬 5곳 전용 소품 (우주 · 사탕 · 산호 · 공룡 · 하늘) ───────────────────────── */
  function starCrystal(ctx, gx, gy, zone, col) {
    var c = col || ["#8FF2FF", "#5ED3E8", "#3FB5CE"];
    ctx.add(gx, gy, 1.02, zone, c, { w: 0.22, h: 0.62, sw: 0.8 });
    ctx.add(gx + 0.24, gy + 0.06, 1.02, zone, ["#FFE38A", "#F5C84F", "#DCAA36"], { w: 0.16, h: 0.38, sw: 0.8, depth: gx + gy + 0.3, keyX: gx + 0.24 });
  }

  function rocket(ctx, gx, gy, zone) {
    var body = ["#FFFFFF", "#DCE7F5", "#B9CBE3"];
    var red = ["#FF6B6B", "#E04B4B", "#C23A3A"];
    ctx.add(gx, gy, 1.02, zone, ["#7A86A8", "#5D6889", "#4A5473"], { w: 0.7, h: 0.32, depth: gx + gy });
    ctx.add(gx, gy, 1.34, zone, red, { w: 0.46, h: 0.42, depth: gx + gy });
    ctx.add(gx, gy, 1.76, zone, body, { w: 0.36, h: 0.85, depth: gx + gy });
    ctx.add(gx, gy, 2.61, zone, body, { w: 0.36, h: 0.85, depth: gx + gy });
    ctx.add(gx, gy, 3.46, zone, body, {
      w: 0.36, h: 0.6, depth: gx + gy,
      after: function (px, py, w, h) {
        return '<circle cx="' + f1(px) + '" cy="' + f1(py + h * 0.45) + '" r="3.4" fill="#7FD9FF" stroke="#2F86B8" stroke-width="0.9"/>';
      }
    });
    ctx.add(gx, gy, 4.06, zone, red, { w: 0.3, h: 0.48, depth: gx + gy });
    ctx.add(gx, gy, 4.54, zone, red, { w: 0.14, h: 0.36, depth: gx + gy });
  }

  function craterHill(ctx, zone) {
    var rock = ["#B9A7E8", "#9A86CF", "#8270B8"];
    ctx.add(3.0, 0.35, 1, zone, rock, { w: 1.25, h: 0.8, depth: 3.5, keyX: 3 });
    ctx.add(3.0, 0.35, 1.8, zone, ["#CDBEFA", rock[1], rock[2]], { w: 0.98, h: 0.8, depth: 3.5, keyX: 3 });
    ctx.add(2.86, 0.22, 2.6, zone, rock, { w: 0.34, h: 0.5, depth: 3.45, keyX: 2.86 });
    ctx.add(3.26, 0.22, 2.6, zone, rock, { w: 0.34, h: 0.5, depth: 3.62, keyX: 3.26 });
    ctx.add(2.86, 0.62, 2.6, zone, rock, { w: 0.34, h: 0.5, depth: 3.62, keyX: 2.86 });
    ctx.add(3.26, 0.62, 2.6, zone, rock, { w: 0.34, h: 0.5, depth: 3.78, keyX: 3.26 });
    var p = ctx.pos(3.06, 0.42, 3.05);
    ctx.addRaw(3.7, 3.0, 3.06, zone, '<ellipse cx="' + f1(p[0]) + '" cy="' + f1(p[1]) + '" rx="9" ry="5" fill="#8FF2FF" opacity="0.85" stroke="#3FB5CE" stroke-width="1"/>');
  }

  function ufo(ctx, gx, gy, zone) {
    var p = ctx.pos(gx, gy, 2.2);
    var x = p[0], y = p[1] - 24;
    var svg = '<ellipse cx="' + f1(x) + '" cy="' + f1(y + 20) + '" rx="10" ry="14" fill="#B8FFD9" opacity="0.28"/>' +
      '<polygon points="' + f1(x) + ',' + f1(y + 16) + ' ' + f1(x - 7) + ',' + f1(y + 6) + ' ' + f1(x + 7) + ',' + f1(y + 6) + '" fill="#B8FFD9" opacity="0.35"/>' +
      '<ellipse cx="' + f1(x) + '" cy="' + f1(y + 5) + '" rx="17" ry="6.5" fill="#9AA6D8" stroke="#4F5A96" stroke-width="1.1"/>' +
      '<ellipse cx="' + f1(x) + '" cy="' + f1(y + 2.4) + '" rx="10" ry="6.2" fill="#9FF0FF" stroke="#2F86B8" stroke-width="1"/>' +
      '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="2.6" fill="#3BD6C0"/>' +
      '<circle cx="' + f1(x - 9) + '" cy="' + f1(y + 5.5) + '" r="1.4" fill="#FFE066"/>' +
      '<circle cx="' + f1(x + 9) + '" cy="' + f1(y + 5.5) + '" r="1.4" fill="#FF8FD9"/>';
    ctx.addRaw(gx + gy, 2.2, gx, zone, svg, 1);
  }

  function lollipop(ctx, gx, gy, zone, col) {
    var c = col || ["#FF8FC7", "#F26CAE", "#D94E93"];
    var stick = ["#FFFFFF", "#EFE8DC", "#DDD4C5"];
    ctx.add(gx, gy, 1.02, zone, stick, { w: 0.14, h: 1.2, sw: 0.8 });
    var p = ctx.pos(gx, gy, 2.35);
    ctx.addRaw(gx + gy, 2.35, gx, zone,
      '<circle cx="' + f1(p[0]) + '" cy="' + f1(p[1] - 3) + '" r="8.5" fill="' + c[0] + '" stroke="' + c[2] + '" stroke-width="1.1"/>' +
      '<path d="M ' + f1(p[0]) + ' ' + f1(p[1] - 3) + ' m -4 0 a 4 4 0 1 1 8 0 a 2.6 2.6 0 1 1 -5.2 0" fill="none" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round"/>');
  }

  function gumdrop(ctx, gx, gy, zone, col) {
    var c = col || ["#FFE066", "#F7C531", "#E0A91B"];
    ctx.add(gx, gy, 1.02, zone, c, { w: 0.3, h: 0.42, sw: 0.8 });
  }

  function chocoFall(ctx, zone, W) {
    var rock = ["#C58A5A", "#A66C42", "#8A5632"];
    ctx.add(3.0, 0.35, 1, zone, rock);
    ctx.add(3.0, 0.35, 2, zone, ["#F3C9E4", rock[1], rock[2]], { w: 0.95, h: 0.75, depth: 4.02, keyX: 3 });
    ctx.add(3.0, 0.35, 2.75, zone, ["#FFF4FB", rock[1], rock[2]], { w: 0.62, h: 0.5, depth: 4.02, keyX: 3 });
    ctx.add(3.52, 0.86, 1, zone, [W.fallTop, W.fallL, W.fallR]);
    ctx.add(3.36, 0.98, 2.05, zone, ["#B57A50", "#93603A", "#7A4C2C"], { w: 0.6, h: 1.15 });
    var p = ctx.pos(3.4, 1.0, 1.0);
    ctx.addRaw(4.6, 1.0, 3.4, zone, '<ellipse cx="' + f1(p[0]) + '" cy="' + f1(p[1] + 8) + '" rx="13" ry="6" fill="#B57A50" stroke="#7A4C2C" stroke-width="1"/>');
  }

  function gummyBear(ctx, gx, gy, zone) {
    var p = ctx.pos(gx, gy, 2.05);
    var x = p[0], y = p[1];
    var c1 = "#FF8A5C", c2 = "#E2663C", c3 = "#C64F2A";
    var svg = isoCube(x, y, 8.4, 6.6, c1, c2, c3, "#8A3A1E", 0.9) +
      isoCube(x, y - 6.4, 6.4, 5.6, c1, c2, c3, "#8A3A1E", 0.9) +
      '<circle cx="' + f1(x - 4.4) + '" cy="' + f1(y - 11.2) + '" r="2.2" fill="' + c1 + '" stroke="#8A3A1E" stroke-width="0.9"/>' +
      '<circle cx="' + f1(x + 4.4) + '" cy="' + f1(y - 11.2) + '" r="2.2" fill="' + c1 + '" stroke="#8A3A1E" stroke-width="0.9"/>' +
      '<circle cx="' + f1(x - 1.8) + '" cy="' + f1(y - 7.4) + '" r="0.95" fill="#3C2318"/>' +
      '<circle cx="' + f1(x + 2.2) + '" cy="' + f1(y - 7.4) + '" r="0.95" fill="#3C2318"/>' +
      '<circle cx="' + f1(x + 0.2) + '" cy="' + f1(y - 4.6) + '" r="1.7" fill="#FFE0B8" stroke="#C64F2A" stroke-width="0.7"/>' +
      '<circle cx="' + f1(x - 3.2) + '" cy="' + f1(y + 2.4) + '" r="2.1" fill="#FFFFFF" opacity="0.35"/>';
    ctx.addRaw(gx + gy, 2.05, gx, zone, svg);
  }

  function shellPalace(ctx, zone) {
    house(ctx, 4, {
      depth: 4.05,
      wall: ["#FFE1EE", "#F5BFD6", "#E5A2C0"],
      trim: ["#FFD0E3", "#EFAFCA", "#DC93B3"],
      roof: ["#FF9FB8", "#EC7896", "#D65E7E"],
      roofW: 1.25, roofH: 0.82,
      door: { s1: 0.26, s2: 0.7, v1: 0.36, v2: 1.0, fill: "#8C4E7A", stroke: "#5D3050", knobCol: "#FFF2A8" },
      window: { s1: 0.22, s2: 0.74, v1: 0.24, v2: 0.6, fill: "#9FF3FF", glow: "#8FF2FF", stroke: "#3E8FA6" },
      top: ["#FFFFFF", "#FFE9F2", "#F3C6DA"],
      topAfter: function (px, py) {
        return '<circle cx="' + f1(px) + '" cy="' + f1(py - 4) + '" r="5.2" fill="#FFFDF4" stroke="#C9A9B8" stroke-width="1"/>' +
          '<circle cx="' + f1(px - 1.6) + '" cy="' + f1(py - 5.6) + '" r="1.5" fill="#FFFFFF"/>';
      }
    });
  }

  function reefArch(ctx, zone) {
    var rock = ["#5C7FC9", "#43629F", "#344E82"];
    var top = ["#8FE0D6", "#5DBFB4", "#469F94"];
    ctx.add(2.7, 0.3, 1, zone, rock, { w: 0.6, h: 0.95, depth: 3.3, keyX: 2.7 });
    ctx.add(3.45, 0.3, 1, zone, rock, { w: 0.6, h: 0.95, depth: 3.8, keyX: 3.45 });
    ctx.add(3.05, 0.3, 1.95, zone, top, { w: 0.95, h: 0.5, depth: 3.55, keyX: 3.05 });
    ctx.add(2.75, 0.3, 2.45, zone, rock, { w: 0.3, h: 0.42, depth: 3.3, keyX: 2.75 });
    ctx.add(3.38, 0.3, 2.45, zone, rock, { w: 0.3, h: 0.42, depth: 3.75, keyX: 3.38 });
    var p = ctx.pos(3.05, 0.5, 2.7);
    ctx.addRaw(3.62, 2.7, 3.05, zone,
      '<circle cx="' + f1(p[0]) + '" cy="' + f1(p[1] - 4) + '" r="4.4" fill="#FFFDF4" stroke="#B8A9D6" stroke-width="1"/>' +
      '<circle cx="' + f1(p[0] - 1.4) + '" cy="' + f1(p[1] - 5.4) + '" r="1.3" fill="#FFFFFF"/>');
  }

  function octopus(ctx, gx, gy, zone) {
    var p = ctx.pos(gx, gy, 2.05);
    var x = p[0], y = p[1];
    var c1 = "#FF9AD5", c2 = "#E878B8", c3 = "#CC5D9B";
    var svg = '<ellipse cx="' + f1(x) + '" cy="' + f1(y - 10) + '" rx="11" ry="9.5" fill="' + c1 + '" stroke="#9A3E7A" stroke-width="1.1"/>' +
      '<ellipse cx="' + f1(x) + '" cy="' + f1(y + 1) + '" rx="12.5" ry="6" fill="' + c2 + '" stroke="#9A3E7A" stroke-width="1.1"/>' +
      '<circle cx="' + f1(x - 4) + '" cy="' + f1(y - 10.5) + '" r="2.2" fill="#FFFFFF"/><circle cx="' + f1(x - 3.4) + '" cy="' + f1(y - 10) + '" r="1.2" fill="#2E1B2A"/>' +
      '<circle cx="' + f1(x + 4) + '" cy="' + f1(y - 10.5) + '" r="2.2" fill="#FFFFFF"/><circle cx="' + f1(x + 4.6) + '" cy="' + f1(y - 10) + '" r="1.2" fill="#2E1B2A"/>' +
      '<path d="M ' + f1(x - 10) + ' ' + f1(y + 3) + ' q -4 7 -1 12 M ' + f1(x - 5) + ' ' + f1(y + 5) + ' q -2 7 1 11 M ' + f1(x) + ' ' + f1(y + 6) + ' v 10 M ' + f1(x + 5) + ' ' + f1(y + 5) + ' q 2 7 -1 11 M ' + f1(x + 10) + ' ' + f1(y + 3) + ' q 4 7 1 12" fill="none" stroke="' + c3 + '" stroke-width="2.6" stroke-linecap="round"/>' +
      '<circle cx="' + f1(x - 6) + '" cy="' + f1(y - 14) + '" r="1.6" fill="#FFFFFF" opacity="0.5"/>';
    ctx.addRaw(gx + gy, 2.05, gx, zone, svg);
  }

  function nestRock(ctx, zone) {
    var rock = ["#9AA3A8", "#7C868C", "#646E74"];
    ctx.add(2.0, 2.05, 2, zone, rock, { w: 0.95, h: 1.15, depth: 4.05, keyX: 2 });
    ctx.add(2.0, 2.05, 3.15, zone, ["#B7C0C4", rock[1], rock[2]], { w: 0.72, h: 0.7, depth: 4.05, keyX: 2 });
    ctx.add(1.5, 2.82, 1.02, zone, ["#C9A25E", "#A98343", "#8C6A33"], {
      w: 0.72, h: 0.44, depth: 4.35, keyX: 1.5,
      after: function (px, py) {
        var eggs = "";
        [[-5, 1], [0, -2], [5, 1]].forEach(function (o) {
          eggs += '<ellipse cx="' + f1(px + o[0]) + '" cy="' + f1(py - 5 + o[1]) + '" rx="3.6" ry="4.6" fill="#FFF7E8" stroke="#B98E5E" stroke-width="0.9"/>' +
            '<circle cx="' + f1(px + o[0] - 1.2) + '" cy="' + f1(py - 5.5 + o[1]) + '" r="0.8" fill="#8FD0C0"/>' +
            '<circle cx="' + f1(px + o[0] + 1.3) + '" cy="' + f1(py - 3.6 + o[1]) + '" r="0.7" fill="#F2B84B"/>';
        });
        return eggs;
      }
    });
  }

  function volcano(ctx, zone, W) {
    var rock = ["#8A6A55", "#6C5142", "#564034"];
    ctx.add(3.0, 0.35, 1, zone, rock, { w: 1.35, h: 0.95, depth: 3.5, keyX: 3 });
    ctx.add(3.0, 0.35, 1.95, zone, ["#9C7860", rock[1], rock[2]], { w: 1.0, h: 0.85, depth: 3.5, keyX: 3 });
    ctx.add(3.0, 0.35, 2.8, zone, ["#B08A70", rock[1], rock[2]], { w: 0.68, h: 0.7, depth: 3.5, keyX: 3 });
    ctx.add(3.0, 0.35, 3.5, zone, ["#FF8A3D", "#E8641F", "#C84C12"], { w: 0.44, h: 0.4, depth: 3.5, keyX: 3 });
    ctx.add(3.55, 0.95, 1, zone, [W.fallTop, W.fallL, W.fallR]);
    ctx.add(3.4, 1.08, 2.05, zone, ["#FFB24A", "#FF7A2F", "#E85B18"], { w: 0.55, h: 1.05 });
    ctx.add(3.24, 1.12, 1.6, zone, ["#FFD36B", "#FF9A3D", "#EA6A20"], { w: 0.3, h: 0.85, depth: 4.5 });
    var p = ctx.pos(3.0, 0.35, 4.1);
    ctx.addRaw(3.6, 4.2, 3.0, zone,
      '<circle cx="' + f1(p[0] - 4) + '" cy="' + f1(p[1] - 6) + '" r="5.5" fill="#FFFFFF" opacity="0.75"/>' +
      '<circle cx="' + f1(p[0] + 5) + '" cy="' + f1(p[1] - 13) + '" r="6.5" fill="#FFFFFF" opacity="0.65"/>' +
      '<circle cx="' + f1(p[0] - 2) + '" cy="' + f1(p[1] - 22) + '" r="7.5" fill="#FFFFFF" opacity="0.55"/>');
  }

  function dino(ctx, gx, gy, zone) {
    var p = ctx.pos(gx, gy, 2.05);
    var x = p[0], y = p[1];
    var g1 = "#7ED96B", g2 = "#5CBF4E", g3 = "#46A23C";
    var svg = isoCube(x, y, 9, 6.4, g1, g2, g3, "#2F6E2A", 0.9) +
      isoCube(x - 1, y - 6, 3.2, 3.8, g1, g2, g3, "#2F6E2A", 0.85) +
      isoCube(x - 1.6, y - 10, 3, 3.2, g1, g2, g3, "#2F6E2A", 0.85) +
      isoCube(x + 2.6, y - 12.4, 5.6, 5.2, g1, g2, g3, "#2F6E2A", 0.9) +
      '<polygon points="' + f1(x + 8) + ',' + f1(y + 2) + ' ' + f1(x + 15) + ',' + f1(y + 6) + ' ' + f1(x + 8) + ',' + f1(y + 7) + '" fill="' + g2 + '" stroke="#2F6E2A" stroke-width="0.9"/>' +
      '<polygon points="' + f1(x - 2) + ',' + f1(y - 2.5) + ' ' + f1(x + 0.5) + ',' + f1(y - 7) + ' ' + f1(x + 3) + ',' + f1(y - 2.5) + '" fill="#FFE066" stroke="#D4A61C" stroke-width="0.7"/>' +
      '<polygon points="' + f1(x + 2) + ',' + f1(y - 3.4) + ' ' + f1(x + 4.5) + ',' + f1(y - 8) + ' ' + f1(x + 7) + ',' + f1(y - 3.4) + '" fill="#FFE066" stroke="#D4A61C" stroke-width="0.7"/>' +
      '<circle cx="' + f1(x + 5.4) + '" cy="' + f1(y - 11.2) + '" r="1.15" fill="#22331F"/>' +
      '<circle cx="' + f1(x + 5.8) + '" cy="' + f1(y - 11.5) + '" r="0.4" fill="#FFFFFF"/>' +
      '<path d="M ' + f1(x + 7.6) + ' ' + f1(y - 8.6) + ' q 1.5 0.8 0.2 1.8" fill="none" stroke="#2F6E2A" stroke-width="0.8" stroke-linecap="round"/>';
    ctx.addRaw(gx + gy, 2.05, gx, zone, svg);
  }

  function castle(ctx, zone) {
    var wall = ["#FFFFFF", "#E3EEFA", "#C8DCF2"];
    var roof = ["#FF8FA8", "#E96A88", "#D25174"];
    var gold = ["#FFE082", "#F4C13C", "#D9A322"];
    ctx.add(1.55, 2.2, 2, zone, wall, { w: 0.55, h: 1.5, depth: 3.6, keyX: 1.55 });
    ctx.add(1.55, 2.2, 3.5, zone, roof, { w: 0.58, h: 0.55, depth: 3.6, keyX: 1.55 });
    ctx.add(2.45, 2.2, 2, zone, wall, { w: 0.55, h: 1.5, depth: 4.4, keyX: 2.45 });
    ctx.add(2.45, 2.2, 3.5, zone, roof, { w: 0.58, h: 0.55, depth: 4.4, keyX: 2.45 });
    house(ctx, 4, {
      gx: 2.0, gy: 2.0, depth: 4.05,
      wall: wall, trim: gold, roof: roof, roofW: 1.05, roofH: 0.95,
      door: { s1: 0.32, s2: 0.68, v1: 0.42, v2: 1.0, fill: "#8C6FD6", stroke: "#5A43A0", knobCol: "#FFE066" },
      window: { s1: 0.28, s2: 0.72, v1: 0.22, v2: 0.56, fill: "#FFE782", glow: "#FFD54A", stroke: "#8B6B2E" },
      top: gold, topW: 0.3, topH: 0.55,
      topAfter: function (px, py) {
        return '<line x1="' + f1(px) + '" y1="' + f1(py - 8) + '" x2="' + f1(px) + '" y2="' + f1(py - 2) + '" stroke="#8B6B2E" stroke-width="1.4"/>' +
          '<polygon points="' + f1(px) + ',' + f1(py - 14) + ' ' + f1(px + 7) + ',' + f1(py - 11) + ' ' + f1(px) + ',' + f1(py - 8) + '" fill="#FF6B8A"/>';
      }
    });
  }

  function rainbowTower(ctx, zone) {
    var cols = [
      ["#FF8A8A", "#E85C5C", "#CC4444"],
      ["#FFE66B", "#E8C63A", "#CEA922"],
      ["#7FD0FF", "#4FAEE6", "#3B95CB"],
      ["#C3A6FF", "#9E7CE8", "#8763CE"]
    ];
    [[2.45, 0.5], [2.95, 0.38], [3.45, 0.5]].forEach(function (pt, ci) {
      var hgt = ci + 1;
      for (var k = 0; k < hgt; k++) {
        var c = cols[(k + ci) % cols.length];
        ctx.add(pt[0], pt[1], 1.02 + k * 0.62, zone, c, { w: 0.62, h: 0.55, depth: 3.3 + ci * 0.25, keyX: pt[0] });
      }
    });
    var p = ctx.pos(2.95, 0.38, 5.1);
    ctx.addRaw(3.6, 5.0, 2.95, zone, '<circle cx="' + f1(p[0]) + '" cy="' + f1(p[1]) + '" r="6.5" fill="#FFE066" stroke="#E0A800" stroke-width="1.1"/>');
  }

  function cloudUnicorn(ctx, gx, gy, zone) {
    var p = ctx.pos(gx, gy, 2.05);
    var x = p[0], y = p[1];
    var w1 = "#FFFFFF", w2 = "#D6E9FC", w3 = "#B4D1EF";
    var svg = isoCube(x, y, 10, 7, w1, w2, w3, "#5F86B8", 1) +
      isoCube(x + 3, y - 6.8, 6.2, 6, w1, w2, w3, "#5F86B8", 1) +
      '<polygon points="' + f1(x + 5.6) + ',' + f1(y - 12.4) + ' ' + f1(x + 8.2) + ',' + f1(y - 20.6) + ' ' + f1(x + 3.2) + ',' + f1(y - 13.8) + '" fill="#FFD23F" stroke="#C98A12" stroke-width="0.9"/>' +
      '<polygon points="' + f1(x + 1.4) + ',' + f1(y - 13) + ' ' + f1(x + 0.2) + ',' + f1(y - 18) + ' ' + f1(x + 3.8) + ',' + f1(y - 13.8) + '" fill="#FFC2DE" stroke="#E08AB4" stroke-width="0.8"/>' +
      '<circle cx="' + f1(x + 4.8) + '" cy="' + f1(y - 8.6) + '" r="1.15" fill="#37455A"/>' +
      '<circle cx="' + f1(x + 8.2) + '" cy="' + f1(y - 8.8) + '" r="1.15" fill="#37455A"/>' +
      '<circle cx="' + f1(x + 5.6) + '" cy="' + f1(y - 6.2) + '" r="1.8" fill="#FFB7CF"/>' +
      '<path d="M ' + f1(x + 1.2) + ' ' + f1(y - 13.8) + ' q -4.5 2 -5.5 6.5 M ' + f1(x + 0.4) + ' ' + f1(y - 12) + ' q -4.5 1 -6.5 4.5" fill="none" stroke="#9E7CE8" stroke-width="2.6" stroke-linecap="round"/>' +
      '<circle cx="' + f1(x - 6.6) + '" cy="' + f1(y + 4.6) + '" r="3.6" fill="#FFFFFF" stroke="#7FA3CC" stroke-width="0.9"/>' +
      '<circle cx="' + f1(x + 7) + '" cy="' + f1(y + 5.6) + '" r="3.2" fill="#FFFFFF" stroke="#7FA3CC" stroke-width="0.9"/>';
    ctx.addRaw(gx + gy, 2.05, gx, zone, svg);
  }

  /* ───────────────────────── 하늘 장식 ───────────────────────── */
  function star4(cx, cy, sz) {
    var s = sz || 6.5;
    return '<path d="M' + cx + " " + (cy - s) + " l" + (s * 0.42) + " " + (s * 0.58) + " " + (s * 0.58) + " " + (s * 0.42) +
      " -" + (s * 0.58) + " " + (s * 0.42) + " -" + (s * 0.42) + " " + (s * 0.58) + " -" + (s * 0.42) + " -" + (s * 0.58) +
      " -" + (s * 0.58) + " -" + (s * 0.42) + " " + (s * 0.58) + " -" + (s * 0.42) + "z\"/>";
  }
  function diamond(cx, cy, r) {
    r = r || 6;
    return '<polygon points="' + cx + "," + (cy - r) + " " + (cx + r * 0.78) + "," + cy + " " + cx + "," + (cy + r) + " " + (cx - r * 0.78) + "," + cy + '"/>';
  }
  function petal(cx, cy) {
    return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="5" ry="3.2" transform="rotate(-28 ' + cx + " " + cy + ')"/>';
  }
  function snowflakes() {
    function flake(cx, cy, s) {
      var g = '<g transform="translate(' + cx + "," + cy + ')" stroke="#8FC7E8" stroke-width="1.6" stroke-linecap="round">';
      for (var i = 0; i < 3; i++) {
        var a = (i * 60) * Math.PI / 180;
        g += '<line x1="' + f1(-s * Math.cos(a)) + '" y1="' + f1(-s * Math.sin(a)) + '" x2="' + f1(s * Math.cos(a)) + '" y2="' + f1(s * Math.sin(a)) + '"/>';
      }
      g += "</g>";
      return g;
    }
    return flake(168, 40, 6) + flake(246, 56, 5) + flake(92, 44, 4.6) + flake(286, 96, 4);
  }

  function skySvg(id, stage) {
    if (stage < 6) {
      return '<rect x="38" y="28" width="32" height="32" rx="4" fill="none" stroke="#CCC6BD" stroke-width="1.8" stroke-dasharray="4 4"/>' +
        '<rect x="230" y="34" width="54" height="14" rx="2" fill="#EFECE7" stroke="#CBC5BC" stroke-width="1.5"/>' +
        '<rect x="242" y="24" width="30" height="12" rx="2" fill="#EFECE7" stroke="#CBC5BC" stroke-width="1.5"/>';
    }
    switch (id) {
      case "forest":
        return '<rect x="38" y="28" width="32" height="32" rx="4" fill="#FFE05C" stroke="#E0B422" stroke-width="2"/>' +
          '<rect x="230" y="34" width="54" height="14" rx="2" fill="#FFFFFF" stroke="#B7DCEB" stroke-width="1.5"/>' +
          '<rect x="242" y="24" width="30" height="12" rx="2" fill="#FFFFFF" stroke="#B7DCEB" stroke-width="1.5"/>' +
          '<g fill="#5EDDF0" stroke="#2D96AA" stroke-width="1">' + diamond(94, 62, 7) + diamond(280, 102, 4.5) + '</g>' +
          '<g fill="#FFD447">' + star4(168, 38) + star4(62, 110) + '</g>';
      case "snow":
        return '<g fill="none" stroke-linecap="round">' +
            '<path d="M40 74 Q 110 24 190 66 T 300 56" stroke="#9BE7C4" stroke-width="7" opacity="0.55"/>' +
            '<path d="M30 98 Q 120 40 210 86 T 304 84" stroke="#C3B4FF" stroke-width="6" opacity="0.5"/>' +
            '<path d="M52 118 Q 140 68 220 104 T 300 104" stroke="#FFC2E2" stroke-width="5" opacity="0.5"/>' +
          '</g>' +
          '<circle cx="54" cy="46" r="15" fill="#FFF3C4" stroke="#F1D77A" stroke-width="2"/>' + snowflakes();
      case "desert":
        return '<circle cx="54" cy="48" r="18" fill="#FFD34D" stroke="#E0A800" stroke-width="2.5"/>' +
          '<g stroke="#E0A800" stroke-width="2.5" stroke-linecap="round">' +
            '<line x1="54" y1="16" x2="54" y2="24"/><line x1="54" y1="72" x2="54" y2="80"/>' +
            '<line x1="22" y1="48" x2="30" y2="48"/><line x1="78" y1="48" x2="86" y2="48"/>' +
            '<line x1="31" y1="25" x2="37" y2="31"/><line x1="71" y1="65" x2="77" y2="71"/>' +
            '<line x1="31" y1="71" x2="37" y2="65"/><line x1="71" y1="31" x2="77" y2="25"/>' +
          '</g><g fill="#FFD447">' + star4(250, 40) + star4(286, 70) + '</g>';
      case "ocean":
        return '<g fill="none" stroke-width="5" opacity="0.85">' +
            '<path d="M30 112 A 95 95 0 0 1 220 112" stroke="#FF8A8A"/>' +
            '<path d="M42 112 A 83 83 0 0 1 208 112" stroke="#FFB86B"/>' +
            '<path d="M54 112 A 71 71 0 0 1 196 112" stroke="#FFE66B"/>' +
            '<path d="M66 112 A 59 59 0 0 1 184 112" stroke="#8EE6A8"/>' +
            '<path d="M78 112 A 47 47 0 0 1 172 112" stroke="#7FD0FF"/>' +
          '</g>' +
          '<g fill="#5EDDF0" stroke="#2D96AA" stroke-width="1">' + diamond(250, 44) + diamond(282, 70, 5) + diamond(230, 78, 4.5) + '</g>' +
          '<g fill="#FFD447">' + star4(150, 30) + star4(70, 40) + '</g>';
      case "cherry":
        return '<circle cx="52" cy="46" r="16" fill="#FFD9E4" stroke="#F2AFC4" stroke-width="2"/>' +
          '<rect x="232" y="32" width="54" height="13" rx="4" fill="#FFFFFF" stroke="#F3C7D6" stroke-width="1.5"/>' +
          '<rect x="246" y="22" width="30" height="11" rx="4" fill="#FFFFFF" stroke="#F3C7D6" stroke-width="1.5"/>' +
          '<g fill="#FFB7CF" stroke="#EE8FAF" stroke-width="0.8">' + petal(150, 44) + petal(186, 66) + petal(96, 84) + petal(270, 92) + petal(60, 108) + '</g>' +
          '<g fill="#FFD447">' + star4(210, 30) + '</g>';
      case "space":
        return '<g fill="#FFFFFF">' + star4(60, 44, 7) + star4(168, 34, 5) + star4(250, 60, 8) + star4(292, 110, 4.5) + star4(110, 92, 4) + '</g>' +
          '<g fill="#FFFFFF" opacity="0.7"><circle cx="40" cy="96" r="1.8"/><circle cx="86" cy="58" r="1.5"/><circle cx="140" cy="70" r="1.6"/><circle cx="212" cy="40" r="1.6"/><circle cx="262" cy="102" r="1.6"/><circle cx="300" cy="44" r="1.5"/><circle cx="122" cy="112" r="1.4"/></g>' +
          '<g transform="rotate(-18 248 58)"><ellipse cx="248" cy="58" rx="30" ry="8" fill="none" stroke="#FFB86B" stroke-width="4" opacity="0.9"/></g>' +
          '<circle cx="248" cy="58" r="16" fill="#B7A6F7" stroke="#7E6BD6" stroke-width="2"/>' +
          '<circle cx="242" cy="52" r="4" fill="#D9CFFB" opacity="0.85"/><circle cx="255" cy="63" r="2.6" fill="#D9CFFB" opacity="0.7"/>' +
          '<circle cx="58" cy="52" r="12" fill="#FFE9A8" stroke="#E8C24F" stroke-width="2"/>' +
          '<circle cx="53" cy="48" r="2.4" fill="#E8C24F" opacity="0.5"/><circle cx="63" cy="56" r="3" fill="#E8C24F" opacity="0.4"/>';
      case "candy":
        return '<circle cx="52" cy="48" r="15" fill="#FFD9EC" stroke="#F4A8D0" stroke-width="2"/>' +
          '<g fill="#FFFFFF" stroke="#F2BBD9" stroke-width="1.5"><ellipse cx="262" cy="42" rx="26" ry="11"/><ellipse cx="246" cy="34" rx="15" ry="10"/><ellipse cx="278" cy="33" rx="16" ry="10"/></g>' +
          '<circle cx="90" cy="86" r="4" fill="#FFE066"/><circle cx="128" cy="54" r="3.4" fill="#8EE6A8"/><circle cx="286" cy="92" r="4" fill="#7FD0FF"/><circle cx="206" cy="30" r="3.4" fill="#FF8FC7"/>' +
          '<g fill="#FFD447">' + star4(168, 36) + star4(60, 104, 4.5) + '</g>';
      case "coral":
        return '<g fill="#B8F4FF" opacity="0.16"><polygon points="60,0 110,0 180,130 130,130"/><polygon points="170,0 200,0 260,130 230,130"/></g>' +
          '<g fill="none" stroke="#8FF2FF" stroke-width="1.6" opacity="0.8"><circle cx="66" cy="72" r="5"/><circle cx="86" cy="46" r="3.4"/><circle cx="252" cy="60" r="6"/><circle cx="274" cy="84" r="3.6"/><circle cx="42" cy="104" r="3"/><circle cx="236" cy="34" r="2.6"/></g>' +
          '<g fill="#FFE066" stroke="#E0A800" stroke-width="1"><polygon points="188,44 202,50 188,56"/><polygon points="150,96 162,101 150,106"/></g>' +
          '<g fill="#FF9AD5"><polygon points="204,44 214,50 204,56"/><polygon points="164,96 172,101 164,106"/></g>';
      case "dino":
        return '<circle cx="54" cy="48" r="17" fill="#FFB86B" stroke="#E08A2E" stroke-width="2.5"/>' +
          '<g fill="#FFFFFF" stroke="#E1B594" stroke-width="1.5"><ellipse cx="250" cy="40" rx="24" ry="10"/><ellipse cx="236" cy="33" rx="13" ry="9"/><ellipse cx="266" cy="32" rx="14" ry="9"/></g>' +
          '<g fill="none" stroke="#7A5A48" stroke-width="2" stroke-linecap="round"><path d="M 150 46 q 6 -6 12 0 q 6 -6 12 0"/><path d="M 216 70 q 5 -5 10 0 q 5 -5 10 0"/></g>' +
          '<g fill="#FFD447">' + star4(96, 86, 4.5) + '</g>';
      case "sky":
        return '<g fill="none" stroke-width="5" opacity="0.85"><path d="M 20 116 A 110 110 0 0 1 240 116" stroke="#FF8A8A"/><path d="M 34 116 A 96 96 0 0 1 226 116" stroke="#FFB86B"/><path d="M 48 116 A 82 82 0 0 1 212 116" stroke="#FFE66B"/><path d="M 62 116 A 68 68 0 0 1 198 116" stroke="#8EE6A8"/><path d="M 76 116 A 54 54 0 0 1 184 116" stroke="#7FD0FF"/></g>' +
          '<g fill="#FFFFFF" stroke="#BFDCF5" stroke-width="1.5"><ellipse cx="262" cy="46" rx="24" ry="10"/><ellipse cx="248" cy="38" rx="14" ry="9"/><ellipse cx="278" cy="37" rx="15" ry="9"/></g>' +
          '<g fill="#FFFFFF" stroke="#BFDCF5" stroke-width="1.3"><ellipse cx="70" cy="34" rx="16" ry="7"/><ellipse cx="82" cy="28" rx="10" ry="6"/></g>' +
          '<g fill="#FFD447">' + star4(170, 34) + star4(286, 96, 4.5) + '</g>';
    }
    return "";
  }

  /* ───────────────────────── 섬별 풍경 ───────────────────────── */
  var DEFS = {
    forest: {
      id: "forest", name: "초록 숲 섬", emoji: "🌳",
      tagline: "바다와 모래에서 시작해 통나무집 · 폭포 · 다이아까지!",
      zones: ["바다·모래", "잔디·흙", "나무·꽃", "통나무집", "바위·폭포", "네모 해·양·다이아"],
      sky: "#DEF3FC", border: "#B8E1F2",
      W: {
        water: "#69C4F0", waterL: "#4A9EC7", waterR: "#3D8BB2",
        dirt: "#A67B52", dirtL: "#8A623F", dirtR: "#735032",
        top: "#7AC957", topL: "#9C714A", topR: "#825C3B",
        sand: "#F3DC9E", sandL: "#DEC27C", sandR: "#C9AC67",
        cliffTop: "#7AC957", fallTop: "#6FCBF5", fallL: "#4FA6CF", fallR: "#3E8EB5"
      },
      build: function (ctx, stage, W) {
        // 3구역: 참나무 + 꽃
        oakTree(ctx, 0.55, 1.65, 3);
        flower(ctx, 1.32, 3.2, 3, "#F26464", "#B93F3F");
        flower(ctx, 1.86, 3.56, 3, "#F7D34A", "#B3921B");
        // 4구역: 통나무집 (앞쪽 중앙, 문·노란 창문이 바위·나무에 가리지 않게)
        house(ctx, 4, {
          depth: 4.05,
          wall: ["#D8AC7B", "#BF8F5D", "#A17545"],
          trim: ["#C79562", "#A97B4C", "#8E653B"],
          roof: ["#E07962", "#C65F4A", "#A84B39"],
          door: { s1: 0.24, s2: 0.7, v1: 0.32, v2: 1.0, fill: "#7A4E2D", stroke: "#4E331E" },
          window: { s1: 0.24, s2: 0.74, v1: 0.26, v2: 0.62, fill: "#FFE782", glow: "#FFD54A", stroke: "#6B4A2E" }
        });
        // 5구역: 바위 절벽 + 폭포 + 연못
        cliff(ctx, 5, W);
        ctx.add(4.02, 2.02, 1, 5, [W.water, W.waterL, W.waterR], { depth: 6.1, keyX: 4.02 });
        // 6구역: 블록 양 + 다이아 반짝이
        sheep(ctx, 3.48, 3.48, 6);
        var sp = ctx.pos(4.18, 3.18, 2.1);
        ctx.addRaw(7.36, 2.1, 4.18, 6,
          '<g fill="#5EDDF0" stroke="#2D96AA" stroke-width="1">' + diamond(sp[0], sp[1], 6.5) + '</g>');
      }
    },
    snow: {
      id: "snow", name: "눈꽃 섬", emoji: "❄️",
      tagline: "얼음 바다를 지나 오로라가 빛나는 눈의 섬!",
      zones: ["얼음 바다·눈", "서리 언덕", "가문비나무", "아늑한 오두막", "얼음 봉우리", "오로라·눈사람·북극곰"],
      sky: "#EAF6FF", border: "#C3E2F5",
      W: {
        water: "#9FDCF5", waterL: "#7CBFE0", waterR: "#68A9CB",
        dirt: "#8E9FB4", dirtL: "#74859A", dirtR: "#617284",
        top: "#F4FAFF", topL: "#9DB8D4", topR: "#86A2BF",
        sand: "#DFF0FB", sandL: "#BCD8EC", sandR: "#A6C6DC",
        cliffTop: "#F4FAFF", fallTop: "#E8FAFF", fallL: "#B4E2F7", fallR: "#93CBE8"
      },
      build: function (ctx, stage, W) {
        // 3구역: 가문비나무 + 얼음 꽃
        spruce(ctx, 0.55, 1.65, 3);
        flower(ctx, 1.32, 3.2, 3, "#BFE9FF", "#86C2E2");
        flower(ctx, 1.86, 3.56, 3, "#FFFFFF", "#A9CDE4");
        // 4구역: 통나무 오두막 (눈 얹은 지붕 + 노란 창문)
        house(ctx, 4, {
          depth: 4.05,
          wall: ["#A6764C", "#8A5E3A", "#734B2C"],
          trim: ["#95673F", "#7B5331", "#643F22"],
          roof: ["#FFFFFF", "#D9E9F6", "#BDD5E9"],
          roofH: 0.9,
          door: { s1: 0.24, s2: 0.7, v1: 0.32, v2: 1.0, fill: "#4E3320", stroke: "#2E1B0E", knobCol: "#FFE066" },
          window: { s1: 0.24, s2: 0.74, v1: 0.26, v2: 0.62, fill: "#FFE782", glow: "#FFD54A", stroke: "#5B4630" }
        });
        // 5구역: 얼음 봉우리 + 얼음 폭포 + 얼어붙은 연못
        icePeak(ctx, 5);
        ctx.add(4.02, 2.02, 1, 5, ["#D8F2FF", "#9CD2EC", "#83BEDD"], { depth: 6.1, keyX: 4.02 });
        // 6구역: 눈사람
        snowman(ctx, 3.48, 3.48, 6);
        var sp = ctx.pos(4.18, 3.18, 2.1);
        ctx.addRaw(7.36, 2.1, 4.18, 6,
          '<g fill="#FFFFFF" stroke="#8FC7E8" stroke-width="1">' + diamond(sp[0], sp[1], 6) + '</g>');
      }
    },
    desert: {
      id: "desert", name: "사막 피라미드 섬", emoji: "🏜️",
      tagline: "오아시스와 사구를 넘어 피라미드가 반짝이는 사막!",
      zones: ["오아시스·모래", "사구 언덕", "선인장·야자나무", "사암 집", "피라미드", "황금 해·낙타·보석"],
      sky: "#FFF3D6", border: "#F2D9A0",
      W: {
        water: "#6FD2E8", waterL: "#4DB3CB", waterR: "#3F9BB2",
        dirt: "#C9955C", dirtL: "#AA7A45", dirtR: "#8F6436",
        top: "#F2D288", topL: "#D0A860", topR: "#B58F4B",
        sand: "#F8E2A8", sandL: "#E2C47E", sandR: "#CAAA63",
        cliffTop: "#F2D288", fallTop: "#8FE0F2", fallL: "#5AC0DA", fallR: "#45A7C0"
      },
      build: function (ctx, stage, W) {
        // 3구역: 야자나무 + 선인장 + 오아시스 연못
        palm(ctx, 0.55, 1.65, 3);
        cactus(ctx, 1.28, 3.15, 3);
        cactus(ctx, 1.9, 3.62, 3);
        ctx.add(4.02, 2.02, 1, 3, [W.water, W.waterL, W.waterR], { depth: 6.1, keyX: 4.02 });
        // 4구역: 사암 집 (평평한 지붕 + 문 + 하늘색 창문)
        house(ctx, 4, {
          depth: 4.05,
          wall: ["#E8C27C", "#D1A75F", "#B78E4B"],
          trim: ["#D9B268", "#BE9750", "#A17D3F"],
          roof: ["#F5D997", "#DCB66B", "#C19C55"],
          roofW: 1.26, roofH: 0.42,
          door: { s1: 0.24, s2: 0.7, v1: 0.34, v2: 1.0, fill: "#6B4526", stroke: "#3E2612" },
          window: { s1: 0.24, s2: 0.74, v1: 0.26, v2: 0.62, fill: "#7FE0E8", glow: "#B8F2F7", stroke: "#3B6E75" }
        });
        // 5구역: 피라미드
        pyramid(ctx, 5);
        // 6구역: 낙타 + 보석 반짝이
        camel(ctx, 3.48, 3.48, 6);
        var sp = ctx.pos(4.18, 3.18, 2.1);
        ctx.addRaw(7.36, 2.1, 4.18, 6,
          '<g fill="#FFD447" stroke="#C69A1E" stroke-width="1">' + diamond(sp[0], sp[1], 6.5) + '</g>');
      }
    },
    ocean: {
      id: "ocean", name: "바다 다이아 섬", emoji: "🌊",
      tagline: "청록 바다 위 등대와 보물상자, 다이아가 쏟아지는 섬!",
      zones: ["청록 바다", "산호·모래", "해초 정원", "등대·부두", "수정 바위·보물상자", "돌고래·무지개·다이아"],
      sky: "#DFF7FC", border: "#A9E4F0",
      W: {
        water: "#4FD8E0", waterL: "#2FB6C4", waterR: "#2398A8",
        dirt: "#B08B63", dirtL: "#90704E", dirtR: "#755A3E",
        top: "#8CE0C4", topL: "#C99F70", topR: "#A98054",
        sand: "#F6E4B4", sandL: "#E0C68C", sandR: "#C7AC71",
        cliffTop: "#8CE0C4", fallTop: "#A8F0F8", fallL: "#5BCBD9", fallR: "#43AEBD"
      },
      build: function (ctx, stage, W) {
        // 3구역: 해초 + 산호
        kelp(ctx, 0.55, 1.65, 3);
        coral(ctx, 1.3, 3.18, 3, ["#FF8FB5", "#EE6F9B", "#D55684"]);
        coral(ctx, 1.88, 3.58, 3, ["#FFC36B", "#EFA64C", "#D48C36"]);
        // 4구역: 등대
        lighthouse(ctx, 4);
        // 5구역: 수정 바위 + 보물상자
        crystalRock(ctx, 5);
        chest(ctx, 1.55, 3.45, 5);
        // 6구역: 돌고래 + 다이아
        var dp = ctx.pos(3.55, 4.35, 1.6);
        ctx.addRaw(9.5, 1.6, 4.5, 6, dolphinSVG(dp[0], dp[1] - 16));
        var sp = ctx.pos(4.18, 3.18, 2.1);
        ctx.addRaw(7.36, 2.1, 4.18, 6,
          '<g fill="#8FF2FF" stroke="#2FA9C2" stroke-width="1">' + diamond(sp[0], sp[1], 6.5) + '</g>');
      }
    },
    cherry: {
      id: "cherry", name: "벚꽃 섬", emoji: "🌸",
      tagline: "봄 강가를 지나 한옥과 홍교, 벚꽃이 흩날리는 섬!",
      zones: ["강가·모래", "봄 잔디", "벚꽃나무·꽃잎", "한옥", "홍교·개울", "등불·해·벚꽃 고양이"],
      sky: "#FFF0F5", border: "#F7C9DA",
      W: {
        water: "#7FD4F2", waterL: "#5BB5D8", waterR: "#4A9FC2",
        dirt: "#B18A63", dirtL: "#92704C", dirtR: "#77593B",
        top: "#A9DD8C", topL: "#B78D62", topR: "#9A744C",
        sand: "#F8E7C4", sandL: "#E3CB9C", sandR: "#CBB180",
        cliffTop: "#A9DD8C", fallTop: "#B8ECF8", fallL: "#63C3E0", fallR: "#4AAECB"
      },
      build: function (ctx, stage, W) {
        // 3구역: 벚꽃나무 + 꽃잎
        oakTree(ctx, 0.55, 1.65, 3, {
          t: ["#7E563E", "#674532", "#523524"],
          l1: ["#FFB7CF", "#F792B3", "#E47AA0"],
          l2: ["#FFD3E1", "#FFA6C2", "#F48DB0"]
        });
        flower(ctx, 1.32, 3.2, 3, "#FF9DBD", "#E47AA0");
        flower(ctx, 1.86, 3.56, 3, "#FFFFFF", "#F0B7CB");
        // 4구역: 한옥 (기와지붕 + 나무문 + 주황 창호)
        house(ctx, 4, {
          depth: 4.05,
          wall: ["#FBF3E4", "#EADDC6", "#D6C6AA"],
          trim: ["#E6D5B8", "#CDBA9A", "#B8A282"],
          roof: ["#5A6473", "#3F4856", "#333B47"],
          roofW: 1.34, roofH: 0.72,
          door: { s1: 0.24, s2: 0.7, v1: 0.34, v2: 1.0, fill: "#8A5A34", stroke: "#4E331E" },
          window: { s1: 0.2, s2: 0.78, v1: 0.26, v2: 0.64, fill: "#FFD98A", glow: "#FFC66B", stroke: "#7A5430" }
        });
        // 5구역: 홍교(도리이) + 개울 연못
        torii(ctx, 3.05, 0.42, 5);
        ctx.add(4.02, 2.02, 1, 5, [W.water, W.waterL, W.waterR], { depth: 6.1, keyX: 4.02 });
        // 6구역: 벚꽃 고양이 + 등불
        cat(ctx, 3.48, 3.48, 6);
        var lp = ctx.pos(1.5, 3.3, 1.0);
        ctx.addRaw(1.5 + 3.3, 1.0, 1.5, 6,
          '<rect x="' + f1(lp[0] - 2) + '" y="' + f1(lp[1] - 10) + '" width="4" height="9" rx="1.6" fill="#8A6A52"/>' +
          '<circle cx="' + f1(lp[0]) + '" cy="' + f1(lp[1] - 12) + '" r="9" fill="#FFE066" opacity="0.3"/>' +
          '<rect x="' + f1(lp[0] - 3.4) + '" y="' + f1(lp[1] - 17.5) + '" width="6.8" height="7.6" rx="2" fill="#FFE782" stroke="#C48F2E" stroke-width="0.9"/>');
        var sp = ctx.pos(4.18, 3.18, 2.1);
        ctx.addRaw(7.36, 2.1, 4.18, 6,
          '<g fill="#FFB7CF" stroke="#E47AA0" stroke-width="1">' + diamond(sp[0], sp[1], 6.5) + '</g>');
      }
    },
    space: {
      id: "space", name: "우주 행성 섬", emoji: "🪐",
      tagline: "별이 쏟아지는 우주 바다 위, 로켓과 분화구 언덕, UFO가 반짝이는 섬!",
      zones: ["별빛 바다·운석", "보랏빛 땅", "별 수정·우주 꽃", "로켓 발사대·우주 기지", "분화구 언덕", "UFO·외계인·별 보석"],
      sky: "#141030", border: "#6C5CE7",
      W: {
        water: "#5B4BD6", waterL: "#3F33A8", waterR: "#32268A",
        dirt: "#6F6AA8", dirtL: "#59548C", dirtR: "#484470",
        top: "#9C8BE8", topL: "#7E6CC9", topR: "#6656AD",
        sand: "#D9CFFA", sandL: "#B9ACEB", sandR: "#9C8ED6",
        cliffTop: "#9C8BE8", fallTop: "#8FF2FF", fallL: "#5ED3E8", fallR: "#3FB5CE"
      },
      build: function (ctx, stage, W) {
        starCrystal(ctx, 0.55, 1.65, 3, ["#8FF2FF", "#5ED3E8", "#3FB5CE"]);
        starCrystal(ctx, 1.32, 3.2, 3, ["#FFE38A", "#F5C84F", "#DCAA36"]);
        starCrystal(ctx, 1.86, 3.56, 3, ["#FF9AD5", "#EE6FB8", "#D4529E"]);
        house(ctx, 4, {
          depth: 4.05,
          wall: ["#E8F1FF", "#C3D4EE", "#A5BADA"],
          trim: ["#B7C8E6", "#98ACCF", "#8297BC"],
          roof: ["#7FD9FF", "#4FAEE6", "#3B95CB"],
          roofW: 1.22, roofH: 0.8,
          door: { s1: 0.3, s2: 0.7, v1: 0.36, v2: 1.0, fill: "#4B3FA8", stroke: "#2B226E", knobCol: "#FFE066" },
          window: { s1: 0.22, s2: 0.74, v1: 0.22, v2: 0.58, fill: "#8FF2FF", glow: "#8FF2FF", stroke: "#2F86B8" }
        });
        rocket(ctx, 1.05, 3.45, 4);
        craterHill(ctx, 5);
        ctx.add(4.02, 2.02, 1, 5, [W.water, W.waterL, W.waterR], { depth: 6.1, keyX: 4.02 });
        ufo(ctx, 3.95, 3.15, 6);
        var sp = ctx.pos(4.18, 3.18, 2.1);
        ctx.addRaw(7.36, 2.1, 4.18, 6,
          '<g fill="#FFE38A" stroke="#D9A322" stroke-width="1">' + diamond(sp[0], sp[1], 6.5) + '</g>');
      }
    },
    candy: {
      id: "candy", name: "달콤 사탕 섬", emoji: "🍭",
      tagline: "딸기 소다 바다와 초콜릿 케이크 하우스, 곰돌이 젤리가 사는 섬!",
      zones: ["딸기 소다 바다·설탕 모래", "젤리 언덕", "막대사탕·구미 숲", "초콜릿 케이크 하우스", "핫초코 폭포·사탕 바위", "곰돌이 젤리·별사탕"],
      sky: "#FFE9F4", border: "#F4A8D0",
      W: {
        water: "#FF9ED2", waterL: "#E570B0", waterR: "#C95597",
        dirt: "#B9794E", dirtL: "#9C623C", dirtR: "#82502F",
        top: "#FFD3E6", topL: "#E8A8C4", topR: "#D48EAE",
        sand: "#FFF4FB", sandL: "#F2DCEC", sandR: "#DEC3D8",
        cliffTop: "#FFD3E6", fallTop: "#C08356", fallL: "#9C623C", fallR: "#82502F"
      },
      build: function (ctx, stage, W) {
        lollipop(ctx, 0.55, 1.65, 3, ["#FF8FC7", "#F26CAE", "#D94E93"]);
        gumdrop(ctx, 1.32, 3.2, 3, ["#FFE066", "#F7C531", "#E0A91B"]);
        gumdrop(ctx, 1.86, 3.56, 3, ["#8EE6A8", "#5CC87A", "#46AE62"]);
        house(ctx, 4, {
          depth: 4.05,
          wall: ["#A9764E", "#8A5A36", "#73472A"],
          trim: ["#FFF1F8", "#F2D3E4", "#E0B8CE"],
          roof: ["#FF9FB8", "#EC7896", "#D65E7E"],
          roofW: 1.25, roofH: 0.86,
          door: { s1: 0.26, s2: 0.7, v1: 0.38, v2: 1.0, fill: "#FF8FC7", stroke: "#B3457E", knobCol: "#FFF2A8" },
          window: { s1: 0.22, s2: 0.74, v1: 0.24, v2: 0.6, fill: "#FFE782", glow: "#FFD54A", stroke: "#7A4A2A" },
          top: ["#FF6B8A", "#E04B6A", "#C43A58"], topW: 0.34, topH: 0.34,
          topAfter: function (px, py) {
            return '<circle cx="' + f1(px) + '" cy="' + f1(py - 6) + '" r="4.2" fill="#FF4040" stroke="#B82E2E" stroke-width="0.9"/>' +
              '<line x1="' + f1(px) + '" y1="' + f1(py - 10) + '" x2="' + f1(px + 2) + '" y2="' + f1(py - 14) + '" stroke="#4E8B3A" stroke-width="1.4" stroke-linecap="round"/>';
          }
        });
        chocoFall(ctx, 5, W);
        ctx.add(4.02, 2.02, 1, 5, [W.water, W.waterL, W.waterR], { depth: 6.1, keyX: 4.02 });
        gummyBear(ctx, 3.78, 3.28, 6);
        var sp = ctx.pos(4.18, 3.18, 2.1);
        ctx.addRaw(7.36, 2.1, 4.18, 6,
          '<g fill="#FFE066" stroke="#D9A322" stroke-width="1">' + diamond(sp[0], sp[1], 6.5) + '</g>');
      }
    },
    coral: {
      id: "coral", name: "산호 바닷속 섬", emoji: "🐠",
      tagline: "깊은 바다 속 산호 정원과 진주 궁전, 문어 친구가 사는 섬!",
      zones: ["깊은 바다·모래", "산호초 땅", "해초·산호 정원", "진주 조개 궁전", "산호 아치 동굴", "문어·진주 보석"],
      sky: "#083E55", border: "#37B6D6",
      W: {
        water: "#1F8FB8", waterL: "#166F94", waterR: "#115A7A",
        dirt: "#3F5F8C", dirtL: "#324C72", dirtR: "#283D5C",
        top: "#4FD0B8", topL: "#3AA796", topR: "#2F887B",
        sand: "#F4E9C8", sandL: "#D8CB9F", sandR: "#BEAF82",
        cliffTop: "#4FD0B8", fallTop: "#9FF3FF", fallL: "#5ED3E8", fallR: "#3FB5CE"
      },
      build: function (ctx, stage, W) {
        kelp(ctx, 0.55, 1.65, 3);
        coral(ctx, 1.32, 3.2, 3, ["#FF8FB5", "#EE6F9B", "#D55684"]);
        coral(ctx, 1.86, 3.56, 3, ["#FFC36B", "#EFA64C", "#D48C36"]);
        shellPalace(ctx, 4);
        reefArch(ctx, 5);
        chest(ctx, 1.55, 3.45, 5);
        octopus(ctx, 3.48, 3.48, 6);
        var sp = ctx.pos(4.18, 3.18, 2.1);
        ctx.addRaw(7.36, 2.1, 4.18, 6,
          '<g fill="#FFFDF4" stroke="#B8A9D6" stroke-width="1">' + diamond(sp[0], sp[1], 6.5) + '</g>');
      }
    },
    dino: {
      id: "dino", name: "공룡 화산 섬", emoji: "🦕",
      tagline: "정글 속 공룡 알 둥지와 쿵쿵 화산, 아기 공룡이 뛰노는 섬!",
      zones: ["청록 바다·모래", "정글 땅", "야자나무·정글 꽃", "공룡 알 둥지·바위 굴", "불 뿜는 화산·용암 폭포", "아기 공룡·익룡·호박 보석"],
      sky: "#FFEBD6", border: "#E8A178",
      W: {
        water: "#4FD0D0", waterL: "#2FB0B4", waterR: "#23989E",
        dirt: "#8A6A4E", dirtL: "#6E533C", dirtR: "#5A432F",
        top: "#79C96A", topL: "#5EA852", topR: "#4B8E43",
        sand: "#F6E2AE", sandL: "#DFC482", sandR: "#C7AB68",
        cliffTop: "#79C96A", fallTop: "#FFD36B", fallL: "#FF8A3D", fallR: "#E8641F"
      },
      build: function (ctx, stage, W) {
        palm(ctx, 0.55, 1.65, 3);
        flower(ctx, 1.32, 3.2, 3, "#FF9A5C", "#D9722F");
        flower(ctx, 1.86, 3.56, 3, "#FFE066", "#D4A61C");
        nestRock(ctx, 4);
        volcano(ctx, 5, W);
        dino(ctx, 3.48, 3.48, 6);
        var sp = ctx.pos(4.18, 3.18, 2.1);
        ctx.addRaw(7.36, 2.1, 4.18, 6,
          '<g fill="#FFB020" stroke="#B56600" stroke-width="1">' + diamond(sp[0], sp[1], 6.5) + '</g>');
      }
    },
    sky: {
      id: "sky", name: "무지개 구름성", emoji: "☁️",
      tagline: "구름 바다 위 하늘 성과 무지개 탑, 구름 유니콘이 사는 섬!",
      zones: ["구름 바다·솜구름 모래", "구름 언덕", "무지개 나무·구름꽃", "하늘 성 (캐슬)", "무지개 탑", "구름 유니콘·무지개 보석"],
      sky: "#DDF1FF", border: "#9CC4F5",
      W: {
        water: "#BFE3FF", waterL: "#9CCBF2", waterR: "#86B8E4",
        dirt: "#C9D8F2", dirtL: "#AEC2E6", dirtR: "#99AFD8",
        top: "#E4F1FF", topL: "#B7D2F0", topR: "#9DBDE4",
        sand: "#FFF0F8", sandL: "#F2CBE4", sandR: "#DFAFD0",
        cliffTop: "#E4F1FF", fallTop: "#E8FAFF", fallL: "#B4E2F7", fallR: "#93CBE8"
      },
      build: function (ctx, stage, W) {
        oakTree(ctx, 0.55, 1.65, 3, {
          t: ["#C9A6E8", "#AE88D4", "#9770BE"],
          l1: ["#FFB7CF", "#F792B3", "#E47AA0"],
          l2: ["#FFE066", "#FFC84A", "#E8AC2E"]
        });
        flower(ctx, 1.32, 3.2, 3, "#C3A6FF", "#8E6CE0");
        flower(ctx, 1.86, 3.56, 3, "#7FD0FF", "#4FAEE6");
        castle(ctx, 4);
        rainbowTower(ctx, 5);
        ctx.add(4.02, 2.02, 1, 5, [W.water, W.waterL, W.waterR], { depth: 6.1, keyX: 4.02 });
        cloudUnicorn(ctx, 3.48, 3.48, 6);
        var sp = ctx.pos(4.18, 3.18, 2.1);
        ctx.addRaw(7.36, 2.1, 4.18, 6,
          '<g fill="#C3A6FF" stroke="#7E5BD6" stroke-width="1">' + diamond(sp[0], sp[1], 6.5) + '</g>');
      }
    }
  };

  var LIST = ["forest", "snow", "desert", "ocean", "cherry", "space", "candy", "coral", "dino", "sky"].map(function (id) {
    var d = DEFS[id];
    return { id: d.id, name: d.name, emoji: d.emoji, tagline: d.tagline, zones: d.zones };
  });

  function render(islandId, stage, opts) {
    opts = opts || {};
    var def = DEFS[islandId] || DEFS.forest;
    stage = Math.max(0, Math.min(6, Math.round(Number(stage) || 0)));
    var freshZone = opts.freshZone != null ? Number(opts.freshZone) : null;
    var ctx = makeBuilder(stage);
    buildBase(ctx, def.W);
    def.build(ctx, stage, def.W);

    ctx.blocks.sort(function (a, b) {
      return (a.key[0] - b.key[0]) || (a.key[1] - b.key[1]) || (a.key[2] - b.key[2]) || ((a.key[3] || 0) - (b.key[3] || 0));
    });

    var popIdx = 0;
    var world = ctx.blocks.map(function (b) {
      if (freshZone != null && b.zone === freshZone) {
        var d = Math.min(popIdx * 38, 520);
        popIdx++;
        return '<g class="blk-pop" style="animation-delay:' + d + 'ms">' + b.svg + "</g>";
      }
      return b.svg;
    }).join("");

    var sky = stage >= 6 ? def.sky : GREY_SKY;
    var border = stage >= 1 ? def.border : "#DDD7CE";
    var cid = "clip_" + def.id + "_" + stage + "_" + (opts.uid || "");

    return '<svg class="isl-svg" viewBox="0 0 320 280" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' +
      (opts.aria ? opts.aria : def.name + " " + stage + " / 6 구역") + '">' +
      '<defs><clipPath id="' + cid + '"><rect x="0" y="0" width="320" height="280" rx="22"/></clipPath></defs>' +
      '<g clip-path="url(#' + cid + ')">' +
      '<rect x="0" y="0" width="320" height="280" fill="' + sky + '"/>' +
      skySvg(def.id, stage) +
      '<g transform="translate(0, 2)">' + world + '</g>' +
      "</g>" +
      '<rect x="1" y="1" width="318" height="278" rx="22" fill="none" stroke="' + border + '" stroke-width="2"/>' +
      "</svg>";
  }

  window.MATHLAB_ISLANDS = {
    list: LIST,
    defs: DEFS,
    render: render,
    TOTAL: LIST.length * 6,
    PER_ISLAND: 6,
    COUNT: LIST.length
  };
})();
