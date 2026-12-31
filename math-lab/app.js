/* ===== 그림 수학 실험실 · app (상태 · 화면 · 퀴즈 · 30일 진도 · 개념 · 동기화) ===== */
(function () {
  "use strict";

  var V = window.MATHLAB_VIS;
  var DATA = window.MATHLAB_DATA;
  var LABS = window.MATHLAB_LABS;
  var ISL = window.MATHLAB_ISLANDS;

  var LS_KEY = "mathlab.v1";
  var FIREBASE_DB_URL = "https://storybook-9f146-default-rtdb.asia-southeast1.firebasedatabase.app";
  var DB_PATH = "/math_lab";

  /* 저장 상태 — 이 기기에 저장됐는지 정직하게 보여 주기 위한 기록 */
  var SAVE = { ok: true, tested: false, at: 0, err: "", warned: false };

  /* ───────────────────────── 상태 ───────────────────────── */
  function defaultState() {
    return {
      track: "basic",
      tab: "lab",
      basicLab: "b-teen",
      basicParams: null,
      g3Topic: "mul",
      g3Modules: { mul: "g3-mul-group", div: "g3-div-share", frac: "g3-frac-part", vert: "g3-vert-combo" },
      g3Params: null,
      quiz: { basicMode: "teenAdd", g3Topic: "mul", g3Diff: "easy" },
      daysGroup: "g3mul",
      checks: {},
      quizStats: {},
      wrongBank: [],
      comboBest: { easy: 0, normal: 0, hard: 0 },
      comboSession: null,
      myProblems: [],
      profile: { nick: "", pin: "" },
      sound: false,
      islands: { sel: { basic: 0, g3: 0 } },
      missions: {},
      mission: null
    };
  }

  var state = defaultState();

  function loadState() {
    try {
      var raw = localStorage.getItem(LS_KEY);
      if (!raw) return;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return;
      var def = defaultState();
      Object.keys(def).forEach(function (k) {
        if (parsed[k] !== undefined) state[k] = parsed[k];
      });
      state.quiz = Object.assign({}, def.quiz, parsed.quiz || {});
      state.g3Modules = Object.assign({}, def.g3Modules, parsed.g3Modules || {});
      state.profile = Object.assign({}, def.profile, parsed.profile || {});
      state.checks = (parsed.checks && typeof parsed.checks === "object") ? parsed.checks : {};
      state.quizStats = (parsed.quizStats && typeof parsed.quizStats === "object") ? parsed.quizStats : {};
      state.wrongBank = Array.isArray(parsed.wrongBank) ? parsed.wrongBank.filter(function (w) {
        return w && typeof w === "object" && (w.kind === "mul" || w.kind === "div");
      }).slice(0, 60) : [];
      state.comboBest = Object.assign({ easy: 0, normal: 0, hard: 0 }, parsed.comboBest || {});
      state.comboSession = (parsed.comboSession && typeof parsed.comboSession === "object") ? parsed.comboSession : null;
      state.myProblems = Array.isArray(parsed.myProblems) ? parsed.myProblems.filter(function (w) {
        return w && typeof w === "object" && (w.kind === "mul" || w.kind === "div");
      }).slice(0, 12) : [];
      state.islands = Object.assign({ sel: { basic: 0, g3: 0 } }, parsed.islands || {});
      state.islands.sel = Object.assign({ basic: 0, g3: 0 }, state.islands.sel || {});
      state.missions = (parsed.missions && typeof parsed.missions === "object") ? parsed.missions : {};
      state.mission = (parsed.mission && typeof parsed.mission === "object" && parsed.mission.key) ? parsed.mission : null;
      state.sound = !!parsed.sound;
    } catch (e) { /* 손상된 저장 값은 무시 */ }
  }

  /* 이 기기의 localStorage에 실제로 쓰고 읽을 수 있는지 확인 */
  function testStorage() {
    try {
      var k = LS_KEY + ".probe";
      localStorage.setItem(k, "1");
      var v = localStorage.getItem(k);
      localStorage.removeItem(k);
      if (v !== "1") { SAVE.ok = false; SAVE.err = "unavailable"; }
    } catch (e) {
      SAVE.ok = false;
      SAVE.err = (e && e.name) ? e.name : "unavailable";
    }
    SAVE.tested = true;
    renderSaveBadge();
  }

  function saveLocalOnly() {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(state));
      SAVE.ok = true;
      SAVE.err = "";
      SAVE.at = Date.now();
      return true;
    } catch (e) {
      SAVE.ok = false;
      SAVE.err = (e && e.name) ? e.name : "error";
      renderSaveBadge();
      return false;
    }
  }

  var pushTimer = null;
  function save() {
    var ok = saveLocalOnly();
    renderSaveBadge();
    if (!ok && !SAVE.warned) {
      SAVE.warned = true;
      toast("⚠️ 이 기기에 저장이 안 돼요! 사파리 비공개 모드나 앱 미리보기가 아닌지 확인해 주세요");
    }
    scheduleSyncPush();
  }

  /* ───────────────────────── 공용 도구 ───────────────────────── */
  function $(id) { return document.getElementById(id); }
  function qsa(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }
  function randInt(min, max) { return min + Math.floor(Math.random() * (max - min + 1)); }
  function shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }
  function repeat(s, n) { var out = ""; for (var i = 0; i < n; i++) out += s; return out; }

  var toastTimer = null;
  function toast(msg) {
    var el = $("toast");
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.hidden = true;
      el.classList.remove("show");
    }, 2400);
  }

  /* ───────────────────────── 저장 배지 · 경고 (정직한 저장 상태) ───────────────────────── */
  function escHtml(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function fmtTime(ts) {
    try {
      var d = new Date(ts);
      var h = d.getHours(), m = d.getMinutes();
      var ap = h < 12 ? "오전" : "오후";
      var hh = h % 12; if (hh === 0) hh = 12;
      return ap + " " + hh + ":" + (m < 10 ? "0" + m : m);
    } catch (e) { return ""; }
  }
  function renderSaveBadge() {
    var badge = $("saveBadge"), warn = $("saveWarn"), info = $("syncSaveInfo");
    var syncOn = !!(state.profile.nick && state.profile.pin);
    var syncState = (typeof SYNC !== "undefined" && SYNC) ? SYNC.state : "off";
    var html = "", warnText = "";
    if (!SAVE.ok) {
      html = "⚠️ 이 기기에 저장이 안 돼요 — 기록이 사라질 수 있어요";
      warnText = "⚠️ 이 기기에 저장할 수 없어요. 사파리 비공개 모드거나 카톡·앱 안의 미리보기로 열었다면 기록이 사라질 수 있어요. 사파리에서 다시 열거나 ☁️ 동기화를 켜 주세요.";
    } else if (syncOn && syncState === "error") {
      html = "⚠️ ☁️ 동기화가 안 돼요 · 이 기기에는 " + (SAVE.at ? fmtTime(SAVE.at) + " 저장됨" : "저장 중");
      warnText = "☁️ 다른 기기와 동기화가 안 되고 있어요. 이 기기에는 저장되고 있어요. 인터넷 연결을 확인하거나 ☁️ 동기화에서 ‘지금 동기화’를 눌러 보세요.";
    } else if (syncOn && (syncState === "saved" || syncState === "saving" || syncState === "loading")) {
      html = "☁️ " + escHtml(state.profile.nick) + " 동기화됨 · 💾 이 기기에 " + (SAVE.at ? fmtTime(SAVE.at) : "") + " 저장됨";
    } else if (SAVE.at) {
      html = "💾 이 기기에 저장됨 · " + fmtTime(SAVE.at);
    } else {
      html = "💾 이 기기에 자동 저장돼요";
    }
    if (badge) {
      if (badge.innerHTML !== html) badge.innerHTML = html;
      badge.className = "save-badge" + (SAVE.ok && !(syncOn && syncState === "error") ? "" : " warn");
    }
    if (warn) {
      if (warn.textContent !== warnText) warn.textContent = warnText;
      warn.hidden = !warnText;
    }
    if (info) {
      info.textContent = "이 기기 저장: " + (SAVE.ok ? ("✓ 정상" + (SAVE.at ? " (" + fmtTime(SAVE.at) + ")" : "")) : "⚠️ 안 됨 (" + (SAVE.err || "unknown") + ")");
    }
  }

  /* ───────────────────────── 효과음 (Web Audio · 기본 꺼짐) ───────────────────────── */
  var audioCtx = null;
  function audioOn() {
    if (!state.sound) return null;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === "suspended") audioCtx.resume();
      return audioCtx;
    } catch (e) { return null; }
  }
  function tone(freq, at, dur, g, type) {
    var ac = audioOn();
    if (!ac) return;
    try {
      var o = ac.createOscillator();
      var gain = ac.createGain();
      o.type = type || "sine";
      o.frequency.setValueAtTime(freq, ac.currentTime + at);
      gain.gain.setValueAtTime(0.0001, ac.currentTime + at);
      gain.gain.exponentialRampToValueAtTime(g || 0.06, ac.currentTime + at + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + dur);
      o.connect(gain);
      gain.connect(ac.destination);
      o.start(ac.currentTime + at);
      o.stop(ac.currentTime + at + dur + 0.03);
    } catch (e) { /* 무음 환경에서는 조용히 무시 */ }
  }
  function chimePop() { tone(740, 0, 0.14, 0.05); }
  function chimeCorrect() {
    tone(660, 0, 0.12, 0.055);
    tone(880, 0.09, 0.18, 0.055);
  }
  function chimeUnlock() {
    [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
      tone(f, i * 0.09, 0.24, 0.06, "triangle");
    });
  }
  function renderSoundUI() {
    var btn = $("soundBtn"), icon = $("soundIcon");
    if (btn) btn.setAttribute("aria-pressed", state.sound ? "true" : "false");
    if (icon) icon.textContent = state.sound ? "🔊" : "🔇";
  }

  /* ───────────────────────── 블록 섬 진행도 ───────────────────────── */
  function missionList(track) {
    var m = state.missions || {};
    var out = {};
    Object.keys(m).forEach(function (k) { if (m[k] && k.indexOf(track + ":") === 0) out[k] = m[k]; });
    return out;
  }
  function islandStamps(track, islandId) {
    var m = state.missions || {};
    var n = 0;
    for (var s = 1; s <= 10; s++) if (m[track + ":" + islandId + ":" + s]) n++;
    return n;
  }
  function trackSteps(track) {
    var dayCount = 0, correct = 0;
    Object.keys(state.checks).forEach(function (k) {
      if (!state.checks[k]) return;
      if (track === "basic" ? k.indexOf("basic:") === 0 :
        (k.indexOf("g3mul:") === 0 || k.indexOf("g3div:") === 0 || k.indexOf("g3frac:") === 0)) dayCount++;
    });
    Object.keys(state.quizStats).forEach(function (k) {
      var st = state.quizStats[k] || {};
      if (track === "basic" ? k.indexOf("basic:") === 0 : k.indexOf("g3:") === 0) correct += (st.correct || 0);
    });
    var bonus = Math.floor(correct / 5);
    /* 1~10번 섬(60구역): 30일 체크 1칸 + 퀴즈 정답 5개 = 1구역 (기존 그대로, 60에서 천장)
     * 11~20번 섬(100구역): 새 섬 10단계 미션을 하나 끝낼 때마다 1단계씩 열려요 */
    var base = Math.min(ISL.OLD_TOTAL, dayCount + bonus);
    var stamps = Object.keys(missionList(track)).length;
    return { days: dayCount, correct: correct, bonus: bonus, base: base, stamps: stamps, steps: Math.min(ISL.TOTAL, base + stamps) };
  }

  /* ───────────────────────── 세로셈 기록 · 오답 노트 ───────────────────────── */
  function vertProblemId(p) {
    return p.kind === "mul" ? ("mul:" + p.a + "x" + p.b) : ("div:" + p.n + "/" + p.d);
  }
  function getVertStats(statKey) {
    var st = state.quizStats[statKey];
    if (!st || typeof st !== "object") {
      st = state.quizStats[statKey] = { answered: 0, correct: 0, stars: 0, streak: 0, bestStreak: 0 };
    }
    return st;
  }
  /* 세로셈 놀이터(콤보·빈칸·탐정·오답·내 문제·실험실) 풀이 결과를 퀴즈 기록에 저장
   * clean = 첫 시도에 틀리지 않고 맞힘 → correct·stars·streak 증가 → 섬 구역 보너스로 이어짐 */
  function recordVert(info) {
    var prevSteps = trackSteps("g3").steps;
    var st = getVertStats(info.statKey);
    st.answered = (st.answered || 0) + 1;
    if (info.clean) {
      st.correct = (st.correct || 0) + 1;
      st.stars = (st.stars || 0) + 1;
      st.streak = (st.streak || 0) + 1;
      if (st.streak > (st.bestStreak || 0)) st.bestStreak = st.streak;
    } else {
      st.streak = 0;
    }
    save();
    var unlocked = false;
    if (info.clean) {
      unlocked = celebrateIfUnlocked("g3", prevSteps);
      var vmode = info.mode || "lab";
      var vkind = (info.problem && info.problem.kind) ? ":" + info.problem.kind : "";
      missionEvent("g3", ["vert:" + vmode + vkind, "vert:" + vmode]);
    }
    return { unlocked: unlocked, steps: trackSteps("g3").steps };
  }
  function wrongAdd(p, diff, source) {
    if (!p) return "";
    var id = vertProblemId(p);
    if (!Array.isArray(state.wrongBank)) state.wrongBank = [];
    var list = state.wrongBank;
    for (var i = 0; i < list.length; i++) {
      if (list[i] && list[i].id === id) { list[i].ts = Date.now(); save(); return id; }
    }
    list.unshift({
      id: id, kind: p.kind, a: p.a, b: p.b, n: p.n, d: p.d,
      diff: diff || "normal", source: source || "", ts: Date.now()
    });
    if (list.length > 60) state.wrongBank = list.slice(0, 60);
    save();
    return id;
  }
  function wrongRemove(id) {
    if (!id || !Array.isArray(state.wrongBank)) return false;
    var before = state.wrongBank.length;
    state.wrongBank = state.wrongBank.filter(function (x) { return x && x.id !== id; });
    if (state.wrongBank.length !== before) { save(); return true; }
    return false;
  }

  function islandProgress(track) {
    var t = trackSteps(track);
    var steps = t.steps;
    var list = ISL.list.map(function (isl, idx) {
      var cnt = isl.zones.length;
      var start = ISL.startOf(idx);
      var filled, unlocked, complete;
      if (idx < ISL.OLD_COUNT) {
        /* 기존 1~10번 섬: 30일 체크 + 퀴즈 보너스로 차는 60구역 (그대로) */
        filled = Math.max(0, Math.min(cnt, t.base - start));
        unlocked = t.base >= start;
        complete = filled === cnt;
      } else {
        /* 새 11~20번 섬: 그 섬에서 완성한 미션(단계) 수 */
        filled = islandStamps(track, isl.id);
        unlocked = false;
        complete = filled === cnt;
      }
      return { idx: idx, def: isl, start: start, count: cnt, filled: filled, unlocked: unlocked, complete: complete, current: false };
    });
    for (var i = ISL.OLD_COUNT; i < list.length; i++) list[i].unlocked = list[i - 1].complete;
    var cur = list.length - 1;
    for (var j = 0; j < list.length; j++) { if (!list[j].complete) { cur = j; break; } }
    list.forEach(function (it) { it.current = it.idx === cur && steps < ISL.TOTAL; });
    return { steps: steps, base: t.base, stamps: t.stamps, days: t.days, bonus: t.bonus, correct: t.correct, cur: cur, list: list, completeAll: steps >= ISL.TOTAL, total: ISL.TOTAL };
  }

  function sparkleSpans() {
    return '<span class="isl-sp sp1" aria-hidden="true">✨</span>' +
      '<span class="isl-sp sp2" aria-hidden="true">✨</span>' +
      '<span class="isl-sp sp3" aria-hidden="true">✦</span>' +
      '<span class="isl-sp sp4" aria-hidden="true">✨</span>';
  }

  function islandArtHTML(islandId, stage, opts) {
    opts = opts || {};
    var pop = opts.pop ? " pop" : "";
    return '<div class="island-art' + pop + (opts.cls ? " " + opts.cls : "") + '">' +
      ISL.render(islandId, stage, { freshZone: opts.pop ? stage : null, uid: opts.uid || "" }) +
      (opts.pop ? sparkleSpans() : "") +
      "</div>";
  }

  var celebrateRuntime = null;
  var celebrateTimer = null;
  function showCelebrate(msg, islandId, stage, big, kicker) {
    var el = $("celebrate");
    if (!el) return;
    celebrateRuntime = { islandId: islandId, stage: stage, at: Date.now() };
    el.innerHTML = '<div class="celebrate-inner">' +
      '<div class="celebrate-art">' + islandArtHTML(islandId, stage, { pop: true, uid: "cel" }) + "</div>" +
      '<div class="celebrate-text"><div class="celebrate-kicker">' + (kicker || (big ? "🎉 섬 완성!" : "✨ 새 구역 열림!")) + "</div>" +
      '<div class="celebrate-msg">' + msg + "</div></div></div>";
    el.hidden = false;
    el.classList.remove("show");
    void el.offsetWidth;
    el.classList.add("show");
    clearTimeout(celebrateTimer);
    celebrateTimer = setTimeout(function () {
      el.hidden = true;
      el.classList.remove("show");
    }, 4600);
  }

  /* 진행도가 늘었을 때: 새 구역/새 섬 열림 축하. prevSteps 와 비교 */
  function celebrateIfUnlocked(track, prevSteps) {
    var now = trackSteps(track).steps;
    if (prevSteps != null && now > prevSteps) {
      var loc = ISL.locate(now);
      var isl = ISL.list[loc.idx];
      var msg;
      if (loc.islandDone) {
        msg = loc.idx < ISL.COUNT - 1
          ? isl.name + " 완성! 다음 섬 " + ISL.list[loc.idx + 1].name + "이 열렸어요!"
          : isl.name + " 완성! 드디어 " + ISL.COUNT + "개 섬을 모두 채웠어요!";
      } else {
        msg = isl.emoji + " " + isl.name + " " + loc.zoneNum + "/" + loc.count + " · " + isl.zones[loc.zoneNum - 1] + " 구역이 열렸어요!";
      }
      if (state.islands && state.islands.sel) state.islands.sel[track] = loc.idx;
      showCelebrate(msg, isl.id, loc.zoneNum, loc.islandDone);
      chimeUnlock();
      return true;
    }
    return false;
  }

  /* ───────────────────────── 새 섬(11~20) 10단계 균형 미션 ───────────────────────── */
  function missionKey(track, islandId, stage) { return track + ":" + islandId + ":" + stage; }

  function missionBarHTML() {
    var m = state.mission;
    if (!m || !m.key || m.track !== state.track) return "";
    var isl = ISL.list[m.islandIdx];
    var def = ISL.missionFor(m.track, m.islandIdx, m.stage);
    if (!isl || !def) return "";
    var done = !!(state.missions && state.missions[m.key]);
    var need = def.need || 3;
    var got = done ? need : Math.min(need, m.got || 0);
    var pct = Math.round((got / need) * 100);
    return '<div class="mission-bar' + (done ? " done" : "") + '" role="status" aria-live="polite">' +
      '<div class="mission-bar-top">' +
        '<div class="mission-bar-main">' +
          '<span class="mission-bar-kicker">🏝️ ' + isl.emoji + " " + isl.name + " · " + m.stage + "단계 미션</span>" +
          '<span class="mission-bar-name">' + def.icon + " " + def.label + "</span>" +
        "</div>" +
        '<div class="mission-bar-prog">' + (done ? "✅ 완성한 미션 복습 중" : def.unit + " <b>" + got + "</b> / " + need) + "</div>" +
        '<button type="button" class="pil mission-bar-x" data-act="stopMission" aria-label="미션 그만두기">✕</button>' +
      "</div>" +
      '<div class="mission-bar-track"><span style="width:' + pct + '%"></span></div>' +
    "</div>";
  }
  function updateMissionBar() {
    var w = $("missionBarWrap");
    if (w) w.innerHTML = missionBarHTML();
    else render();
  }

  function celebrateMission(track, islandIdx, stage, def) {
    var isl = ISL.list[islandIdx];
    var p = islandProgress(track);
    var done = p.list[islandIdx].complete;
    var msg;
    if (done) {
      msg = islandIdx < ISL.COUNT - 1
        ? isl.name + " 완성! 다음 섬 " + ISL.list[islandIdx + 1].name + "이 열렸어요!"
        : isl.name + " 완성! 드디어 " + ISL.COUNT + "개 섬을 모두 채웠어요!";
    } else {
      msg = isl.emoji + " " + isl.name + " " + stage + "/" + isl.zones.length + " · " + def.label + " 미션 완료!";
    }
    if (state.islands && state.islands.sel) state.islands.sel[track] = islandIdx;
    showCelebrate(msg, isl.id, stage, done, done ? "🎉 섬 완성!" : "✅ 미션 완료!");
    chimeUnlock();
  }

  /* 퀴즈 정답 · 세로셈 풀이 · 실험실 활동이 "지금 하는 미션"과 맞으면 진행도 +1 */
  function missionEvent(track, tags) {
    var m = state.mission;
    if (!m || !m.key || m.track !== track) return;
    if (state.missions && state.missions[m.key]) return; /* 이미 완성한 미션 복습은 기록 그대로 */
    var def = ISL.missionFor(track, m.islandIdx, m.stage);
    if (!def) return;
    var list = Array.isArray(tags) ? tags : [tags];
    var hit = false;
    list.forEach(function (t) { if (def.match && def.match.indexOf(t) >= 0) hit = true; });
    if (!hit) return;
    var now = Date.now();
    if (m.at && now - m.at < 200) return; /* 같은 동작이 순식간에 두 번 들어와도 한 번만 */
    var need = def.need || 3;
    m.got = Math.min(need, (m.got || 0) + 1);
    m.at = now;
    if (m.got >= need) {
      if (!state.missions) state.missions = {};
      state.missions[m.key] = { at: now, track: track, islandId: m.islandId, stage: m.stage, id: def.id };
      state.mission = null;
      save();
      updateMissionBar();
      celebrateMission(track, m.islandIdx, m.stage, def);
      return;
    }
    save();
    updateMissionBar();
  }

  function startMission(track, islandIdx, stage) {
    var isl = ISL.list[islandIdx];
    if (!isl || islandIdx < ISL.OLD_COUNT) return;
    var p = islandProgress(track);
    var info = p.list[islandIdx];
    if (!info || !info.unlocked) {
      var prev = p.list[islandIdx - 1];
      toast(prev ? "아직 잠긴 섬이에요! " + prev.def.name + "을 " + prev.count + "/" + prev.count + " 채우면 열려요" : "아직 잠긴 섬이에요!");
      return;
    }
    var def = ISL.missionFor(track, islandIdx, stage);
    if (!def) return;
    var key = missionKey(track, isl.id, stage);
    var done = !!(state.missions && state.missions[key]);
    if (!state.mission || state.mission.key !== key) {
      state.mission = { key: key, track: track, islandIdx: islandIdx, islandId: isl.id, stage: stage, got: 0, at: 0 };
    }
    state.track = track;
    var r = def.route || {};
    if (r.module === "g3-vert-wrong" && !(state.wrongBank && state.wrongBank.length) && r.fallback) r = r.fallback;
    if (r.tab === "lab") {
      if (track === "basic") {
        state.basicLab = r.module;
        state.basicParams = r.params || null;
      } else {
        state.g3Topic = G3_MODULES[r.topic] ? r.topic : "vert";
        state.g3Modules[state.g3Topic] = r.module;
        state.g3Params = r.params || null;
      }
      state.tab = "lab";
      labRuntime.id = null;
      labRuntime.sig = null;
    } else {
      if (track === "basic") {
        state.quiz.basicMode = r.quizMode || "teenAdd";
      } else {
        state.quiz.g3Topic = r.quizTopic || "mul";
      }
      state.tab = "quiz";
      quizRuntime.key = null;
      quizRuntime.q = null;
    }
    save();
    render();
    window.scrollTo(0, 0);
    toast("🎯 " + isl.emoji + " " + isl.name + " " + stage + "단계 미션 시작! " + def.icon + " " + def.label + (done ? " (복습)" : " — " + def.unit + " " + (def.need || 3) + "개 모으면 완성!"));
  }

  /* 30일 진도 · 퀴즈 상단에 붙는 작은 섬 미리보기 카드 */
  function islandStripHTML(track) {
    var p = islandProgress(track);
    var cur = p.list[Math.min(p.cur, p.list.length - 1)];
    var def = cur.def;
    var cnt = cur.count;
    var filled = cur.complete ? cnt : cur.filled;
    if (p.completeAll) filled = cnt;
    var pct = cnt ? Math.round((filled / cnt) * 100) : 0;
    var isNew = cur.idx >= ISL.OLD_COUNT;
    var zoneDots = "";
    for (var i = 0; i < cnt; i++) {
      zoneDots += '<span class="strip-zone' + (i < filled ? " on" : "") + (i === filled && !cur.complete ? " next" : "") + '"></span>';
    }
    var status;
    if (p.completeAll) status = "🎉 " + ISL.COUNT + "개 섬 모두 완성!";
    else if (cur.complete) status = "다음 섬 " + p.list[Math.min(ISL.COUNT - 1, cur.idx + 1)].def.name + "이 열렸어요!";
    else if (isNew) {
      var mi = ISL.missionFor(track, cur.idx, filled + 1);
      status = "다음 미션: " + mi.icon + " " + mi.label + " · 내 섬에서 단계를 누르면 바로 시작!";
    } else status = "다음 구역: " + def.zones[filled] + " · 30일 체크 1칸 또는 퀴즈 정답 5개면 열려요!";
    return '<div class="island-strip">' +
      '<div class="island-strip-art">' + islandArtHTML(def.id, filled, { uid: "strip" + track }) + "</div>" +
      '<div class="island-strip-main">' +
        '<div class="island-strip-top"><span class="island-chip">🏝️ ' + def.emoji + " " + def.name + "</span>" +
          '<span class="island-count">' + filled + " / " + cnt + " 구역</span></div>" +
        '<div class="island-strip-zones">' + zoneDots + "</div>" +
        '<div class="island-strip-bar"><span style="width:' + pct + '%"></span></div>' +
        '<div class="island-strip-foot">' + status + (p.bonus ? ' · <b>퀴즈 보너스 ⭐' + p.bonus + "</b>" : "") + "</div>" +
      "</div>" +
      '<button type="button" class="btn island-strip-btn" data-act="openIslandTab">🏝️ 내 섬</button>' +
    "</div>";
  }

  /* ───────────────────────── 실험실 ───────────────────────── */
  var labRuntime = { id: null, sig: null, ctl: null };

  var BASIC_MODULE_IDS = ["b-teen", "b-add", "b-sub", "b-group", "b-box"];
  var G3_MODULES = {
    mul: ["g3-mul-group", "g3-mul-area", "g3-mul-vert", "g3-box"],
    div: ["g3-div-share", "g3-div-take", "g3-div-vert", "g3-box"],
    frac: ["g3-frac-part", "g3-frac-mixed", "g3-frac-add", "g3-frac-mult", "g3-frac-div"],
    vert: ["g3-vert-combo", "g3-vert-blank", "g3-vert-detective", "g3-vert-wrong", "g3-vert-custom"]
  };
  var G3_TOPICS = [
    { id: "mul", label: "✖️ 곱셈" },
    { id: "div", label: "➗ 나눗셈" },
    { id: "frac", label: "🍕 분수" },
    { id: "vert", label: "📐 세로셈" }
  ];

  function updateAccent() {
    var app = $("app");
    if (!app) return;
    app.dataset.track = state.track;
    var quizTopic = state.quiz.g3Topic === "box" ? "mul" : (state.quiz.g3Topic === "mix" ? "mul" : state.quiz.g3Topic);
    var accentKey = state.track === "basic" ? "basic" : (state.tab === "quiz" ? quizTopic : (state.tab === "days" ? (state.daysGroup === "g3div" ? "div" : state.daysGroup === "g3frac" ? "frac" : "mul") : state.g3Topic));
    app.dataset.topic = accentKey;
  }

  function renderLab() {
    updateAccent();
    var view = $("view-lab");
    if (state.track === "basic") {
      if (BASIC_MODULE_IDS.indexOf(state.basicLab) < 0) state.basicLab = "b-teen";
      var pills = BASIC_MODULE_IDS.map(function (id) {
        var m = LABS[id];
        return V.chip(m.icon + " " + m.name, "pickModule", { id: id }, state.basicLab === id);
      }).join("");
      view.innerHTML = '<div id="missionBarWrap">' + missionBarHTML() + "</div>" +
        '<div class="panel">' +
        '<div class="module-pills" role="tablist" aria-label="기초 실험실 모듈">' + pills + "</div>" +
        '<div id="labMount" class="lab-mount"></div>' +
        "</div>";
      mountLab(state.basicLab, state.basicParams);
      state.basicParams = null;
    } else {
      if (!G3_MODULES[state.g3Topic]) state.g3Topic = "mul";
      var mid = state.g3Modules[state.g3Topic];
      if (G3_MODULES[state.g3Topic].indexOf(mid) < 0) {
        mid = G3_MODULES[state.g3Topic][0];
        state.g3Modules[state.g3Topic] = mid;
      }
      var tHTML = G3_TOPICS.map(function (t) {
        return '<button type="button" class="topic-btn' + (state.g3Topic === t.id ? " active" : "") + '" data-act="pickTopic" data-id="' + t.id + '"' + (state.g3Topic === t.id ? ' aria-pressed="true"' : ' aria-pressed="false"') + ">" + t.label + "</button>";
      }).join("");
      var modPills = G3_MODULES[state.g3Topic].map(function (id) {
        var m = LABS[id];
        return V.chip(m.icon + " " + m.name, "pickG3Module", { id: id }, mid === id);
      }).join("");
      view.innerHTML = '<div id="missionBarWrap">' + missionBarHTML() + "</div>" +
        '<div class="panel">' +
        '<div class="topic-pills" role="tablist" aria-label="초3 주제">' + tHTML + "</div>" +
        '<div class="module-pills" role="tablist" aria-label="실험실 모듈">' + modPills + "</div>" +
        '<div id="labMount" class="lab-mount"></div>' +
        "</div>";
      mountLab(mid, state.g3Params);
      state.g3Params = null;
    }
  }

  function labOpts() {
    return {
      toast: toast,
      chime: function () {
        chimeCorrect();
        if (labRuntime && labRuntime.id && LABS[labRuntime.id]) {
          missionEvent(LABS[labRuntime.id].track || "g3", "lab:" + labRuntime.id);
        }
      },
      pop: chimePop,
      state: state, save: save,
      getSteps: function () { return trackSteps("g3").steps; },
      recordVert: recordVert,
      wrongAdd: wrongAdd, wrongRemove: wrongRemove,
      /* 세로셈 실험실(g3-mul-vert · g3-div-vert)에서 문제를 다 풀면 기록에 저장하고 섬 구역까지 이어 줌 */
      onWrong: function (p) { wrongAdd(p, "normal", "lab"); },
      onSolved: function (p, clean) {
        var res = recordVert({ statKey: "g3:vert:lab", clean: clean, problem: p, diff: "normal", mode: "lab" });
        if (clean && !res.unlocked) chimeCorrect();
      },
      goModule: function (mid) { goModule("g3", "vert", mid); }
    };
  }

  function mountLab(moduleId, params) {
    var mount = $("labMount");
    if (!mount) return;
    if (!LABS[moduleId]) moduleId = "b-teen";
    var sig = moduleId + "|" + JSON.stringify(params || null);
    if (labRuntime.id !== moduleId || labRuntime.sig !== sig || !labRuntime.ctl) {
      labRuntime.id = moduleId;
      labRuntime.sig = sig;
      labRuntime.ctl = LABS[moduleId].create(params || null, labOpts());
    }
    mount.innerHTML = labRuntime.ctl.html();
  }

  function onLabClick(e) {
    var el = e.target.closest ? e.target.closest("[data-act]") : null;
    if (!el) return;
    var act = el.dataset.act;
    if (act === "stopMission") {
      state.mission = null;
      save();
      updateMissionBar();
      toast("미션을 잠시 멈췄어요. 🏝️ 내 섬에서 다시 고를 수 있어요");
      return;
    }
    if (act === "pickModule") {
      state.basicLab = el.dataset.id;
      state.basicParams = null;
      save();
      renderLab();
      return;
    }
    if (act === "pickTopic") {
      state.g3Topic = el.dataset.id;
      state.g3Params = null;
      save();
      renderLab();
      return;
    }
    if (act === "pickG3Module") {
      state.g3Modules[state.g3Topic] = el.dataset.id;
      state.g3Params = null;
      save();
      renderLab();
      return;
    }
    if (labRuntime.ctl && labRuntime.ctl.onClick) {
      var ctl = labRuntime.ctl;
      var html = ctl.onClick(act, el);
      var mount = $("labMount");
      /* 모듈 안에서 다른 모듈로 이동한 경우(ctl 교체)에는 새 화면을 덮어쓰지 않음 */
      if (labRuntime.ctl === ctl && html && mount) mount.innerHTML = html;
    }
  }

  /* 실험실 모듈 이동 (예: 오답 노트 → 연속 도전) */
  function goModule(track, topic, moduleId) {
    state.track = track;
    if (track === "g3") {
      state.g3Topic = topic;
      state.g3Modules[topic] = moduleId;
      state.g3Params = null;
    } else {
      state.basicLab = moduleId;
      state.basicParams = null;
    }
    state.tab = "lab";
    save();
    render();
    window.scrollTo(0, 0);
  }

  /* ───────────────────────── 퀴즈 문제 생성 ───────────────────────── */
  var ITEMS = [
    { e: "🍎", name: "사과", sub: "사과가", top: "사과는", unit: "개", eul: "를", lose: "먹었어요" },
    { e: "🍊", name: "귤", sub: "귤이", top: "귤은", unit: "개", eul: "를", lose: "먹었어요" },
    { e: "🍬", name: "사탕", sub: "사탕이", top: "사탕은", unit: "개", eul: "를", lose: "먹었어요" },
    { e: "🍪", name: "쿠키", sub: "쿠키가", top: "쿠키는", unit: "개", eul: "를", lose: "먹었어요" },
    { e: "🍕", name: "피자 조각", sub: "피자 조각이", top: "피자 조각은", unit: "조각", eul: "을", lose: "먹었어요" },
    { e: "✨", name: "스티커", sub: "스티커가", top: "스티커는", unit: "개", eul: "를", lose: "친구에게 줬어요" },
    { e: "✏️", name: "연필", sub: "연필이", top: "연필은", unit: "자루", eul: "를", lose: "친구에게 줬어요" },
    { e: "🎈", name: "풍선", sub: "풍선이", top: "풍선은", unit: "개", eul: "를", lose: "터뜨렸어요" },
    { e: "🔮", name: "구슬", sub: "구슬이", top: "구슬은", unit: "개", eul: "를", lose: "잃어버렸어요" }
  ];
  function pickItem() { return ITEMS[Math.floor(Math.random() * ITEMS.length)]; }
  function wa(n) { return (n === 1 || n === 3) ? "과" : "와"; }

  function buildChoices(correctHTML, wrongHTMLs) {
    var seen = {};
    seen[correctHTML] = true;
    var list = [];
    for (var i = 0; i < wrongHTMLs.length; i++) {
      var h = wrongHTMLs[i];
      if (h != null && h !== "" && !seen[h]) { seen[h] = true; list.push(h); }
    }
    var pad = 1;
    while (list.length < 3) {
      var h2 = "? " + pad;
      if (!seen[h2]) { seen[h2] = true; list.push(h2); }
      pad++;
    }
    list = shuffle(list).slice(0, 3);
    var choices = shuffle([correctHTML].concat(list));
    return { choices: choices, answer: choices.indexOf(correctHTML) };
  }

  var BASIC_MODES = [
    { id: "teenAdd", label: "십몇 + 몇" },
    { id: "carryAdd", label: "20 넘기기" },
    { id: "box", label: "어떤 수 □" },
    { id: "add10", label: "10 이하 덧셈" },
    { id: "sub10", label: "10 이하 뺄셈" },
    { id: "teenSub", label: "십몇 − 몇" },
    { id: "mix", label: "섞어 풀기" },
    { id: "groups", label: "묶어 세기" }
  ];

  function genBasic(mode) {
    if (mode === "mix") {
      var pool = ["teenAdd", "teenAdd", "carryAdd", "teenSub", "sub10", "add10", "box", "teenAdd"];
      mode = pool[Math.floor(Math.random() * pool.length)];
    }
    switch (mode) {
      case "teenAdd": return genTeenAdd();
      case "carryAdd": return genCarryAdd();
      case "box": return genBasicBox();
      case "add10": return genAdd10();
      case "sub10": return genSub10();
      case "teenSub": return genTeenSub();
      case "groups": return genGroups();
      default: return genTeenAdd();
    }
  }

  /* ── 기초 퀴즈: 어떤 수 □ (6 + □ = 11 / □ + 5 = 13 / 14 − □ = 9 / □ − 4 = 8) ── */
  function genBasicBox() {
    var kind = ["addR", "addL", "subR", "subL"][randInt(0, 3)];
    var ans, a, b, total, rem, u, eqHTML, relation, explain, wrongs, hintBar;
    var it = pickItem();
    var wordy = Math.random() < 0.3;
    function boxEq(left, right) {
      return '<span class="q-eq">' + left + " " + '<span class="q-box">□</span>' + " " + right + "</span>";
    }
    if (kind === "addR") {
      a = randInt(3, 13);
      u = randInt(2, 9);
      if (a + u > 18) u = Math.max(2, 18 - a);
      total = a + u; ans = u;
      eqHTML = boxEq(a + " +", "= " + total);
      relation = total + " − " + a + " = " + ans;
      explain = total + " − " + a + " = " + ans + " → □ = " + ans;
      wrongs = [String(a), String(total), String(total + 1), String(ans + 1), String(Math.max(1, ans - 1)), String(a + total), String(total - ans + 1)];
      hintBar = V.boxBar({ total: total, unknown: u, unknownLeft: false, filled: u, knownCls: "on-v", mode: "mini", aria: "전체 " + total + " 막대" });
      if (wordy) eqHTML = it.sub + " " + a + it.unit + " 있어요. " + ans + it.unit + it.eul + " 더 받으면 " + total + it.unit + "! " + eqHTML;
    } else if (kind === "addL") {
      b = randInt(2, 9);
      u = randInt(2, 9);
      if (b + u > 18) u = Math.max(2, 18 - b);
      total = b + u; ans = u;
      eqHTML = boxEq("", "+ " + b + " = " + total);
      relation = total + " − " + b + " = " + ans;
      explain = total + " − " + b + " = " + ans + " → □ = " + ans;
      wrongs = [String(b), String(total), String(total - b + 1), String(ans + 1), String(Math.max(1, ans - 1)), String(b + total), String(b - ans > 0 ? b - ans : ans + 2)];
      hintBar = V.boxBar({ total: total, unknown: u, unknownLeft: true, filled: u, knownCls: "on-o", mode: "mini", aria: "전체 " + total + " 막대" });
      if (wordy) eqHTML = it.sub + " " + b + it.unit + " 더 받았더니 " + total + it.unit + "이 됐어요. 처음엔 몇 " + it.unit + "이었을까요? " + eqHTML;
    } else if (kind === "subR") {
      total = randInt(11, 18);
      u = randInt(2, 9);
      if (total - u < 2) u = Math.max(2, total - 2);
      rem = total - u; ans = u;
      eqHTML = boxEq(total + " −", "= " + rem);
      relation = total + " − " + rem + " = " + ans;
      explain = total + " − " + rem + " = " + ans + " → □ = " + ans;
      wrongs = [String(rem), String(total), String(total + 1), String(ans + 1), String(Math.max(1, ans - 1)), String(total - rem + 1), String(total + rem)];
      hintBar = V.boxBar({ total: total, unknown: u, unknownLeft: false, filled: u, knownCls: "on-v", mode: "mini", aria: "전체 " + total + " 막대" });
      if (wordy) eqHTML = it.sub + " " + total + it.unit + " 있었어요. " + rem + it.unit + it.eul + " 남았어요. 몇 " + it.unit + it.eul + " " + it.lose + "? " + eqHTML;
    } else {
      b = randInt(2, 9);
      rem = randInt(2, 10);
      if (b + rem > 18) rem = Math.max(2, 18 - b);
      total = b + rem; ans = total;
      eqHTML = boxEq("", "− " + b + " = " + rem);
      relation = rem + " + " + b + " = " + ans;
      explain = rem + " + " + b + " = " + ans + " → □ = " + ans;
      wrongs = [String(rem), String(b), String(total + 1), String(total - 1), String(rem + b + 2), String(total - b), String(b + rem - 1)];
      hintBar = V.boxBar({ total: total, unknown: b, unknownLeft: false, filled: b, knownCls: "on-v", mode: "mini", aria: "전체 " + total + " 막대" });
      if (wordy) eqHTML = it.sub + " 몇 " + it.unit + "이었는데 " + b + it.unit + it.eul + " " + it.lose + ". " + rem + it.unit + " 남았어요. 처음엔 몇 " + it.unit + "이었을까요? " + eqHTML;
    }
    var hint = '<div class="hint-visual">' + hintBar + "</div>" +
      '<div class="hint-line"><span class="tag t">거꾸로 계산</span> ' + relation + " → □ = " + ans + "</div>";
    var ch = buildChoices(String(ans), wrongs);
    return { stem: "□ 안에 들어갈 수는 몇 일까요? " + eqHTML, choices: ch.choices, answer: ch.answer, hint: hint, explain: explain };
  }

  function genTeenAdd() {
    var a = randInt(11, 19);
    var b = randInt(1, Math.max(1, Math.min(9, 20 - a)));
    var total = a + b, ones = a - 10, it = pickItem();
    var stems = [
      it.sub + " " + a + it.unit + " 있어요. " + b + it.unit + it.eul + " 더 받았어요. 모두 몇 " + it.unit + "일까요?",
      it.sub + " " + a + it.unit + ". 친구가 " + b + it.unit + it.eul + " 주었어요. 모두 몇 " + it.unit + "일까요?",
      "상자에 " + it.name + " " + a + it.unit + " 들어 있어요. " + b + it.unit + it.eul + " 더 넣으면 모두 몇 " + it.unit + "일까요?",
      a + " + " + b + " = ?"
    ];
    var stem = stems[Math.floor(Math.random() * stems.length)];
    var f2 = [];
    for (var i = 0; i < 10; i++) {
      if (i < ones) f2.push({ k: "keep" });
      else if (i - ones < b) f2.push({ k: "add" });
      else f2.push(null);
    }
    var hint = '<div class="hint-visual">' +
      V.tenFrame(V.fillCells(10, "keep"), { label: "10", cls: "mini", aria: "10 모형" }) +
      V.tenFrame(f2, { label: "낱개", cls: "mini", aria: "낱개 모형" }) + "</div>" +
      '<div class="hint-line">10은 그대로 두고, 낱개 <b>' + ones + "개</b>와 <b>" + b + "개</b>를 모아 보세요!</div>";
    var ch = buildChoices(String(total), [String(ones + b), String(total + 1), String(total - 1), String(ones + b + 1), String(total + 2), String(ones)]);
    return {
      stem: stem, choices: ch.choices, answer: ch.answer, hint: hint,
      explain: "10은 그대로! " + ones + " + " + b + " = " + (ones + b) + " → 10 + " + (ones + b) + " = " + total
    };
  }

  function genCarryAdd() {
    var a = randInt(12, 19);
    var minB = Math.max(2, 21 - a);
    var b = randInt(minB, 9);
    var total = a + b, ones = a - 10, need = 20 - a, left = total - 20, it = pickItem();
    var stem = Math.random() < 0.6
      ? it.sub + " " + a + it.unit + " 있어요. " + b + it.unit + it.eul + " 더 받으면 모두 몇 " + it.unit + "일까요?"
      : a + " + " + b + " = ?";
    var f2 = [], f3 = [];
    for (var i = 0; i < 10; i++) f2.push(i < ones ? { k: "keep" } : { k: "add" });
    for (var j = 0; j < 10; j++) f3.push(j < left ? { k: "add" } : null);
    var hint = '<div class="hint-visual">' +
      V.tenFrame(V.fillCells(10, "keep"), { label: "10", cls: "mini", aria: "10 모형" }) +
      V.tenFrame(f2, { label: "20 완성!", cls: "mini", aria: "20이 되는 10칸" }) +
      V.tenFrame(f3, { label: "남은 수", cls: "mini", aria: "남은 낱개" }) + "</div>" +
      '<div class="hint-line">' + a + "에 <b>" + need + "</b>를 더하면 20! 20 + 남은 " + left + "개 = ?</div>";
    var ch = buildChoices(String(total), [String(ones + b), String(total - 10), String(total + 1), String(total - 1), String(need), String(total - 2)]);
    return {
      stem: stem, choices: ch.choices, answer: ch.answer, hint: hint,
      explain: a + " + " + b + " = " + a + " + " + need + " + " + left + " = 20 + " + left + " = " + total
    };
  }

  function genAdd10() {
    var a = randInt(1, 9);
    var b = randInt(1, Math.max(1, 10 - a));
    var total = a + b, it = pickItem();
    var stem = Math.random() < 0.5
      ? it.sub + " " + a + it.unit + " 있어요. " + b + it.unit + it.eul + " 더 받았어요. 모두 몇 " + it.unit + "일까요?"
      : a + " + " + b + " = ?";
    var cells = [];
    for (var i = 0; i < 10; i++) {
      if (i < a) cells.push({ k: "keep" });
      else if (i < a + b) cells.push({ k: "add" });
      else cells.push(null);
    }
    var hint = '<div class="hint-visual">' + V.tenFrame(cells, { label: "10칸", cls: "mini", aria: "10칸 텐프레임" }) + "</div>" +
      '<div class="hint-line">' + a + "개 초록 점에 " + b + "개 주황 점을 모으면 몇 개일까요?</div>";
    var ch = buildChoices(String(total), [String(total + 1), String(total - 1), String(Math.max(0, a - b)), String(a + b + 2), String(a)]);
    return { stem: stem, choices: ch.choices, answer: ch.answer, hint: hint, explain: a + " + " + b + " = " + total };
  }

  function genSub10() {
    var a = randInt(3, 10);
    var b = randInt(1, a - 1);
    var total = a - b, it = pickItem();
    var stem = Math.random() < 0.5
      ? it.sub + " " + a + it.unit + " 있었어요. " + b + it.unit + it.eul + " " + it.lose + ". 남은 것은 몇 " + it.unit + "일까요?"
      : a + " − " + b + " = ?";
    var cells = [];
    for (var i = 0; i < 10; i++) {
      if (i < a - b) cells.push({ k: "keep" });
      else if (i < a) cells.push({ k: "hit" });
      else cells.push(null);
    }
    var hint = '<div class="hint-visual">' + V.tenFrame(cells, { label: "10칸", cls: "mini", aria: "10칸 텐프레임" }) + "</div>" +
      '<div class="hint-line">남은 초록 점을 세어 보세요. ' + a + "개 중 " + b + "개는 ✕!</div>";
    var ch = buildChoices(String(total), [String(total + 1), String(total - 1), String(a), String(b), String(total + 2), String(Math.max(0, total - 2))]);
    return { stem: stem, choices: ch.choices, answer: ch.answer, hint: hint, explain: a + " − " + b + " = " + total };
  }

  function genTeenSub() {
    var a = randInt(11, 19);
    var ones = a - 10;
    var b, borrow;
    if (ones >= 2 && Math.random() < 0.45) {
      b = randInt(ones + 1, 9);
      borrow = true;
    } else {
      b = randInt(1, Math.max(1, ones));
      borrow = false;
    }
    var total = a - b, it = pickItem();
    var stem = Math.random() < 0.5
      ? it.sub + " " + a + it.unit + " 있었어요. " + b + it.unit + it.eul + " " + it.lose + ". 남은 것은 몇 " + it.unit + "일까요?"
      : a + " − " + b + " = ?";
    var fromTen = borrow ? b - ones : 0;
    var f1 = [], f2 = [];
    for (var i = 0; i < 10; i++) f1.push(i < fromTen ? { k: "hit" } : { k: "keep" });
    for (var j = 0; j < 10; j++) {
      if (j < ones) f2.push(borrow ? { k: "hit" } : (j < ones - b ? { k: "keep" } : { k: "hit" }));
      else f2.push(null);
    }
    var hintText = borrow
      ? "낱개 " + ones + "개에서 먼저 빼고, 모자란 " + fromTen + "개는 10에서 빼요. 10 − " + fromTen + " = ?"
      : "낱개 " + ones + "개에서 " + b + "개를 빼요. " + ones + " − " + b + " = ?";
    var hint = '<div class="hint-visual">' +
      V.tenFrame(f1, { label: "10", cls: "mini", aria: "10 모형" }) +
      V.tenFrame(f2, { label: "낱개", cls: "mini", aria: "낱개 모형" }) + "</div>" +
      '<div class="hint-line">' + hintText + "</div>";
    var ch = buildChoices(String(total), [String(total + 1), String(total - 1), String(total + 2), String(a + b - 10), String(Math.max(0, total - 2))]);
    return {
      stem: stem, choices: ch.choices, answer: ch.answer, hint: hint,
      explain: borrow
        ? a + " − " + b + " = " + a + " − " + ones + " − " + fromTen + " = 10 − " + fromTen + " = " + total
        : a + " − " + b + " = 10 + (" + ones + " − " + b + ") = " + total
    };
  }

  function genGroups() {
    var sizes = [2, 3, 5];
    var size = sizes[Math.floor(Math.random() * sizes.length)];
    var count = randInt(2, 5);
    var total = size * count, it = pickItem();
    var stem = it.sub + " " + size + it.unit + "씩 " + count + "묶음 있어요. 모두 몇 " + it.unit + "일까요?";
    var boxes = "";
    for (var g = 0; g < count; g++) {
      boxes += '<div class="group-box"><div class="group-items"><span class="gi">' + repeat(it.e, size) + "</span></div></div>";
    }
    var hint = '<div class="group-grid">' + boxes + "</div>" +
      '<div class="hint-line">' + size + "개씩 " + count + "묶음! " + repeat(String(size), count).split("").join(" + ") + " = ?</div>";
    var ch = buildChoices(String(total), [String(size + count), String(total - 1), String(total + 1), String(total - size), String(total + size)]);
    return {
      stem: stem, choices: ch.choices, answer: ch.answer, hint: hint,
      explain: size + "씩 " + count + "묶음 = " + size + " × " + count + " = " + total
    };
  }

  /* ── 초3 퀴즈 ── */
  function genG3(topic, diff) {
    if (topic === "mix") {
      var pool = ["mul", "div", "frac", "box", "vert"];
      var sub = pool[Math.floor(Math.random() * pool.length)];
      var mq = genG3(sub, diff);
      mq._topic = sub;
      return mq;
    }
    if (topic === "mul") return genMul(diff);
    if (topic === "div") return genDiv(diff);
    if (topic === "box") return genBoxG3(diff);
    if (topic === "vert") return genVert(diff);
    return genFrac(diff);
  }

  /* ── 초3 퀴즈: 📐 세로셈 (곱셈·나눗셈 세로셈을 직접 채우기로) ── */
  function vertMulHasZero(x) { return String(x).indexOf("0") >= 0; }
  function genVert(diff) {
    var VRT = window.MATHLAB_VERT;
    var kind, a, b, n, d, guard = 0;
    if (diff === "easy") {
      kind = Math.random() < 0.55 ? "mul" : "div";
      if (kind === "mul") {
        a = randInt(12, 49); b = randInt(2, 5);
        while (a % 10 === 0) a = randInt(12, 49);
      } else {
        do {
          d = randInt(2, 5);
          var q0 = randInt(Math.ceil(10 / d) + 0, 9);
          n = d * q0; guard++;
        } while ((n < 10 || n > 45 || vertMulHasZero(n)) && guard < 40);
      }
    } else if (diff === "normal") {
      var r = Math.random();
      if (r < 0.42) {
        kind = "mul"; a = randInt(21, 89); b = randInt(3, 9);
        while (a % 10 === 0) a = randInt(21, 89);
      } else if (r < 0.68) {
        kind = "mul"; a = randInt(112, 489); b = randInt(2, 5);
        while (a % 10 === 0) a = randInt(112, 489);
      } else if (r < 0.88) {
        kind = "div";
        do {
          d = randInt(3, 7);
          var q1 = randInt(11, Math.floor(98 / d));
          n = d * q1 + randInt(1, d - 1); guard++;
        } while ((n > 99 || n % d === 0 || vertMulHasZero(Math.floor(n / d))) && guard < 40);
      } else {
        kind = "div";
        do {
          d = randInt(3, 5);
          var q2 = randInt(21, Math.floor(999 / d));
          n = d * q2; guard++;
        } while ((n > 999 || n < 100 || vertMulHasZero(Math.floor(n / d))) && guard < 40);
      }
    } else {
      var r2 = Math.random();
      if (r2 < 0.4) {
        kind = "mul"; a = randInt(13, 49); b = randInt(12, 39);
        while (b % 10 === 0) b = randInt(12, 39);
      } else if (r2 < 0.62) {
        kind = "mul"; a = randInt(123, 789); b = randInt(4, 9);
        while (a % 10 === 0) a = randInt(123, 789);
      } else if (r2 < 0.82) {
        kind = "div";
        do {
          d = randInt(3, 8);
          var q3 = randInt(21, Math.floor(999 / d));
          n = d * q3 + randInt(0, d - 1); guard++;
        } while ((n > 999 || n < 120 || vertMulHasZero(Math.floor(n / d))) && guard < 40);
      } else {
        kind = "div";
        do {
          d = randInt(3, 8);
          var kk = randInt(1, Math.floor(9 / d));
          var hh = d * kk;
          var tt = randInt(1, d - 1);
          var oo = randInt(0, 9);
          n = 100 * hh + 10 * tt + oo; guard++;
        } while (String(Math.floor(n / d)).charAt(1) !== "0" && guard < 40);
      }
    }

    var hintHTML, explain;
    if (kind === "mul") {
      hintHTML = '<div class="hint-line"><span class="tag v">자리별로</span> 일의 자리부터 곱해요. 10이 넘으면 받아올림 수를 윗자리 위에 작게 적어요!</div>' +
        '<div class="hint-line">' + a + "은 " + Math.floor(a / 10) * 10 + " + " + (a % 10) + " → 각각 × " + b + " 해서 더해도 돼요.</div>";
      explain = a + " × " + b + " = " + (a * b);
    } else {
      var firstWork = 0;
      var fd = String(n);
      firstWork = (d > Number(fd.charAt(0))) ? Number(fd.slice(0, 2)) : Number(fd.charAt(0));
      hintHTML = '<div class="hint-line"><span class="tag t">생각 힌트</span> 몫을 고를 때는 ' + d + "의 곱셈표를 떠올려요.</div>" +
        (VRT && VRT.multiplesHTML ? VRT.multiplesHTML(d, firstWork) : "");
      var qq = Math.floor(n / d), rr = n % d;
      explain = n + " ÷ " + d + " = " + qq + (rr > 0 ? " · 나머지 " + rr : "") +
        (rr > 0 ? " (검산 " + qq + " × " + d + " + " + rr + " = " + n + ")" : " (검산 " + qq + " × " + d + " = " + n + ")");
    }
    return {
      kind: "vert",
      vert: kind === "mul" ? { kind: "mul", a: a, b: b } : { kind: "div", n: n, d: d },
      id: "vert-" + Date.now() + "-" + Math.floor(Math.random() * 1e6),
      _topic: "vert",
      stem: "📐 세로셈으로 계산해 보세요!" + (kind === "mul" ? " (곱셈)" : " (나눗셈)"),
      choices: [], answer: 0, hint: hintHTML, explain: explain
    };
  }

  /* ── 초3 퀴즈: 어떤 수 □ (곱셈·나눗셈 거꾸로 계산) ── */
  function mulBoxQuestion(a, b, askRight) {
    var total = a * b;
    var ans = askRight ? b : a;
    var eqHTML = '<span class="q-eq">' + (askRight ? (a + " × ") : "") + '<span class="q-box">□</span>' +
      (askRight ? (" = " + total) : (" × " + b + " = " + total)) + "</span>";
    var hint = '<div class="hint-line"><span class="tag t">거꾸로 계산</span> ' +
      (askRight ? (a + " × □ = " + total + " → " + total + " ÷ " + a + " = ?") : ("□ × " + b + " = " + total + " → " + total + " ÷ " + b + " = ?")) + "</div>" +
      '<div class="hint-line">' + total + "개를 " + (askRight ? a : b) + "개씩 묶으면 몇 묶음일까요?</div>";
    var explain = total + " ÷ " + (askRight ? a : b) + " = " + ans + " → □ = " + ans;
    var wrongs = [String(ans + 1), String(ans - 1), String(askRight ? a : b), String(Math.abs(total - ans)), String(ans + 2), String(total + 1), String(ans + (askRight ? a : b))];
    var ch = buildChoices(String(ans), wrongs.filter(function (w) { return w !== String(ans) && Number(w) > 0; }));
    return { stem: "□ 안에 들어갈 수는 몇 일까요? " + eqHTML, choices: ch.choices, answer: ch.answer, hint: hint, explain: explain };
  }
  function divBoxQuestion(d, q, askDivisor) {
    var total = d * q;
    var ans = askDivisor ? d : total;
    var eqHTML = '<span class="q-eq">' + (askDivisor ? (total + " ÷ ") : "") + '<span class="q-box">□</span>' +
      (askDivisor ? (" = " + q) : (" ÷ " + d + " = " + q)) + "</span>";
    var hint = '<div class="hint-line"><span class="tag t">거꾸로 계산</span> ' +
      (askDivisor ? (total + " ÷ □ = " + q + " → " + q + " × ? = " + total + " → " + total + " ÷ " + q + " = ?")
        : ("□ ÷ " + d + " = " + q + " → " + q + " × " + d + " = ?")) + "</div>";
    var explain = (askDivisor ? (total + " ÷ " + q + " = " + d) : (q + " × " + d + " = " + total)) + " → □ = " + ans;
    var wrongs = [String(ans + 1), String(ans - 1), String(ans + d), String(Math.max(1, ans - d)), String(ans + q), String(total + d), String(q + d), String(Math.abs(total - ans))];
    var ch = buildChoices(String(ans), wrongs.filter(function (w) { return w !== String(ans) && Number(w) > 0; }));
    return { stem: "□ 안에 들어갈 수는 몇 일까요? " + eqHTML, choices: ch.choices, answer: ch.answer, hint: hint, explain: explain };
  }
  function genBoxG3(diff) {
    var r = Math.random();
    if (diff === "easy") {
      var a = randInt(2, 9), b = randInt(2, 9);
      if (r < 0.35) return mulBoxQuestion(a, b, true);
      if (r < 0.65) return mulBoxQuestion(a, b, false);
      if (r < 0.85) return divBoxQuestion(a, b, true);
      return divBoxQuestion(a, b, false);
    }
    if (diff === "normal") {
      if (r < 0.3) return mulBoxQuestion(randInt(11, 29), randInt(2, 9), true);
      if (r < 0.55) return mulBoxQuestion(randInt(2, 9), randInt(11, 29), false);
      if (r < 0.8) return divBoxQuestion(randInt(2, 9), randInt(10, 30), true);
      return divBoxQuestion(randInt(2, 9), randInt(10, 30), false);
    }
    if (r < 0.3) return mulBoxQuestion(randInt(21, 49), randInt(2, 9), true);
    if (r < 0.55) return mulBoxQuestion(randInt(2, 9), randInt(21, 49), false);
    if (r < 0.8) { var d2 = randInt(2, 6); return divBoxQuestion(d2, randInt(25, Math.floor(600 / d2)), true); }
    return divBoxQuestion(randInt(2, 6), randInt(25, 99), false);
  }

  function genMul(diff) {
    var a, b, style;
    if (diff === "easy") {
      if (Math.random() < 0.45) { a = randInt(2, 9); b = randInt(2, 9); style = "groups"; }
      else { a = randInt(11, 19); b = randInt(2, 4); style = "place"; }
    } else if (diff === "normal") {
      a = randInt(12, 49); b = randInt(2, 9); style = "place";
    } else {
      if (Math.random() < 0.5) { a = randInt(112, 499); b = randInt(2, 5); style = "place"; }
      else { a = randInt(11, 29); b = randInt(11, 29); style = "area"; }
    }
    var total = a * b, it = pickItem();
    if (style !== "area" && Math.random() < 0.22) return mulBoxQuestion(a, b, Math.random() < 0.5);
    var r = Math.random(), stem;
    if (r < 0.4) stem = it.name + " " + a + it.unit + "씩 " + b + "묶음이 있어요. 모두 몇 " + it.unit + "일까요?";
    else if (r < 0.7) stem = "한 상자에 " + it.sub + " " + a + it.unit + " 들어 있어요. " + b + "상자에 들어 있는 " + it.top + " 모두 몇 " + it.unit + "일까요?";
    else stem = a + " × " + b + " = ?";

    var hint, explain;
    if (style === "groups") {
      var boxes = "";
      for (var g = 0; g < b; g++) {
        boxes += '<div class="group-box"><div class="group-items"><span class="gi">' + repeat(it.e, a) + "</span></div></div>";
      }
      var partsG = [];
      for (var x = 0; x < b; x++) partsG.push(a);
      hint = '<div class="group-grid">' + boxes + "</div>" +
        '<div class="hint-line">' + a + "씩 " + b + "묶음! " + partsG.join(" + ") + " = ?</div>";
      explain = partsG.join(" + ") + " = " + a + " × " + b + " = " + total;
    } else if (style === "area") {
      var aO2 = a % 10, bO2 = b % 10, aT2 = a - aO2, bT2 = b - bO2;
      var c1 = aT2 * bT2, c2 = aO2 * bT2, c3 = aT2 * bO2, c4 = aO2 * bO2;
      hint = '<div class="cv-area hint-area">' +
        '<div class="cv-area-cell c1">' + aT2 + " × " + bT2 + "<br>=" + c1 + "</div>" +
        '<div class="cv-area-cell c2">' + aO2 + " × " + bT2 + "<br>=" + c2 + "</div>" +
        '<div class="cv-area-cell c3">' + aT2 + " × " + bO2 + "<br>=" + c3 + "</div>" +
        '<div class="cv-area-cell c4">' + aO2 + " × " + bO2 + "<br>=" + c4 + "</div></div>" +
        '<div class="hint-line">네 칸으로 나눠요! ' + c1 + " + " + c2 + " + " + c3 + " + " + c4 + " = ?</div>";
      explain = c1 + " + " + c2 + " + " + c3 + " + " + c4 + " = " + total;
    } else {
      var h = Math.floor(a / 100), t = Math.floor(a / 10) % 10, o = a % 10;
      var lines = [], partsP = [];
      if (h) { lines.push("100 × " + b); partsP.push(100 * b * h); }
      if (t) { lines.push((t * 10) + " × " + b); partsP.push(t * 10 * b); }
      if (o) { lines.push(o + " × " + b); partsP.push(o * b); }
      hint = '<div class="hint-row"><span class="tag v">' + a + "을 한 묶음으로</span>" + V.blocksFor(a) + '<span class="hint-mult">× ' + b + "묶음</span></div>" +
        '<div class="hint-line">자리별로 곱해요: ' + lines.join(", ") + " → 각각 구해서 더하면 끝!</div>";
      explain = partsP.join(" + ") + " = " + total;
    }
    var ch = buildChoices(String(total), [String(total + b), String(total - b), String(total + a), String(total - 10), String(total + 10), String(total + 1), String(total - 1)]);
    return { stem: stem, choices: ch.choices, answer: ch.answer, hint: hint, explain: explain };
  }

  function genDiv(diff) {
    var d, q;
    if (diff === "easy") { d = randInt(2, 5); q = randInt(2, 9); }
    else if (diff === "normal") { d = randInt(2, 9); q = randInt(10, 30); }
    else { d = randInt(2, 6); q = randInt(25, 99); if (d * q > 600) q = Math.floor(600 / d); }
    var total = d * q, it = pickItem();
    if (Math.random() < 0.22) return divBoxQuestion(d, q, Math.random() < 0.5);
    var type = Math.random() < 0.5 ? "share" : "take";
    var stem;
    if (type === "share") {
      var shapes = [
        it.name + " " + total + it.unit + it.eul + " 상자 " + d + "개에 똑같이 나누어 담으면 한 상자에는 몇 " + it.unit + "일까요?",
        it.name + " " + total + it.unit + it.eul + " 친구 " + d + "명에게 똑같이 나누어 주면 한 명은 몇 " + it.unit + it.eul + " 받을까요?",
        total + " ÷ " + d + " = ?"
      ];
      stem = shapes[Math.floor(Math.random() * shapes.length)];
    } else {
      var shapes2 = [
        it.name + " " + total + it.unit + it.eul + " " + d + it.unit + "씩 묶으면 몇 묶음이 될까요?",
        it.name + " " + total + it.unit + "에서 " + d + it.unit + "씩 몇 번 뺄 수 있을까요?",
        total + " ÷ " + d + " = ?"
      ];
      stem = shapes2[Math.floor(Math.random() * shapes2.length)];
    }
    var hint, explain;
    if (type === "share") {
      hint = '<div class="hint-div">' +
        '<div class="hint-div-pool"><span class="tag t">전체 ' + total + "</span>" + V.blocksFor(total) + "</div>" +
        '<div class="hint-div-boxes">' + repeat('<div class="hint-div-box">?</div>', d) + "</div></div>" +
        '<div class="hint-line">' + total + "을 " + d + "묶음으로 똑같이 나눠요. " + d + " × ? = " + total + " → ?에 들어가는 수가 답!</div>";
      explain = d + " × " + q + " = " + total + " → " + total + " ÷ " + d + " = " + q;
    } else {
      var dDots = repeat('<span class="hint-dot"></span>', d);
      hint = '<div class="hint-take"><div class="hint-take-row"><span class="hint-bracket">' + dDots + '</span><span class="hint-x">× ?묶음</span></div>' +
        '<div class="hint-line">' + d + "개씩 묶어요. " + total + " 안에 " + d + "가 몇 번 들어갈까요? " + d + " × ? = " + total + "</div></div>";
      explain = total + "에서 " + d + "를 " + q + "번 뺄 수 있어요 → " + total + " ÷ " + d + " = " + q;
    }
    var ch = buildChoices(String(q), [String(q + 1), String(q - 1), String(q + 2), String(q - 2 > 0 ? q - 2 : q + 3), String(q + d)]);
    return { stem: stem, choices: ch.choices, answer: ch.answer, hint: hint, explain: explain };
  }

  /* ── 분수 퀴즈 ── */
  function genFrac(diff) {
    if (diff === "easy") {
      var r = Math.random();
      if (r < 0.6) return fracPictureQ();
      if (r < 0.85) return fracOfQtyQ(true);
      return fracDenomQ();
    }
    if (diff === "normal") {
      var poolN = ["addSame", "addDiffSimple", "impToMixed", "mixedToImp", "fracOfQty", "compare", "addSame", "addDiffSimple"];
      return runFracType(poolN[Math.floor(Math.random() * poolN.length)]);
    }
    var poolH = ["addDiff", "mulFrac", "divFrac", "wholePartRev", "addDiff", "mulFrac", "divFrac"];
    return runFracType(poolH[Math.floor(Math.random() * poolH.length)]);
  }

  function runFracType(type) {
    if (type === "addSame") return addSameQ();
    if (type === "addDiffSimple") return addDiffQ(4, 12);
    if (type === "addDiff") return addDiffQ(12, 30);
    if (type === "impToMixed") return impToMixedQ();
    if (type === "mixedToImp") return mixedToImpQ();
    if (type === "fracOfQty") return fracOfQtyQ(false);
    if (type === "compare") return compareQ();
    if (type === "mulFrac") return mulFracQ();
    if (type === "divFrac") return divFracQ();
    if (type === "wholePartRev") return wholePartRevQ();
    return addSameQ();
  }

  function properFracWrong(pool, maxDen) {
    var out = [];
    pool.forEach(function (p) {
      if (p[0] > 0 && p[1] > 1 && p[0] < p[1] && (!maxDen || p[1] <= maxDen)) out.push(V.frac(p[0], p[1]));
    });
    return out;
  }

  function fracPictureQ() {
    var d = randInt(3, 7), s = randInt(1, d - 1);
    var usePizza = Math.random() < 0.5;
    var pic = usePizza ? V.pizza(d, s, { aria: "분수 그림" }) : V.bar(d, s, { cls: "qbar", onCls: "on-o", aria: "분수 막대" });
    var correct = V.frac(s, d);
    var wrong = properFracWrong([[d - s, d], [s + 1, d], [s, d + 1], [d - s, d + 1], [s + 1, d + 1], [s > 1 ? s - 1 : s + 2, d]]);
    var ch = buildChoices(correct, wrong);
    var labels = [];
    for (var i = 0; i < d; i++) labels.push(String(i + 1));
    var hintPic = usePizza ? V.pizza(d, s, { labels: labels }) : V.bar(d, s, { labels: labels, onCls: "on-o" });
    return {
      stem: "색칠한 부분은 전체의 몇 분의 몇일까요?",
      picture: '<div class="q-pic-inner">' + pic + "</div>",
      choices: ch.choices, answer: ch.answer,
      hint: '<div class="hint-visual">' + hintPic + '</div><div class="hint-line">전체 칸 수가 분모, 색칠한 칸 수가 분자!</div>',
      explain: "전체 " + d + "칸 중 " + s + "칸을 색칠했어요 → " + V.frac(s, d)
    };
  }

  function fracOfQtyQ(unitOnly) {
    var d = randInt(2, 5);
    var a = unitOnly ? 1 : randInt(1, d - 1);
    var u = randInt(2, 5);
    var total = d * u;
    var ans = a * u;
    var stem = total + "개의 " + V.frac(a, d) + "은 몇 개일까요?";
    var boxes = "";
    for (var g = 0; g < d; g++) {
      var dots = "";
      for (var k = 0; k < u; k++) dots += '<span class="hq-dot"></span>';
      boxes += '<div class="hint-group-box' + (g < a ? " on" : "") + '"><div class="hq-dots">' + dots + '</div><div class="hq-label">' + u + "개</div></div>";
    }
    var hint = '<div class="hint-groups">' + boxes + "</div>" +
      '<div class="hint-line">' + total + "개를 " + d + "묶음으로 나누면 한 묶음은 " + u + "개! " + a + "묶음이면 " + a + " × " + u + " = ?</div>";
    var ch = buildChoices(String(ans), [String(total - ans), String(u), String(total), String(ans + 1), String(ans - 1), String(ans + u)]);
    return {
      stem: stem, choices: ch.choices, answer: ch.answer, hint: hint,
      explain: total + " ÷ " + d + " = " + u + " → " + a + " × " + u + " = " + ans
    };
  }

  function fracDenomQ() {
    var d = randInt(2, 6), n = randInt(1, d - 1);
    var askDen = Math.random() < 0.5;
    var ans = askDen ? d : n;
    var stem = "분수 " + V.frac(n, d) + "에서 " + (askDen ? "분모" : "분자") + "는 무엇일까요?";
    var hint = '<div class="hint-visual">' + V.bar(d, n, { onCls: "on-o" }) + "</div>" +
      '<div class="hint-line">' + (askDen ? "분모는 아래쪽 수! 전체를 몇 칸으로 나눴는지 나타내요." : "분자는 위쪽 수! 그중 몇 칸인지 나타내요.") + "</div>";
    var ch = buildChoices(String(ans), [String(d), String(n), String(d + n), String(Math.abs(d - n)), String(d * n), String(ans + 2)]);
    return { stem: stem, choices: ch.choices, answer: ch.answer, hint: hint, explain: "분수 " + V.frac(n, d) + " → 분모 " + d + ", 분자 " + n };
  }

  function addSameQ() {
    var b = randInt(3, 6);
    var a = randInt(1, b - 2);
    var c = randInt(1, b - 1 - a);
    var sum = a + c;
    var correct = V.frac(sum, b);
    var wrong = properFracWrong([[sum, b * 2], [sum + 1, b], [sum, b + 1], [b - sum, b], [sum, b - 1], [sum + 1, b + 1]], 24);
    var ch = buildChoices(correct, wrong);
    var hint = '<div class="hint-visual">' + V.bar(b, a, { onCls: "on-v" }) + V.bar(b, c, { onCls: "on-o" }) + "</div>" +
      '<div class="hint-line">분모가 같아요! 분자끼리 더해요: ' + a + " + " + c + " = ? (분모 " + b + "는 그대로)</div>";
    return {
      stem: V.frac(a, b) + " + " + V.frac(c, b) + " = ?",
      choices: ch.choices, answer: ch.answer, hint: hint,
      explain: V.frac(a, b) + " + " + V.frac(c, b) + " = " + correct
    };
  }

  function addDiffQ(minL, maxL) {
    var pairs = [[2, 3, 6], [2, 4, 4], [2, 5, 10], [2, 6, 6], [3, 4, 12], [3, 6, 6], [4, 6, 12], [3, 5, 15], [4, 5, 20], [5, 6, 30], [4, 6, 12]];
    var valid = pairs.filter(function (p) { return p[2] >= minL && p[2] <= maxL; });
    if (!valid.length) valid = pairs;
    for (var tries = 0; tries < 40; tries++) {
      var pr = valid[Math.floor(Math.random() * valid.length)];
      var b = Math.random() < 0.5 ? pr[0] : pr[1];
      var d = (b === pr[0]) ? pr[1] : pr[0];
      var a = randInt(1, b - 1), c = randInt(1, d - 1);
      var L = V.lcm(b, d);
      var A = a * (L / b), C = c * (L / d);
      if (A + C >= L) continue;
      var sumN = A + C;
      var correct = V.frac(sumN, L);
      var wrong = properFracWrong([
        [a + c, b + d], [a + c, L], [sumN, L + 1], [sumN + 1, L], [sumN, L - 1],
        [sumN > 1 ? sumN - 1 : sumN + 2, L], [sumN, b * d], [a + c, Math.max(b, d)], [sumN, L + L]
      ], 60);
      var ch = buildChoices(correct, wrong);
      var hint = '<div class="hint-visual">' +
        '<div class="fb-row"><span class="fb-lbl">' + V.frac(a, b) + "</span>" + V.bar(b, a, { onCls: "on-v" }) + "</div>" +
        '<div class="fb-row"><span class="fb-lbl">' + V.frac(c, d) + "</span>" + V.bar(d, c, { onCls: "on-o" }) + "</div>" +
        (b !== d ? '<div class="fb-row"><span class="fb-lbl">= ' + V.frac(A, L) + "</span>" + V.bar(L, A, { onCls: "on-v" }) + "</div>" +
          '<div class="fb-row"><span class="fb-lbl">= ' + V.frac(C, L) + "</span>" + V.bar(L, C, { onCls: "on-o" }) + "</div>" : "") +
        "</div>" +
        '<div class="hint-line">공통분모 ' + L + "로 통분! " + V.frac(A, L) + " + " + V.frac(C, L) + " → " + A + " + " + C + " = ?</div>";
      return {
        stem: V.frac(a, b) + " + " + V.frac(c, d) + " = ?",
        choices: ch.choices, answer: ch.answer, hint: hint,
        explain: V.frac(a, b) + " = " + V.frac(A, L) + ", " + V.frac(c, d) + " = " + V.frac(C, L) + " → " + V.frac(A, L) + " + " + V.frac(C, L) + " = " + correct
      };
    }
    return addSameQ();
  }

  function mixedBarsHint(num, den) {
    var full = Math.floor(num / den);
    var bars = Math.max(1, Math.ceil(num / den));
    var html = '<div class="mixed-bars hint-bars">';
    for (var b = 0; b < bars; b++) {
      var cells = "";
      for (var c = 0; c < den; c++) {
        var idx = b * den + c;
        var cls = "bar-cell";
        if (idx < num) cls += idx < full * den ? " on-v" : " on-o";
        cells += '<div class="' + cls + '"></div>';
      }
      html += '<div class="mixed-bar-row"><div class="fbar" style="grid-template-columns:repeat(' + den + ',minmax(0,1fr))">' + cells + '</div><span class="mixed-bar-tag">' + (b < full ? "1" : "") + "</span></div>";
    }
    html += "</div>";
    return html;
  }

  function impToMixedQ() {
    var den = randInt(2, 5);
    var q = randInt(1, 3);
    var r = randInt(1, den - 1);
    var num = q * den + r;
    var correct = q + wa(q) + " " + V.frac(r, den);
    var wrong = [];
    function addMix(wh, fn, fd) {
      if (wh >= 0 && fn >= 1 && fd >= 2 && fn < fd) wrong.push(wh + wa(wh) + " " + V.frac(fn, fd));
    }
    addMix(q, den - r, den); addMix(q + 1, r, den); addMix(q, r, den + 1);
    addMix(r, q, den); addMix(q, r + 1, den); addMix(q - 1, r, den); addMix(q, r, den + 2);
    var ch = buildChoices(correct, wrong);
    var hint = mixedBarsHint(num, den) +
      '<div class="hint-line">' + den + "칸씩 묶으면 1! " + num + " ÷ " + den + " = " + q + " ··· " + r + " → " + q + "묶음과 남은 " + r + "칸</div>";
    return {
      stem: "가분수 " + V.frac(num, den) + "을 대분수로 바꾸면?",
      choices: ch.choices, answer: ch.answer, hint: hint,
      explain: num + " ÷ " + den + " = " + q + " ··· " + r + " → " + correct
    };
  }

  function mixedToImpQ() {
    var den = randInt(2, 5), q = randInt(1, 3), fn = randInt(1, den - 1);
    var num = q * den + fn;
    var correct = V.frac(num, den);
    var wrong = [];
    [[q + fn, den], [q * den, den], [num + den, den], [num > 1 ? num - 1 : num + 2, den], [num, den + 1], [num + 1, den], [q * fn, den], [num, den + 2]].forEach(function (p) {
      if (p[0] > 0 && p[1] > 1) wrong.push(V.frac(p[0], p[1]));
    });
    var ch = buildChoices(correct, wrong);
    var hint = mixedBarsHint(num, den) +
      '<div class="hint-line">1은 ' + den + "/" + den + "! " + q + " × " + den + " = ?칸, 거기에 " + fn + "칸을 더해요.</div>";
    return {
      stem: q + wa(q) + " " + V.frac(fn, den) + "을 가분수로 바꾸면?",
      choices: ch.choices, answer: ch.answer, hint: hint,
      explain: "(" + q + " × " + den + ") + " + fn + " = " + num + " → " + correct
    };
  }

  function compareQ() {
    for (var t = 0; t < 30; t++) {
      var b = randInt(2, 6), d = randInt(2, 6);
      var a = randInt(1, b - 1), c = randInt(1, d - 1);
      if (a * d === c * b) continue;
      var left = V.frac(a, b), right = V.frac(c, d);
      var correct = (a * d > c * b) ? left : right;
      var choicesArr = shuffle([left, right, "같아요"]);
      var answer = choicesArr.indexOf(correct);
      var L = V.lcm(b, d);
      var A = a * (L / b), C = c * (L / d);
      var hint = '<div class="hint-visual">' +
        '<div class="fb-row"><span class="fb-lbl">' + left + "</span>" + V.bar(L, A, { onCls: "on-v" }) + "</div>" +
        '<div class="fb-row"><span class="fb-lbl">' + right + "</span>" + V.bar(L, C, { onCls: "on-o" }) + "</div></div>" +
        '<div class="hint-line">공통분모 ' + L + "로 통분하면 " + V.frac(A, L) + "과 " + V.frac(C, L) + "! 분자가 큰 쪽이 더 커요.</div>";
      return {
        stem: "어느 분수가 더 클까요? <span class=\"q-compare\">" + left + '<span class="q-vs">VS</span>' + right + "</span>",
        choices: choicesArr, answer: answer, hint: hint,
        explain: V.frac(A, L) + "과 " + V.frac(C, L) + "를 비교 → " + (a * d > c * b ? V.frac(a, b) : V.frac(c, d)) + "가 더 커요"
      };
    }
    return addSameQ();
  }

  function mulFracQ() {
    for (var t = 0; t < 50; t++) {
      var b = randInt(2, 6), d = randInt(2, 6);
      var a = randInt(1, b - 1), c = randInt(1, d - 1);
      var pn = a * c, pd = b * d;
      if (V.gcd(pn, pd) !== 1) continue;
      var correct = V.frac(pn, pd);
      var wrong = properFracWrong([
        [a + c, b + d], [pn, b + d], [a + c, pd], [pn + 1, pd], [pn, pd + 1],
        [pn > 1 ? pn - 1 : pn + 2, pd], [a + c, b * c], [a + c, a * d]
      ], 60);
      var ch = buildChoices(correct, wrong);
      var hint = '<div class="hint-visual">' + V.multGrid(a, b, c, d, 3) + "</div>" +
        '<div class="hint-line">가로 ' + b + "칸 중 " + a + "줄, 세로 " + d + "칸 중 " + c + "칸! 전체 " + pd + "칸 중 ★ 겹친 칸이 몇 칸인지 세어 보세요.</div>";
      return {
        stem: V.frac(a, b) + " × " + V.frac(c, d) + " = ?",
        choices: ch.choices, answer: ch.answer, hint: hint,
        explain: "분자끼리: " + a + " × " + c + " = " + pn + ", 분모끼리: " + b + " × " + d + " = " + pd + " → " + correct
      };
    }
    return addSameQ();
  }

  function divFracQ() {
    var combos = [];
    for (var b = 2; b <= 4; b++) {
      for (var a = 1; a < b; a++) {
        for (var w = 1; w <= 5; w++) {
          if ((w * b) % a === 0) {
            var gr = (w * b) / a;
            if (gr >= 2 && gr <= 20) combos.push({ w: w, a: a, b: b, groups: gr });
          }
        }
      }
    }
    var p = combos[Math.floor(Math.random() * combos.length)];
    var correct = String(p.groups);
    var ch = buildChoices(correct, [String(p.groups + 1), String(p.groups - 1), String(p.w * p.b), String(p.w * p.a), String(p.groups + 2), String(p.b), String(p.a)]);
    var rows = "";
    for (var r = 0; r < p.w; r++) {
      var cells = "";
      for (var cc = 0; cc < p.b; cc++) {
        var idx = r * p.b + cc;
        var g = Math.floor(idx / p.a);
        var first = idx % p.a === 0;
        cells += '<div class="fd-cell counted' + (first ? " first" : "") + '">' + (first ? '<span class="fd-badge">' + (g + 1) + "</span>" : "") + V.frac(1, p.b) + "</div>";
      }
      rows += '<div class="fd-row">' + cells + "</div>";
    }
    var hint = '<div class="hint-visual hint-fd">' + rows + "</div>" +
      '<div class="hint-line">' + p.w + "을 " + V.frac(p.a, p.b) + "씩 묶었어요! " + V.frac(p.a, p.b) + "이 몇 번 들어가는지 세어 보세요.</div>";
    return {
      stem: p.w + " ÷ " + V.frac(p.a, p.b) + " = ?",
      choices: ch.choices, answer: ch.answer, hint: hint,
      explain: p.w + " ÷ " + V.frac(p.a, p.b) + " = " + p.groups + " (" + V.frac(p.a, p.b) + "을 " + p.groups + "번 뺄 수 있어요)"
    };
  }

  function wholePartRevQ() {
    var den = randInt(3, 5);
    var num = randInt(1, den - 1);
    var unit = randInt(2, 4);
    var part = num * unit;
    var total = den * unit;
    var correct = String(total);
    var ch = buildChoices(correct, [String(total + den), String(total - 1), String(part * num), String(part + den), String(part * den), String(unit), String(total + 1)]);
    var labels = [];
    for (var i = 0; i < den; i++) labels.push(i < num ? "?" : "");
    var hint = '<div class="hint-visual">' + V.pizza(den, num, { labels: labels }) + "</div>" +
      '<div class="hint-line">' + V.frac(num, den) + "가 " + part + "개 → 1칸은 " + part + " ÷ " + num + " = ?개! 전체는 그 " + den + "배!</div>";
    return {
      stem: "전체의 " + V.frac(num, den) + "가 " + part + "개라면 전체는 몇 개일까요?",
      choices: ch.choices, answer: ch.answer, hint: hint,
      explain: "1칸 = " + part + " ÷ " + num + " = " + unit + " → 전체 = " + unit + " × " + den + " = " + total
    };
  }

  /* ───────────────────────── 퀴즈 화면 ───────────────────────── */
  var quizRuntime = { key: null, q: null, hintOpen: false, chosen: [], solved: false, firstTry: true, vertEng: null, vertId: null };

  function quizKey() {
    if (state.track === "basic") return "basic:" + state.quiz.basicMode;
    return "g3:" + state.quiz.g3Topic + ":" + state.quiz.g3Diff;
  }

  /* 지금 푼 퀴즈가 어떤 놀이(미션)인지 표시 — 미션 진행에 쓰여요 */
  function quizTags(q) {
    if (state.track === "basic") return ["quiz:" + state.quiz.basicMode];
    var topic = state.quiz.g3Topic;
    var tags = ["quiz:" + topic];
    if (q) {
      if (q._topic && q._topic !== topic) tags.push("quiz:" + q._topic);
      if (q.kind === "vert" && q.vert) tags.push("quiz:vert:" + q.vert.kind);
    }
    return tags;
  }

  function getStats(create) {
    var key = quizKey();
    if (!state.quizStats[key] && create) {
      state.quizStats[key] = { answered: 0, correct: 0, stars: 0, streak: 0, bestStreak: 0 };
    }
    return state.quizStats[key];
  }

  function newQuestion() {
    var q = (state.track === "basic") ? genBasic(state.quiz.basicMode) : genG3(state.quiz.g3Topic, state.quiz.g3Diff);
    quizRuntime.q = q;
    quizRuntime.hintOpen = false;
    quizRuntime.chosen = [];
    quizRuntime.solved = false;
    quizRuntime.firstTry = true;
    quizRuntime.key = quizKey();
    quizRuntime.vertEng = null;
    quizRuntime.vertId = null;
  }

  function ensureQuiz() {
    if (!quizRuntime.q || quizRuntime.key !== quizKey()) newQuestion();
  }

  /* 📐 세로셈 퀴즈: 세로셈 판 엔진을 만들어 앱의 퀴즈 기록과 연결 */
  function ensureVertEngine() {
    var q = quizRuntime.q;
    if (!q || q.kind !== "vert" || !window.MATHLAB_VERT) return null;
    if (quizRuntime.vertEng && quizRuntime.vertId === q.id) return quizRuntime.vertEng;
    var vs = q.vert;
    var eng = window.MATHLAB_VERT.engine({
      kind: vs.kind, a: vs.a, b: vs.b, n: vs.n, d: vs.d,
      quiz: true,
      pop: chimePop,
      onWrong: function () {
        if (quizRuntime.solved) return;
        if (quizRuntime.firstTry) {
          quizRuntime.firstTry = false;
          var st = getStats(true);
          st.streak = 0;
          wrongAdd(q.vert, state.quiz.g3Diff, "quiz");
          save();
        }
      },
      onSolved: function () {
        if (quizRuntime.solved) return;
        quizRuntime.solved = true;
        var st = getStats(true);
        st.answered = (st.answered || 0) + 1;
        var prevSteps = trackSteps(state.track).steps;
        if (quizRuntime.firstTry) {
          st.correct = (st.correct || 0) + 1;
          st.stars = (st.stars || 0) + 1;
          st.streak = (st.streak || 0) + 1;
          if (st.streak > (st.bestStreak || 0)) st.bestStreak = st.streak;
          wrongRemove(vertProblemId(q.vert));
        } else {
          st.streak = 0;
        }
        save();
        if (quizRuntime.firstTry) {
          if (celebrateIfUnlocked(state.track, prevSteps)) { /* 구역 열림 축하음이 대신 울림 */ }
          else chimeCorrect();
        }
        missionEvent(state.track, quizTags(q));
      }
    });
    quizRuntime.vertEng = eng;
    quizRuntime.vertId = q.id;
    return eng;
  }

  function renderQuiz() {
    updateAccent();
    ensureQuiz();
    var view = $("view-quiz");
    var q = quizRuntime.q;
    var stats = getStats(false) || { answered: 0, correct: 0, streak: 0, bestStreak: 0, stars: 0 };

    var controls;
    if (state.track === "basic") {
      controls = '<div class="chip-row quiz-modes">' + BASIC_MODES.map(function (m) {
        return V.chip(m.label, "pickBasicMode", { id: m.id }, state.quiz.basicMode === m.id);
      }).join("") + "</div>";
    } else {
      var topics = [{ id: "mul", label: "✖️ 곱셈" }, { id: "div", label: "➗ 나눗셈" }, { id: "frac", label: "🍕 분수" }, { id: "box", label: "🔎 어떤 수 □" }, { id: "vert", label: "📐 세로셈" }, { id: "mix", label: "🎲 섞어서" }];
      var diffs = [{ id: "easy", label: "쉬움" }, { id: "normal", label: "보통" }, { id: "hard", label: "도전" }];
      controls = '<div class="chip-row quiz-modes">' + topics.map(function (t) {
        return V.chip(t.label, "pickG3Topic", { id: t.id }, state.quiz.g3Topic === t.id);
      }).join("") + "</div>" +
        '<div class="chip-row quiz-modes">' + diffs.map(function (d) {
          return V.chip(d.label, "pickG3Diff", { id: d.id }, state.quiz.g3Diff === d.id);
        }).join("") + "</div>";
      if (state.quiz.g3Topic === "vert") {
        var wbN = (state.wrongBank || []).length;
        controls += '<div class="chip-row vert-quick" role="group" aria-label="세로셈 놀이터 바로 가기">' +
          '<button type="button" class="pil" data-act="openVertGame" data-id="g3-vert-combo">🔥 연속 도전</button>' +
          '<button type="button" class="pil" data-act="openVertGame" data-id="g3-vert-blank">🕵️ 빈칸 □</button>' +
          '<button type="button" class="pil" data-act="openVertGame" data-id="g3-vert-detective">🕵️ 틀린 곳 탐정</button>' +
          '<button type="button" class="pil" data-act="openVertGame" data-id="g3-vert-wrong">🔁 오답 노트 (' + wbN + ')</button>' +
          '<button type="button" class="pil" data-act="openVertGame" data-id="g3-vert-custom">✏️ 내 문제</button>' +
          "</div>";
      }
    }

    var statsHTML = '<div class="quiz-stats">' +
      '<span class="stat-pill">🔥 연속 <b>' + (stats.streak || 0) + "</b></span>" +
      '<span class="stat-pill">🏆 최고 <b>' + (stats.bestStreak || 0) + "</b></span>" +
      '<span class="stat-pill">⭐ <b>' + (stats.stars || 0) + "</b></span>" +
      '<span class="stat-pill">📝 <b>' + (stats.answered || 0) + "</b>문제</span>" +
      "</div>";

    var isVert = q.kind === "vert";
    var choicesHTML = isVert ? "" : q.choices.map(function (c, i) {
      var cls = "choice-btn";
      if (quizRuntime.solved && i === q.answer) cls += " correct";
      else if (quizRuntime.chosen.indexOf(i) >= 0) cls += " wrong";
      var disabled = quizRuntime.solved || quizRuntime.chosen.indexOf(i) >= 0;
      return '<button type="button" class="' + cls + '" data-act="choose" data-idx="' + i + '"' + (disabled ? " disabled" : "") + ">" + c + "</button>";
    }).join("");

    var vertHTML = "";
    if (isVert) {
      var vEng = ensureVertEngine();
      if (vEng) vertHTML = '<div class="quiz-vert">' + vEng.html() + "</div>";
    }

    var hintOpen = quizRuntime.hintOpen;
    var feedback = "";
    if (quizRuntime.solved) {
      feedback = '<div class="quiz-feedback ok">' +
        "<div>" + (quizRuntime.firstTry ? "🎉 정답! 정말 잘했어요!" : "👏 맞혔어요! 다음엔 처음부터 맞혀 봐요.") + "</div>" +
        '<div class="explain">' + (q.explain || "") + "</div>" +
        '<button type="button" class="btn primary next-btn" data-act="next">다음 문제 ▸</button>' +
        "</div>";
    } else if (!isVert && quizRuntime.chosen.length > 0) {
      feedback = '<div class="quiz-feedback retry">아까워요! 다시 한번 골라 볼까요? <span class="muted">(틀린 답은 다시 고를 수 없어요)</span></div>';
    }

    view.innerHTML = '<div id="missionBarWrap">' + missionBarHTML() + "</div>" +
      '<div class="panel quiz-panel">' +
      islandStripHTML(state.track) +
      controls +
      statsHTML +
      '<div class="quiz-card' + (isVert ? " quiz-card-vert" : "") + '">' +
        '<div class="q-stem">' + q.stem + "</div>" +
        (q.picture ? '<div class="q-pic">' + q.picture + "</div>" : "") +
        vertHTML +
        '<div class="q-hint-area">' +
          '<button type="button" class="hint-btn" data-act="toggleHint" aria-expanded="' + (hintOpen ? "true" : "false") + '">' + (hintOpen ? "💡 힌트 숨기기" : "💡 힌트 보기") + "</button>" +
          (hintOpen ? '<div class="quiz-hint">' + q.hint + "</div>" : "") +
        "</div>" +
        (isVert ? "" : '<div class="choices">' + choicesHTML + "</div>") +
        feedback +
      "</div>" +
      "</div>";
  }

  function onQuizClick(e) {
    var el = e.target.closest ? e.target.closest("[data-act]") : null;
    if (!el) return;
    var act = el.dataset.act;
    if (act === "stopMission") {
      state.mission = null;
      save();
      updateMissionBar();
      toast("미션을 잠시 멈췄어요. 🏝️ 내 섬에서 다시 고를 수 있어요");
      return;
    }
    if (act === "openIslandTab") {
      state.tab = "islands";
      save();
      render();
      window.scrollTo(0, 0);
      return;
    }
    if (act === "openVertGame") {
      goModule("g3", "vert", el.dataset.id || "g3-vert-combo");
      return;
    }
    if (act === "pickBasicMode") {
      state.quiz.basicMode = el.dataset.id;
      quizRuntime.key = null;
      save();
      renderQuiz();
      return;
    }
    if (act === "pickG3Topic") {
      state.quiz.g3Topic = el.dataset.id;
      quizRuntime.key = null;
      save();
      renderQuiz();
      return;
    }
    if (act === "pickG3Diff") {
      state.quiz.g3Diff = el.dataset.id;
      quizRuntime.key = null;
      save();
      renderQuiz();
      return;
    }
    ensureQuiz();
    if (act === "next") {
      newQuestion();
      renderQuiz();
      return;
    }
    if (act === "toggleHint") {
      quizRuntime.hintOpen = !quizRuntime.hintOpen;
      renderQuiz();
      return;
    }
    if (quizRuntime.q && quizRuntime.q.kind === "vert" &&
      (act === "vkey" || act === "vback" || act === "vhint" || act === "vreset" || act === "vmode" || act === "vprev" || act === "vnext" || act === "vall")) {
      var vEng = ensureVertEngine();
      if (vEng) {
        vEng.act(act, el);
        renderQuiz();
      }
      return;
    }
    if (act === "choose") {
      if (quizRuntime.solved) return;
      var idx = Number(el.dataset.idx);
      var q = quizRuntime.q;
      if (quizRuntime.chosen.indexOf(idx) >= 0) return;
      var st = getStats(true);
      if (idx === q.answer) {
        quizRuntime.solved = true;
        st.answered = (st.answered || 0) + 1;
        var prevSteps = trackSteps(state.track).steps;
        if (quizRuntime.firstTry) {
          st.correct = (st.correct || 0) + 1;
          st.stars = (st.stars || 0) + 1;
          st.streak = (st.streak || 0) + 1;
          if (st.streak > (st.bestStreak || 0)) st.bestStreak = st.streak;
        } else {
          st.streak = 0;
        }
        save();
        if (quizRuntime.firstTry) {
          if (celebrateIfUnlocked(state.track, prevSteps)) { /* 구역 열림 축하음이 대신 울림 */ }
          else chimeCorrect();
        }
      } else {
        quizRuntime.chosen.push(idx);
        quizRuntime.firstTry = false;
        st.streak = 0;
        save();
      }
      if (idx === q.answer) missionEvent(state.track, quizTags(q));
      renderQuiz();
    }
  }

  /* ───────────────────────── 30일 진도 ───────────────────────── */
  var WEEK_TITLES_BASIC = [
    "1주차 · 십몇 + 몇 워밍업 (받아올림 없음)",
    "2주차 · 실전 스피드 & 문장제",
    "3주차 · 20 넘기기(받아올림) & 십몇 − 몇 시작",
    "4주차 · 십몇 − 몇 & 섞기 & 묶어 세기"
  ];
  var WEEK_TITLES_G3 = [
    "1주차 · 기초 다지기",
    "2주차 · 실전 연습",
    "3주차 · 한 단계 더",
    "4주차 · 응용과 졸업"
  ];
  var DAYS_GROUP_INFO = {
    g3mul: { label: "✖️ 곱셈 30일", title: "곱셈 30일 진도", sub: "하루 하나씩, 묶음 그림부터 넓이 모델까지" },
    g3div: { label: "➗ 나눗셈 30일", title: "나눗셈 30일 진도", sub: "똑같이 나누기와 덜어 내기를 번갈아" },
    g3frac: { label: "🍕 분수 30일", title: "분수 30일 진도", sub: "분수의 뜻부터 분수 곱셈·나눗셈까지" }
  };

  function currentDaysGroup() {
    if (state.track === "basic") return "basic";
    if (!DATA.days[state.daysGroup] || state.daysGroup === "basic") return "g3mul";
    return state.daysGroup;
  }

  function renderDays() {
    updateAccent();
    var view = $("view-days");
    var group = currentDaysGroup();
    var list = DATA.days[group];
    var checked = 0;
    list.forEach(function (d) { if (state.checks[group + ":" + d.d]) checked++; });
    var pct = Math.round((checked / list.length) * 100);

    var selector = "";
    var title, sub, weekTitles;
    if (group === "basic") {
      title = "기초 30일 진도";
      sub = "십몇 + 몇을 중심으로 하루 하나씩 · 5분이면 충분해요";
      weekTitles = WEEK_TITLES_BASIC;
    } else {
      selector = '<div class="chip-row days-select">' + Object.keys(DAYS_GROUP_INFO).map(function (k) {
        return V.chip(DAYS_GROUP_INFO[k].label, "pickDaysGroup", { id: k }, group === k);
      }).join("") + "</div>";
      title = DAYS_GROUP_INFO[group].title;
      sub = DAYS_GROUP_INFO[group].sub;
      weekTitles = WEEK_TITLES_G3;
    }

    var weeksHTML = "";
    var weeks = [list.slice(0, 7), list.slice(7, 14), list.slice(14, 21), list.slice(21)];
    weeks.forEach(function (wk, wi) {
      if (!wk.length) return;
      var rows = wk.map(function (d) {
        var key = group + ":" + d.d;
        var done = !!state.checks[key];
        return '<div class="day-row' + (done ? " done" : "") + '">' +
          '<button type="button" class="day-check" data-act="toggleCheck" data-key="' + key + '" aria-pressed="' + (done ? "true" : "false") + '" aria-label="Day ' + d.d + " " + (done ? "완료 취소" : "완료 체크") + '">' + (done ? "✓" : "") + "</button>" +
          '<div class="day-main">' +
            '<div class="day-top"><span class="day-num">Day ' + d.d + '</span><span class="day-title">' + d.title + "</span></div>" +
            '<div class="day-desc">' + d.desc + "</div>" +
          "</div>" +
          '<button type="button" class="day-go" data-act="goDay" data-key="' + key + '">해 보기 ▸</button>' +
          "</div>";
      }).join("");
      weeksHTML += '<section class="week-block">' +
        '<div class="week-head"><span class="week-title">' + weekTitles[wi] + '</span><span class="week-count">Day ' + wk[0].d + "–" + wk[wk.length - 1].d + "</span></div>" +
        '<div class="week-days">' + rows + "</div>" +
        "</section>";
    });

    view.innerHTML = '<div class="panel days-panel">' +
      islandStripHTML(group === "basic" ? "basic" : "g3") +
      selector +
      '<div class="days-head">' +
        '<div class="days-title">' + title + "</div>" +
        '<div class="days-sub">' + sub + "</div>" +
        '<div class="progress-wrap">' +
          '<div class="progress-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><span style="width:' + pct + '%"></span></div>' +
          '<div class="progress-num"><b>' + checked + "</b> / " + list.length + "일 (" + pct + "%)</div>" +
        "</div>" +
      "</div>" +
      weeksHTML +
      "</div>";
  }

  function onDaysClick(e) {
    var el = e.target.closest ? e.target.closest("[data-act]") : null;
    if (!el) return;
    var act = el.dataset.act;
    if (act === "openIslandTab") {
      state.tab = "islands";
      save();
      render();
      window.scrollTo(0, 0);
      return;
    }
    if (act === "pickDaysGroup") {
      state.daysGroup = el.dataset.id;
      save();
      renderDays();
      return;
    }
    if (act === "toggleCheck") {
      var key = el.dataset.key;
      var track = key.indexOf("basic:") === 0 ? "basic" : "g3";
      var prevSteps = trackSteps(track).steps;
      if (state.checks[key]) delete state.checks[key];
      else state.checks[key] = true;
      save();
      if (state.checks[key]) {
        var unlocked = celebrateIfUnlocked(track, prevSteps);
        if (!unlocked) chimePop();
      }
      renderDays();
      return;
    }
    if (act === "goDay") {
      var group = currentDaysGroup();
      var dNum = Number(el.dataset.key.split(":")[1]);
      var list = DATA.days[group];
      var day = list.filter(function (x) { return x.d === dNum; })[0];
      if (day && day.go) runGo(day.go);
    }
  }

  function runGo(go) {
    if (!go) return;
    if (go.module) {
      var mod = LABS[go.module];
      if (!mod) return;
      if (mod.track === "basic") {
        state.track = "basic";
        state.basicLab = go.module;
        state.basicParams = go.params || null;
      } else {
        state.track = "g3";
        var goTopic = mod.topic;
        if (go.module === "g3-box") goTopic = (state.daysGroup === "g3div" ? "div" : "mul");
        state.g3Topic = goTopic;
        state.g3Modules[goTopic] = go.module;
        state.g3Params = go.params || null;
      }
      state.tab = "lab";
    } else if (go.quizBasic) {
      state.track = "basic";
      state.quiz.basicMode = go.quizBasic;
      state.tab = "quiz";
      quizRuntime.key = null;
    } else if (go.quizG3) {
      state.track = "g3";
      state.quiz.g3Topic = go.quizG3.topic;
      state.quiz.g3Diff = go.quizG3.diff;
      state.tab = "quiz";
      quizRuntime.key = null;
    }
    save();
    render();
    window.scrollTo(0, 0);
  }

  /* ───────────────────────── 내 섬 (블록 섬 컬렉션) ───────────────────────── */
  function renderIslands() {
    updateAccent();
    var view = $("view-islands");
    if (!view) return;
    var track = state.track;
    var p = islandProgress(track);
    var sel = state.islands.sel[track];
    if (sel == null || sel < 0 || sel > ISL.COUNT - 1) sel = 0;
    if (!p.list[sel].unlocked) sel = p.cur;
    var hero = p.list[sel];
    var def = hero.def;
    var cnt = hero.count;
    var isNew = sel >= ISL.OLD_COUNT;
    var filled = hero.complete ? cnt : hero.filled;
    var fresh = !!(celebrateRuntime && celebrateRuntime.islandId === def.id && celebrateRuntime.stage === filled &&
      (Date.now() - celebrateRuntime.at < 15000));

    var zonesHTML = "";
    if (isNew) {
      /* 11~20번 섬: 10단계 미션 보드 — 아무 단계나 눌러 그 수학 놀이로 바로 출발 */
      var nextStage = 0;
      for (var s = 1; s <= cnt; s++) { if (!(state.missions && state.missions[missionKey(track, def.id, s)])) { nextStage = s; break; } }
      for (var z = 1; z <= cnt; z++) {
        var mi = ISL.missionFor(track, sel, z);
        var mdone = !!(state.missions && state.missions[missionKey(track, def.id, z)]);
        var isNext = z === nextStage;
        var mcls = "isl-zone isl-mission " + (mdone ? "done" : (isNext ? "next" : "wait"));
        zonesHTML += '<button type="button" class="' + mcls + '" data-act="startMission" data-idx="' + sel + '" data-stage="' + z + '" aria-label="' + z + "단계 " + mi.label + (mdone ? " 완료" : "") + '">' +
          '<span class="isl-zone-n">' + z + "</span>" +
          '<span class="isl-mission-icon" aria-hidden="true">' + mi.icon + "</span>" +
          '<span class="isl-zone-name">' + mi.label + "</span>" +
          (mdone ? '<span class="isl-zone-tick" aria-hidden="true">✓</span>' : (isNext ? '<span class="isl-zone-now">다음!</span>' : '<span class="isl-zone-go" aria-hidden="true">▶</span>')) +
          "</button>";
      }
    } else {
      for (var i = 0; i < cnt; i++) {
        var zState = i < filled ? "done" : (i === filled && !hero.complete ? "next" : "wait");
        zonesHTML += '<div class="isl-zone ' + zState + '"><span class="isl-zone-n">' + (i + 1) + "</span>" +
          '<span class="isl-zone-name">' + def.zones[i] + "</span>" +
          (zState === "next" ? '<span class="isl-zone-now">다음!</span>' : "") + "</div>";
      }
    }

    var pct = cnt ? Math.round((filled / cnt) * 100) : 0;
    var nextInfo;
    if (hero.complete) {
      if (sel < ISL.COUNT - 1) {
        var nextDef = p.list[sel + 1].def;
        nextInfo = "🎉 " + def.name + " 완성! <b>" + nextDef.emoji + " " + nextDef.name + "</b>이 열렸어요. 카드를 눌러 구경해 보세요!";
      } else {
        nextInfo = "🎉 " + def.name + " 완성! " + ISL.COUNT + "개 섬을 모두 채웠어요!";
      }
    } else if (!hero.unlocked) {
      var prev = p.list[sel - 1];
      nextInfo = "앞 섬 " + (prev ? "<b>" + prev.def.name + "</b>을 " + prev.count + "/" + prev.count : "") + " 채우면 열려요! (지금 " + p.steps + " / " + ISL.TOTAL + " 구역)";
    } else if (isNew) {
      var nm = ISL.missionFor(track, sel, filled + 1);
      nextInfo = "다음 미션: <b>" + nm.icon + " " + nm.label + "</b> — 아래 1~10단계 중 아무 단계나 눌러 바로 시작! " + nm.unit + " " + (nm.need || 3) + "개를 모으면 그 단계가 열려요.";
    } else {
      nextInfo = "다음 구역: <b>" + def.zones[filled] + "</b> — 30일 진도 1칸을 체크하거나 퀴즈·세로셈을 처음부터 5개 맞히면 열려요!";
    }

    var cards = p.list.map(function (it) {
      var c2 = it.count;
      var f = it.complete ? c2 : it.filled;
      var stateLabel = it.complete ? "✓ 완성 " + c2 + " / " + c2 : (it.unlocked ? (f > 0 ? f + " / " + c2 + " 구역" : "아직 0 / " + c2) : "🔒 잠김");
      var cardFresh = !!(celebrateRuntime && celebrateRuntime.islandId === it.def.id && celebrateRuntime.stage === f &&
        (Date.now() - celebrateRuntime.at < 15000));
      var cls = "island-card" + (it.idx === sel ? " selected" : "") + (it.complete ? " complete" : "") + (it.unlocked ? "" : " locked");
      return '<button type="button" class="' + cls + '" data-act="pickIsland" data-idx="' + it.idx + '"' +
        (it.unlocked ? "" : " disabled") + ' aria-label="' + it.def.name + " " + stateLabel + '">' +
        '<div class="island-card-art">' + islandArtHTML(it.def.id, it.unlocked ? f : 0, { uid: "card" + track + it.idx, pop: cardFresh }) +
        (it.unlocked ? "" : '<span class="island-lock" aria-hidden="true">🔒</span>') + "</div>" +
        '<div class="island-card-name">' + it.def.emoji + " " + it.def.name + "</div>" +
        '<div class="island-card-state">' + stateLabel + "</div>" +
        "</button>";
    }).join("");

    var trackLabel = track === "basic" ? "기초 (6~7세)" : "초3";
    var doneIslands = p.list.filter(function (x) { return x.complete; }).length;

    view.innerHTML = '<div class="panel islands-panel">' +
      '<div class="islands-head">' +
        '<div class="islands-head-txt"><h2>🏝️ ' + trackLabel + " 블록 섬 컬렉션</h2>" +
          "<p>1~10번 섬은 30일 진도 1칸 · 퀴즈 정답 5개마다 1구역! 새 섬 11~20번은 10단계 미션을 골고루 풀며 한 칸씩 열려요.</p></div>" +
        '<div class="islands-scores">' +
          '<div class="islands-score"><b>' + p.steps + "</b><span>/ " + ISL.TOTAL + " 구역</span></div>" +
          '<div class="islands-score islands-score-isl"><b>' + doneIslands + "</b><span>/ " + ISL.COUNT + " 섬 완성</span></div>" +
        "</div>" +
      "</div>" +
      '<div class="island-hero">' +
        '<div class="island-hero-art">' + islandArtHTML(def.id, filled, { uid: "hero" + track + def.id, pop: fresh }) + "</div>" +
        '<div class="island-hero-info">' +
          '<div class="island-hero-title"><span class="island-hero-name">' + def.emoji + " " + def.name + "</span>" +
            '<span class="island-hero-stage">' + filled + " / " + cnt + " 구역</span></div>" +
          '<div class="island-hero-tagline">' + def.tagline + "</div>" +
          (isNew ? '<div class="isl-mission-hint">👇 단계를 누르면 그 수학 놀이가 바로 열려요!</div>' : "") +
          '<div class="isl-zones' + (isNew ? " isl-zones-mission" : "") + '">' + zonesHTML + "</div>" +
          '<div class="island-hero-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + cnt + '" aria-valuenow="' + filled + '"><span style="width:' + pct + '%"></span></div>' +
          '<div class="island-hero-next">' + nextInfo + "</div>" +
          '<div class="island-hero-meta">30일 체크 <b>' + p.days + '</b>칸 · 퀴즈 정답 <b>' + p.correct + "</b>개(보너스 ⭐" + p.bonus + ")" + (p.stamps ? " · 미션 <b>" + p.stamps + "</b>개" : "") +
            (isNew ? "" : ' <button type="button" class="btn island-go-days" data-act="islandGoDays">📅 30일 진도에서 채우기</button>') + "</div>" +
        "</div>" +
      "</div>" +
      '<div class="island-grid" role="list" aria-label="섬 ' + ISL.COUNT + '개">' + cards + "</div>" +
      '<div class="island-foot-note">기초 코스와 초3 코스의 섬 진도는 따로 쌓여요. 기록은 이 기기에 자동 저장되고 ☁️ 닉네임 + PIN 동기화에도 함께 담겨요.</div>' +
      "</div>";
  }

  function onIslandsClick(e) {
    var el = e.target.closest ? e.target.closest("[data-act]") : null;
    if (!el) return;
    var act = el.dataset.act;
    if (act === "startMission") {
      startMission(state.track, Number(el.dataset.idx), Number(el.dataset.stage));
      return;
    }
    if (act === "pickIsland") {
      var idx = Number(el.dataset.idx);
      var p = islandProgress(state.track);
      if (!p.list[idx] || !p.list[idx].unlocked) {
        var prev = p.list[idx - 1];
        toast(prev ? "아직 잠긴 섬이에요! " + prev.def.name + "을 " + prev.count + "/" + prev.count + " 채우면 열려요" : "아직 잠긴 섬이에요!");
        return;
      }
      state.islands.sel[state.track] = idx;
      save();
      renderIslands();
      chimePop();
      return;
    }
    if (act === "islandGoDays") {
      state.tab = "days";
      save();
      render();
      window.scrollTo(0, 0);
    }
  }

  /* ───────────────────────── 개념 정리 ───────────────────────── */
  function conceptCard(c) {
    return '<article class="concept-card">' +
      '<div class="concept-head"><span class="concept-icon">' + c.icon + "</span><h3>" + c.title + "</h3></div>" +
      '<p class="concept-rule">' + c.rule + "</p>" +
      '<div class="concept-visual">' + V.conceptVisual(c.id) + "</div>" +
      '<div class="concept-example">' + V.prettyFracs(c.example) + "</div>" +
      "</article>";
  }

  function renderConcepts() {
    var view = $("view-concepts");
    var html = '<div class="panel concepts-panel">';
    if (state.track === "basic") {
      html += '<div class="concepts-head"><h2>🌱 기초 개념 정리</h2><p>1분이면 충분! 그림으로 한 번에 기억해요</p></div>';
      html += '<div class="concept-grid">' + DATA.concepts.basic.map(conceptCard).join("") + "</div>";
    } else {
      html += '<div class="concepts-head"><h2>🚀 초3 개념 정리</h2><p>곱셈 · 나눗셈 · 분수의 핵심만 모았어요</p></div>';
      [["mul", "✖️ 곱셈"], ["div", "➗ 나눗셈"], ["frac", "🍕 분수"]].forEach(function (sec) {
        html += '<section class="concept-section"><h3 class="concept-section-title">' + sec[1] + "</h3>" +
          '<div class="concept-grid">' + DATA.concepts[sec[0]].map(conceptCard).join("") + "</div></section>";
      });
    }
    html += "</div>";
    view.innerHTML = html;
  }

  /* ───────────────────────── 동기화 (Firebase Realtime DB) ───────────────────────── */
  var SYNC = { state: "off", timer: null, busy: false, msg: "" };

  function dbUrl(path) { return FIREBASE_DB_URL + DB_PATH + path; }
  function pKey(nick) { return encodeURIComponent(String(nick || "").trim().toLowerCase()); }
  function profileUrl() { return dbUrl("/profiles/" + pKey(state.profile.nick) + ".json"); }
  function isOnline() { return typeof navigator === "undefined" || navigator.onLine !== false; }

  function syncStatusText() {
    if (!state.profile.nick) return "동기화가 꺼져 있어요 · 이 기기에만 저장돼요";
    if (SYNC.msg) return SYNC.msg;
    if (!isOnline() || SYNC.state === "offline") return "⚠️ 오프라인 · 이 기기에 저장하고 있어요";
    if (SYNC.state === "loading") return "☁️ 다른 기기 기록을 불러오는 중…";
    if (SYNC.state === "saving") return "☁️ 저장하는 중…";
    if (SYNC.state === "error") return "⚠️ 연결이 안 돼요 · 이 기기에 계속 저장돼요";
    if (SYNC.state === "saved") return "☁️ 동기화 켜짐 · 방금 저장했어요 (" + state.profile.nick + ")";
    return "☁️ 동기화 켜짐 · " + state.profile.nick + " (폰과 아이패드가 이어져요)";
  }

  function renderSyncUI() {
    var label = $("syncLabel"), dot = $("syncDot"), status = $("syncStatus"), pill = $("syncBtn");
    var on = !!(state.profile.nick && state.profile.pin);
    var bad = on && (SYNC.state === "error" || SYNC.state === "offline");
    if (label) label.textContent = on ? (SYNC.state === "error" ? "⚠️ " + state.profile.nick : "☁️ " + state.profile.nick) : "☁️ 동기화";
    if (dot) {
      dot.className = "sync-dot" + (on ? " on" : "") + (bad ? " warn" : "");
    }
    if (pill) pill.classList.toggle("warn", !!(on && SYNC.state === "error"));
    if (status) status.textContent = syncStatusText();
    var btnNow = $("syncNow");
    if (btnNow) btnNow.disabled = !on;
    var btnOff = $("syncOff");
    if (btnOff) btnOff.disabled = !on;
    renderSaveBadge();
  }

  function mergeRemote(remote) {
    var changed = false;
    if (remote.checks && typeof remote.checks === "object") {
      Object.keys(remote.checks).forEach(function (k) {
        if (remote.checks[k] && !state.checks[k]) { state.checks[k] = true; changed = true; }
      });
    }
    if (remote.quizStats && typeof remote.quizStats === "object") {
      Object.keys(remote.quizStats).forEach(function (k) {
        var r = remote.quizStats[k] || {};
        var l = state.quizStats[k] || {};
        var merged = {
          answered: Math.max(l.answered || 0, r.answered || 0),
          correct: Math.max(l.correct || 0, r.correct || 0),
          stars: Math.max(l.stars || 0, r.stars || 0),
          bestStreak: Math.max(l.bestStreak || 0, r.bestStreak || 0),
          streak: l.streak || 0
        };
        if (merged.answered !== (l.answered || 0) || merged.correct !== (l.correct || 0) || merged.stars !== (l.stars || 0) || merged.bestStreak !== (l.bestStreak || 0)) {
          state.quizStats[k] = merged;
          changed = true;
        }
      });
    }
    /* 오답 노트 · 최고 콤보 · 내가 만든 문제도 기기끼리 합쳐요 (기존 기록은 그대로 둠) */
    if (Array.isArray(remote.wrongBank) && remote.wrongBank.length) {
      if (!Array.isArray(state.wrongBank)) state.wrongBank = [];
      var haveW = {};
      state.wrongBank.forEach(function (w) { if (w) haveW[w.id] = true; });
      remote.wrongBank.forEach(function (w) {
        if (!w || typeof w !== "object" || (w.kind !== "mul" && w.kind !== "div")) return;
        if (typeof w.id !== "string") w.id = vertProblemId(w);
        if (haveW[w.id]) return;
        state.wrongBank.push(w);
        haveW[w.id] = true;
        changed = true;
      });
      if (state.wrongBank.length > 60) state.wrongBank = state.wrongBank.slice(0, 60);
    }
    if (remote.comboBest && typeof remote.comboBest === "object") {
      if (!state.comboBest) state.comboBest = { easy: 0, normal: 0, hard: 0 };
      ["easy", "normal", "hard"].forEach(function (d) {
        var rv = Number(remote.comboBest[d]) || 0;
        if (rv > (state.comboBest[d] || 0)) { state.comboBest[d] = rv; changed = true; }
      });
    }
    if (Array.isArray(remote.myProblems) && remote.myProblems.length) {
      if (!Array.isArray(state.myProblems)) state.myProblems = [];
      var haveP = {};
      state.myProblems.forEach(function (w) { if (w) haveP[w.id] = true; });
      remote.myProblems.forEach(function (w) {
        if (!w || typeof w !== "object" || (w.kind !== "mul" && w.kind !== "div")) return;
        if (typeof w.id !== "string") w.id = vertProblemId(w);
        if (haveP[w.id]) return;
        state.myProblems.push(w);
        haveP[w.id] = true;
        changed = true;
      });
      if (state.myProblems.length > 12) state.myProblems = state.myProblems.slice(0, 12);
    }
    /* 새 섬 10단계 미션 완성 표시도 기기끼리 합쳐요 (기존 기록은 그대로) */
    if (remote.missions && typeof remote.missions === "object") {
      if (!state.missions) state.missions = {};
      Object.keys(remote.missions).forEach(function (k) {
        if (remote.missions[k] && !state.missions[k]) { state.missions[k] = remote.missions[k]; changed = true; }
      });
    }
    return changed;
  }

  function syncNow(manual, doneCb) {
    if (!state.profile.nick || !state.profile.pin) {
      if (manual) toast("먼저 닉네임과 4자리 PIN을 정해 주세요");
      if (doneCb) doneCb(false);
      return;
    }
    if (!isOnline()) {
      SYNC.state = "offline";
      SYNC.msg = "";
      renderSyncUI();
      if (manual) toast("지금은 오프라인이에요. 이 기기에 계속 저장돼요");
      if (doneCb) doneCb(false);
      return;
    }
    SYNC.state = "loading";
    SYNC.msg = "";
    renderSyncUI();
    var url = profileUrl();
    fetch(url, { cache: "no-store", credentials: "omit" })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (remote) {
        if (remote && remote.pin && String(remote.pin) !== String(state.profile.pin)) {
          var err = new Error("PIN_MISMATCH");
          throw err;
        }
        var changed = remote ? mergeRemote(remote) : false;
        saveLocalOnly();
        SYNC.state = "saving";
        renderSyncUI();
        return fetch(url, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "omit",
          body: JSON.stringify({
            nick: state.profile.nick,
            pin: state.profile.pin,
            updatedAt: Date.now(),
            checks: state.checks,
            quizStats: state.quizStats,
            wrongBank: state.wrongBank || [],
            comboBest: state.comboBest || {},
            myProblems: state.myProblems || [],
            islands: { basic: trackSteps("basic"), g3: trackSteps("g3") },
            missions: state.missions || {}
          })
        }).then(function (res2) {
          if (!res2.ok) throw new Error("HTTP " + res2.status);
          return res2.json().then(function () { return changed; });
        });
      })
      .then(function (changed) {
        SYNC.state = "saved";
        SYNC.msg = "";
        renderSyncUI();
        if (changed && state.tab === "days") renderDays();
        if (changed && state.tab === "islands") renderIslands();
        if (changed && state.tab === "quiz") renderQuiz();
        if (manual) toast("☁️ 동기화 완료!");
        if (doneCb) doneCb(true);
      })
      .catch(function (err) {
        var isPin = err && err.message === "PIN_MISMATCH";
        SYNC.state = "error";
        SYNC.msg = isPin ? "PIN이 맞지 않아요. 다른 PIN이거나 다른 닉네임을 써 주세요." : "";
        renderSyncUI();
        if (manual) toast(isPin ? "PIN이 맞지 않아요" : "지금은 연결이 안 돼요. 이 기기에만 저장할게요");
        if (doneCb) doneCb(false);
        // 다른 기기 기록을 덮어쓰지 않도록 PIN 불일치時는 아무것도 보내지 않았음
      });
  }

  function scheduleSyncPush() {
    if (!state.profile.nick || !state.profile.pin) return;
    clearTimeout(SYNC.timer);
    SYNC.timer = setTimeout(function () { syncNow(false); }, 1500);
  }

  function openSyncModal() {
    var modal = $("syncModal");
    if (!modal) return;
    $("syncNick").value = state.profile.nick || "";
    $("syncPin").value = state.profile.pin || "";
    SYNC.msg = "";
    renderSyncUI();
    modal.hidden = false;
    setTimeout(function () { $("syncNick").focus(); }, 50);
  }

  function closeSyncModal() {
    var modal = $("syncModal");
    if (modal) modal.hidden = true;
  }

  function startSyncFromModal() {
    var nick = ($("syncNick").value || "").trim();
    var pin = ($("syncPin").value || "").trim();
    if (nick.length < 2 || nick.length > 12) {
      SYNC.state = "error";
      SYNC.msg = "닉네임은 2~12글자로 정해 주세요";
      renderSyncUI();
      return;
    }
    if (!/^\d{4}$/.test(pin)) {
      SYNC.state = "error";
      SYNC.msg = "PIN은 숫자 4자리로 정해 주세요";
      renderSyncUI();
      return;
    }
    state.profile.nick = nick;
    state.profile.pin = pin;
    SYNC.state = "loading";
    SYNC.msg = "";
    saveLocalOnly();
    renderSyncUI();
    syncNow(false, function (ok) {
      if (ok) {
        SYNC.msg = "☁️ 연결됐어요! 이제 폰과 아이패드가 같은 기록을 써요.";
        renderSyncUI();
        setTimeout(closeSyncModal, 900);
      }
    });
  }

  function stopSync() {
    state.profile.nick = "";
    state.profile.pin = "";
    SYNC.state = "off";
    SYNC.msg = "";
    saveLocalOnly();
    renderSyncUI();
    closeSyncModal();
    toast("이 기기에만 저장해요");
  }

  /* ───────────────────────── 화면 전환 ───────────────────────── */
  var TABS = ["lab", "quiz", "days", "islands", "concepts"];

  function render() {
    var app = $("app");
    if (app) updateAccent();
    qsa(".track-btn").forEach(function (b) {
      var on = b.dataset.track === state.track;
      b.classList.toggle("active", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
    });
    qsa(".tab-btn").forEach(function (b) {
      var on = b.dataset.tab === state.tab;
      b.classList.toggle("active", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
    });
    TABS.forEach(function (t) {
      var v = $("view-" + t);
      if (v) v.hidden = state.tab !== t;
    });
    if (state.tab === "lab") renderLab();
    else if (state.tab === "quiz") renderQuiz();
    else if (state.tab === "days") renderDays();
    else if (state.tab === "islands") renderIslands();
    else if (state.tab === "concepts") renderConcepts();
    renderSyncUI();
    renderSoundUI();
  }

  /* ───────────────────────── 시작 ───────────────────────── */
  function init() {
    testStorage();
    loadState();
    // 예전 버전에서 저장한 기록에 새 항목(오답 노트 등)을 더해 한 번 다시 저장 (기존 기록은 그대로)
    if (SAVE.ok) saveLocalOnly();

    $("trackSwitch").addEventListener("click", function (e) {
      var btn = e.target.closest ? e.target.closest(".track-btn") : null;
      if (!btn) return;
      if (btn.dataset.track === state.track) return;
      state.track = btn.dataset.track;
      save();
      render();
      window.scrollTo(0, 0);
    });

    $("tabbar").addEventListener("click", function (e) {
      var btn = e.target.closest ? e.target.closest(".tab-btn") : null;
      if (!btn) return;
      state.tab = btn.dataset.tab;
      save();
      render();
      window.scrollTo(0, 0);
    });

    $("view-lab").addEventListener("click", onLabClick);
    $("view-quiz").addEventListener("click", onQuizClick);
    $("view-days").addEventListener("click", onDaysClick);
    $("view-islands").addEventListener("click", onIslandsClick);

    var soundBtn = $("soundBtn");
    if (soundBtn) soundBtn.addEventListener("click", function () {
      state.sound = !state.sound;
      saveLocalOnly();
      renderSoundUI();
      if (state.sound) chimePop();
    });

    $("syncBtn").addEventListener("click", openSyncModal);
    $("syncClose").addEventListener("click", closeSyncModal);
    $("syncStart").addEventListener("click", startSyncFromModal);
    $("syncNow").addEventListener("click", function () { syncNow(true); });
    $("syncOff").addEventListener("click", stopSync);
    $("syncModal").addEventListener("click", function (e) {
      if (e.target === $("syncModal")) closeSyncModal();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeSyncModal();
    });
    ["syncNick", "syncPin"].forEach(function (id) {
      var inp = $(id);
      if (inp) inp.addEventListener("keydown", function (e) {
        if (e.key === "Enter") startSyncFromModal();
      });
    });
    window.addEventListener("online", function () {
      if (state.profile.nick) syncNow(false);
      else renderSyncUI();
    });
    window.addEventListener("offline", function () {
      SYNC.state = "offline";
      renderSyncUI();
    });

    render();
    renderSaveBadge();

    // 사파리가 저장 공간을 함부로 지우지 않도록 영구 저장을 요청 (지원하는 브라우저만)
    try {
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
    } catch (e) { /* 무시 */ }

    // 서비스워커 등록 (오프라인 PWA)
    if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
      window.addEventListener("load", function () {
        navigator.serviceWorker.register("./sw.js").catch(function () { /* 등록 실패해도 앱은 동작 */ });
      });
    }

    // 켜질 때 클라우드 기록 한 번 당겨오기
    if (state.profile.nick && state.profile.pin) {
      setTimeout(function () { syncNow(false); }, 600);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
