/* ===== 그림 수학 실험실 · 블록 섬 컬렉션 (인라인 SVG · 이미지 생성 크레딧 0) =====
 * 마인크래프트 풍 아이소메트릭 블록 섬 20종 = 160구역.
 *  - 기존 1~10번 섬: 6구역씩 60구역 (진행 위치 그대로)
 *  - 새 11~20번 섬: 10구역씩 100구역 (단계마다 새 블록이 차오르고, 10단계를 다 채우면 다음 섬이 열린다)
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

  /* ───────────────────────── 새 섬 10곳 전용 소품 (해적 · 호박 · 빙하 · 기차 · 대나무 · 버섯 · 수정 · 서커스 · 꿀벌 · 용) ───────────────────────── */
  function glowDot(x, y, r, col, op) {
    return '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + f1(r) + '" fill="' + col + '" opacity="' + (op != null ? op : 0.3) + '"/>';
  }

  /* 층층이 쌓는 탑 : tiers [{ w, h, cols, roof, roofW, roofH, after, roofAfter }] → 꼭대기 높이 반환 */
  function stackTower(ctx, gx, gy, zone, tiers, z0, depth) {
    var gz = z0 != null ? z0 : 2;
    var d = depth != null ? depth : gx + gy;
    tiers.forEach(function (t, i) {
      ctx.add(gx, gy, gz, zone, t.cols, { w: t.w, h: t.h, depth: d + i * 0.01, keyX: gx, after: t.after, sw: t.sw });
      gz += t.h;
      if (t.roof) {
        ctx.add(gx, gy, gz, zone, t.roof, { w: t.roofW || t.w * 1.28, h: t.roofH || 0.2, depth: d + i * 0.01, keyX: gx, after: t.roofAfter });
        gz += (t.roofH || 0.2) * 0.8;
      }
    });
    return gz;
  }

  /* 건물 오른쪽 앞면(R) 창문 장식 */
  function windowAfter(s1, s2, v1, v2, fill, glow, stroke, cross) {
    return function (px, py, w, h) {
      return facade(px, py, w, h, { window: { s1: s1, s2: s2, v1: v1, v2: v2, fill: fill || "#FFE782", glow: glow || "#FFD54A", stroke: stroke || "#5B4630", cross: cross !== false } });
    };
  }

  /* 부채꼴 줄무늬 지붕 (천막·회전 목마·서커스) */
  function fanStripes(px, py, w, cols) {
    var top = [px, py - w * 0.52];
    var n = cols.length;
    var half = n / 2;
    var edge = [];
    for (var i = 0; i <= half; i++) edge.push([px - w + w * (i / half), py + w * 0.52 * (i / half)]);
    for (var j = 1; j <= half; j++) edge.push([px + w * (j / half), py + w * 0.52 * (1 - j / half)]);
    var s = "";
    for (var k = 0; k < n; k++) {
      s += '<polygon points="' + f1(top[0]) + ',' + f1(top[1]) + ' ' + f1(edge[k][0]) + ',' + f1(edge[k][1]) + ' ' + f1(edge[k + 1][0]) + ',' + f1(edge[k + 1][1]) + '" fill="' + cols[k % cols.length] + '" stroke="' + cols[k % cols.length] + '" stroke-width="0.5"/>';
    }
    return s;
  }

  function eggSVG(cx, cy, rx, ry, fill, stroke) {
    return '<ellipse cx="' + f1(cx) + '" cy="' + f1(cy) + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="0.9"/>' +
      '<circle cx="' + f1(cx - rx * 0.34) + '" cy="' + f1(cy - ry * 0.16) + '" r="' + f1(rx * 0.22) + '" fill="#FFFFFF" opacity="0.85"/>';
  }

  function hexCell(cx, cy, r, fill, stroke) {
    var s = "";
    for (var i = 0; i < 6; i++) {
      var a = (Math.PI / 3) * i + Math.PI / 6;
      s += f1(cx + Math.cos(a) * r) + "," + f1(cy + Math.sin(a) * r) + " ";
    }
    return '<polygon points="' + s + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="0.9" stroke-linejoin="round"/>';
  }

  function rockCluster(ctx, gx, gy, zone, cols, scale) {
    var s = scale || 1;
    var c = cols || ["#A8A29A", "#8B857C", "#726C64"];
    ctx.add(gx, gy, 2, zone, c, { w: 0.62 * s, h: 0.55 * s, depth: gx + gy, keyX: gx });
    ctx.add(gx + 0.36 * s, gy + 0.1, 2, zone, c, { w: 0.4 * s, h: 0.36 * s, depth: gx + gy + 0.36 * s, keyX: gx + 0.36 * s });
    ctx.add(gx - 0.1, gy - 0.3 * s, 2, zone, c, { w: 0.34 * s, h: 0.3 * s, depth: gx + gy - 0.4 * s, keyX: gx - 0.1 });
    var top = ctx.pos(gx, gy, 2.55 * s);
    ctx.addRaw(gx + gy + 0.02, 2.6 * s, gx, zone, '<g fill="#FFFFFF" opacity="0.9">' + star4(top[0] + 4, top[1] - 2, 4) + '</g>');
  }

  /* ── 대나무 · 석등 ── */
  function bambooStalk(ctx, gx, gy, zone, n, col) {
    var c = col || ["#7CCB5C", "#5FAE45", "#4B9337"];
    var c2 = ["#6BBB4D", "#54A03C", "#418330"];
    n = n || 4;
    for (var i = 0; i < n; i++) {
      ctx.add(gx, gy, 2 + i * 0.5, zone, i % 2 ? c2 : c, { w: 0.2, h: 0.46, depth: gx + gy + i * 0.002, keyX: gx, sw: 0.85 });
    }
    var leaf = ["#9BE874", "#79CE58", "#60AF45"];
    var ty = 2 + n * 0.5;
    ctx.add(gx - 0.24, gy + 0.06, ty - 0.25, zone, leaf, { w: 0.24, h: 0.14, depth: gx + gy - 0.24, keyX: gx - 0.24, sw: 0.8 });
    ctx.add(gx + 0.26, gy + 0.02, ty - 0.5, zone, leaf, { w: 0.24, h: 0.14, depth: gx + gy + 0.26, keyX: gx + 0.26, sw: 0.8 });
    ctx.add(gx, gy, ty - 0.05, zone, leaf, { w: 0.19, h: 0.2, depth: gx + gy + 0.04, keyX: gx, sw: 0.8 });
  }

  function lanternPost(ctx, gx, gy, zone, o) {
    o = o || {};
    var stone = o.cols || ["#C9C4B8", "#A8A396", "#8B867B"];
    var d = gx + gy;
    ctx.add(gx, gy, 2, zone, stone, { w: 0.26, h: 0.42, depth: d, keyX: gx });
    ctx.add(gx, gy, 2.42, zone, o.light || ["#FFE782", "#FFD54A", "#E8B93A"], { w: 0.24, h: 0.36, depth: d + 0.01, keyX: gx });
    ctx.add(gx, gy, 2.78, zone, stone, { w: 0.38, h: 0.2, depth: d + 0.02, keyX: gx });
    var p = ctx.pos(gx, gy, 2.6);
    ctx.addRaw(d + 0.03, 2.6, gx, zone, glowDot(p[0], p[1], 11, o.glow || "#FFE066", 0.24));
  }

  /* ── 해적 섬 ── */
  function rockCave(ctx, gx, gy, zone, rock) {
    rock = rock || ["#A8A29A", "#8B857C", "#726C64"];
    var d = gx + gy;
    ctx.add(gx, gy, 2, zone, rock, { w: 1.05, h: 0.95, depth: d, keyX: gx });
    ctx.add(gx, gy, 2.95, zone, ["#BBB5AC", rock[1], rock[2]], { w: 0.8, h: 0.7, depth: d + 0.01, keyX: gx });
    ctx.add(gx, gy, 3.65, zone, rock, { w: 0.45, h: 0.45, depth: d + 0.02, keyX: gx });
    var p = ctx.pos(gx, gy, 2);
    ctx.addRaw(d + 0.05, 2.02, gx, zone,
      '<path d="M ' + f1(p[0] - 10) + ' ' + f1(p[1] + 12) + ' L ' + f1(p[0] - 10) + ' ' + f1(p[1] + 4) + ' Q ' + f1(p[0] - 2) + ' ' + f1(p[1] - 5) + ' ' + f1(p[0] + 7) + ' ' + f1(p[1] + 5) + ' L ' + f1(p[0] + 7) + ' ' + f1(p[1] + 12) + ' Z" fill="#2E2620" stroke="#1E1814" stroke-width="0.9" stroke-linejoin="round"/>' +
      glowDot(p[0] - 1.6, p[1] + 7.4, 3.6, "#FFE066", 0.65));
  }

  function ship(ctx, gx, gy, zone, o) {
    o = o || {};
    var hull = o.hull || ["#8A5A34", "#6E4526", "#57351C"];
    var sail = o.sail || ["#FFFDF4", "#EFE6D2", "#D9CDB4"];
    var gz = o.gz != null ? o.gz : 0.9;
    var d = gx + gy;
    ctx.add(gx, gy, gz, zone, hull, { w: 1.0, h: 0.46, depth: d, keyX: gx, sw: 0.95 });
    ctx.add(gx, gy, gz + 0.46, zone, ["#C99A63", "#AD7E4B", "#936A3C"], { w: 0.84, h: 0.14, depth: d + 0.01, keyX: gx });
    ctx.add(gx, gy, gz + 0.6, zone, ["#6E4526", "#57351C", "#412813"], { w: 0.08, h: 1.85, depth: d + 0.02, keyX: gx });
    var p = ctx.pos(gx, gy, gz + 0.6 + 1.85);
    var mx = p[0], my = p[1];
    ctx.addRaw(d + 0.05, gz + 2.4, gx, zone,
      '<path d="M ' + f1(mx) + ' ' + f1(my + 3) + ' Q ' + f1(mx + 17) + ' ' + f1(my + 13) + ' ' + f1(mx + 1) + ' ' + f1(my + 31) + ' Z" fill="' + sail[0] + '" stroke="' + sail[2] + '" stroke-width="1.1" stroke-linejoin="round"/>' +
      '<path d="M ' + f1(mx) + ' ' + f1(my + 7) + ' Q ' + f1(mx - 15) + ' ' + f1(my + 15) + ' ' + f1(mx - 1) + ' ' + f1(my + 29) + ' Z" fill="' + sail[0] + '" stroke="' + sail[2] + '" stroke-width="1.1" stroke-linejoin="round"/>' +
      '<circle cx="' + f1(mx + 6) + '" cy="' + f1(my + 16) + '" r="3.6" fill="#3A3A42"/>' +
      '<circle cx="' + f1(mx + 4.6) + '" cy="' + f1(my + 15.4) + '" r="1" fill="#FFFDF4"/><circle cx="' + f1(mx + 7.4) + '" cy="' + f1(my + 15.4) + '" r="1" fill="#FFFDF4"/>' +
      '<path d="M ' + f1(mx) + ' ' + f1(my) + ' L ' + f1(mx + 12) + ' ' + f1(my + 2.6) + ' L ' + f1(mx) + ' ' + f1(my + 6) + ' Z" fill="#E8504B" stroke="#B83732" stroke-width="0.8"/>');
  }

  function watchtower(ctx, gx, gy, zone, o) {
    o = o || {};
    var wood = o.wood || ["#C99A63", "#AD7E4B", "#936A3C"];
    var wood2 = o.wood2 || ["#A8784A", "#8C6238", "#734E2B"];
    var top = stackTower(ctx, gx, gy, zone, [
      { w: 0.36, h: 1.1, cols: wood2 },
      { w: 0.46, h: 0.85, cols: wood },
      { w: 0.62, h: 0.2, cols: wood2 },
      { w: 0.5, h: 0.3, cols: wood },
      { w: 0.68, h: 0.36, cols: o.roof || ["#D9534F", "#B83A36", "#9A2C28"] }
    ]);
    var p = ctx.pos(gx, gy, top - 0.3);
    var tx = p[0], ty = p[1] - 2;
    ctx.addRaw(gx + gy + 0.5, top + 0.1, gx, zone,
      '<line x1="' + f1(tx) + '" y1="' + f1(ty) + '" x2="' + f1(tx) + '" y2="' + f1(ty - 14) + '" stroke="#5A4233" stroke-width="1.7" stroke-linecap="round"/>' +
      '<path d="M ' + f1(tx) + ' ' + f1(ty - 14) + ' L ' + f1(tx + 13) + ' ' + f1(ty - 10.6) + ' L ' + f1(tx) + ' ' + f1(ty - 7) + ' Z" fill="#FFD447" stroke="#C69A1E" stroke-width="0.8" stroke-linejoin="round"/>');
  }

  function skullHill(ctx, gx, gy, zone) {
    var rock = ["#C9B58C", "#AB986F", "#8E7C58"];
    var d = gx + gy;
    ctx.add(gx, gy, 2, zone, rock, { w: 0.66, h: 0.5, depth: d, keyX: gx });
    ctx.add(gx, gy, 2.5, zone, ["#D8C79E", rock[1], rock[2]], { w: 0.46, h: 0.36, depth: d + 0.01, keyX: gx });
    var p = ctx.pos(gx, gy, 2.86);
    var x = p[0], y = p[1];
    ctx.addRaw(d + 0.04, 2.9, gx, zone,
      '<line x1="' + f1(x) + '" y1="' + f1(y + 2) + '" x2="' + f1(x) + '" y2="' + f1(y - 23) + '" stroke="#6B4A2E" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M ' + f1(x) + ' ' + f1(y - 23) + ' L ' + f1(x + 19) + ' ' + f1(y - 17.5) + ' L ' + f1(x + 1) + ' ' + f1(y - 11) + ' Z" fill="#2E2B33" stroke="#17151A" stroke-width="1" stroke-linejoin="round"/>' +
      '<circle cx="' + f1(x + 8) + '" cy="' + f1(y - 17.4) + '" r="3.7" fill="#FFFFFF"/>' +
      '<circle cx="' + f1(x + 6.4) + '" cy="' + f1(y - 18) + '" r="1" fill="#2E2B33"/><circle cx="' + f1(x + 9.6) + '" cy="' + f1(y - 17.2) + '" r="1" fill="#2E2B33"/>' +
      '<line x1="' + f1(x + 5.8) + '" y1="' + f1(y - 14.4) + '" x2="' + f1(x + 10.6) + '" y2="' + f1(y - 13.4) + '" stroke="#2E2B33" stroke-width="0.9"/>');
  }

  function cannon(ctx, gx, gy, zone) {
    var d = gx + gy;
    var iron = ["#5A5F6E", "#444956", "#343844"];
    var wood = ["#B98A56", "#9C7042", "#84603A"];
    ctx.add(gx, gy, 2, zone, wood, { w: 0.4, h: 0.26, depth: d, keyX: gx });
    ctx.add(gx - 0.16, gy - 0.1, 2.26, zone, iron, { w: 0.26, h: 0.3, depth: d + 0.01, keyX: gx - 0.16 });
    ctx.add(gx + 0.2, gy + 0.16, 2.26, zone, iron, { w: 0.26, h: 0.3, depth: d + 0.02, keyX: gx + 0.2 });
    var p = ctx.pos(gx + 0.5, gy + 0.1, 2.1);
    ctx.addRaw(d + 0.2, 2.1, gx, zone,
      '<circle cx="' + f1(p[0] - 5) + '" cy="' + f1(p[1] - 1) + '" r="3.4" fill="#3A3E4A" stroke="#22252E" stroke-width="0.8"/>' +
      '<circle cx="' + f1(p[0] + 1) + '" cy="' + f1(p[1] + 1.6) + '" r="3.4" fill="#3A3E4A" stroke="#22252E" stroke-width="0.8"/>' +
      '<circle cx="' + f1(p[0] - 2) + '" cy="' + f1(p[1] - 5.4) + '" r="3.4" fill="#454A58" stroke="#22252E" stroke-width="0.8"/>');
  }

  function treasurePile(ctx, gx, gy, zone) {
    var d = gx + gy;
    var gold = ["#FFD84A", "#F2BC22", "#D9A012"];
    var gold2 = ["#FFE782", "#FFD54A", "#E8B93A"];
    ctx.add(gx, gy, 2, zone, gold, { w: 0.62, h: 0.42, depth: d, keyX: gx });
    ctx.add(gx + 0.18, gy - 0.24, 2.42, zone, gold2, { w: 0.42, h: 0.34, depth: d + 0.01, keyX: gx + 0.18 });
    ctx.add(gx - 0.2, gy + 0.18, 2.42, zone, gold, { w: 0.34, h: 0.3, depth: d + 0.02, keyX: gx - 0.2 });
    var p = ctx.pos(gx, gy, 2.76);
    ctx.addRaw(d + 0.05, 2.8, gx, zone,
      '<circle cx="' + f1(p[0] - 9) + '" cy="' + f1(p[1] + 5) + '" r="3" fill="#FFE066" stroke="#C69A1E" stroke-width="0.8"/>' +
      '<circle cx="' + f1(p[0] + 8) + '" cy="' + f1(p[1] + 6) + '" r="3" fill="#FFE066" stroke="#C69A1E" stroke-width="0.8"/>' +
      '<g fill="#FFF7C2">' + star4(p[0] + 3, p[1] - 8, 5.5) + '</g>');
  }

  function parrot(ctx, gx, gy, zone, gz) {
    var p = ctx.pos(gx, gy, gz || 2.9);
    var x = p[0], y = p[1];
    var svg = isoCube(x, y, 6.2, 6, "#FF5B5B", "#E03E3E", "#C22E2E", "#7A1F1F", 0.9) +
      isoCube(x, y - 5.4, 4.8, 4.4, "#FFE066", "#F4C13C", "#D9A322", "#8A6A10", 0.85) +
      '<circle cx="' + f1(x - 1.2) + '" cy="' + f1(y - 9) + '" r="1.1" fill="#222"/><circle cx="' + f1(x + 1.6) + '" cy="' + f1(y - 9) + '" r="1.1" fill="#222"/>' +
      '<polygon points="' + f1(x + 0.2) + ',' + f1(y - 8) + ' ' + f1(x + 4.4) + ',' + f1(y - 6.6) + ' ' + f1(x + 0.2) + ',' + f1(y - 5.4) + '" fill="#FF9A3D" stroke="#C96A16" stroke-width="0.7"/>' +
      '<path d="M ' + f1(x - 6.6) + ' ' + f1(y + 1.6) + ' q -6 -2.4 -8.4 2.4 q 5 -0.6 7 2.4 Z" fill="#3F8FE0" stroke="#2A63A8" stroke-width="0.8"/>' +
      '<path d="M ' + f1(x + 6.6) + ' ' + f1(y + 1.6) + ' q 6 -2.4 8.4 2.4 q -5 -0.6 -7 2.4 Z" fill="#3F8FE0" stroke="#2A63A8" stroke-width="0.8"/>';
    ctx.addRaw(gx + gy, gz || 2.9, gx, zone, svg, 2);
  }

  /* ── 할로윈 호박 섬 ── */
  function pumpkin(ctx, gx, gy, zone, o) {
    o = o || {};
    var size = o.size || 0.6, h = o.h || 0.6;
    var c = o.col || ["#FF9A3D", "#E8741F", "#C85A12"];
    var d = gx + gy;
    ctx.add(gx, gy, 2, zone, c, {
      w: size, h: h, depth: d, keyX: gx, sw: 0.95,
      after: function (px, py, w, hh) {
        if (o.face === false) return "";
        var fc = o.faceCol || "#FFE066";
        var fy = py + w * 0.26 + hh * 0.42;
        var ex = w * 0.38;
        return '<polygon points="' + f1(px - ex - 3) + ',' + f1(fy - 2.4) + ' ' + f1(px - ex + 2) + ',' + f1(fy) + ' ' + f1(px - ex - 3) + ',' + f1(fy + 2.4) + '" fill="' + fc + '" stroke="#7A3A00" stroke-width="0.5"/>' +
          '<polygon points="' + f1(px + ex + 3) + ',' + f1(fy - 2.4) + ' ' + f1(px + ex - 2) + ',' + f1(fy) + ' ' + f1(px + ex + 3) + ',' + f1(fy + 2.4) + '" fill="' + fc + '" stroke="#7A3A00" stroke-width="0.5"/>' +
          '<path d="M ' + f1(px - ex * 0.8) + ' ' + f1(fy + 4.6) + ' l ' + f1(ex * 0.4) + ' ' + f1(hh * 0.2) + ' l ' + f1(ex * 0.4) + ' ' + f1(-hh * 0.18) + ' l ' + f1(ex * 0.4) + ' ' + f1(hh * 0.2) + ' l ' + f1(ex * 0.4) + ' ' + f1(-hh * 0.18) + '" fill="none" stroke="' + fc + '" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"/>';
      }
    });
    if (o.stem !== false) {
      ctx.add(gx, gy, 2 + h * 0.9, zone, ["#6DB85A", "#4F9A40", "#3E7F32"], { w: 0.13, h: 0.26, depth: d + 0.02, keyX: gx, sw: 0.8 });
    }
    if (o.glow) {
      var p = ctx.pos(gx, gy, 2 + h * 0.5);
      ctx.addRaw(d + 0.03, 2.5, gx, zone, glowDot(p[0], p[1] + 3, 14, o.glow, 0.24));
    }
  }

  function deadTree(ctx, gx, gy, zone) {
    var bark = ["#7A6052", "#5F483E", "#4A352E"];
    var d = gx + gy;
    ctx.add(gx, gy, 2, zone, bark, { w: 0.34, h: 1.2, depth: d, keyX: gx });
    ctx.add(gx, gy, 3.2, zone, bark, { w: 0.26, h: 0.9, depth: d + 0.01, keyX: gx });
    ctx.add(gx - 0.34, gy + 0.05, 3.3, zone, bark, { w: 0.16, h: 0.7, depth: d - 0.2, keyX: gx - 0.34 });
    ctx.add(gx + 0.32, gy + 0.1, 3.65, zone, bark, { w: 0.15, h: 0.62, depth: d + 0.25, keyX: gx + 0.32 });
    ctx.add(gx - 0.1, gy + 0.3, 3.62, zone, bark, { w: 0.14, h: 0.5, depth: d + 0.15, keyX: gx - 0.1 });
  }

  function witchWell(ctx, gx, gy, zone) {
    var stone = ["#8E88A8", "#6F6A88", "#565270"];
    var d = gx + gy;
    ctx.add(gx, gy, 2, zone, stone, { w: 0.52, h: 0.46, depth: d, keyX: gx });
    var p = ctx.pos(gx, gy, 2.46);
    ctx.addRaw(d + 0.01, 2.46, gx, zone,
      glowDot(p[0], p[1], 13, "#9BFF7A", 0.35) +
      '<ellipse cx="' + f1(p[0]) + '" cy="' + f1(p[1]) + '" rx="7.5" ry="4.2" fill="#7BE85A" stroke="#3FA82E" stroke-width="0.9"/>' +
      '<circle cx="' + f1(p[0] - 2.2) + '" cy="' + f1(p[1] - 3) + '" r="1.8" fill="#D8FFC4" opacity="0.9"/>' +
      '<circle cx="' + f1(p[0] + 2.6) + '" cy="' + f1(p[1] - 6) + '" r="2.4" fill="#D8FFC4" opacity="0.7"/>' +
      '<circle cx="' + f1(p[0] + 0.4) + '" cy="' + f1(p[1] - 11) + '" r="1.5" fill="#D8FFC4" opacity="0.55"/>');
  }

  function pumpkinCarriage(ctx, gx, gy, zone) {
    var d = gx + gy;
    var orange = ["#FF9A3D", "#E8741F", "#C85A12"];
    var gold = ["#FFD84A", "#F2BC22", "#D9A012"];
    ctx.add(gx, gy, 2, zone, gold, { w: 0.5, h: 0.22, depth: d, keyX: gx });
    ctx.add(gx, gy, 2.22, zone, orange, {
      w: 0.62, h: 0.52, depth: d + 0.01, keyX: gx,
      after: function (px, py, w, h) {
        return '<rect x="' + f1(px - w * 0.42) + '" y="' + f1(py + w * 0.26 + h * 0.14) + '" width="' + f1(w * 0.34) + '" height="' + f1(h * 0.44) + '" rx="1.6" fill="#FFE782" stroke="#B98A2E" stroke-width="0.8"/>' +
          '<line x1="' + f1(px - w * 0.25) + '" y1="' + f1(py + w * 0.26 + h * 0.14) + '" x2="' + f1(px - w * 0.25) + '" y2="' + f1(py + w * 0.26 + h * 0.58) + '" stroke="#B98A2E" stroke-width="0.7"/>';
      }
    });
    ctx.add(gx, gy, 2.82, zone, gold, { w: 0.22, h: 0.22, depth: d + 0.02, keyX: gx });
    var p = ctx.pos(gx, gy, 2.0);
    ctx.addRaw(d + 0.2, 2.0, gx, zone,
      '<circle cx="' + f1(p[0] - 10) + '" cy="' + f1(p[1] + 11) + '" r="5.4" fill="none" stroke="#FFD84A" stroke-width="2.2"/>' +
      '<circle cx="' + f1(p[0] + 10) + '" cy="' + f1(p[1] + 13) + '" r="5.4" fill="none" stroke="#FFD84A" stroke-width="2.2"/>' +
      '<line x1="' + f1(p[0] - 5) + '" y1="' + f1(p[1] + 10) + '" x2="' + f1(p[0] - 20) + '" y2="' + f1(p[1] + 8) + '" stroke="#FFD84A" stroke-width="1.8" stroke-linecap="round"/>');
  }

  function hauntedTower(ctx, gx, gy, zone) {
    var dk = ["#6B5A8E", "#544673", "#40345A"];
    var dk2 = ["#7E6BA6", "#645289", "#4E3F6E"];
    var win = windowAfter(0.34, 0.66, 0.3, 0.58, "#FFE782", "#FFB347", "#4E3F6E");
    var top = stackTower(ctx, gx, gy, zone, [
      { w: 0.42, h: 1.05, cols: dk, after: win },
      { w: 0.52, h: 0.12, cols: dk2 },
      { w: 0.36, h: 0.82, cols: dk2, after: win },
      { w: 0.46, h: 0.12, cols: dk2 },
      { w: 0.4, h: 0.42, cols: ["#FF8A5C", "#E8641F", "#C84C12"] },
      { w: 0.1, h: 0.42, cols: dk }
    ]);
    var p = ctx.pos(gx, gy, top - 0.4);
    ctx.addRaw(gx + gy + 0.4, top + 0.1, gx, zone,
      '<path d="M ' + f1(p[0] + 2) + ' ' + f1(p[1] - 12) + ' q 6 -6 0 -10 q -6 -4 0 -8" fill="none" stroke="#FFB347" stroke-width="1.6" stroke-linecap="round" opacity="0.8"/>' +
      glowDot(p[0], p[1] + 4, 14, "#FFB347", 0.2));
  }

  function ghost(ctx, gx, gy, zone, gz) {
    var p = ctx.pos(gx, gy, gz || 2.5);
    var x = p[0], y = p[1];
    var svg = glowDot(x, y - 6, 15, "#FFF7D6", 0.4) +
      '<path d="M ' + f1(x - 9) + ' ' + f1(y + 3) + ' L ' + f1(x - 9) + ' ' + f1(y - 8) + ' Q ' + f1(x - 9) + ' ' + f1(y - 20) + ' ' + f1(x) + ' ' + f1(y - 20) + ' Q ' + f1(x + 9) + ' ' + f1(y - 20) + ' ' + f1(x + 9) + ' ' + f1(y - 8) + ' L ' + f1(x + 9) + ' ' + f1(y + 3) + ' L ' + f1(x + 5) + ' ' + f1(y) + ' L ' + f1(x + 2) + ' ' + f1(y + 4) + ' L ' + f1(x - 2) + ' ' + f1(y) + ' L ' + f1(x - 5) + ' ' + f1(y + 4) + ' Z" fill="#FFFDF8" stroke="#C9C2E6" stroke-width="1" stroke-linejoin="round"/>' +
      '<ellipse cx="' + f1(x - 3.2) + '" cy="' + f1(y - 11) + '" rx="1.7" ry="2.4" fill="#3A3450"/>' +
      '<ellipse cx="' + f1(x + 3.2) + '" cy="' + f1(y - 11) + '" rx="1.7" ry="2.4" fill="#3A3450"/>' +
      '<ellipse cx="' + f1(x) + '" cy="' + f1(y - 6.4) + '" rx="2" ry="2.6" fill="#3A3450"/>';
    ctx.addRaw(gx + gy, gz || 2.5, gx, zone, svg, 2);
  }

  /* ── 빙하 섬 ── */
  function iceArch(ctx, gx, gy, zone) {
    var ice = ["#F2FCFF", "#C9EAF8", "#A4D4EC"];
    var d = gx + gy;
    ctx.add(gx - 0.32, gy + 0.1, 2, zone, ice, { w: 0.32, h: 1.15, depth: d - 0.22, keyX: gx - 0.32 });
    ctx.add(gx + 0.36, gy + 0.1, 2, zone, ice, { w: 0.32, h: 1.15, depth: d + 0.46, keyX: gx + 0.36 });
    ctx.add(gx + 0.04, gy + 0.1, 3.15, zone, ["#FFFFFF", "#D6EFFA", "#B5DCF0"], { w: 0.78, h: 0.42, depth: d + 0.1, keyX: gx });
    ctx.add(gx + 0.04, gy + 0.1, 3.57, zone, ice, { w: 0.5, h: 0.24, depth: d + 0.1, keyX: gx });
    var p = ctx.pos(gx + 0.04, gy + 0.1, 3.7);
    ctx.addRaw(d + 0.2, 3.7, gx, zone, '<g fill="#FFFFFF" opacity="0.9">' + star4(p[0] - 14, p[1] + 6, 5) + star4(p[0] + 16, p[1] + 12, 4) + '</g>');
  }

  function iceHill(ctx, gx, gy, zone) {
    var ice = ["#EAF7FF", "#C3E4F6", "#A0D0EA"];
    var snow = ["#FFFFFF", "#DCEEFA", "#BFDCF0"];
    var d = gx + gy;
    ctx.add(gx, gy, 2, zone, ice, { w: 0.95, h: 0.8, depth: d, keyX: gx });
    ctx.add(gx, gy, 2.8, zone, snow, { w: 0.72, h: 0.72, depth: d + 0.01, keyX: gx });
    ctx.add(gx, gy, 3.52, zone, ice, { w: 0.48, h: 0.55, depth: d + 0.02, keyX: gx });
    var p = ctx.pos(gx, gy, 2.6);
    ctx.addRaw(d + 0.1, 2.6, gx, zone,
      '<path d="M ' + f1(p[0] + 6) + ' ' + f1(p[1] - 4) + ' Q ' + f1(p[0] + 22) + ' ' + f1(p[1] - 2) + ' ' + f1(p[0] + 24) + ' ' + f1(p[1] + 16) + '" fill="none" stroke="#8FD4F0" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M ' + f1(p[0] + 7) + ' ' + f1(p[1] - 6) + ' Q ' + f1(p[0] + 22) + ' ' + f1(p[1] - 4) + ' ' + f1(p[0] + 24) + ' ' + f1(p[1] + 15) + '" fill="none" stroke="#E8FAFF" stroke-width="1.6" stroke-linecap="round"/>');
  }

  function iceTower(ctx, gx, gy, zone) {
    var ice = ["#F2FCFF", "#C9EAF8", "#A4D4EC"];
    var ice2 = ["#E0F4FF", "#B4DCF2", "#8FCAE6"];
    var win = windowAfter(0.34, 0.66, 0.3, 0.58, "#BFE9FF", "#8FD4FF", "#5A8FB8");
    var top = stackTower(ctx, gx, gy, zone, [
      { w: 0.4, h: 1.05, cols: ice, after: win },
      { w: 0.5, h: 0.14, cols: ice2 },
      { w: 0.34, h: 0.85, cols: ice2, after: win },
      { w: 0.44, h: 0.14, cols: ice },
      { w: 0.3, h: 0.55, cols: ice },
      { w: 0.4, h: 0.1, cols: ice2 },
      { w: 0.12, h: 0.36, cols: ["#FFFFFF", "#D6EFFA", "#B5DCF0"] }
    ]);
    var p = ctx.pos(gx, gy, top);
    ctx.addRaw(gx + gy + 0.3, top + 0.1, gx, zone, '<g fill="#8FD4FF">' + star4(p[0], p[1] - 8, 5.5) + '</g>');
  }

  function seal(ctx, gx, gy, zone) {
    var p = ctx.pos(gx, gy, 2.05);
    var x = p[0], y = p[1];
    var c1 = "#B9C6D2", c2 = "#97A8B8", c3 = "#7F92A5";
    var svg = isoCube(x, y, 8.8, 5.6, c1, c2, c3, "#5F7488", 0.9) +
      isoCube(x + 6.4, y - 2, 4.6, 4.4, c1, c2, c3, "#5F7488", 0.9) +
      '<circle cx="' + f1(x + 6.2) + '" cy="' + f1(y - 1.2) + '" r="1.05" fill="#2D3B48"/>' +
      '<circle cx="' + f1(x + 8.8) + '" cy="' + f1(y - 0.6) + '" r="1.05" fill="#2D3B48"/>' +
      '<circle cx="' + f1(x + 9.6) + '" cy="' + f1(y + 1.6) + '" r="1.3" fill="#3D4C5A"/>' +
      '<circle cx="' + f1(x - 2.4) + '" cy="' + f1(y + 1.6) + '" r="1.5" fill="#DDE7EF" opacity="0.9"/>';
    ctx.addRaw(gx + gy, 2.05, gx, zone, svg);
  }

  function polarBear(ctx, gx, gy, zone) {
    var p = ctx.pos(gx, gy, 2.05);
    var x = p[0], y = p[1];
    var w1 = "#FFFFFF", w2 = "#E6EEF6", w3 = "#CBD9E6";
    var svg = isoCube(x, y, 9, 6, w1, w2, w3, "#7E93A8", 0.9) +
      isoCube(x + 5.8, y - 1.2, 5, 4.8, w1, w2, w3, "#7E93A8", 0.9) +
      '<circle cx="' + f1(x + 4.8) + '" cy="' + f1(y - 7.2) + '" r="2.2" fill="' + w1 + '" stroke="#7E93A8" stroke-width="0.8"/>' +
      '<circle cx="' + f1(x + 8.6) + '" cy="' + f1(y - 7.2) + '" r="2.2" fill="' + w1 + '" stroke="#7E93A8" stroke-width="0.8"/>' +
      '<circle cx="' + f1(x + 6.2) + '" cy="' + f1(y - 3.4) + '" r="1.05" fill="#2D3B48"/>' +
      '<circle cx="' + f1(x + 8.8) + '" cy="' + f1(y - 3.4) + '" r="1.05" fill="#2D3B48"/>' +
      '<ellipse cx="' + f1(x + 7.4) + '" cy="' + f1(y - 0.8) + '" rx="2" ry="1.5" fill="#3D4C5A"/>' +
      '<rect x="' + f1(x - 5) + '" y="' + f1(y + 6.4) + '" width="3" height="5.6" rx="1.2" fill="' + w3 + '"/>' +
      '<rect x="' + f1(x + 2) + '" y="' + f1(y + 6.4) + '" width="3" height="5.6" rx="1.2" fill="' + w3 + '"/>';
    ctx.addRaw(gx + gy, 2.05, gx, zone, svg);
  }

  function penguin(ctx, gx, gy, zone) {
    var p = ctx.pos(gx, gy, 2.05);
    var x = p[0], y = p[1];
    var svg = isoCube(x, y, 6.2, 7.6, "#3A4454", "#2B3340", "#222934", "#141820", 0.9) +
      isoCube(x, y - 6.6, 5.4, 6, "#3A4454", "#2B3340", "#222934", "#141820", 0.9) +
      '<ellipse cx="' + f1(x) + '" cy="' + f1(y + 3) + '" rx="4" ry="5" fill="#FFFFFF"/>' +
      '<ellipse cx="' + f1(x) + '" cy="' + f1(y - 8.4) + '" rx="3.2" ry="4.6" fill="#FFFFFF"/>' +
      '<circle cx="' + f1(x - 1.8) + '" cy="' + f1(y - 11.6) + '" r="0.95" fill="#111111"/>' +
      '<circle cx="' + f1(x + 1.8) + '" cy="' + f1(y - 11.6) + '" r="0.95" fill="#111111"/>' +
      '<polygon points="' + f1(x - 1.8) + ',' + f1(y - 10.2) + ' ' + f1(x + 1.8) + ',' + f1(y - 10.2) + ' ' + f1(x) + ',' + f1(y - 7.6) + '" fill="#FFB020" stroke="#C9820E" stroke-width="0.6"/>' +
      '<ellipse cx="' + f1(x - 5) + '" cy="' + f1(y + 6.4) + '" rx="2.6" ry="1.4" fill="#FFB020"/><ellipse cx="' + f1(x + 5) + '" cy="' + f1(y + 6.4) + '" rx="2.6" ry="1.4" fill="#FFB020"/>';
    ctx.addRaw(gx + gy, 2.05, gx, zone, svg);
  }

  /* ── 기차 섬 ── */
  function railTile(ctx, gx, gy, zone) {
    var d = gx + gy;
    ctx.add(gx, gy, 1.78, zone, ["#B8A98F", "#9A8B72", "#7E705B"], { w: 0.78, h: 0.12, depth: d, keyX: gx, sw: 0.8 });
    var p = ctx.pos(gx, gy, 1.9);
    var s = "";
    for (var i = -2; i <= 2; i++) {
      s += '<line x1="' + f1(p[0] + i * 5.4 - 2.6) + '" y1="' + f1(p[1] + i * 2.8 - 0.8) + '" x2="' + f1(p[0] + i * 5.4 + 2.6) + '" y2="' + f1(p[1] + i * 2.8 + 2) + '" stroke="#7A5A38" stroke-width="1.8" stroke-linecap="round"/>';
    }
    s += '<line x1="' + f1(p[0] - 13) + '" y1="' + f1(p[1] - 1.6) + '" x2="' + f1(p[0] + 13) + '" y2="' + f1(p[1] + 5.2) + '" stroke="#8C97A6" stroke-width="1.5" stroke-linecap="round"/>' +
      '<line x1="' + f1(p[0] - 13) + '" y1="' + f1(p[1] + 1.4) + '" x2="' + f1(p[0] + 13) + '" y2="' + f1(p[1] + 8.2) + '" stroke="#8C97A6" stroke-width="1.5" stroke-linecap="round"/>';
    ctx.addRaw(d + 0.01, 1.9, gx, zone, s);
  }

  function steamEngine(ctx, gx, gy, zone) {
    var d = gx + gy;
    var red = ["#E8504B", "#C73C38", "#A82E2B"];
    var dark = ["#3A3A42", "#2B2B33", "#222229"];
    var gold = ["#FFD84A", "#F2BC22", "#D9A012"];
    var cab = ctx.add(gx + 0.58, gy - 0.58, 2.05, zone, red, {
      w: 0.42, h: 0.95, depth: d + 0.01, keyX: gx + 0.58,
      after: function (px, py, w, h) {
        return '<rect x="' + f1(px - w * 0.46) + '" y="' + f1(py + w * 0.26 + h * 0.14) + '" width="' + f1(w * 0.36) + '" height="' + f1(h * 0.34) + '" rx="1.4" fill="#FFE782" stroke="#7A4A2A" stroke-width="0.8"/>';
      }
    });
    ctx.add(gx + 0.58, gy - 0.58, 3.0, zone, dark, { w: 0.48, h: 0.16, depth: d + 0.01, keyX: gx + 0.58 });
    ctx.add(gx - 0.05, gy + 0.05, 2.05, zone, red, {
      w: 0.42, h: 0.5, depth: d + 0.02, keyX: gx,
      after: function (px, py, w, h) {
        return '<circle cx="' + f1(px - w * 0.45) + '" cy="' + f1(py + w * 0.26 + h * 0.6) + '" r="2.4" fill="#8FD4FF" stroke="#2F6B96" stroke-width="0.8"/>';
      }
    });
    ctx.add(gx - 0.05, gy + 0.05, 2.55, zone, gold, { w: 0.3, h: 0.14, depth: d + 0.03, keyX: gx });
    ctx.add(gx - 0.05, gy + 0.05, 2.69, zone, dark, { w: 0.15, h: 0.42, depth: d + 0.04, keyX: gx });
    ctx.add(gx - 0.05, gy + 0.05, 3.11, zone, gold, { w: 0.19, h: 0.1, depth: d + 0.04, keyX: gx });
    var p = ctx.pos(gx - 0.05, gy + 0.05, 3.3);
    ctx.addRaw(d + 0.06, 3.3, gx, zone,
      '<circle cx="' + f1(p[0] - 2) + '" cy="' + f1(p[1] - 4) + '" r="4.2" fill="#FFFFFF" opacity="0.85"/>' +
      '<circle cx="' + f1(p[0] + 3) + '" cy="' + f1(p[1] - 10) + '" r="5" fill="#FFFFFF" opacity="0.75"/>' +
      '<circle cx="' + f1(p[0] - 4) + '" cy="' + f1(p[1] - 15) + '" r="4" fill="#FFFFFF" opacity="0.65"/>' +
      // 바퀴
      '<circle cx="' + f1(p[0] - 10) + '" cy="' + f1(p[1] + 18) + '" r="4" fill="#2B2B33" stroke="#141418" stroke-width="0.8"/><circle cx="' + f1(p[0] - 10) + '" cy="' + f1(p[1] + 18) + '" r="1.3" fill="#C9C4B8"/>' +
      '<circle cx="' + f1(p[0] + 3) + '" cy="' + f1(p[1] + 21) + '" r="4" fill="#2B2B33" stroke="#141418" stroke-width="0.8"/><circle cx="' + f1(p[0] + 3) + '" cy="' + f1(p[1] + 21) + '" r="1.3" fill="#C9C4B8"/>' +
      '<circle cx="' + f1(p[0] + 16) + '" cy="' + f1(p[1] + 16) + '" r="4" fill="#2B2B33" stroke="#141418" stroke-width="0.8"/><circle cx="' + f1(p[0] + 16) + '" cy="' + f1(p[1] + 16) + '" r="1.3" fill="#C9C4B8"/>');
  }

  function freightCar(ctx, gx, gy, zone, o) {
    o = o || {};
    var d = gx + gy;
    var col = o.col || ["#3F7FBF", "#2F659E", "#254F80"];
    var dark = ["#3A3A42", "#2B2B33", "#222229"];
    ctx.add(gx, gy, 2.05, zone, col, { w: 0.46, h: 0.55, depth: d, keyX: gx });
    ctx.add(gx, gy, 2.6, zone, o.load || ["#FFD84A", "#F2BC22", "#D9A012"], { w: 0.34, h: 0.26, depth: d + 0.01, keyX: gx });
    var p = ctx.pos(gx, gy, 2.05);
    ctx.addRaw(d + 0.05, 2.05, gx, zone,
      '<circle cx="' + f1(p[0] - 8) + '" cy="' + f1(p[1] + 15) + '" r="3.8" fill="#2B2B33" stroke="#141418" stroke-width="0.8"/>' +
      '<circle cx="' + f1(p[0] + 5) + '" cy="' + f1(p[1] + 17.6) + '" r="3.8" fill="#2B2B33" stroke="#141418" stroke-width="0.8"/>');
  }

  function tunnelHill(ctx, gx, gy, zone, W) {
    var rock = ["#9AA38E", "#7E8874", "#67705E"];
    var d = gx + gy;
    ctx.add(gx, gy, 2, zone, rock, { w: 1.15, h: 0.9, depth: d, keyX: gx });
    ctx.add(gx, gy, 2.9, zone, [W.top, rock[1], rock[2]], { w: 0.85, h: 0.8, depth: d + 0.01, keyX: gx });
    ctx.add(gx, gy, 3.7, zone, ["#A8B49A", rock[1], rock[2]], { w: 0.52, h: 0.6, depth: d + 0.02, keyX: gx });
    var p = ctx.pos(gx, gy, 2);
    ctx.addRaw(d + 0.05, 2.02, gx, zone,
      '<path d="M ' + f1(p[0] - 11) + ' ' + f1(p[1] + 12) + ' L ' + f1(p[0] - 11) + ' ' + f1(p[1] + 5) + ' Q ' + f1(p[0] - 2) + ' ' + f1(p[1] - 5) + ' ' + f1(p[0] + 7) + ' ' + f1(p[1] + 5) + ' L ' + f1(p[0] + 7) + ' ' + f1(p[1] + 12) + ' Z" fill="#2C2E33" stroke="#1A1C20" stroke-width="0.9" stroke-linejoin="round"/>' +
      '<path d="M ' + f1(p[0] - 9) + ' ' + f1(p[1] + 10) + ' L ' + f1(p[0] - 9) + ' ' + f1(p[1] + 5) + '" stroke="#C9C4B8" stroke-width="1.2"/>');
  }

  function waterTower(ctx, gx, gy, zone) {
    var wood = ["#C99A63", "#AD7E4B", "#936A3C"];
    var metal = ["#8FB8D8", "#6E9BC0", "#557FA3"];
    var d = gx + gy;
    ctx.add(gx - 0.28, gy + 0.06, 2, zone, wood, { w: 0.1, h: 0.85, depth: d - 0.2, keyX: gx - 0.28 });
    ctx.add(gx + 0.28, gy + 0.06, 2, zone, wood, { w: 0.1, h: 0.85, depth: d + 0.32, keyX: gx + 0.28 });
    ctx.add(gx, gy + 0.06, 2.85, zone, wood, { w: 0.62, h: 0.16, depth: d + 0.05, keyX: gx });
    ctx.add(gx, gy + 0.06, 3.01, zone, metal, { w: 0.56, h: 0.62, depth: d + 0.06, keyX: gx });
    ctx.add(gx, gy + 0.06, 3.63, zone, ["#B7D4EC", metal[1], metal[2]], { w: 0.6, h: 0.12, depth: d + 0.07, keyX: gx });
    ctx.add(gx, gy + 0.06, 3.75, zone, ["#E8504B", "#C73C38", "#A82E2B"], { w: 0.2, h: 0.24, depth: d + 0.08, keyX: gx });
  }

  function signalTower(ctx, gx, gy, zone) {
    var wood = ["#C99A63", "#AD7E4B", "#936A3C"];
    var red = ["#E8504B", "#C73C38", "#A82E2B"];
    var d = gx + gy;
    ctx.add(gx, gy, 2, zone, wood, { w: 0.3, h: 1.05, depth: d, keyX: gx });
    ctx.add(gx, gy, 3.05, zone, wood, { w: 0.42, h: 0.36, depth: d + 0.01, keyX: gx, after: windowAfter(0.3, 0.7, 0.24, 0.7, "#FFE782", "#FFD54A", "#7A5A38") });
    ctx.add(gx, gy, 3.41, zone, red, { w: 0.52, h: 0.1, depth: d + 0.02, keyX: gx });
    ctx.add(gx, gy, 3.51, zone, wood, { w: 0.14, h: 0.28, depth: d + 0.03, keyX: gx });
    var p = ctx.pos(gx, gy, 3.75);
    ctx.addRaw(d + 0.04, 3.75, gx, zone,
      '<line x1="' + f1(p[0]) + '" y1="' + f1(p[1]) + '" x2="' + f1(p[0] + 12) + '" y2="' + f1(p[1] - 4) + '" stroke="#5A4233" stroke-width="2" stroke-linecap="round"/>' +
      '<circle cx="' + f1(p[0] + 13) + '" cy="' + f1(p[1] - 5) + '" r="4.6" fill="#FF6B6B" stroke="#B33D3D" stroke-width="0.9"/>' +
      glowDot(p[0] + 13, p[1] - 5, 9, "#FF6B6B", 0.28));
  }

  /* ── 대나무 사원 섬 ── */
  function stoneGate(ctx, gx, gy, zone) {
    var stone = ["#C9C4B8", "#A8A396", "#8B867B"];
    var teal = ["#4FA89A", "#3A8A7E", "#2E7268"];
    var d = gx + gy;
    ctx.add(gx - 0.3, gy + 0.08, 2, zone, stone, { w: 0.26, h: 1.1, depth: d - 0.22, keyX: gx - 0.3 });
    ctx.add(gx + 0.32, gy + 0.08, 2, zone, stone, { w: 0.26, h: 1.1, depth: d + 0.4, keyX: gx + 0.32 });
    ctx.add(gx + 0.01, gy + 0.08, 3.1, zone, stone, { w: 0.7, h: 0.26, depth: d + 0.1, keyX: gx });
    ctx.add(gx + 0.01, gy + 0.08, 3.36, zone, teal, { w: 0.86, h: 0.22, depth: d + 0.1, keyX: gx });
    ctx.add(gx + 0.01, gy + 0.08, 3.58, zone, teal, { w: 0.5, h: 0.16, depth: d + 0.1, keyX: gx });
  }

  function pondBridge(ctx, gx, gy, zone, W) {
    var d = gx + gy;
    ctx.add(gx, gy, 1, zone, [W.water, W.waterL, W.waterR], { w: 0.85, h: 0.3, depth: d, keyX: gx, sw: 0.9 });
    var p = ctx.pos(gx, gy, 1.35);
    ctx.addRaw(d + 0.02, 1.4, gx, zone,
      '<path d="M ' + f1(p[0] - 19) + ' ' + f1(p[1] + 6) + ' Q ' + f1(p[0]) + ' ' + f1(p[1] - 12) + ' ' + f1(p[0] + 19) + ' ' + f1(p[1] + 6) + '" fill="none" stroke="#C9433F" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M ' + f1(p[0] - 19) + ' ' + f1(p[1] + 3) + ' Q ' + f1(p[0]) + ' ' + f1(p[1] - 15) + ' ' + f1(p[0] + 19) + ' ' + f1(p[1] + 3) + '" fill="none" stroke="#E8625C" stroke-width="2" stroke-linecap="round"/>' +
      '<line x1="' + f1(p[0] - 12) + '" y1="' + f1(p[1] - 9) + '" x2="' + f1(p[0] - 12) + '" y2="' + f1(p[1] - 16) + '" stroke="#B83732" stroke-width="1.6"/>' +
      '<line x1="' + f1(p[0]) + '" y1="' + f1(p[1] - 12) + '" x2="' + f1(p[0]) + '" y2="' + f1(p[1] - 19) + '" stroke="#B83732" stroke-width="1.6"/>' +
      '<line x1="' + f1(p[0] + 12) + '" y1="' + f1(p[1] - 9) + '" x2="' + f1(p[0] + 12) + '" y2="' + f1(p[1] - 16) + '" stroke="#B83732" stroke-width="1.6"/>');
  }

  function pagodaTower(ctx, gx, gy, zone, o) {
    o = o || {};
    var wall = o.wall || ["#B98A56", "#9C7042", "#84603A"];
    var roof = o.roof || ["#3F8F7A", "#2F7564", "#26604F"];
    var top = stackTower(ctx, gx, gy, zone, [
      { w: 0.46, h: 0.5, cols: wall, after: windowAfter(0.3, 0.7, 0.3, 0.66, "#FFE782", "#FFD54A", "#5A3A1E") },
      { w: 0.72, h: 0.14, cols: roof },
      { w: 0.4, h: 0.46, cols: wall, after: windowAfter(0.3, 0.7, 0.3, 0.66, "#FFE782", "#FFD54A", "#5A3A1E") },
      { w: 0.62, h: 0.14, cols: roof },
      { w: 0.34, h: 0.42, cols: wall, after: windowAfter(0.3, 0.7, 0.3, 0.66, "#FFE782", "#FFD54A", "#5A3A1E") },
      { w: 0.54, h: 0.14, cols: roof },
      { w: 0.28, h: 0.36, cols: wall },
      { w: 0.44, h: 0.12, cols: roof },
      { w: 0.1, h: 0.4, cols: ["#FFD84A", "#F2BC22", "#D9A012"] }
    ]);
    return top;
  }

  function goldenPagoda(ctx, gx, gy, zone) {
    var gold = ["#FFE07A", "#F2C13C", "#D8A020"];
    var red = ["#E8625C", "#C94842", "#A83430"];
    var cream = ["#FFF1D0", "#EBD8B0", "#D2BC90"];
    var win = windowAfter(0.3, 0.7, 0.3, 0.62, "#C94842", null, "#8A2E2A");
    var top = stackTower(ctx, gx, gy, zone, [
      { w: 0.42, h: 0.5, cols: cream, after: win },
      { w: 0.62, h: 0.12, cols: red },
      { w: 0.34, h: 0.42, cols: cream, after: win },
      { w: 0.52, h: 0.12, cols: red },
      { w: 0.26, h: 0.36, cols: cream },
      { w: 0.42, h: 0.1, cols: red },
      { w: 0.26, h: 0.3, cols: gold },
      { w: 0.1, h: 0.3, cols: gold }
    ]);
    var p = ctx.pos(gx, gy, top);
    ctx.addRaw(gx + gy + 0.3, top + 0.1, gx, zone, glowDot(p[0], p[1] - 4, 13, "#FFE066", 0.35) + '<circle cx="' + f1(p[0]) + '" cy="' + f1(p[1] - 4) + '" r="5" fill="#FFE066" stroke="#C69A1E" stroke-width="1"/>');
  }

  function panda(ctx, gx, gy, zone) {
    var p = ctx.pos(gx, gy, 2.05);
    var x = p[0], y = p[1];
    var w1 = "#FFFFFF", w2 = "#E9E9EF", w3 = "#CFCFD8";
    var k1 = "#2E2E36", k2 = "#1F1F26", k3 = "#16161C";
    var svg = isoCube(x, y, 9, 6.4, w1, w2, w3, "#5A5A66", 0.9) +
      isoCube(x, y - 6.4, 7.2, 5.8, w1, w2, w3, "#5A5A66", 0.9) +
      isoCube(x - 5, y - 12.6, 3, 2.8, k1, k2, k3, "#111116", 0.85) +
      isoCube(x + 5, y - 12.6, 3, 2.8, k1, k2, k3, "#111116", 0.85) +
      '<ellipse cx="' + f1(x - 2.6) + '" cy="' + f1(y - 8.8) + '" rx="2.4" ry="3" fill="' + k1 + '" transform="rotate(-18 ' + f1(x - 2.6) + ' ' + f1(y - 8.8) + ')"/>' +
      '<ellipse cx="' + f1(x + 2.6) + '" cy="' + f1(y - 8.8) + '" rx="2.4" ry="3" fill="' + k1 + '" transform="rotate(18 ' + f1(x + 2.6) + ' ' + f1(y - 8.8) + ')"/>' +
      '<circle cx="' + f1(x - 2.4) + '" cy="' + f1(y - 8.6) + '" r="0.8" fill="#FFFFFF"/>' +
      '<circle cx="' + f1(x + 2.4) + '" cy="' + f1(y - 8.6) + '" r="0.8" fill="#FFFFFF"/>' +
      '<ellipse cx="' + f1(x) + '" cy="' + f1(y - 5.4) + '" rx="1.6" ry="1.1" fill="' + k1 + '"/>' +
      '<path d="M ' + f1(x - 2) + ' ' + f1(y - 3.6) + ' q 2 1.6 4 0" fill="none" stroke="' + k1 + '" stroke-width="1" stroke-linecap="round"/>' +
      '<ellipse cx="' + f1(x - 5.4) + '" cy="' + f1(y + 4) + '" rx="3" ry="4.4" fill="' + k1 + '"/>' +
      '<ellipse cx="' + f1(x + 5.4) + '" cy="' + f1(y + 4) + '" rx="3" ry="4.4" fill="' + k1 + '"/>';
    ctx.addRaw(gx + gy, 2.05, gx, zone, svg);
  }

  /* ── 버섯 숲 섬 ── */
  function smallMushroom(ctx, gx, gy, zone, cap, scale) {
    var s = scale || 1;
    ctx.add(gx, gy, 2, zone, ["#FFF4E0", "#EAD9BC", "#D4BE9C"], { w: 0.13 * s, h: 0.3 * s, depth: gx + gy, keyX: gx, sw: 0.8 });
    ctx.add(gx, gy, 2 + 0.3 * s, zone, cap || ["#FF7A7A", "#E85A5A", "#C94242"], {
      w: 0.34 * s, h: 0.2 * s, depth: gx + gy + 0.01, keyX: gx, sw: 0.85,
      after: function (px, py, w) {
        return '<circle cx="' + f1(px - w * 0.36) + '" cy="' + f1(py - w * 0.05) + '" r="' + f1(w * 0.14) + '" fill="#FFFFFF" opacity="0.9"/>' +
          '<circle cx="' + f1(px + w * 0.3) + '" cy="' + f1(py + w * 0.12) + '" r="' + f1(w * 0.11) + '" fill="#FFFFFF" opacity="0.9"/>';
      }
    });
  }

  function giantMushroom(ctx, gx, gy, zone, o) {
    o = o || {};
    var stemH = o.stemH || 0.95, stemW = o.stemW || 0.36, capW = o.capW || 1.05, capH = o.capH || 0.55;
    var stemCols = o.stemCols || ["#FFF4E0", "#EAD9BC", "#D4BE9C"];
    var capCols = o.capCols || ["#FF6B6B", "#E04B4B", "#C23A3A"];
    var d = gx + gy;
    ctx.add(gx, gy, 2, zone, stemCols, {
      w: stemW, h: stemH, depth: d, keyX: gx,
      after: (o.door || o.window) ? function (px, py, w, h) { return facade(px, py, w, h, o); } : null
    });
    var capTop = 2 + stemH * 0.92;
    var dots = o.dots || [[-0.42, -0.08, 0.16], [0.34, -0.14, 0.14], [0.02, 0.34, 0.13], [-0.2, 0.1, 0.09]];
    ctx.add(gx, gy, capTop, zone, capCols, {
      w: capW, h: capH, depth: d + 0.01, keyX: gx, sw: 0.95,
      after: function (px, py, w) {
        var s = "";
        if (o.rainbow) {
          s += fanStripes(px, py, w, o.rainbow);
        } else {
          dots.forEach(function (dt) {
            s += '<ellipse cx="' + f1(px + dt[0] * w) + '" cy="' + f1(py + dt[1] * w * 0.52 - dt[2] * w * 0.15) + '" rx="' + f1(dt[2] * w) + '" ry="' + f1(dt[2] * w * 0.5) + '" fill="' + (o.spot || "#FFF8EC") + '"/>';
          });
        }
        return s;
      }
    });
    ctx.add(gx, gy, capTop + capH * 0.9, zone, o.tipCols || capCols, { w: 0.42, h: 0.26, depth: d + 0.02, keyX: gx, sw: 0.9 });
  }

  function glowPlant(ctx, gx, gy, zone) {
    var d = gx + gy;
    ctx.add(gx, gy, 2, zone, ["#4E8B6A", "#3C7054", "#2F5B44"], { w: 0.12, h: 0.4, depth: d, keyX: gx, sw: 0.8 });
    var p = ctx.pos(gx, gy, 2.42);
    ctx.addRaw(d + 0.01, 2.42, gx, zone,
      glowDot(p[0], p[1] - 3, 10, "#C8FF7A", 0.35) +
      '<circle cx="' + f1(p[0]) + '" cy="' + f1(p[1] - 3) + '" r="4.2" fill="#E8FF9C" stroke="#9BD64E" stroke-width="0.9"/>' +
      '<ellipse cx="' + f1(p[0] - 3.4) + '" cy="' + f1(p[1] + 1) + '" rx="3" ry="1.6" fill="#6DB85A" transform="rotate(-20 ' + f1(p[0] - 3.4) + ' ' + f1(p[1] + 1) + ')"/>' +
      '<ellipse cx="' + f1(p[0] + 3.4) + '" cy="' + f1(p[1] + 1) + '" rx="3" ry="1.6" fill="#6DB85A" transform="rotate(20 ' + f1(p[0] + 3.4) + ' ' + f1(p[1] + 1) + ')"/>');
  }

  function stump(ctx, gx, gy, zone) {
    var bark = ["#B98A56", "#9C7042", "#84603A"];
    var ring = ["#E8C98A", "#D4B070", "#BE9A5E"];
    var d = gx + gy;
    ctx.add(gx, gy, 2, zone, bark, { w: 0.6, h: 0.7, depth: d, keyX: gx });
    ctx.add(gx, gy, 2.7, zone, ring, {
      w: 0.5, h: 0.14, depth: d + 0.01, keyX: gx,
      after: function (px, py, w) {
        return '<ellipse cx="' + f1(px) + '" cy="' + f1(py) + '" rx="' + f1(w * 0.55) + '" ry="' + f1(w * 0.28) + '" fill="none" stroke="#B8945A" stroke-width="0.9"/>' +
          '<ellipse cx="' + f1(px) + '" cy="' + f1(py) + '" rx="' + f1(w * 0.22) + '" ry="' + f1(w * 0.11) + '" fill="none" stroke="#B8945A" stroke-width="0.8"/>';
      }
    });
    ctx.add(gx + 0.38, gy + 0.3, 2, zone, ["#FF7A7A", "#E85A5A", "#C94242"], { w: 0.26, h: 0.26, depth: d + 0.3, keyX: gx + 0.38 });
  }

  function snail(ctx, gx, gy, zone) {
    var p = ctx.pos(gx, gy, 2.05);
    var x = p[0], y = p[1];
    var svg = isoCube(x - 2.4, y, 8, 4.6, "#C6EE8F", "#9CD46A", "#7FB852", "#4E7F30", 0.9) +
      '<circle cx="' + f1(x + 4.4) + '" cy="' + f1(y - 6) + '" r="8.6" fill="#FFB86B" stroke="#B96E22" stroke-width="1.1"/>' +
      '<path d="M ' + f1(x + 4.4) + ' ' + f1(y - 6) + ' m -1 0 a 1 1 0 1 1 2 0 a 2.6 2.6 0 1 1 -5.2 0 a 4.2 4.2 0 1 1 8.4 0 a 5.8 5.8 0 1 1 -11.6 0 a 7.4 7.4 0 1 1 14.8 0" fill="none" stroke="#B96E22" stroke-width="1.4" stroke-linecap="round"/>' +
      '<line x1="' + f1(x - 6.4) + '" y1="' + f1(y + 1) + '" x2="' + f1(x - 8.8) + '" y2="' + f1(y - 7) + '" stroke="#7FB852" stroke-width="1.6" stroke-linecap="round"/>' +
      '<line x1="' + f1(x - 3.4) + '" y1="' + f1(y + 0.6) + '" x2="' + f1(x - 3) + '" y2="' + f1(y - 8) + '" stroke="#7FB852" stroke-width="1.6" stroke-linecap="round"/>' +
      '<circle cx="' + f1(x - 8.8) + '" cy="' + f1(y - 8) + '" r="1.6" fill="#3C342E"/><circle cx="' + f1(x - 3) + '" cy="' + f1(y - 9) + '" r="1.6" fill="#3C342E"/>';
    ctx.addRaw(gx + gy, 2.05, gx, zone, svg);
  }

  /* ── 번개 수정 협곡 섬 ── */
  function crystalSpire(ctx, gx, gy, zone, col, n, w) {
    var c = col || ["#8FF2FF", "#5ED3E8", "#3FB5CE"];
    n = n || 3; w = w || 0.32;
    var d = gx + gy;
    for (var i = 0; i < n; i++) {
      var ww = w * (1 - i * 0.17);
      var last = i === n - 1;
      ctx.add(gx, gy, 2 + i * 0.55, zone, c, {
        w: ww, h: last ? 0.52 : 0.62, depth: d + i * 0.02, keyX: gx, sw: 0.9,
        after: last ? function (px, py, pw) {
          return '<line x1="' + f1(px - pw * 0.3) + '" y1="' + f1(py - pw * 0.08) + '" x2="' + f1(px + pw * 0.05) + '" y2="' + f1(py + pw * 0.24) + '" stroke="#FFFFFF" stroke-width="1.2" stroke-linecap="round" opacity="0.85"/>';
        } : null
      });
    }
  }

  function crystalCluster(ctx, gx, gy, zone, big) {
    var s = big ? 1 : 0.72;
    crystalSpire(ctx, gx, gy, zone, ["#8FF2FF", "#5ED3E8", "#3FB5CE"], big ? 4 : 3, 0.34 * s + 0.08);
    crystalSpire(ctx, gx + 0.46 * s, gy + 0.1, zone, ["#D6B4FF", "#B48CF2", "#946FDB"], 3, 0.26 * s + 0.08);
    crystalSpire(ctx, gx - 0.2 * s, gy + 0.32 * s, zone, ["#FFE38A", "#F5C84F", "#DCAA36"], 2, 0.24 * s + 0.08);
  }

  function lightningSpire(ctx, gx, gy, zone) {
    var d = gx + gy;
    var y = ["#FFF2A0", "#FFD84A", "#E8B620"];
    ctx.add(gx, gy, 2, zone, ["#6E6A94", "#57537A", "#474366"], { w: 0.6, h: 0.55, depth: d, keyX: gx });
    ctx.add(gx, gy, 2.55, zone, ["#8FF2FF", "#5ED3E8", "#3FB5CE"], { w: 0.3, h: 0.85, depth: d + 0.01, keyX: gx });
    ctx.add(gx, gy, 3.4, zone, y, { w: 0.26, h: 0.75, depth: d + 0.02, keyX: gx });
    var p = ctx.pos(gx, gy, 4.05);
    ctx.addRaw(d + 0.05, 4.05, gx, zone,
      glowDot(p[0], p[1] - 2, 17, "#FFE066", 0.3) +
      '<polygon points="' + f1(p[0] + 2) + ',' + f1(p[1] - 8) + ' ' + f1(p[0] + 10) + ',' + f1(p[1] - 8) + ' ' + f1(p[0] + 4) + ',' + f1(p[1] + 1) + ' ' + f1(p[0] + 9) + ',' + f1(p[1] + 1) + ' ' + f1(p[0] + 1) + ',' + f1(p[1] + 12) + ' ' + f1(p[0] + 4) + ',' + f1(p[1] + 3) + ' ' + f1(p[0] - 1) + ',' + f1(p[1] + 3) + ' Z" fill="#FFF07A" stroke="#E0B820" stroke-width="0.8" stroke-linejoin="round"/>');
  }

  function crystalTower(ctx, gx, gy, zone) {
    var stone = ["#7C7896", "#615D78", "#4F4B63"];
    var top = stackTower(ctx, gx, gy, zone, [
      { w: 0.4, h: 0.9, cols: stone, after: windowAfter(0.34, 0.66, 0.3, 0.6, "#8FF2FF", "#5ED3E8", "#2F2B42") },
      { w: 0.5, h: 0.12, cols: ["#8B87A8", stone[1], stone[2]] },
      { w: 0.34, h: 0.72, cols: stone, after: windowAfter(0.34, 0.66, 0.3, 0.6, "#D6B4FF", "#B48CF2", "#2F2B42") },
      { w: 0.44, h: 0.12, cols: ["#8B87A8", stone[1], stone[2]] },
      { w: 0.32, h: 0.5, cols: ["#8FF2FF", "#5ED3E8", "#3FB5CE"] },
      { w: 0.14, h: 0.36, cols: ["#FFF2A0", "#FFD84A", "#E8B620"] }
    ]);
    var p = ctx.pos(gx, gy, top);
    ctx.addRaw(gx + gy + 0.3, top + 0.1, gx, zone, glowDot(p[0], p[1] - 4, 14, "#8FF2FF", 0.4) + '<circle cx="' + f1(p[0]) + '" cy="' + f1(p[1] - 4) + '" r="5" fill="#8FF2FF" stroke="#3FB5CE" stroke-width="1"/>');
  }

  function crystalGolem(ctx, gx, gy, zone) {
    var p = ctx.pos(gx, gy, 2.05);
    var x = p[0], y = p[1];
    var r = "#7C7896", rl = "#615D78", rr = "#4F4B63";
    var svg = isoCube(x, y, 9, 7, r, rl, rr, "#2F2B42", 1) +
      isoCube(x, y - 7.4, 6.6, 5.4, "#8B87A8", rl, rr, "#2F2B42", 1) +
      isoCube(x - 8.4, y - 1, 3.4, 4.6, r, rl, rr, "#2F2B42", 0.9) +
      isoCube(x + 8.4, y - 1, 3.4, 4.6, r, rl, rr, "#2F2B42", 0.9) +
      '<ellipse cx="' + f1(x - 2.2) + '" cy="' + f1(y - 10.4) + '" rx="1.5" ry="1.9" fill="#8FF2FF" stroke="#3FB5CE" stroke-width="0.6"/>' +
      '<ellipse cx="' + f1(x + 2.2) + '" cy="' + f1(y - 10.4) + '" rx="1.5" ry="1.9" fill="#8FF2FF" stroke="#3FB5CE" stroke-width="0.6"/>' +
      glowDot(x, y - 0.6, 9, "#8FF2FF", 0.35) +
      '<polygon points="' + f1(x) + ',' + f1(y - 4) + ' ' + f1(x + 3.6) + ',' + f1(y - 0.6) + ' ' + f1(x) + ',' + f1(y + 3.6) + ' ' + f1(x - 3.6) + ',' + f1(y - 0.6) + '" fill="#8FF2FF" stroke="#3FB5CE" stroke-width="0.9"/>';
    ctx.addRaw(gx + gy, 2.05, gx, zone, svg);
  }

  function lightningPool(ctx, gx, gy, zone, W) {
    var d = gx + gy;
    ctx.add(gx, gy, 1, zone, ["#5ED3E8", "#3FB5CE", "#2F95AE"], { w: 0.85, h: 0.3, depth: d, keyX: gx, sw: 0.9 });
    var p = ctx.pos(gx, gy, 1.4);
    ctx.addRaw(d + 0.02, 1.4, gx, zone,
      glowDot(p[0], p[1], 15, "#8FF2FF", 0.4) +
      '<polyline points="' + f1(p[0] - 14) + ',' + f1(p[1] + 2) + ' ' + f1(p[0] - 7) + ',' + f1(p[1] - 4) + ' ' + f1(p[0] - 2) + ',' + f1(p[1] + 2) + ' ' + f1(p[0] + 4) + ',' + f1(p[1] - 5) + ' ' + f1(p[0] + 9) + ',' + f1(p[1] + 2) + ' ' + f1(p[0] + 15) + ',' + f1(p[1] - 2) + '" fill="none" stroke="#FFF07A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>');
  }

  /* ── 놀이공원 서커스 섬 ── */
  function flagPole(ctx, gx, gy, zone, col, h) {
    h = h || 1.6;
    var p = ctx.add(gx, gy, 2, zone, ["#8A6A52", "#6F5340", "#5A4233"], { w: 0.08, h: h, depth: gx + gy, keyX: gx, sw: 0.8 });
    var topY = p.y - h * 13;
    ctx.addRaw(gx + gy + 0.01, 2 + h, gx, zone,
      '<path d="M ' + f1(p.x) + ' ' + f1(topY) + ' L ' + f1(p.x + 15) + ' ' + f1(topY + 4.4) + ' L ' + f1(p.x) + ' ' + f1(topY + 9.4) + ' Z" fill="' + (col || "#FF6B6B") + '" stroke="#00000033" stroke-width="0.6" stroke-linejoin="round"/>');
  }

  function balloons(ctx, gx, gy, zone) {
    var p = ctx.add(gx, gy, 2, zone, ["#FFF4D8", "#EAD8B0", "#D2BC90"], { w: 0.16, h: 0.24, depth: gx + gy, keyX: gx, sw: 0.8 });
    var x = p.x, y = p.y - 3;
    var cols = ["#FF6B6B", "#FFD84A", "#7FD0FF", "#8EE6A8", "#C3A6FF"];
    var s = "";
    for (var i = 0; i < 4; i++) {
      var bx = x + [-9, 3, -4, 10][i], by = y - [20, 26, 32, 22][i];
      s += '<line x1="' + f1(x) + '" y1="' + f1(y) + '" x2="' + f1(bx) + '" y2="' + f1(by + 6) + '" stroke="#B8A98F" stroke-width="0.8"/>' +
        '<ellipse cx="' + f1(bx) + '" cy="' + f1(by) + '" rx="5.2" ry="6.4" fill="' + cols[i] + '" stroke="#00000026" stroke-width="0.7"/>' +
        '<ellipse cx="' + f1(bx - 1.6) + '" cy="' + f1(by - 2) + '" rx="1.4" ry="2" fill="#FFFFFF" opacity="0.6"/>';
    }
    ctx.addRaw(gx + gy + 0.02, 3.4, gx, zone, s);
  }

  function carousel(ctx, gx, gy, zone) {
    var d = gx + gy;
    ctx.add(gx, gy, 2, zone, ["#FFF4D8", "#EAD8B0", "#D2BC90"], { w: 0.56, h: 0.24, depth: d, keyX: gx });
    var p = ctx.pos(gx, gy, 2.6);
    var x = p[0], y = p[1];
    ctx.addRaw(d + 0.01, 2.6, gx, zone,
      '<line x1="' + f1(x - 10) + '" y1="' + f1(y - 14) + '" x2="' + f1(x - 10) + '" y2="' + f1(y + 9) + '" stroke="#FFD84A" stroke-width="1.5"/>' +
      '<line x1="' + f1(x + 9) + '" y1="' + f1(y - 14) + '" x2="' + f1(x + 9) + '" y2="' + f1(y + 10) + '" stroke="#FFD84A" stroke-width="1.5"/>' +
      '<rect x="' + f1(x - 14) + '" y="' + f1(y - 3) + '" width="7" height="9.6" rx="2.6" fill="#FFFFFF" stroke="#C9B79C" stroke-width="0.8"/>' +
      '<rect x="' + f1(x + 5) + '" y="' + f1(y - 1) + '" width="7" height="9.6" rx="2.6" fill="#FFB7CF" stroke="#D98BA8" stroke-width="0.8"/>');
    ctx.add(gx, gy, 3.1, zone, ["#FF6B6B", "#E04B4B", "#C23A3A"], {
      w: 0.78, h: 0.42, depth: d + 0.03, keyX: gx, sw: 1,
      after: function (px, py, w) { return fanStripes(px, py, w, ["#FF6B6B", "#FFFDF4", "#FF6B6B", "#FFFDF4", "#FF6B6B", "#FFFDF4"]); }
    });
    ctx.add(gx, gy, 3.52, zone, ["#FFE066", "#F2C22E", "#D9A812"], { w: 0.12, h: 0.3, depth: d + 0.04, keyX: gx });
  }

  function ferrisWheel(ctx, gx, gy, zone) {
    var d = gx + gy;
    var frame = ["#8FA8C8", "#6E88AC", "#566F92"];
    ctx.add(gx, gy, 2, zone, ["#FFD84A", "#F2BC22", "#D9A012"], { w: 0.42, h: 0.3, depth: d, keyX: gx });
    ctx.add(gx - 0.26, gy + 0.05, 2.3, zone, frame, { w: 0.1, h: 0.85, depth: d - 0.2, keyX: gx - 0.26 });
    ctx.add(gx + 0.26, gy + 0.05, 2.3, zone, frame, { w: 0.1, h: 0.85, depth: d + 0.3, keyX: gx + 0.26 });
    var p = ctx.pos(gx, gy, 3.65);
    var cx = p[0], cy = p[1], R = 20;
    var svg = '<circle cx="' + f1(cx) + '" cy="' + f1(cy) + '" r="' + R + '" fill="none" stroke="#7E9BC4" stroke-width="2.4"/>' +
      '<circle cx="' + f1(cx) + '" cy="' + f1(cy) + '" r="' + (R - 4) + '" fill="none" stroke="#B7CDE8" stroke-width="1.2"/>';
    for (var i = 0; i < 8; i++) {
      var a = i * Math.PI / 4;
      var ex = cx + Math.cos(a) * R, ey = cy + Math.sin(a) * R;
      svg += '<line x1="' + f1(cx) + '" y1="' + f1(cy) + '" x2="' + f1(ex) + '" y2="' + f1(ey) + '" stroke="#9FB7D8" stroke-width="1.2"/>';
      var cc = ["#FF6B6B", "#FFD84A", "#7FD0FF", "#8EE6A8"][i % 4];
      svg += '<rect x="' + f1(ex - 3.4) + '" y="' + f1(ey + 1.4) + '" width="6.8" height="6.4" rx="1.8" fill="' + cc + '" stroke="#5B6E8C" stroke-width="0.8"/>';
    }
    svg += '<circle cx="' + f1(cx) + '" cy="' + f1(cy) + '" r="3.4" fill="#FFD84A" stroke="#C69A1E" stroke-width="0.8"/>';
    ctx.addRaw(d + 0.4, 3.65, gx, zone, svg);
  }

  function coaster(ctx, gx, gy, zone) {
    var d = gx + gy;
    var post = ["#8FA8C8", "#6E88AC", "#566F92"];
    ctx.add(gx - 0.2, gy + 0.2, 2, zone, post, { w: 0.16, h: 0.6, depth: d - 0.3, keyX: gx - 0.2 });
    ctx.add(gx + 0.36, gy + 0.16, 2, zone, post, { w: 0.16, h: 0.6, depth: d + 0.4, keyX: gx + 0.36 });
    var p = ctx.pos(gx + 0.08, gy + 0.18, 2.95);
    var x = p[0], y = p[1];
    ctx.addRaw(d + 0.5, 3.0, gx, zone,
      '<path d="M ' + f1(x - 20) + ' ' + f1(y + 8) + ' C ' + f1(x - 12) + ' ' + f1(y - 20) + ', ' + f1(x + 8) + ' ' + f1(y - 20) + ', ' + f1(x + 20) + ' ' + f1(y + 8) + '" fill="none" stroke="#E04B4B" stroke-width="3.8" stroke-linecap="round"/>' +
      '<path d="M ' + f1(x - 20) + ' ' + f1(y + 11) + ' C ' + f1(x - 12) + ' ' + f1(y - 17) + ', ' + f1(x + 8) + ' ' + f1(y - 17) + ', ' + f1(x + 20) + ' ' + f1(y + 11) + '" fill="none" stroke="#FFD84A" stroke-width="1.6" stroke-linecap="round"/>' +
      '<rect x="' + f1(x - 9) + '" y="' + f1(y - 12) + '" width="8" height="5.4" rx="1.6" fill="#FFD84A" stroke="#C69A1E" stroke-width="0.8"/>' +
      '<rect x="' + f1(x + 2) + '" y="' + f1(y - 10) + '" width="8" height="5.4" rx="1.6" fill="#7FD0FF" stroke="#3B8DBA" stroke-width="0.8"/>');
  }

  function clown(ctx, gx, gy, zone) {
    var p = ctx.pos(gx, gy, 2.05);
    var x = p[0], y = p[1];
    var svg = isoCube(x, y, 8, 6.4, "#FFD84A", "#F2BC22", "#D9A012", "#8A6A10", 0.9) +
      isoCube(x, y - 6.6, 7, 5.6, "#FFF6E8", "#EADCC6", "#D2C0A4", "#8A7A62", 0.9) +
      '<circle cx="' + f1(x - 7.4) + '" cy="' + f1(y - 7.4) + '" r="3.4" fill="#FF6B6B" stroke="#B33D3D" stroke-width="0.8"/>' +
      '<circle cx="' + f1(x + 7.4) + '" cy="' + f1(y - 7.4) + '" r="3.4" fill="#4FC3F7" stroke="#2A8DB5" stroke-width="0.8"/>' +
      '<circle cx="' + f1(x - 1.2) + '" cy="' + f1(y - 10.6) + '" r="1.2" fill="#2D2A33"/><circle cx="' + f1(x + 1.2) + '" cy="' + f1(y - 10.6) + '" r="1.2" fill="#2D2A33"/>' +
      '<circle cx="' + f1(x) + '" cy="' + f1(y - 8) + '" r="2" fill="#FF4B4B"/>' +
      '<path d="M ' + f1(x - 3.4) + ' ' + f1(y - 5.8) + ' q 3.4 3.2 6.8 0" fill="none" stroke="#B33D3D" stroke-width="1.2" stroke-linecap="round"/>' +
      '<polygon points="' + f1(x - 4) + ',' + f1(y - 15) + ' ' + f1(x) + ',' + f1(y - 22) + ' ' + f1(x + 4) + ',' + f1(y - 15) + '" fill="#9C6BFF" stroke="#6A3FD6" stroke-width="0.8"/>' +
      '<circle cx="' + f1(x) + '" cy="' + f1(y - 22.6) + '" r="1.6" fill="#FFE066" stroke="#C69A1E" stroke-width="0.6"/>';
    ctx.addRaw(gx + gy, 2.05, gx, zone, svg);
  }

  function kiosk(ctx, gx, gy, zone) {
    var d = gx + gy;
    house(ctx, zone, {
      gx: gx, gy: gy, depth: d,
      wall: ["#FFF4D8", "#EAD8B0", "#D2BC90"],
      roof: ["#FFD84A", "#F2BC22", "#D9A012"],
      roofW: 1.16, roofH: 0.4,
      door: { s1: 0.26, s2: 0.72, v1: 0.36, v2: 1.0, fill: "#8A5A34", stroke: "#4E331E", knobCol: false },
      window: { s1: 0.26, s2: 0.76, v1: 0.22, v2: 0.6, fill: "#FFB7CF", glow: "#FF9DBD", stroke: "#B3567A" },
      trim: ["#FF9FB8", "#EC7896", "#D65E7E"],
      roofAfter: function (px, py, w) { return fanStripes(px, py, w, ["#FF6B6B", "#FFFDF4", "#FF6B6B", "#FFFDF4", "#FF6B6B", "#FFFDF4"]); },
      top: ["#FFE066", "#F2C22E", "#D9A812"], topW: 0.24, topH: 0.3,
      topAfter: function (px, py) {
        return '<circle cx="' + f1(px) + '" cy="' + f1(py - 9) + '" r="3.6" fill="#FFB7CF" stroke="#D98BA8" stroke-width="0.8"/>' +
          '<circle cx="' + f1(px) + '" cy="' + f1(py - 5) + '" r="2.8" fill="#FFE066" stroke="#C69A1E" stroke-width="0.7"/>' +
          '<polygon points="' + f1(px - 3) + ',' + f1(py - 3) + ' ' + f1(px + 3) + ',' + f1(py - 3) + ' ' + f1(px) + ',' + f1(py + 3) + '" fill="#E8B070" stroke="#B8863C" stroke-width="0.6"/>';
      }
    });
  }

  /* ── 꿀벌 농장 섬 ── */
  function sunflower(ctx, gx, gy, zone) {
    var d = gx + gy;
    ctx.add(gx, gy, 2, zone, ["#5FAE45", "#4B9337", "#3E7F2C"], { w: 0.12, h: 0.7, depth: d, keyX: gx, sw: 0.8 });
    var p = ctx.pos(gx, gy, 2.72);
    var x = p[0], y = p[1] - 4;
    var petals = "";
    for (var i = 0; i < 8; i++) {
      var a = i * Math.PI / 4;
      petals += '<ellipse cx="' + f1(x + Math.cos(a) * 5.6) + '" cy="' + f1(y + Math.sin(a) * 5.6) + '" rx="3.2" ry="2" fill="#FFD84A" stroke="#E0A800" stroke-width="0.7" transform="rotate(' + (i * 45) + ' ' + f1(x + Math.cos(a) * 5.6) + ' ' + f1(y + Math.sin(a) * 5.6) + ')"/>';
    }
    ctx.addRaw(d + 0.01, 2.72, gx, zone, petals + '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="3.6" fill="#8A5A2A" stroke="#5E3A16" stroke-width="0.8"/>');
  }

  function hiveBox(ctx, gx, gy, zone, big) {
    var s = big ? 1 : 0.8;
    var honey = ["#FFD84A", "#F2BC22", "#D9A012"];
    var wood = ["#D9B07A", "#BC9360", "#9E7A4C"];
    var d = gx + gy;
    ctx.add(gx, gy, 2, zone, wood, { w: 0.5 * s, h: 0.5 * s, depth: d, keyX: gx });
    ctx.add(gx, gy, 2 + 0.5 * s, zone, honey, {
      w: 0.46 * s, h: 0.34 * s, depth: d + 0.01, keyX: gx,
      after: function (px, py, w, h) {
        return hexCell(px - w * 0.34, py + w * 0.24 + h * 0.45, 2.4 * s, "#FFF3A8", "#B8862A") +
          hexCell(px + w * 0.3, py + w * 0.24 + h * 0.45, 2.4 * s, "#FFF3A8", "#B8862A") +
          hexCell(px - w * 0.02, py + w * 0.26 + h * 0.9, 2.4 * s, "#FFF3A8", "#B8862A");
      }
    });
  }

  function honeyPot(ctx, gx, gy, zone, big) {
    var s = big ? 1 : 0.8;
    var pot = ["#F5A63C", "#DB8622", "#BE6E14"];
    var honey = ["#FFE066", "#F7C531", "#E0A91B"];
    var d = gx + gy;
    ctx.add(gx, gy, 2, zone, pot, { w: 0.5 * s, h: 0.42 * s, depth: d, keyX: gx });
    ctx.add(gx, gy, 2 + 0.42 * s, zone, honey, { w: 0.56 * s, h: 0.1 * s, depth: d + 0.01, keyX: gx });
    ctx.add(gx, gy, 2 + 0.52 * s, zone, honey, {
      w: 0.3 * s, h: 0.2 * s, depth: d + 0.02, keyX: gx,
      after: function (px, py, w, h) {
        return '<path d="M ' + f1(px - w * 0.3) + ' ' + f1(py + h * 0.4) + ' q ' + f1(w * 0.15) + ' ' + f1(h * 0.9) + ' 0 ' + f1(h * 1.2) + '" fill="none" stroke="' + honey[2] + '" stroke-width="1.8" stroke-linecap="round"/>' +
          '<path d="M ' + f1(px + w * 0.28) + ' ' + f1(py + h * 0.45) + ' q ' + f1(w * 0.12) + ' ' + f1(h * 0.7) + ' 0 ' + f1(h * 1.0) + '" fill="none" stroke="' + honey[2] + '" stroke-width="1.8" stroke-linecap="round"/>';
      }
    });
  }

  function bee(ctx, gx, gy, zone, gz, flip) {
    var p = ctx.pos(gx, gy, gz || 2.7);
    var x = p[0], y = p[1];
    var f = flip ? -1 : 1;
    var svg = '<ellipse cx="' + f1(x - 5 * f) + '" cy="' + f1(y - 7) + '" rx="5" ry="3.6" fill="#E8F7FF" opacity="0.85" stroke="#9FD3EA" stroke-width="0.7" transform="rotate(' + (-24 * f) + ' ' + f1(x - 5 * f) + ' ' + f1(y - 7) + ')"/>' +
      '<ellipse cx="' + f1(x + 5 * f) + '" cy="' + f1(y - 7) + '" rx="5" ry="3.6" fill="#E8F7FF" opacity="0.85" stroke="#9FD3EA" stroke-width="0.7" transform="rotate(' + (24 * f) + ' ' + f1(x + 5 * f) + ' ' + f1(y - 7) + ')"/>' +
      isoCube(x, y, 6.4, 5.2, "#FFE066", "#F2C22E", "#D9A812", "#8A6A10", 0.85) +
      '<rect x="' + f1(x - 3.4) + '" y="' + f1(y - 0.2) + '" width="2" height="4.4" fill="#3A2E1E" opacity="0.85"/>' +
      '<rect x="' + f1(x + 1.4) + '" y="' + f1(y - 0.2) + '" width="2" height="4.4" fill="#3A2E1E" opacity="0.85"/>' +
      '<circle cx="' + f1(x - 1.4) + '" cy="' + f1(y - 3) + '" r="0.85" fill="#3A2E1E"/>' +
      '<circle cx="' + f1(x + 1.8) + '" cy="' + f1(y - 3) + '" r="0.85" fill="#3A2E1E"/>';
    ctx.addRaw(gx + gy, gz || 2.7, gx, zone, svg, 1);
  }

  function honeyFall(ctx, gx, gy, zone) {
    var rock = ["#C99A4A", "#B07F34", "#966826"];
    var honey = ["#FFE066", "#FFC93A", "#E8A812"];
    var d = gx + gy;
    ctx.add(gx, gy, 2, zone, rock, { w: 0.72, h: 0.9, depth: d, keyX: gx });
    ctx.add(gx, gy, 2.9, zone, ["#FFE066", rock[1], rock[2]], { w: 0.52, h: 0.6, depth: d + 0.01, keyX: gx });
    var p = ctx.pos(gx, gy, 2.2);
    ctx.addRaw(d + 0.05, 2.2, gx, zone,
      '<rect x="' + f1(p[0] - 7) + '" y="' + f1(p[1] - 14) + '" width="13" height="30" rx="6" fill="' + honey[1] + '" stroke="' + honey[2] + '" stroke-width="1"/>' +
      '<rect x="' + f1(p[0] - 3.4) + '" y="' + f1(p[1] - 13) + '" width="4" height="22" rx="2" fill="#FFF3A8" opacity="0.85"/>' +
      '<ellipse cx="' + f1(p[0] - 0.5) + '" cy="' + f1(p[1] + 17) + '" rx="13" ry="4.6" fill="' + honey[0] + '" stroke="' + honey[2] + '" stroke-width="0.9"/>');
  }

  function bearFarmer(ctx, gx, gy, zone) {
    var p = ctx.pos(gx, gy, 2.05);
    var x = p[0], y = p[1];
    var b1 = "#B9804E", b2 = "#98633A", b3 = "#7C4E2A";
    var svg = isoCube(x, y, 9, 7, b1, b2, b3, "#4A2E16", 0.9) +
      isoCube(x, y - 7, 7.4, 5.8, b1, b2, b3, "#4A2E16", 0.9) +
      '<circle cx="' + f1(x - 5) + '" cy="' + f1(y - 11.6) + '" r="2.4" fill="' + b1 + '" stroke="#4A2E16" stroke-width="0.8"/>' +
      '<circle cx="' + f1(x + 5) + '" cy="' + f1(y - 11.6) + '" r="2.4" fill="' + b1 + '" stroke="#4A2E16" stroke-width="0.8"/>' +
      '<circle cx="' + f1(x - 2) + '" cy="' + f1(y - 8.4) + '" r="1" fill="#2E1B0E"/><circle cx="' + f1(x + 2) + '" cy="' + f1(y - 8.4) + '" r="1" fill="#2E1B0E"/>' +
      '<ellipse cx="' + f1(x) + '" cy="' + f1(y - 5.6) + '" rx="2.4" ry="1.9" fill="#F2D3A8" stroke="#8A5A2E" stroke-width="0.7"/>' +
      '<ellipse cx="' + f1(x) + '" cy="' + f1(y - 5.2) + '" rx="1.1" ry="0.8" fill="#3A2412"/>' +
      '<ellipse cx="' + f1(x) + '" cy="' + f1(y - 13.6) + '" rx="8.6" ry="3.6" fill="#FFE082" stroke="#C9A02E" stroke-width="0.9"/>' +
      '<path d="M ' + f1(x - 4.6) + ' ' + f1(y - 13.6) + ' Q ' + f1(x) + ' ' + f1(y - 21) + ' ' + f1(x + 4.6) + ' ' + f1(y - 13.6) + ' Z" fill="#FFE9A8" stroke="#C9A02E" stroke-width="0.9"/>' +
      '<rect x="' + f1(x - 11) + '" y="' + f1(y + 1) + '" width="6.4" height="6.4" rx="2" fill="#F5A63C" stroke="#B86A14" stroke-width="0.8"/>' +
      '<rect x="' + f1(x - 10.2) + '" y="' + f1(y + 2.6) + '" width="4.8" height="1.4" fill="#FFE066"/>';
    ctx.addRaw(gx + gy, 2.05, gx, zone, svg);
  }

  /* ── 하늘 용의 탑 섬 ── */
  function dragonBaby(ctx, gx, gy, zone) {
    var p = ctx.pos(gx, gy, 2.05);
    var x = p[0], y = p[1];
    var g1 = "#6FD98F", g2 = "#4FBF74", g3 = "#3CA05E";
    var svg = isoCube(x, y, 8.4, 6.4, g1, g2, g3, "#1F6B3C", 0.9) +
      isoCube(x - 1.4, y - 6.6, 6.4, 5.4, g1, g2, g3, "#1F6B3C", 0.9) +
      '<polygon points="' + f1(x - 7) + ',' + f1(y - 4) + ' ' + f1(x - 16) + ',' + f1(y - 16) + ' ' + f1(x - 10) + ',' + f1(y - 6) + ' ' + f1(x - 14) + ',' + f1(y - 2) + '" fill="#A8F0BC" stroke="#3CA05E" stroke-width="0.9" stroke-linejoin="round"/>' +
      '<polygon points="' + f1(x + 7) + ',' + f1(y - 4) + ' ' + f1(x + 16) + ',' + f1(y - 16) + ' ' + f1(x + 10) + ',' + f1(y - 6) + ' ' + f1(x + 14) + ',' + f1(y - 2) + '" fill="#A8F0BC" stroke="#3CA05E" stroke-width="0.9" stroke-linejoin="round"/>' +
      '<polygon points="' + f1(x - 4.6) + ',' + f1(y - 12.6) + ' ' + f1(x - 6) + ',' + f1(y - 18) + ' ' + f1(x - 2.6) + ',' + f1(y - 13.6) + '" fill="#FFE066" stroke="#C69A1E" stroke-width="0.7"/>' +
      '<polygon points="' + f1(x + 4.6) + ',' + f1(y - 12.6) + ' ' + f1(x + 6) + ',' + f1(y - 18) + ' ' + f1(x + 2.6) + ',' + f1(y - 13.6) + '" fill="#FFE066" stroke="#C69A1E" stroke-width="0.7"/>' +
      '<circle cx="' + f1(x - 2.4) + '" cy="' + f1(y - 9) + '" r="1.15" fill="#1F3325"/><circle cx="' + f1(x + 2.4) + '" cy="' + f1(y - 9) + '" r="1.15" fill="#1F3325"/>' +
      '<circle cx="' + f1(x - 2) + '" cy="' + f1(y - 9.4) + '" r="0.4" fill="#FFFFFF"/><circle cx="' + f1(x + 2.8) + '" cy="' + f1(y - 9.4) + '" r="0.4" fill="#FFFFFF"/>' +
      '<path d="M ' + f1(x - 2.6) + ' ' + f1(y - 5.6) + ' q 2.6 2 5.2 0" fill="none" stroke="#1F6B3C" stroke-width="1.1" stroke-linecap="round"/>' +
      '<circle cx="' + f1(x - 6.6) + '" cy="' + f1(y - 5.4) + '" r="1.4" fill="#FFB020" opacity="0.85"/><circle cx="' + f1(x + 6.6) + '" cy="' + f1(y - 5.4) + '" r="1.4" fill="#FFB020" opacity="0.85"/>';
    ctx.addRaw(gx + gy, 2.05, gx, zone, svg);
  }

  function dragonBig(ctx, gx, gy, zone) {
    var p = ctx.pos(gx, gy, 2.05);
    var x = p[0], y = p[1];
    var g1 = "#E8504B", g2 = "#C73C38", g3 = "#A82E2B";
    var svg =
      '<polygon points="' + f1(x - 4) + ',' + f1(y - 6) + ' ' + f1(x - 28) + ',' + f1(y - 30) + ' ' + f1(x - 18) + ',' + f1(y - 8) + ' ' + f1(x - 26) + ',' + f1(y + 2) + ' ' + f1(x - 6) + ',' + f1(y + 2) + '" fill="#FFB7A8" stroke="#A82E2B" stroke-width="1" stroke-linejoin="round"/>' +
      '<polygon points="' + f1(x + 4) + ',' + f1(y - 6) + ' ' + f1(x + 28) + ',' + f1(y - 30) + ' ' + f1(x + 18) + ',' + f1(y - 8) + ' ' + f1(x + 26) + ',' + f1(y + 2) + ' ' + f1(x + 6) + ',' + f1(y + 2) + '" fill="#FFB7A8" stroke="#A82E2B" stroke-width="1" stroke-linejoin="round"/>' +
      isoCube(x, y, 11, 8, g1, g2, g3, "#6E1B18", 1) +
      isoCube(x + 2, y - 8.6, 7, 6, g1, g2, g3, "#6E1B18", 1) +
      isoCube(x + 5, y - 16, 6.4, 5.2, g1, g2, g3, "#6E1B18", 1) +
      '<polygon points="' + f1(x + 4) + ',' + f1(y - 20) + ' ' + f1(x + 2) + ',' + f1(y - 28) + ' ' + f1(x + 7) + ',' + f1(y - 21.4) + '" fill="#FFE066" stroke="#C69A1E" stroke-width="0.8"/>' +
      '<polygon points="' + f1(x + 9) + ',' + f1(y - 20) + ' ' + f1(x + 12) + ',' + f1(y - 27) + ' ' + f1(x + 11.4) + ',' + f1(y - 19.6) + '" fill="#FFE066" stroke="#C69A1E" stroke-width="0.8"/>' +
      '<circle cx="' + f1(x + 6.4) + '" cy="' + f1(y - 16.6) + '" r="1.3" fill="#FFE066"/><circle cx="' + f1(x + 9.8) + '" cy="' + f1(y - 16.4) + '" r="1.3" fill="#FFE066"/>' +
      glowDot(x + 13, y - 14, 6, "#FF9A3D", 0.55) +
      '<circle cx="' + f1(x - 3) + '" cy="' + f1(y + 4) + '" r="2" fill="#FFE082" opacity="0.85"/>' +
      '<circle cx="' + f1(x + 3) + '" cy="' + f1(y + 8) + '" r="2" fill="#FFE082" opacity="0.85"/>';
    ctx.addRaw(gx + gy, 2.05, gx, zone, svg);
  }

  function nestSpire(ctx, gx, gy, zone) {
    var rock = ["#7E8A96", "#66727E", "#525E69"];
    var top = stackTower(ctx, gx, gy, zone, [
      { w: 0.5, h: 1.0, cols: rock },
      { w: 0.42, h: 0.8, cols: ["#8E9AA6", rock[1], rock[2]] },
      { w: 0.34, h: 0.6, cols: rock }
    ]);
    var p = ctx.pos(gx, gy, top);
    var x = p[0], y = p[1];
    ctx.addRaw(gx + gy + 0.3, top + 0.1, gx, zone,
      '<ellipse cx="' + f1(x) + '" cy="' + f1(y) + '" rx="13" ry="5.6" fill="#B98A56" stroke="#7C5A30" stroke-width="1"/>' +
      eggSVG(x - 5.6, y - 4.4, 4.4, 5.8, "#A8F0BC", "#3CA05E") +
      eggSVG(x + 1.2, y - 5.4, 4.6, 6, "#FFE082", "#C69A1E") +
      eggSVG(x + 6.4, y - 2.2, 4, 5.2, "#FFB7A8", "#A82E2B"));
  }

  function skyBridge(ctx, gx, gy, zone) {
    var d = gx + gy;
    var stone = ["#C9C4B8", "#A8A396", "#8B867B"];
    ctx.add(gx - 0.3, gy + 0.1, 2, zone, stone, { w: 0.26, h: 0.9, depth: d - 0.2, keyX: gx - 0.3 });
    ctx.add(gx + 0.34, gy + 0.1, 2, zone, stone, { w: 0.26, h: 0.9, depth: d + 0.44, keyX: gx + 0.34 });
    var p = ctx.pos(gx + 0.02, gy + 0.1, 2.95);
    var x = p[0], y = p[1];
    ctx.addRaw(d + 0.5, 2.95, gx, zone,
      '<path d="M ' + f1(x - 16) + ' ' + f1(y) + ' Q ' + f1(x) + ' ' + f1(y - 9) + ' ' + f1(x + 16) + ' ' + f1(y) + '" fill="none" stroke="#C9C4B8" stroke-width="4.4" stroke-linecap="round"/>' +
      '<path d="M ' + f1(x - 16) + ' ' + f1(y - 1) + ' Q ' + f1(x) + ' ' + f1(y - 10) + ' ' + f1(x + 16) + ' ' + f1(y - 1) + '" fill="none" stroke="#E8E3D6" stroke-width="1.6" stroke-linecap="round"/>' +
      '<line x1="' + f1(x - 10) + '" y1="' + f1(y - 3) + '" x2="' + f1(x - 10) + '" y2="' + f1(y - 10) + '" stroke="#A8A396" stroke-width="1.6"/>' +
      '<line x1="' + f1(x + 10) + '" y1="' + f1(y - 3) + '" x2="' + f1(x + 10) + '" y2="' + f1(y - 10) + '" stroke="#A8A396" stroke-width="1.6"/>');
  }

  function dragonEggs(ctx, gx, gy, zone) {
    var rock = ["#9AA3A8", "#7C868C", "#646E74"];
    var d = gx + gy;
    ctx.add(gx, gy, 2, zone, rock, { w: 0.62, h: 0.48, depth: d, keyX: gx });
    var p = ctx.pos(gx, gy, 2.48);
    ctx.addRaw(d + 0.02, 2.48, gx, zone,
      '<ellipse cx="' + f1(p[0]) + '" cy="' + f1(p[1]) + '" rx="12" ry="5" fill="#B98A56" stroke="#7C5A30" stroke-width="1"/>' +
      eggSVG(p[0] - 5, p[1] - 4.6, 4, 5.4, "#A8F0BC", "#3CA05E") +
      eggSVG(p[0] + 1.4, p[1] - 5.6, 4.4, 5.8, "#FFE082", "#C69A1E") +
      eggSVG(p[0] + 6.4, p[1] - 3, 3.8, 4.8, "#FFB7A8", "#A82E2B"));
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

  function skySvg(id, stage, total) {
    total = total || 6;
    if (stage < total) {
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
      case "pirate":
        return '<circle cx="52" cy="46" r="17" fill="#FFD84A" stroke="#E0A800" stroke-width="2.5"/>' +
          '<g fill="none" stroke="#E0A800" stroke-width="2.2" stroke-linecap="round"><line x1="52" y1="16" x2="52" y2="23"/><line x1="52" y1="69" x2="52" y2="76"/><line x1="22" y1="46" x2="29" y2="46"/><line x1="75" y1="46" x2="82" y2="46"/><line x1="31" y1="25" x2="36" y2="30"/><line x1="68" y1="62" x2="73" y2="67"/><line x1="31" y1="67" x2="36" y2="62"/><line x1="68" y1="30" x2="73" y2="25"/></g>' +
          '<g fill="#FFFFFF" stroke="#B7DCEB" stroke-width="1.5"><ellipse cx="250" cy="40" rx="26" ry="11"/><ellipse cx="234" cy="32" rx="15" ry="10"/><ellipse cx="268" cy="31" rx="16" ry="10"/></g>' +
          '<g fill="none" stroke="#4A6A7E" stroke-width="1.8" stroke-linecap="round"><path d="M 110 52 q 5 -5 10 0 q 5 -5 10 0"/><path d="M 286 92 q 4 -4 8 0 q 4 -4 8 0"/><path d="M 140 96 q 4 -4 8 0 q 4 -4 8 0"/></g>' +
          '<g fill="#FFD447">' + star4(168, 34, 5) + star4(66, 104, 4.5) + '</g>';
      case "pumpkin":
        return '<circle cx="56" cy="48" r="18" fill="#FFF3C4" stroke="#E8D28A" stroke-width="2"/>' +
          '<circle cx="49" cy="43" r="3.4" fill="#E8D28A" opacity="0.6"/><circle cx="62" cy="54" r="4.4" fill="#E8D28A" opacity="0.5"/><circle cx="60" cy="38" r="2.4" fill="#E8D28A" opacity="0.5"/>' +
          '<g fill="#1F1730"><path d="M 228 44 q 5 -6 10 0 q 5 -6 10 0 q -6 6 -10 2.6 q -4 3.4 -10 -2.6 Z"/><path d="M 272 72 q 4 -5 8 0 q 4 -5 8 0 q -5 5 -8 2.2 q -3 2.8 -8 -2.2 Z"/><path d="M 150 34 q 4 -5 8 0 q 4 -5 8 0 q -5 5 -8 2.2 q -3 2.8 -8 -2.2 Z"/><path d="M 92 96 q 3 -4 7 0 q 3 -4 7 0 q -4 4 -7 1.8 q -3 2.2 -7 -1.8 Z"/></g>' +
          '<g fill="#FFD447">' + star4(196, 88, 4.5) + star4(300, 40, 4) + star4(38, 108, 4) + '</g>' +
          '<g fill="#FFFFFF" opacity="0.75"><circle cx="120" cy="60" r="1.5"/><circle cx="262" cy="108" r="1.4"/><circle cx="182" cy="56" r="1.3"/></g>';
      case "glacier":
        return '<g fill="none" stroke-linecap="round">' +
            '<path d="M 190 10 Q 220 60 250 108" stroke="#8FF0C8" stroke-width="10" opacity="0.45"/>' +
            '<path d="M 214 6 Q 244 58 270 102" stroke="#9FC8FF" stroke-width="8" opacity="0.45"/>' +
            '<path d="M 238 8 Q 262 54 290 92" stroke="#D4B4FF" stroke-width="7" opacity="0.4"/>' +
          '</g>' +
          '<path d="M 60 32 a 15 15 0 1 0 14 22 a 12 12 0 1 1 -14 -22 Z" fill="#FFF6CC" stroke="#E8D27A" stroke-width="1.6"/>' +
          '<g fill="#8FC7E8">' + diamond(118, 46, 4.5) + diamond(156, 88, 4) + diamond(296, 128, 4) + diamond(36, 92, 3.6) + '</g>' +
          '<g fill="none" stroke="#8FC7E8" stroke-width="1.4" stroke-linecap="round"><line x1="150" y1="30" x2="150" y2="42"/><line x1="144" y1="36" x2="156" y2="36"/><line x1="90" y1="78" x2="90" y2="88"/><line x1="85" y1="83" x2="95" y2="83"/></g>';
      case "train":
        return '<circle cx="54" cy="46" r="16" fill="#FFE05C" stroke="#E0B422" stroke-width="2.2"/>' +
          '<g fill="#FFFFFF" stroke="#B7DCEB" stroke-width="1.5"><ellipse cx="240" cy="42" rx="28" ry="12"/><ellipse cx="222" cy="33" rx="16" ry="10"/><ellipse cx="258" cy="32" rx="17" ry="10"/></g>' +
          '<g fill="#FFFFFF" stroke="#B7DCEB" stroke-width="1.3"><ellipse cx="132" cy="36" rx="18" ry="8"/><ellipse cx="146" cy="30" rx="11" ry="6"/></g>' +
          '<g fill="none" stroke="#5A7C90" stroke-width="1.8" stroke-linecap="round"><path d="M 180 78 q 5 -5 10 0 q 5 -5 10 0"/><path d="M 284 92 q 4 -4 8 0 q 4 -4 8 0"/></g>' +
          '<g stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity="0.8"><line x1="40" y1="100" x2="72" y2="100"/><line x1="52" y1="110" x2="68" y2="110"/></g>' +
          '<g fill="#FFD447">' + star4(170, 34, 5) + star4(70, 110, 4.5) + '</g>';
      case "bamboo":
        return '<circle cx="54" cy="46" r="15" fill="#FFF3C4" stroke="#F1D77A" stroke-width="2"/>' +
          '<g fill="#FFFFFF" stroke="#C9E8D4" stroke-width="1.5"><ellipse cx="244" cy="40" rx="26" ry="11"/><ellipse cx="228" cy="32" rx="14" ry="9"/><ellipse cx="262" cy="31" rx="15" ry="9"/></g>' +
          '<g fill="#7CCB5C" opacity="0.85"><ellipse cx="86" cy="56" rx="12" ry="4" transform="rotate(-28 86 56)"/><ellipse cx="262" cy="88" rx="12" ry="4" transform="rotate(24 262 88)"/><ellipse cx="150" cy="104" rx="10" ry="3.4" transform="rotate(-18 150 104)"/></g>' +
          '<g fill="none" stroke="#5FAE45" stroke-width="1.6" opacity="0.7"><path d="M 34 96 q 24 -14 48 0"/><path d="M 262 56 q 20 -12 40 0"/></g>' +
          '<g fill="#FFD447">' + star4(168, 34, 5) + star4(296, 110, 4) + '</g>';
      case "mushroom":
        return '<circle cx="54" cy="46" r="15" fill="#E8FF9C" stroke="#9BD64E" stroke-width="2"/>' +
          '<g fill="#FFFFFF" stroke="#9CD4A8" stroke-width="1.5"><ellipse cx="250" cy="42" rx="26" ry="11"/><ellipse cx="234" cy="34" rx="14" ry="9"/><ellipse cx="268" cy="33" rx="15" ry="9"/></g>' +
          '<g fill="#C8FF7A"><circle cx="88" cy="84" r="2.6"/><circle cx="120" cy="60" r="2"/><circle cx="286" cy="92" r="2.4"/><circle cx="210" cy="92" r="2"/><circle cx="170" cy="46" r="1.8"/><circle cx="60" cy="112" r="2"/></g>' +
          '<g fill="#7FBF6A" opacity="0.75"><ellipse cx="34" cy="38" rx="20" ry="7" transform="rotate(-30 34 38)"/><ellipse cx="296" cy="42" rx="18" ry="6" transform="rotate(24 296 42)"/></g>' +
          '<g fill="#FFD447">' + star4(168, 34, 4.5) + '</g>';
      case "crystal":
        return '<g fill="#FFFFFF">' + star4(60, 44, 6) + star4(168, 32, 4.5) + star4(286, 52, 6) + star4(110, 96, 4) + star4(250, 100, 4) + '</g>' +
          '<g fill="#FFFFFF" opacity="0.65"><circle cx="38" cy="88" r="1.6"/><circle cx="134" cy="60" r="1.4"/><circle cx="214" cy="44" r="1.5"/><circle cx="300" cy="98" r="1.6"/></g>' +
          '<g fill="#3B2E6E" opacity="0.9"><ellipse cx="240" cy="88" rx="30" ry="10"/><ellipse cx="222" cy="80" rx="16" ry="9"/><ellipse cx="258" cy="78" rx="17" ry="9"/></g>' +
          '<polygon points="236,62 252,62 243,78 254,78 228,100 238,82 227,82" fill="#FFF07A" stroke="#E0B820" stroke-width="1" stroke-linejoin="round"/>' +
          '<polygon points="86,70 98,70 91,84 99,84 82,104 89,88 80,88" fill="#FFF07A" stroke="#E0B820" stroke-width="0.9" stroke-linejoin="round" opacity="0.9"/>' +
          '<polygon points="282,64 292,64 286,76 294,76 276,92 282,80 274,80" fill="#B48CF2" stroke="#7E5BD6" stroke-width="0.9" stroke-linejoin="round" opacity="0.9"/>';
      case "circus":
        return '<circle cx="54" cy="46" r="15" fill="#FFE05C" stroke="#E0B422" stroke-width="2.2"/>' +
          '<g fill="#FFFFFF" stroke="#B7DCEB" stroke-width="1.5"><ellipse cx="254" cy="38" rx="24" ry="10"/><ellipse cx="239" cy="31" rx="13" ry="8"/><ellipse cx="270" cy="30" rx="14" ry="8"/></g>' +
          '<g stroke="#C9D4E0" stroke-width="1.4"><line x1="24" y1="20" x2="300" y2="40"/></g>' +
          [["#FF6B6B", 40], ["#FFD84A", 78], ["#7FD0FF", 116], ["#8EE6A8", 154], ["#C3A6FF", 192], ["#FF9DBD", 230], ["#FFB86B", 268]].map(function (f) {
            return '<polygon points="' + f[1] + ',24 ' + (f[1] + 14) + ',26 ' + f[1] + ',36" fill="' + f[0] + '" stroke="#00000022" stroke-width="0.6"/>';
          }).join("") +
          '<g><circle cx="96" cy="88" r="3.4" fill="#FF6B6B"/><circle cx="128" cy="104" r="3" fill="#FFD84A"/><circle cx="274" cy="94" r="3.4" fill="#7FD0FF"/><circle cx="240" cy="106" r="2.8" fill="#8EE6A8"/><circle cx="300" cy="66" r="2.8" fill="#FF9DBD"/><circle cx="42" cy="82" r="2.6" fill="#C3A6FF"/></g>' +
          '<g fill="#FFD447">' + star4(168, 44, 5) + star4(150, 88, 4) + star4(292, 112, 4) + '</g>';
      case "bee":
        return '<circle cx="54" cy="46" r="18" fill="#FFD84A" stroke="#E0A800" stroke-width="2.5"/>' +
          '<g stroke="#E0A800" stroke-width="2.2" stroke-linecap="round"><line x1="54" y1="16" x2="54" y2="23"/><line x1="24" y1="46" x2="31" y2="46"/><line x1="77" y1="46" x2="84" y2="46"/><line x1="33" y1="25" x2="38" y2="30"/><line x1="70" y1="62" x2="75" y2="67"/><line x1="33" y1="67" x2="38" y2="62"/><line x1="70" y1="30" x2="75" y2="25"/></g>' +
          '<g fill="#FFFFFF" stroke="#F2D98A" stroke-width="1.5"><ellipse cx="248" cy="40" rx="26" ry="11"/><ellipse cx="232" cy="32" rx="14" ry="9"/><ellipse cx="266" cy="31" rx="15" ry="9"/></g>' +
          '<g fill="#FFD84A" stroke="#D9A812" stroke-width="0.9">' + hexCell(296, 96, 8, "#FFE066", "#D9A812") + hexCell(282, 108, 8, "#FFE066", "#D9A812") + hexCell(296, 120, 8, "#FFC93A", "#D9A812") + '</g>' +
          '<g fill="none" stroke="#5A3A12" stroke-width="1.8" stroke-linecap="round"><path d="M 140 50 q 4 -4 8 0 q 4 -4 8 0"/><path d="M 180 80 q 4 -4 8 0 q 4 -4 8 0"/></g>' +
          '<g fill="#FFD447">' + star4(168, 34, 5) + '</g>';
      case "dragon":
        return '<g fill="#FFFFFF">' + star4(56, 44, 6) + star4(170, 30, 4.5) + star4(288, 48, 6) + star4(120, 96, 4) + star4(250, 98, 4) + '</g>' +
          '<circle cx="252" cy="56" r="16" fill="#FFF3C4" stroke="#E8D28A" stroke-width="2"/>' +
          '<circle cx="246" cy="50" r="3.4" fill="#E8D28A" opacity="0.55"/><circle cx="258" cy="62" r="4.4" fill="#E8D28A" opacity="0.45"/>' +
          '<g fill="#2E5E72" opacity="0.85"><ellipse cx="62" cy="92" rx="28" ry="10"/><ellipse cx="44" cy="84" rx="15" ry="9"/><ellipse cx="80" cy="82" rx="16" ry="9"/></g>' +
          '<g fill="none" stroke="#6FD9C4" stroke-width="1.8" stroke-linecap="round" opacity="0.8"><path d="M 104 58 q 10 -8 20 0 q 10 -8 20 0 q -10 8 -20 4 q -10 4 -20 -4 Z"/><path d="M 286 100 q 7 -6 14 0 q 7 -6 14 0 q -7 6 -14 3 q -7 3 -14 -3 Z"/></g>' +
          '<g fill="#8FF2FF"><circle cx="130" cy="44" r="2"/><circle cx="210" cy="70" r="1.8"/><circle cx="300" cy="72" r="2"/><circle cx="40" cy="58" r="1.8"/></g>';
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
    }    ,
    /* ═══════════════════ 새 섬 10곳 (섬 11~20 · 각 10구역 = 100구역) ═══════════════════ */
    pirate: {
      id: "pirate", name: "해적 보물섬", emoji: "🏴‍☠️",
      tagline: "황금 모래섬에 선장의 오두막과 돛단 해적선, 보물산이 반짝이는 섬!",
      zones: ["황금 바다·모래", "해적 모래언덕", "야자나무·열대 꽃", "해적 선장의 오두막", "바위 동굴·보물상자", "돛단 해적선", "망루 감시탑", "해골 깃발 언덕", "대포와 포탄", "황금 보물산·앵무새"],
      sky: "#DFF6FA", border: "#8FD7E0",
      W: {
        water: "#3FC4D8", waterL: "#2A9DB2", waterR: "#218399",
        dirt: "#B58A5E", dirtL: "#97704A", dirtR: "#7C5A3A",
        top: "#F2D488", topL: "#D4B268", topR: "#B89452",
        sand: "#F8E6B0", sandL: "#E3CB88", sandR: "#CBB070",
        cliffTop: "#F2D488", fallTop: "#7FE0F0", fallL: "#4FC0D6", fallR: "#3AA7BE"
      },
      build: function (ctx, stage, W) {
        // 3구역: 야자나무 · 열대 꽃
        palm(ctx, 0.55, 1.65, 3);
        palm(ctx, 1.22, 0.92, 3);
        flower(ctx, 1.05, 3.05, 3, "#FF6B8A", "#C9415F");
        flower(ctx, 1.6, 3.42, 3, "#FFD447", "#C69A1E");
        // 4구역: 해적 선장의 오두막
        house(ctx, 4, {
          depth: 4.05,
          wall: ["#D2A06A", "#B8854F", "#9C6E3E"],
          trim: ["#B98A56", "#9C7042", "#84603A"],
          roof: ["#4E8B6A", "#3C7054", "#2F5B44"],
          roofW: 1.28, roofH: 0.5,
          door: { s1: 0.26, s2: 0.72, v1: 0.34, v2: 1.0, fill: "#5A3A1E", stroke: "#3A2410", knobCol: "#FFD54A", stripe: "#3A2410" },
          window: { s1: 0.26, s2: 0.74, v1: 0.24, v2: 0.58, fill: "#FFE782", glow: "#FFD54A", stroke: "#5A3A1E" },
          top: ["#FFFDF4", "#EFE7D4", "#D8CCB2"], topW: 0.3, topH: 0.3,
          topAfter: function (px, py) {
            return '<circle cx="' + f1(px) + '" cy="' + f1(py - 3.4) + '" r="3.6" fill="#FFFDF4" stroke="#B8A98F" stroke-width="1"/>' +
              '<circle cx="' + f1(px - 1.3) + '" cy="' + f1(py - 3.8) + '" r="0.9" fill="#4A4038"/>' +
              '<circle cx="' + f1(px + 1.3) + '" cy="' + f1(py - 3.8) + '" r="0.9" fill="#4A4038"/>' +
              '<circle cx="' + f1(px) + '" cy="' + f1(py - 2) + '" r="0.8" fill="#4A4038"/>';
          }
        });
        // 5구역: 바위 동굴 · 보물상자
        rockCave(ctx, 3.05, 0.45, 5, ["#B79B72", "#977B54", "#7A6240"]);
        chest(ctx, 0.55, 2.95, 5);
        // 6구역: 돛단 해적선
        ship(ctx, 5.05, 2.35, 6, { gz: 0.9 });
        // 7구역: 망루 감시탑
        watchtower(ctx, 0.75, 0.55, 7);
        // 8구역: 해골 깃발 언덕
        skullHill(ctx, 3.72, 1.85, 8);
        // 9구역: 대포와 포탄
        cannon(ctx, 3.55, 3.3, 9);
        // 10구역: 황금 보물산 · 앵무새 · 보석
        treasurePile(ctx, 2.15, 3.95, 10);
        parrot(ctx, 2.15, 3.95, 10, 2.95);
        var sp = ctx.pos(4.18, 3.18, 2.1);
        ctx.addRaw(7.36, 2.1, 4.18, 10, '<g fill="#5EDDF0" stroke="#2D96AA" stroke-width="1">' + diamond(sp[0], sp[1], 6.5) + '</g>');
      }
    },
    pumpkin: {
      id: "pumpkin", name: "할로윈 호박마을", emoji: "🎃",
      tagline: "보랏빛 밤바다 위, 잭오랜턴 등불과 호박 마차가 빛나는 으스스한 마을!",
      zones: ["보랏빛 밤바다·모래", "잿빛 호박밭 흙", "마른 나무·호박 밭", "으스스한 호박 집", "유령 언덕·묘비", "으스스한 성탑", "마녀의 가마솥 우물", "호박 마차", "잭오랜턴 등불 길", "거대 호박 왕·박쥐"],
      sky: "#2A2148", border: "#8A6FD8",
      W: {
        water: "#5B4B9E", waterL: "#463A80", waterR: "#372D66",
        dirt: "#6E5A44", dirtL: "#584736", dirtR: "#46372A",
        top: "#8A9A5B", topL: "#6E7D49", topR: "#5A683C",
        sand: "#C9B79C", sandL: "#AB9A82", sandR: "#8F7F6B",
        cliffTop: "#8A9A5B", fallTop: "#9B8CFF", fallL: "#6D5BD6", fallR: "#5645B0"
      },
      build: function (ctx, stage, W) {
        // 3구역: 마른 나무 · 호박 밭
        deadTree(ctx, 0.55, 1.65, 3);
        pumpkin(ctx, 1.05, 3.05, 3, { size: 0.42, h: 0.42 });
        pumpkin(ctx, 1.6, 3.42, 3, { size: 0.36, h: 0.36 });
        pumpkin(ctx, 1.82, 3.1, 3, { size: 0.28, h: 0.28, face: false });
        // 4구역: 으스스한 호박 집
        house(ctx, 4, {
          depth: 4.05,
          wall: ["#E08A2E", "#C26E1C", "#A25712"],
          trim: ["#B8641E", "#9C5014", "#84400E"],
          roof: ["#4A3A66", "#382B50", "#2B2040"],
          roofW: 1.3, roofH: 0.82,
          door: { s1: 0.28, s2: 0.72, v1: 0.36, v2: 1.0, fill: "#2B2040", stroke: "#150F24", knobCol: "#FFD54A" },
          window: { s1: 0.24, s2: 0.76, v1: 0.24, v2: 0.6, fill: "#FFE782", glow: "#FFD54A", stroke: "#5A3A1E" },
          top: ["#6DB85A", "#4F9A40", "#3E7F32"], topW: 0.2, topH: 0.32,
          topAfter: function (px, py) {
            return '<path d="M ' + f1(px) + ' ' + f1(py - 2) + ' q 8 -4 12 -12 q -2 8 -8 12 q 6 0 10 -4" fill="none" stroke="#4F9A40" stroke-width="1.6" stroke-linecap="round"/>';
          }
        });
        // 5구역: 유령 언덕 · 묘비
        (function () {
          var rock = ["#8E88A8", "#6F6A88", "#565270"];
          ctx.add(3.05, 0.45, 2, 5, rock, { w: 0.95, h: 0.75, depth: 3.5, keyX: 3.05 });
          ctx.add(3.05, 0.45, 2.75, 5, ["#A49EC0", rock[1], rock[2]], { w: 0.62, h: 0.55, depth: 3.51, keyX: 3.05 });
          ctx.add(2.5, 0.95, 2, 5, ["#C9C4D8", "#A8A3B8", "#8B869B"], { w: 0.26, h: 0.5, depth: 3.5, keyX: 2.5 });
          ctx.add(3.62, 0.95, 2, 5, ["#C9C4D8", "#A8A3B8", "#8B869B"], { w: 0.22, h: 0.42, depth: 4.6, keyX: 3.62 });
          ghost(ctx, 3.05, 0.45, 5, 3.55);
        })();
        // 6구역: 으스스한 성탑
        hauntedTower(ctx, 0.75, 0.55, 6);
        // 7구역: 마녀의 가마솥 우물
        witchWell(ctx, 0.55, 2.95, 7);
        // 8구역: 호박 마차
        pumpkinCarriage(ctx, 3.72, 1.85, 8);
        // 9구역: 잭오랜턴 등불 길
        pumpkin(ctx, 3.55, 3.3, 9, { size: 0.46, h: 0.46, glow: "#FFB347" });
        pumpkin(ctx, 3.1, 3.68, 9, { size: 0.32, h: 0.32, glow: "#FFB347" });
        pumpkin(ctx, 2.82, 3.42, 9, { size: 0.26, h: 0.26, glow: "#FFB347" });
        // 10구역: 거대 호박 왕 · 박쥐 · 보석
        pumpkin(ctx, 2.15, 3.95, 10, { size: 0.92, h: 0.9, glow: "#FFB347" });
        (function () {
          var kp = ctx.pos(2.15, 3.95, 3.35);
          ctx.addRaw(6.4, 3.4, 2.15, 10,
            '<polygon points="' + f1(kp[0] - 10) + ',' + f1(kp[1] + 1) + ' ' + f1(kp[0] - 10) + ',' + f1(kp[1] - 7) + ' ' + f1(kp[0] - 4.6) + ',' + f1(kp[1] - 2) + ' ' + f1(kp[0]) + ',' + f1(kp[1] - 10) + ' ' + f1(kp[0] + 4.6) + ',' + f1(kp[1] - 2) + ' ' + f1(kp[0] + 10) + ',' + f1(kp[1] - 7) + ' ' + f1(kp[0] + 10) + ',' + f1(kp[1] + 1) + ' Z" fill="#FFD84A" stroke="#C69A1E" stroke-width="0.9" stroke-linejoin="round"/>');
          ctx.addRaw(7.3, 4.2, 4.0, 10,
            '<path d="M 228 116 q 4 -5 8 0 q 4 -5 8 0 q -5 5 -8 2 q -3 3 -8 -2 Z" fill="#1F1730"/>' +
            '<path d="M 272 142 q 3 -4 6 0 q 3 -4 6 0 q -4 4 -6 1.6 q -2 2.4 -6 -1.6 Z" fill="#1F1730"/>' +
            '<path d="M 64 126 q 3 -4 6 0 q 3 -4 6 0 q -4 4 -6 1.6 q -2 2.4 -6 -1.6 Z" fill="#1F1730"/>');
        })();
        var sp = ctx.pos(4.18, 3.18, 2.1);
        ctx.addRaw(7.36, 2.1, 4.18, 10, '<g fill="#FFE066" stroke="#C69A1E" stroke-width="1">' + diamond(sp[0], sp[1], 6.5) + '</g>');
      }
    },
    glacier: {
      id: "glacier", name: "북극 빙하 성", emoji: "🧊",
      tagline: "얼음 바다 위 이글루와 빙하 아치, 오로라가 감싸는 얼음 왕국!",
      zones: ["얼음 바다·눈", "빙하 대륙", "얼음 결정·눈꽃", "이글루", "빙하 아치", "얼음 미끄럼 언덕", "물개 빙하 바위", "얼음 성탑", "북극곰 친구", "오로라 첨탑·펭귄"],
      sky: "#BFE3F7", border: "#8CCEF0",
      W: {
        water: "#7FCBEA", waterL: "#5FB0D6", waterR: "#4C9CC2",
        dirt: "#8E9FB4", dirtL: "#74859A", dirtR: "#617284",
        top: "#EAF7FF", topL: "#BFD9EC", topR: "#A3C4DB",
        sand: "#CFE9F8", sandL: "#AFD2E8", sandR: "#96BCD6",
        cliffTop: "#EAF7FF", fallTop: "#F4FCFF", fallL: "#A8DCF4", fallR: "#86C2E0"
      },
      build: function (ctx, stage, W) {
        // 3구역: 얼음 결정 · 눈꽃
        crystalSpire(ctx, 0.55, 1.65, 3, ["#F4FCFF", "#C9EAF8", "#A4D4EC"], 3, 0.36);
        crystalSpire(ctx, 0.95, 1.28, 3, ["#D8F4FF", "#9AD4F0", "#7FBEE0"], 2, 0.28);
        crystalSpire(ctx, 0.42, 2.18, 3, ["#E8FAFF", "#B4E2F7", "#93CBE8"], 2, 0.26);
        flower(ctx, 1.05, 3.05, 3, "#BFE9FF", "#86C2E2");
        flower(ctx, 1.6, 3.42, 3, "#FFFFFF", "#A9CDE4");
        // 4구역: 이글루
        house(ctx, 4, {
          depth: 4.05,
          wall: ["#FFFFFF", "#E2F0FA", "#C5DDF0"],
          trim: ["#E8F4FD", "#CFE4F5", "#B5D3EC"],
          roof: ["#F4FBFF", "#D6EAFA", "#B7D8F0"],
          roofW: 1.3, roofH: 0.5,
          door: { s1: 0.3, s2: 0.7, v1: 0.42, v2: 1.0, fill: "#5A8FB8", stroke: "#356687", knobCol: false },
          window: { s1: 0.3, s2: 0.7, v1: 0.16, v2: 0.38, fill: "#BFE9FF", glow: "#8FD4FF", stroke: "#5A8FB8", cross: false }
        });
        // 5구역: 빙하 아치
        iceArch(ctx, 3.05, 0.45, 5);
        // 6구역: 얼음 미끄럼 언덕
        iceHill(ctx, 0.75, 0.55, 6);
        // 7구역: 물개 빙하 바위
        rockCluster(ctx, 0.55, 2.95, 7, ["#DCEEFA", "#B5D3EA", "#93BBD8"], 0.9);
        seal(ctx, 0.78, 2.7, 7);
        // 8구역: 얼음 성탑
        iceTower(ctx, 3.72, 1.85, 8);
        // 9구역: 북극곰 친구
        polarBear(ctx, 3.55, 3.3, 9);
        // 10구역: 오로라 첨탑 · 펭귄 · 보석
        crystalSpire(ctx, 2.15, 3.95, 10, ["#D6FFEE", "#8FF0C8", "#5CC8A0"], 4, 0.46);
        penguin(ctx, 1.68, 3.82, 10);
        penguin(ctx, 2.62, 3.78, 10);
        var sp = ctx.pos(4.18, 3.18, 2.1);
        ctx.addRaw(7.36, 2.1, 4.18, 10, '<g fill="#B8F4FF" stroke="#6FC8EA" stroke-width="1">' + diamond(sp[0], sp[1], 6.5) + '</g>');
      }
    },
    train: {
      id: "train", name: "증기 기차역", emoji: "🚂",
      tagline: "초원을 가로지르는 철길 위, 증기 기관차와 기차역이 있는 마을!",
      zones: ["강가·자갈", "초원 대지", "소나무·여행 꽃", "작은 기차역", "철길과 증기 기관차", "기차 터널 산", "물탑", "신호탑", "화물 열차 칸", "출발 깃발·금빛 보석"],
      sky: "#D8F0FF", border: "#9FCFEF",
      W: {
        water: "#5FB8E8", waterL: "#4496C4", waterR: "#3781AC",
        dirt: "#A67B52", dirtL: "#8A623F", dirtR: "#735032",
        top: "#8FD06B", topL: "#B98A5E", topR: "#9E7349",
        sand: "#D9C9A8", sandL: "#BFAD8A", sandR: "#A6946F",
        cliffTop: "#8FD06B", fallTop: "#8FE0F2", fallL: "#5AC0DA", fallR: "#45A7C0"
      },
      build: function (ctx, stage, W) {
        // 3구역: 소나무 · 여행 꽃
        spruce(ctx, 0.45, 1.5, 3);
        flower(ctx, 1.05, 3.05, 3, "#FF8FA8", "#D96C86");
        flower(ctx, 1.6, 3.42, 3, "#FFD447", "#C69A1E");
        // 4구역: 작은 기차역 (시계탑)
        house(ctx, 4, {
          depth: 4.05,
          wall: ["#F4E6C8", "#E0CFAC", "#C9B690"],
          trim: ["#C9B48A", "#B09A70", "#97825B"],
          roof: ["#4F7FB0", "#3D6690", "#2F5073"],
          roofW: 1.32, roofH: 0.62,
          door: { s1: 0.28, s2: 0.72, v1: 0.38, v2: 1.0, fill: "#3F6B52", stroke: "#24402F", knobCol: "#FFD54A" },
          window: { s1: 0.24, s2: 0.76, v1: 0.24, v2: 0.6, fill: "#FFE782", glow: "#FFD54A", stroke: "#5A4A2E" },
          top: ["#FFD84A", "#F2BC22", "#D9A012"], topW: 0.34, topH: 0.34,
          topAfter: function (px, py) {
            return '<circle cx="' + f1(px) + '" cy="' + f1(py - 2) + '" r="4.6" fill="#FFFDF4" stroke="#8A6A2E" stroke-width="1"/>' +
              '<line x1="' + f1(px) + '" y1="' + f1(py - 2) + '" x2="' + f1(px) + '" y2="' + f1(py - 5) + '" stroke="#4A3A2E" stroke-width="1"/>' +
              '<line x1="' + f1(px) + '" y1="' + f1(py - 2) + '" x2="' + f1(px + 2.6) + '" y2="' + f1(py - 1) + '" stroke="#4A3A2E" stroke-width="1"/>';
          }
        });
        // 5구역: 철길과 증기 기관차
        railTile(ctx, 1.9, 3.85, 5);
        railTile(ctx, 2.65, 3.1, 5);
        railTile(ctx, 3.4, 2.35, 5);
        railTile(ctx, 4.15, 1.6, 5);
        steamEngine(ctx, 2.65, 3.1, 5);
        // 6구역: 기차 터널 산
        tunnelHill(ctx, 3.05, 0.45, 6, W);
        // 7구역: 물탑
        waterTower(ctx, 0.98, 0.52, 7);
        // 8구역: 신호탑
        signalTower(ctx, 0.55, 2.95, 8);
        // 9구역: 화물 열차 칸
        freightCar(ctx, 3.72, 2.03, 9, { col: ["#3F7FBF", "#2F659E", "#254F80"], load: ["#FFD84A", "#F2BC22", "#D9A012"] });
        freightCar(ctx, 1.95, 3.8, 9, { col: ["#3F9A6A", "#2F7E54", "#256442"], load: ["#C98B47", "#9C6A33", "#82562A"] });
        // 10구역: 출발 깃발 · 금빛 보석
        flagPole(ctx, 2.38, 3.75, 10, "#E8504B", 1.75);
        ctx.add(2.72, 3.45, 2, 10, ["#FFD84A", "#F2BC22", "#D9A012"], { w: 0.3, h: 0.34, depth: 6.3, keyX: 2.72 });
        ctx.add(2.72, 3.45, 2.34, 10, ["#FFF2A8", "#FFD54A", "#E8B93A"], { w: 0.18, h: 0.16, depth: 6.31, keyX: 2.72 });
        var sp = ctx.pos(4.18, 3.18, 2.1);
        ctx.addRaw(7.36, 2.1, 4.18, 10, '<g fill="#FFE066" stroke="#C69A1E" stroke-width="1">' + diamond(sp[0], sp[1], 6.5) + '</g>');
      }
    },
    bamboo: {
      id: "bamboo", name: "고대 대나무 사원", emoji: "🏯",
      tagline: "바람에 흔들리는 대나무 숲 속, 석등과 홍교가 있는 고요한 사원!",
      zones: ["연못·모래", "대나무 정원 흙", "대나무 숲·죽순", "목조 사원", "사원 돌문", "사원 누각 탑", "석등 오솔길", "연못 다리", "판다 친구", "황금 보탑·사원 종"],
      sky: "#E4F7E8", border: "#9CD8B4",
      W: {
        water: "#5FC8D8", waterL: "#43A8BA", waterR: "#368E9E",
        dirt: "#B18A63", dirtL: "#92704C", dirtR: "#77593B",
        top: "#9ED87F", topL: "#B78D62", topR: "#9A744C",
        sand: "#F4E4C0", sandL: "#DECBA0", sandR: "#C6B284",
        cliffTop: "#9ED87F", fallTop: "#A8ECF8", fallL: "#63C3E0", fallR: "#4AAECB"
      },
      build: function (ctx, stage, W) {
        // 3구역: 대나무 숲 · 죽순
        bambooStalk(ctx, 0.55, 1.65, 3, 4);
        bambooStalk(ctx, 0.92, 1.22, 3, 5);
        bambooStalk(ctx, 0.34, 2.12, 3, 3);
        bambooStalk(ctx, 1.05, 3.05, 3, 2);
        bambooStalk(ctx, 1.6, 3.42, 3, 2);
        // 4구역: 목조 사원
        house(ctx, 4, {
          depth: 4.05,
          wall: ["#F2E3C2", "#E0CCA4", "#C9B38A"],
          trim: ["#C99A63", "#AD7E4B", "#936A3C"],
          roof: ["#3F8F7A", "#2F7564", "#26604F"],
          roofW: 1.38, roofH: 0.62,
          door: { s1: 0.3, s2: 0.7, v1: 0.36, v2: 1.0, fill: "#A8442E", stroke: "#6E2A1C", knobCol: "#FFD54A", stripe: "#6E2A1C" },
          window: { s1: 0.24, s2: 0.76, v1: 0.26, v2: 0.62, fill: "#FFE782", glow: "#FFD54A", stroke: "#5A3A1E" },
          top: ["#FFD84A", "#F2BC22", "#D9A012"], topW: 0.22, topH: 0.34
        });
        // 5구역: 사원 돌문
        stoneGate(ctx, 3.05, 0.45, 5);
        // 6구역: 사원 누각 탑
        pagodaTower(ctx, 0.75, 0.55, 6);
        // 7구역: 석등 오솔길
        lanternPost(ctx, 0.55, 2.95, 7);
        lanternPost(ctx, 0.92, 2.62, 7);
        // 8구역: 연못 다리
        pondBridge(ctx, 3.72, 1.85, 8, W);
        // 9구역: 판다 친구
        panda(ctx, 3.55, 3.3, 9);
        // 10구역: 황금 보탑 · 사원 종 · 보석
        goldenPagoda(ctx, 2.15, 3.95, 10);
        var sp = ctx.pos(4.18, 3.18, 2.1);
        ctx.addRaw(7.36, 2.1, 4.18, 10, '<g fill="#8EE6A8" stroke="#46AE62" stroke-width="1">' + diamond(sp[0], sp[1], 6.5) + '</g>');
      }
    },
    mushroom: {
      id: "mushroom", name: "거대 버섯 숲", emoji: "🍄",
      tagline: "이끼 냄새 솔솔, 빨강·파랑·보라 거대 버섯이 춤추는 숲속 마을!",
      zones: ["이끼 바다·모래", "숲속 흙", "작은 버섯·풀", "빨간 버섯 집", "반딧불 풀", "파란 거대 버섯", "그루터기 오솔길", "보라 거대 버섯", "달팽이 친구", "무지개 버섯 왕"],
      sky: "#DCEFE0", border: "#8CC79A",
      W: {
        water: "#4FA8A0", waterL: "#3A8880", waterR: "#2E6F69",
        dirt: "#8A6A4E", dirtL: "#6E533C", dirtR: "#5A432F",
        top: "#7FBF6A", topL: "#8A6A4E", topR: "#705538",
        sand: "#D9CBA8", sandL: "#BFB08A", sandR: "#A6976F",
        cliffTop: "#7FBF6A", fallTop: "#9BE8D8", fallL: "#5FC0AC", fallR: "#4AA592"
      },
      build: function (ctx, stage, W) {
        // 3구역: 작은 버섯 · 풀
        smallMushroom(ctx, 0.55, 1.65, 3, ["#FF7A7A", "#E85A5A", "#C94242"], 1.7);
        smallMushroom(ctx, 0.95, 1.28, 3, ["#FFD447", "#E8B62E", "#C69A1E"], 1.4);
        smallMushroom(ctx, 0.36, 2.15, 3, ["#7FB8F2", "#5A96D6", "#3F78B8"], 1.1);
        smallMushroom(ctx, 1.05, 3.05, 3, ["#FF7A7A", "#E85A5A", "#C94242"], 1.1);
        smallMushroom(ctx, 1.6, 3.42, 3, ["#FFD447", "#E8B62E", "#C69A1E"], 0.95);
        // 4구역: 빨간 버섯 집
        giantMushroom(ctx, 2, 2, 4, {
          stemH: 1.05, stemW: 0.46, capW: 1.24, capH: 0.62,
          capCols: ["#FF6B6B", "#E04B4B", "#C23A3A"],
          door: { s1: 0.24, s2: 0.76, v1: 0.4, v2: 1.0, fill: "#7A4E2D", stroke: "#4E331E", knobCol: "#FFD54A" },
          window: { s1: 0.2, s2: 0.8, v1: 0.14, v2: 0.36, fill: "#FFE782", glow: "#FFD54A", stroke: "#5A3A1E" }
        });
        // 5구역: 반딧불 풀
        glowPlant(ctx, 3.05, 0.45, 5);
        glowPlant(ctx, 3.45, 0.78, 5);
        glowPlant(ctx, 2.78, 0.82, 5);
        // 6구역: 파란 거대 버섯
        giantMushroom(ctx, 0.75, 0.55, 6, {
          stemH: 1.3, stemW: 0.4, capW: 1.1, capH: 0.58,
          capCols: ["#6FB8F2", "#4E96D6", "#3A7AB8"], spot: "#F2FBFF", tipCols: ["#8FCBF5", "#6FB8F2", "#4E96D6"]
        });
        // 7구역: 그루터기 오솔길
        stump(ctx, 0.55, 2.95, 7);
        // 8구역: 보라 거대 버섯
        giantMushroom(ctx, 3.72, 1.85, 8, {
          stemH: 0.9, stemW: 0.36, capW: 0.95, capH: 0.52,
          capCols: ["#B48CF2", "#946FDB", "#7A56C4"], spot: "#F7F0FF", tipCols: ["#C9A6FF", "#B48CF2", "#946FDB"]
        });
        // 9구역: 달팽이 친구
        snail(ctx, 3.55, 3.3, 9);
        // 10구역: 무지개 버섯 왕 · 반딧불이 · 보석
        giantMushroom(ctx, 2.15, 3.95, 10, {
          stemH: 1.0, stemW: 0.44, capW: 1.14, capH: 0.58,
          capCols: ["#FFE66B", "#F2C22E", "#D9A812"],
          rainbow: ["#FF8A8A", "#FFB86B", "#FFE66B", "#8EE6A8", "#7FD0FF", "#C3A6FF"],
          tipCols: ["#FFE66B", "#F2C22E", "#D9A812"]
        });
        ctx.addRaw(6.4, 4.5, 1.2, 10, '<g fill="#E8FF9C"><circle cx="118" cy="128" r="2.6"/><circle cx="150" cy="112" r="2"/><circle cx="188" cy="126" r="2.2"/><circle cx="204" cy="144" r="1.8"/><circle cx="100" cy="104" r="1.8"/></g>');
        var sp = ctx.pos(4.18, 3.18, 2.1);
        ctx.addRaw(7.36, 2.1, 4.18, 10, '<g fill="#8EE6A8" stroke="#46AE62" stroke-width="1">' + diamond(sp[0], sp[1], 6.5) + '</g>');
      }
    },
    crystal: {
      id: "crystal", name: "번개 크리스탈 협곡", emoji: "⚡",
      tagline: "보랏빛 협곡에 반짝이는 수정 기둥과 번개 결정이 솟은 비밀 동굴!",
      zones: ["어두운 바다·돌 모래", "협곡 바위 땅", "보라 수정·노란 수정", "수정 광산 입구", "수정 기둥 동굴", "번개 결정 첨탑", "빛나는 번개 연못", "수정 탑", "수정 골렘", "거대 번개 수정·전기 구슬"],
      sky: "#1B1636", border: "#8F7BFF",
      W: {
        water: "#3A2E6E", waterL: "#2B2154", waterR: "#211947",
        dirt: "#5A5570", dirtL: "#474359", dirtR: "#383447",
        top: "#7C7896", topL: "#615D78", topR: "#4F4B63",
        sand: "#B9B4CC", sandL: "#9E99B3", sandR: "#87829B",
        cliffTop: "#7C7896", fallTop: "#8FF2FF", fallL: "#5ED3E8", fallR: "#3FB5CE"
      },
      build: function (ctx, stage, W) {
        // 3구역: 보라 수정 · 노란 수정
        crystalSpire(ctx, 0.55, 1.65, 3, ["#8FF2FF", "#5ED3E8", "#3FB5CE"], 3, 0.34);
        crystalSpire(ctx, 0.95, 1.28, 3, ["#D6B4FF", "#B48CF2", "#946FDB"], 2, 0.28);
        crystalSpire(ctx, 0.38, 2.15, 3, ["#FFE38A", "#F5C84F", "#DCAA36"], 2, 0.24);
        crystalSpire(ctx, 1.05, 3.05, 3, ["#8FF2FF", "#5ED3E8", "#3FB5CE"], 2, 0.26);
        crystalSpire(ctx, 1.6, 3.42, 3, ["#D6B4FF", "#B48CF2", "#946FDB"], 2, 0.22);
        // 4구역: 수정 광산 입구
        house(ctx, 4, {
          depth: 4.05,
          wall: ["#8B87A8", "#6E6A8A", "#575374"],
          trim: ["#C99A63", "#AD7E4B", "#936A3C"],
          roof: ["#57537A", "#454166", "#353252"],
          roofW: 1.3, roofH: 0.56,
          door: { s1: 0.3, s2: 0.7, v1: 0.38, v2: 1.0, fill: "#221C38", stroke: "#120E22", knobCol: false },
          window: { s1: 0.24, s2: 0.76, v1: 0.24, v2: 0.58, fill: "#FFE782", glow: "#FFD54A", stroke: "#3A3452" },
          top: ["#8FF2FF", "#5ED3E8", "#3FB5CE"], topW: 0.2, topH: 0.3
        });
        // 5구역: 수정 기둥 동굴
        crystalCluster(ctx, 3.02, 0.45, 5, true);
        // 6구역: 번개 결정 첨탑
        lightningSpire(ctx, 0.75, 0.55, 6);
        // 7구역: 빛나는 번개 연못
        lightningPool(ctx, 0.55, 2.95, 7, W);
        // 8구역: 수정 탑
        crystalTower(ctx, 3.72, 1.85, 8);
        // 9구역: 수정 골렘
        crystalGolem(ctx, 3.55, 3.3, 9);
        // 10구역: 거대 번개 수정 · 전기 구슬 · 보석
        crystalCluster(ctx, 2.15, 3.95, 10, true);
        ctx.addRaw(6.5, 3.4, 2.15, 10, glowDot(124, 150, 12, "#8FF2FF", 0.4) + glowDot(160, 132, 14, "#FFE066", 0.35));
        var sp = ctx.pos(4.18, 3.18, 2.1);
        ctx.addRaw(7.36, 2.1, 4.18, 10, '<g fill="#A8F6FF" stroke="#3FB5CE" stroke-width="1">' + diamond(sp[0], sp[1], 6.5) + '</g>');
      }
    },
    circus: {
      id: "circus", name: "놀이공원 서커스", emoji: "🎪",
      tagline: "줄무늬 천막과 회전 목마, 관람차와 불꽃놀이가 반짝이는 축제 섬!",
      zones: ["파란 바다·모래", "축제 잔디", "깃발 줄·풍선", "줄무늬 서커스 천막", "회전 목마", "관람차", "팝콘·아이스크림 노점", "미니 롤러코스터", "광대 친구", "불꽃놀이·별사탕 보석"],
      sky: "#E4F3FF", border: "#9FCBF2",
      W: {
        water: "#4FB6F0", waterL: "#3396D0", waterR: "#287FB4",
        dirt: "#C99A6B", dirtL: "#AB8054", dirtR: "#8F6A42",
        top: "#8FD87A", topL: "#C99A6B", topR: "#AB8054",
        sand: "#F8E4A8", sandL: "#E2CB88", sandR: "#C9B06C",
        cliffTop: "#8FD87A", fallTop: "#BFE8FF", fallL: "#7FC4EC", fallR: "#62A9D2"
      },
      build: function (ctx, stage, W) {
        // 3구역: 깃발 줄 · 풍선
        flagPole(ctx, 0.55, 1.65, 3, "#FF6B6B", 1.5);
        flagPole(ctx, 1.15, 1.05, 3, "#FFD84A", 1.3);
        balloons(ctx, 1.1, 3.1, 3);
        flower(ctx, 1.62, 3.45, 3, "#FF9DBD", "#E47AA0");
        // 4구역: 줄무늬 서커스 천막
        house(ctx, 4, {
          depth: 4.05,
          wall: ["#FFF7EC", "#F2E3D0", "#DCC9B0"],
          trim: ["#FF6B6B", "#E04B4B", "#C23A3A"],
          roof: ["#E8504B", "#C73C38", "#A82E2B"],
          roofW: 1.42, roofH: 0.95,
          door: { s1: 0.28, s2: 0.72, v1: 0.34, v2: 1.0, fill: "#7A3B6E", stroke: "#4E2346", knobCol: "#FFE066" },
          window: { s1: 0.26, s2: 0.74, v1: 0.24, v2: 0.58, fill: "#FFE782", glow: "#FFD54A", stroke: "#8A5A2E" },
          top: ["#FFD84A", "#F2C22E", "#D9A812"], topW: 0.14, topH: 0.5,
          topAfter: function (px, py) {
            return '<path d="M ' + f1(px) + ' ' + f1(py - 8) + ' L ' + f1(px + 12) + ' ' + f1(py - 5) + ' L ' + f1(px) + ' ' + f1(py - 1) + ' Z" fill="#FF6B6B" stroke="#B33D3D" stroke-width="0.8"/>';
          },
          roofAfter: function (px, py, w) { return fanStripes(px, py, w, ["#FF6B6B", "#FFFDF4", "#FF6B6B", "#FFFDF4", "#FF6B6B", "#FFFDF4"]); }
        });
        // 5구역: 회전 목마
        carousel(ctx, 3.05, 0.45, 5);
        // 6구역: 관람차
        ferrisWheel(ctx, 0.75, 0.55, 6);
        // 7구역: 팝콘 · 아이스크림 노점
        kiosk(ctx, 0.55, 2.95, 7);
        // 8구역: 미니 롤러코스터
        coaster(ctx, 3.82, 1.82, 8);
        // 9구역: 광대 친구
        clown(ctx, 3.55, 3.3, 9);
        // 10구역: 불꽃놀이 · 별사탕 보석
        ctx.add(2.15, 3.95, 2, 10, ["#FF6B6B", "#E04B4B", "#C23A3A"], { w: 0.36, h: 0.3, depth: 6.1, keyX: 2.15 });
        ctx.add(2.15, 3.95, 2.3, 10, ["#FFD84A", "#F2C22E", "#D9A812"], { w: 0.18, h: 0.26, depth: 6.11, keyX: 2.15 });
        ctx.addRaw(7.2, 4.4, 4.0, 10,
          '<g stroke="#FFB86B" stroke-width="1.6" stroke-linecap="round"><line x1="120" y1="88" x2="120" y2="70"/><line x1="106" y1="94" x2="92" y2="82"/><line x1="134" y1="94" x2="148" y2="82"/><line x1="100" y1="108" x2="84" y2="108"/><line x1="140" y1="108" x2="156" y2="108"/><line x1="108" y1="120" x2="96" y2="132"/><line x1="132" y1="120" x2="144" y2="132"/></g>' +
          '<g fill="#FF6B6B"><circle cx="120" cy="66" r="4"/><circle cx="90" cy="80" r="3.4"/><circle cx="150" cy="80" r="3.4"/></g>' +
          '<g fill="#FFD84A"><circle cx="82" cy="108" r="3.6"/><circle cx="158" cy="108" r="3.6"/><circle cx="120" cy="70" r="3.4"/></g>' +
          '<g fill="#7FD0FF"><circle cx="94" cy="134" r="3"/><circle cx="146" cy="134" r="3"/><circle cx="108" cy="92" r="2.6"/><circle cx="132" cy="92" r="2.6"/></g>' +
          '<g stroke="#8EE6A8" stroke-width="1.6" stroke-linecap="round"><line x1="222" y1="70" x2="222" y2="56"/><line x1="212" y1="74" x2="202" y2="64"/><line x1="232" y1="74" x2="242" y2="64"/><line x1="208" y1="84" x2="196" y2="84"/><line x1="236" y1="84" x2="248" y2="84"/></g>' +
          '<g fill="#FFD84A"><circle cx="222" cy="53" r="3.4"/><circle cx="200" cy="62" r="2.6"/><circle cx="244" cy="62" r="2.6"/></g>');
        var sp = ctx.pos(4.18, 3.18, 2.1);
        ctx.addRaw(7.36, 2.1, 4.18, 10, '<g fill="#FF9DBD" stroke="#E47AA0" stroke-width="1">' + diamond(sp[0], sp[1], 6.5) + '</g>');
      }
    },
    bee: {
      id: "bee", name: "황금 꿀벌 농장", emoji: "🐝",
      tagline: "꿀빛 바다 옆 해바라기 밭, 벌집 집과 꿀 폭포가 넘치는 농장!",
      zones: ["꿀빛 바다·모래", "클로버 들판", "해바라기·꽃밭", "벌집 오두막", "육각 벌집 창고", "꿀단지 탑", "꽃가루 언덕·벌통", "꿀벌 친구들", "곰돌이 농부", "황금 꿀 폭포·보석"],
      sky: "#FFF3CE", border: "#F2C85C",
      W: {
        water: "#F5C24A", waterL: "#D99E28", waterR: "#BF8518",
        dirt: "#B98A4E", dirtL: "#9C6F3A", dirtR: "#825C2F",
        top: "#A8D86A", topL: "#B98A4E", topR: "#9C6F3A",
        sand: "#FCE9A8", sandL: "#E6CF82", sandR: "#CEB566",
        cliffTop: "#A8D86A", fallTop: "#FFE066", fallL: "#F7C531", fallR: "#E0A91B"
      },
      build: function (ctx, stage, W) {
        // 3구역: 해바라기 · 꽃밭
        sunflower(ctx, 0.55, 1.65, 3);
        sunflower(ctx, 1.02, 1.22, 3);
        flower(ctx, 1.05, 3.05, 3, "#FF9DBD", "#E47AA0");
        flower(ctx, 1.6, 3.42, 3, "#FFFFFF", "#E8D27A");
        // 4구역: 벌집 오두막
        house(ctx, 4, {
          depth: 4.05,
          wall: ["#FFD84A", "#F2BC22", "#D9A012"],
          trim: ["#C99A63", "#AD7E4B", "#936A3C"],
          roof: ["#B9804E", "#98633A", "#7C4E2A"],
          roofW: 1.28, roofH: 0.8,
          door: { s1: 0.3, s2: 0.7, v1: 0.4, v2: 1.0, fill: "#7A4E2D", stroke: "#4E331E", knobCol: "#FFE066", stripe: "#4E331E" },
          window: { s1: 0.26, s2: 0.74, v1: 0.24, v2: 0.58, fill: "#FFF3A8", glow: "#FFD54A", stroke: "#8A5A1E" },
          top: ["#FFE066", "#F7C531", "#E0A91B"], topW: 0.3, topH: 0.3,
          topAfter: function (px, py) {
            return hexCell(px - 4.4, py - 1.4, 3, "#FFF3A8", "#B8862A") + hexCell(px + 4.4, py - 1.4, 3, "#FFF3A8", "#B8862A") + hexCell(px, py + 3, 3, "#FFF3A8", "#B8862A");
          }
        });
        // 5구역: 육각 벌집 창고
        hiveBox(ctx, 3.02, 0.48, 5, true);
        hiveBox(ctx, 3.46, 0.82, 5, false);
        hiveBox(ctx, 2.7, 0.86, 5, false);
        // 6구역: 꿀단지 탑
        honeyPot(ctx, 0.75, 0.6, 6, true);
        ctx.add(0.75, 0.6, 2.9, 6, ["#F5A63C", "#DB8622", "#BE6E14"], { w: 0.34, h: 0.34, depth: 1.36, keyX: 0.75 });
        ctx.add(0.75, 0.6, 3.24, 6, ["#FFE066", "#F7C531", "#E0A91B"], { w: 0.4, h: 0.1, depth: 1.36, keyX: 0.75 });
        ctx.add(0.75, 0.6, 3.34, 6, ["#FFE066", "#F7C531", "#E0A91B"], { w: 0.16, h: 0.24, depth: 1.36, keyX: 0.75 });
        // 7구역: 꽃가루 언덕 · 벌통
        hiveBox(ctx, 0.55, 2.95, 7, true);
        hiveBox(ctx, 0.95, 2.6, 7, false);
        // 8구역: 꿀벌 친구들
        bee(ctx, 3.3, 1.35, 8, 2.9, false);
        bee(ctx, 3.95, 2.25, 8, 2.5, true);
        bee(ctx, 2.5, 0.72, 8, 3.1, false);
        bee(ctx, 3.5, 2.9, 8, 2.8, true);
        // 9구역: 곰돌이 농부
        bearFarmer(ctx, 3.55, 3.3, 9);
        // 10구역: 황금 꿀 폭포 · 보석
        honeyFall(ctx, 2.15, 3.95, 10);
        var sp = ctx.pos(4.18, 3.18, 2.1);
        ctx.addRaw(7.36, 2.1, 4.18, 10, '<g fill="#FFE066" stroke="#D9A322" stroke-width="1">' + diamond(sp[0], sp[1], 6.5) + '</g>');
      }
    },
    dragon: {
      id: "dragon", name: "하늘 용의 탑", emoji: "🐉",
      tagline: "용의 알과 고대의 문, 하늘 다리를 지나 용의 탑이 솟은 전설의 섬!",
      zones: ["용의 바다·모래", "용의 섬 땅", "용의 알·수정 바위", "고대 용의 문", "용의 탑", "하늘 다리", "용의 보물 더미", "아기 용", "용의 둥지 첨탑", "거대 용·루비 보석"],
      sky: "#1F3B4D", border: "#3FA8C8",
      W: {
        water: "#2A8FB0", waterL: "#1E7391", waterR: "#175C75",
        dirt: "#6E5B7A", dirtL: "#57465F", dirtR: "#45364B",
        top: "#6FBF8E", topL: "#6E5B7A", topR: "#57465F",
        sand: "#CBD9C4", sandL: "#A9BCA2", sandR: "#8C9F86",
        cliffTop: "#6FBF8E", fallTop: "#8FE8FF", fallL: "#4FC2DE", fallR: "#3AA1BC"
      },
      build: function (ctx, stage, W) {
        // 3구역: 용의 알 · 수정 바위
        dragonEggs(ctx, 0.55, 1.65, 3);
        crystalSpire(ctx, 1.05, 3.05, 3, ["#8FF0B8", "#5CC88E", "#3FA46E"], 2, 0.26);
        crystalSpire(ctx, 1.6, 3.42, 3, ["#FF9AA8", "#E86A7C", "#C84C60"], 2, 0.22);
        // 4구역: 고대 용의 문
        house(ctx, 4, {
          depth: 4.05,
          wall: ["#8A9AA6", "#6E7E8A", "#586772"],
          trim: ["#6FBF8E", "#5AA377", "#488767"],
          roof: ["#3F8F7A", "#2F7564", "#26604F"],
          roofW: 1.3, roofH: 0.7,
          door: { s1: 0.3, s2: 0.7, v1: 0.36, v2: 1.0, fill: "#16323F", stroke: "#0C1C24", knobCol: "#8FF2FF" },
          window: { s1: 0.26, s2: 0.74, v1: 0.24, v2: 0.56, fill: "#FFE782", glow: "#FFD54A", stroke: "#3A4A52" },
          roofAfter: function (px, py) {
            return '<polygon points="' + f1(px - 12) + ',' + f1(py + 3) + ' ' + f1(px - 16) + ',' + f1(py - 12) + ' ' + f1(px - 5) + ',' + f1(py - 2) + '" fill="#FFE066" stroke="#C69A1E" stroke-width="0.9" stroke-linejoin="round"/>' +
              '<polygon points="' + f1(px + 12) + ',' + f1(py + 3) + ' ' + f1(px + 16) + ',' + f1(py - 12) + ' ' + f1(px + 5) + ',' + f1(py - 2) + '" fill="#FFE066" stroke="#C69A1E" stroke-width="0.9" stroke-linejoin="round"/>';
          }
        });
        // 5구역: 용의 탑
        (function () {
          var stone = ["#8A9AA6", "#6E7E8A", "#586772"];
          var stone2 = ["#9FB0BC", "#8091A0", "#67788A"];
          var win = windowAfter(0.34, 0.66, 0.3, 0.6, "#8FF2FF", "#4FC2DE", "#2B4048");
          var top = stackTower(ctx, 0.75, 0.55, 5, [
            { w: 0.46, h: 1.0, cols: stone, after: win },
            { w: 0.58, h: 0.14, cols: stone2 },
            { w: 0.4, h: 0.85, cols: stone2, after: win },
            { w: 0.52, h: 0.14, cols: stone },
            { w: 0.34, h: 0.62, cols: stone, after: win },
            { w: 0.48, h: 0.14, cols: stone2 },
            { w: 0.3, h: 0.44, cols: ["#6FBF8E", "#5AA377", "#488767"] },
            { w: 0.44, h: 0.12, cols: ["#3F8F7A", "#2F7564", "#26604F"] },
            { w: 0.1, h: 0.4, cols: ["#FFD84A", "#F2BC22", "#D9A012"] }
          ]);
          var p = ctx.pos(0.75, 0.55, top);
          ctx.addRaw(1.6, top + 0.1, 0.75, 5, glowDot(p[0], p[1] - 4, 14, "#8FF2FF", 0.4) + '<circle cx="' + f1(p[0]) + '" cy="' + f1(p[1] - 4) + '" r="4.6" fill="#8FF2FF" stroke="#3AA1BC" stroke-width="1"/>');
        })();
        // 6구역: 하늘 다리
        skyBridge(ctx, 3.05, 0.45, 6);
        // 7구역: 용의 보물 더미
        treasurePile(ctx, 0.55, 2.95, 7);
        // 8구역: 아기 용
        dragonBaby(ctx, 3.55, 3.3, 8);
        // 9구역: 용의 둥지 첨탑
        nestSpire(ctx, 3.72, 1.85, 9);
        // 10구역: 거대 용 · 루비 보석
        dragonBig(ctx, 2.15, 3.95, 10);
        ctx.addRaw(7.2, 4.6, 4.0, 10,
          '<g fill="#FFFFFF" opacity="0.85"><ellipse cx="236" cy="112" rx="16" ry="6.5"/><ellipse cx="226" cy="107" rx="9" ry="5"/><ellipse cx="248" cy="106" rx="10" ry="5"/></g>' +
          '<g fill="#FFFFFF" opacity="0.7"><ellipse cx="70" cy="98" rx="13" ry="5.5"/><ellipse cx="82" cy="93" rx="8" ry="4.5"/></g>');
        var sp = ctx.pos(4.18, 3.18, 2.1);
        ctx.addRaw(7.36, 2.1, 4.18, 10, '<g fill="#FF8AA0" stroke="#C84C60" stroke-width="1">' + diamond(sp[0], sp[1], 6.5) + '</g>');
      }
    }
  };

  var LIST = ["forest", "snow", "desert", "ocean", "cherry", "space", "candy", "coral", "dino", "sky",
    "pirate", "pumpkin", "glacier", "train", "bamboo", "mushroom", "crystal", "circus", "bee", "dragon"].map(function (id) {
    var d = DEFS[id];
    return { id: d.id, name: d.name, emoji: d.emoji, tagline: d.tagline, zones: d.zones };
  });

  var OLD_COUNT = 10; /* 기존 1~10번 섬(6구역씩 = 60구역) — 진행 위치·저장 기록을 그대로 둠 */
  var STARTS = [];
  var TOTAL = 0;
  LIST.forEach(function (isl) { STARTS.push(TOTAL); TOTAL += isl.zones.length; });

  function zonesOf(idx) { return LIST[idx] ? LIST[idx].zones.length : 0; }
  function startOf(idx) { return STARTS[idx] != null ? STARTS[idx] : TOTAL; }

  /* stepNo(1..160) → 그 구역이 몇 번 섬의 몇 번째 구역인지 (기존 6구역 섬·새 10구역 섬 모두) */
  function locate(stepNo) {
    var n = Math.max(1, Math.min(TOTAL, Math.round(Number(stepNo) || 1)));
    for (var i = 0; i < LIST.length; i++) {
      var cnt = LIST[i].zones.length;
      if (n <= STARTS[i] + cnt) return { idx: i, zoneNum: n - STARTS[i], count: cnt, islandDone: n === STARTS[i] + cnt };
    }
    var last = LIST.length - 1;
    var lc = LIST[last].zones.length;
    return { idx: last, zoneNum: lc, count: lc, islandDone: true };
  }

  /* ── 새 섬(11~20) 10단계 균형 미션 : 한 섬 안에서 모든 수학 놀이를 한 번씩 골고루! ── */
  var MISSIONS = {
    basic: [
      { id: "b-teen", icon: "🔢", label: "십몇+몇", need: 2, unit: "활동", match: ["lab:b-teen"], route: { tab: "lab", module: "b-teen" } },
      { id: "b-add", icon: "➕", label: "모으기와 덧셈", need: 2, unit: "활동", match: ["lab:b-add"], route: { tab: "lab", module: "b-add" } },
      { id: "b-sub", icon: "➖", label: "가르기와 뺄셈", need: 2, unit: "활동", match: ["lab:b-sub"], route: { tab: "lab", module: "b-sub" } },
      { id: "b-group", icon: "🧺", label: "묶어 세기", need: 2, unit: "활동", match: ["lab:b-group"], route: { tab: "lab", module: "b-group" } },
      { id: "b-box", icon: "🔎", label: "어떤 수 □", need: 2, unit: "활동", match: ["lab:b-box"], route: { tab: "lab", module: "b-box" } },
      { id: "b-quiz-add", icon: "🎯", label: "십몇+몇 퀴즈", need: 3, unit: "정답", match: ["quiz:teenAdd"], route: { tab: "quiz", quizMode: "teenAdd" } },
      { id: "b-quiz-carry", icon: "🚀", label: "20 넘기기 퀴즈", need: 3, unit: "정답", match: ["quiz:carryAdd"], route: { tab: "quiz", quizMode: "carryAdd" } },
      { id: "b-quiz-sub", icon: "🍪", label: "십몇−몇 퀴즈", need: 3, unit: "정답", match: ["quiz:teenSub"], route: { tab: "quiz", quizMode: "teenSub" } },
      { id: "b-quiz-mix", icon: "🎲", label: "섞어 풀기 퀴즈", need: 3, unit: "정답", match: ["quiz:mix"], route: { tab: "quiz", quizMode: "mix" } },
      { id: "b-boss", icon: "👑", label: "보스 복습", need: 4, unit: "정답", match: ["quiz:mix", "quiz:carryAdd", "quiz:teenSub"], route: { tab: "quiz", quizMode: "mix" } }
    ],
    g3: [
      { id: "g3-mul-group", icon: "🧱", label: "곱셈 묶어 세기", need: 2, unit: "활동", match: ["lab:g3-mul-group"], route: { tab: "lab", topic: "mul", module: "g3-mul-group" } },
      { id: "g3-mul-vert", icon: "✖️", label: "곱셈 세로셈", need: 2, unit: "정답", match: ["vert:lab:mul", "vert:combo:mul", "quiz:vert:mul"], route: { tab: "lab", topic: "mul", module: "g3-mul-vert" } },
      { id: "g3-div-share", icon: "🍪", label: "나눗셈 기초", need: 2, unit: "활동", match: ["lab:g3-div-share"], route: { tab: "lab", topic: "div", module: "g3-div-share" } },
      { id: "g3-div-vert", icon: "➗", label: "나눗셈 세로셈", need: 2, unit: "정답", match: ["vert:lab:div", "vert:combo:div", "quiz:vert:div"], route: { tab: "lab", topic: "div", module: "g3-div-vert" } },
      { id: "g3-box", icon: "🔎", label: "어떤 수 □", need: 2, unit: "활동", match: ["lab:g3-box", "quiz:box"], route: { tab: "lab", topic: "mul", module: "g3-box" } },
      { id: "g3-detective", icon: "🕵️", label: "틀린 곳 탐정", need: 2, unit: "해결", match: ["vert:detective"], route: { tab: "lab", topic: "vert", module: "g3-vert-detective" } },
      { id: "g3-combo", icon: "🔥", label: "연속 도전", need: 2, unit: "정답", match: ["vert:combo"], route: { tab: "lab", topic: "vert", module: "g3-vert-combo" } },
      { id: "g3-frac", icon: "🍕", label: "분수", need: 2, unit: "활동", match: ["lab:g3-frac-part", "lab:g3-frac-mixed", "lab:g3-frac-add", "lab:g3-frac-mult", "lab:g3-frac-div", "quiz:frac"], route: { tab: "lab", topic: "frac", module: "g3-frac-part" } },
      { id: "g3-mix", icon: "🎲", label: "섞어서 퀴즈", need: 3, unit: "정답", match: ["quiz:mix"], route: { tab: "quiz", quizTopic: "mix" } },
      { id: "g3-boss", icon: "👑", label: "보스 복습", need: 2, unit: "정답", match: ["vert:retry", "vert:blank", "vert:detective", "quiz:vert"], route: { tab: "lab", topic: "vert", module: "g3-vert-wrong", fallback: { tab: "quiz", quizTopic: "vert" } } }
    ]
  };

  /* 새 섬(11~20)의 stage(1..10)에는 그 섬의 10가지 미션을 한 번씩 — 섬마다 첫 미션을 한 칸씩 돌려요 */
  function missionFor(track, islandIdx, stage) {
    var arr = MISSIONS[track] || MISSIONS.g3;
    var shift = Math.max(0, islandIdx - OLD_COUNT) % arr.length;
    return arr[((stage - 1 + shift) % arr.length + arr.length) % arr.length];
  }

  function render(islandId, stage, opts) {
    opts = opts || {};
    var def = DEFS[islandId] || DEFS.forest;
    var zc = def.zones.length;
    stage = Math.max(0, Math.min(zc, Math.round(Number(stage) || 0)));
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

    var sky = stage >= zc ? def.sky : GREY_SKY;
    var border = stage >= 1 ? def.border : "#DDD7CE";
    var cid = "clip_" + def.id + "_" + stage + "_" + (opts.uid || "");

    return '<svg class="isl-svg" viewBox="0 0 320 280" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' +
      (opts.aria ? opts.aria : def.name + " " + stage + " / " + zc + " 구역") + '">' +
      '<defs><clipPath id="' + cid + '"><rect x="0" y="0" width="320" height="280" rx="22"/></clipPath></defs>' +
      '<g clip-path="url(#' + cid + ')">' +
      '<rect x="0" y="0" width="320" height="280" fill="' + sky + '"/>' +
      skySvg(def.id, stage, zc) +
      '<g transform="translate(0, 2)">' + world + '</g>' +
      "</g>" +
      '<rect x="1" y="1" width="318" height="278" rx="22" fill="none" stroke="' + border + '" stroke-width="2"/>' +
      "</svg>";
  }

  window.MATHLAB_ISLANDS = {
    list: LIST,
    defs: DEFS,
    render: render,
    missions: MISSIONS,
    missionFor: missionFor,
    zonesOf: zonesOf,
    startOf: startOf,
    locate: locate,
    TOTAL: TOTAL,
    PER_ISLAND: 6,
    OLD_COUNT: OLD_COUNT,
    OLD_TOTAL: 60,
    COUNT: LIST.length
  };
})();
