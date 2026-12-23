/* ===== 그림 수학 실험실 · 커리큘럼 데이터 =====
 * 30일 진도 체크리스트와 개념 정리 카드 데이터.
 * 개인 정보 없음. 모든 시각 자료는 코드로 그립니다.
 */
(function () {
  "use strict";

  /* ───────────────────────── 기초 (6~7세) 30일 ─────────────────────────
   * 십몇 + 몇 중심으로 주차별 정리.
   * 1주차: 십몇 + 몇 워밍업 (받아올림 없음)
   * 2주차: 십몇 + 몇 실전 스피드 & 문장제
   * 3주차: 20 넘는 십몇 + 몇 (받아올림 입문) & 십몇 - 몇 연결
   * 4주차: 십몇 - 몇 + 십몇 ± 몇 섞기 + 묶어 세기 맛보기
   */
  var basicDays = [
    /* 1주차 */
    { d: 1, title: "10 + 낱개 확인", desc: "13은 10과 3! 10은 그대로 두고 낱개를 봐요", go: { module: "b-teen", params: { a: 13, b: 2, carry: false } } },
    { d: 2, title: "11 + 2, 12 + 3", desc: "십몇에 몇을 더할 때는 낱개끼리 먼저", go: { module: "b-teen", params: { a: 11, b: 2, carry: false } } },
    { d: 3, title: "13 + 4", desc: "10은 그대로! 3 + 4 = 7을 먼저 계산해요", go: { module: "b-teen", params: { a: 13, b: 4, carry: false } } },
    { d: 4, title: "14 + 3, 15 + 4", desc: "십몇 + 몇 연습", go: { module: "b-teen", params: { a: 14, b: 3, carry: false } } },
    { d: 5, title: "12 + 6, 13 + 5", desc: "합이 20 이하가 되도록 낱개를 모아요", go: { module: "b-teen", params: { a: 12, b: 6, carry: false } } },
    { d: 6, title: "14 + 5, 16 + 3", desc: "낱개가 10을 넘지 않게 차근차근", go: { module: "b-teen", params: { a: 14, b: 5, carry: false } } },
    { d: 7, title: "1주차 총정리", desc: "11+5, 13+6, 15+3, 12+4 섞어 풀기", go: { quizBasic: "teenAdd" } },

    /* 2주차 */
    { d: 8, title: "10은 그대로, 낱개끼리 더하기", desc: "13 + 4 = 10 + (3 + 4) = 17", go: { module: "b-teen", params: { a: 13, b: 4, carry: false } } },
    { d: 9, title: "어떤 수 □ 찾기 (더하기)", desc: "6 + □ = 11 → 11 − 6 = 5로 거꾸로!", go: { module: "b-box", params: { kind: "addR", a: 6, total: 11 } } },
    { d: 10, title: "그림 없이 머릿속으로 쪼개기", desc: "16 + 3 → 10 + 9 = 19", go: { module: "b-teen", params: { a: 16, b: 3, carry: false } } },
    { d: 11, title: "십몇 + 몇 스피드", desc: "막힘없이 5문제 도전!", go: { quizBasic: "teenAdd" } },
    { d: 12, title: "문장제 ①", desc: "사탕 13개에 4개를 더 받으면?", go: { module: "b-teen", params: { a: 13, b: 4, carry: false } } },
    { d: 13, title: "문장제 ②", desc: "연필 12자루에 6자루를 더하면?", go: { module: "b-teen", params: { a: 12, b: 6, carry: false } } },
    { d: 14, title: "2주차 총정리", desc: "합이 20 이하인 십몇 + 몇 10문제", go: { quizBasic: "teenAdd" } },

    /* 3주차 */
    { d: 15, title: "20 만들기", desc: "17 + 5 = 17 + 3 + 2 = 22", go: { module: "b-teen", params: { a: 17, b: 5, carry: true } } },
    { d: 16, title: "18 + 3, 19 + 4", desc: "20을 먼저 만들고 남은 수 더하기", go: { module: "b-teen", params: { a: 18, b: 3, carry: true } } },
    { d: 17, title: "16 + 6, 15 + 7", desc: "받아올림 연습", go: { module: "b-teen", params: { a: 16, b: 6, carry: true } } },
    { d: 18, title: "받아올림 십몇 + 몇", desc: "14+8, 13+9도 해 봐요", go: { module: "b-teen", params: { a: 14, b: 8, carry: true } } },
    { d: 19, title: "십몇 - 몇 ①", desc: "받아올림 없이: 15 - 3 = 12", go: { module: "b-sub", params: { total: 15, take: 3 } } },
    { d: 20, title: "십몇 - 몇 ②", desc: "10에서 빼기: 15 - 7 = 8", go: { module: "b-sub", params: { total: 15, take: 7 } } },
    { d: 21, title: "3주차 총정리", desc: "20 넘기기 + 십몇 - 몇", go: { quizBasic: "carryAdd" } },

    /* 4주차 */
    { d: 22, title: "십몇 - 몇 집중", desc: "16 - 4, 18 - 6", go: { module: "b-sub", params: { total: 16, take: 4 } } },
    { d: 23, title: "어떤 수 □ 찾기 (빼기)", desc: "14 − □ = 9 → 14 − 9 = 5!", go: { module: "b-box", params: { kind: "subR", total: 14, b: 9 } } },
    { d: 24, title: "어떤 수 □ 퀴즈", desc: "□ 자리에 들어갈 수를 찾아요", go: { quizBasic: "box" } },
    { d: 25, title: "십몇 ± 몇 섞어 풀기 ②", desc: "섞어서 10문제 도전", go: { quizBasic: "mix" } },
    { d: 26, title: "문장제 (뺄셈)", desc: "사탕 17개 중 5개를 먹으면?", go: { module: "b-sub", params: { total: 17, take: 5 } } },
    { d: 27, title: "문장제 (섞어서)", desc: "더하기와 빼기 문장제", go: { quizBasic: "mix" } },
    { d: 28, title: "2개씩 묶어 세기", desc: "2씩 몇 묶음이면 모두 몇 개?", go: { module: "b-group", params: { size: 2, count: 4 } } },
    { d: 29, title: "5개씩 묶어 세기", desc: "5씩 묶어 세기", go: { module: "b-group", params: { size: 5, count: 3 } } },
    { d: 30, title: "30일 졸업! 십몇 ± 몇 종합", desc: "그동안 배운 것 모두 섞어 풀기", go: { quizBasic: "mix" } }
  ];

  /* ───────────────────────── 초3 곱셈 30일 ───────────────────────── */
  var mulDays = [
    /* 1주차 */
    { d: 1, title: "같은 수 더하기", desc: "2 + 2 + 2는 2씩 3묶음", go: { module: "g3-mul-group", params: { diff: "ones", a: 2, b: 3 } } },
    { d: 2, title: "몇씩 몇 묶음 세기", desc: "3씩 4묶음은 모두 몇 개?", go: { module: "g3-mul-group", params: { diff: "ones", a: 3, b: 4 } } },
    { d: 3, title: "곱셈식으로 쓰기", desc: "4 + 4는 4 × 2", go: { module: "g3-mul-group", params: { diff: "ones", a: 4, b: 2 } } },
    { d: 4, title: "2단·5단 곱하기", desc: "5씩 3묶음", go: { module: "g3-mul-group", params: { diff: "ones", a: 5, b: 3 } } },
    { d: 5, title: "3단·4단 곱하기", desc: "3씩 4묶음", go: { module: "g3-mul-group", params: { diff: "ones", a: 3, b: 4 } } },
    { d: 6, title: "몇십 × 몇", desc: "20 × 3은 10 모형 2개 × 3", go: { module: "g3-mul-group", params: { diff: "tens", a: 20, b: 3 } } },
    { d: 7, title: "1주차 체크", desc: "40 × 2로 확인해요", go: { module: "g3-mul-group", params: { diff: "tens", a: 40, b: 2 } } },

    /* 2주차 */
    { d: 8, title: "몇십몇 × 몇 (1)", desc: "24 × 3: 십은 십끼리, 일은 일끼리", go: { module: "g3-mul-group", params: { diff: "tens", a: 24, b: 3 } } },
    { d: 9, title: "몇십몇 × 몇 (2)", desc: "32 × 2 연습", go: { module: "g3-mul-group", params: { diff: "tens", a: 32, b: 2 } } },
    { d: 10, title: "십 모형과 일 모형 나눠 곱하기", desc: "23 × 3 = 60 + 9", go: { module: "g3-mul-group", params: { diff: "tens", a: 23, b: 3 } } },
    { d: 11, title: "어떤 수 □ 찾기 (곱셈)", desc: "5 × □ = 35 → 35 ÷ 5 = 7!", go: { module: "g3-box", params: { kind: "mulR", per: 5, total: 35 } } },
    { d: 12, title: "올림 없는 (두 자리) × (한 자리)", desc: "31 × 3", go: { module: "g3-mul-vert", params: { type: "2x1", a: 31, b: 3 } } },
    { d: 13, title: "올림 있는 (두 자리) × (한 자리)", desc: "47 × 2", go: { module: "g3-mul-vert", params: { type: "2x1", a: 47, b: 2 } } },
    { d: 14, title: "2주차 체크", desc: "28 × 3 확인", go: { module: "g3-mul-group", params: { diff: "tens", a: 28, b: 3 } } },

    /* 3주차 */
    { d: 15, title: "세 자리 × 한 자리 (1)", desc: "124 × 3: 백·십·일 모형으로", go: { module: "g3-mul-vert", params: { type: "3x1", a: 124, b: 3 } } },
    { d: 16, title: "세 자리 × 한 자리 (2)", desc: "213 × 3", go: { module: "g3-mul-vert", params: { type: "3x1", a: 213, b: 3 } } },
    { d: 17, title: "백·십·일 모형으로 곱하기", desc: "132 × 4", go: { module: "g3-mul-group", params: { diff: "hundreds", a: 132, b: 4 } } },
    { d: 18, title: "(두 자리) × (두 자리) 넓이로 나누기", desc: "13 × 12를 네 칸으로", go: { module: "g3-mul-area", params: { a: 13, b: 12 } } },
    { d: 19, title: "넓이 모델 4칸 채우기", desc: "14 × 12", go: { module: "g3-mul-area", params: { a: 14, b: 12 } } },
    { d: 20, title: "(두 자리) × (두 자리) 세로셈", desc: "13 × 21", go: { module: "g3-mul-vert", params: { type: "2x2", a: 13, b: 21 } } },
    { d: 21, title: "3주차 체크", desc: "21 × 13 확인", go: { module: "g3-mul-area", params: { a: 21, b: 13 } } },

    /* 4주차 */
    { d: 22, title: "(두 자리) × (두 자리) 연습", desc: "15 × 11", go: { module: "g3-mul-vert", params: { type: "2x2", a: 15, b: 11 } } },
    { d: 23, title: "십의 자리 × 십의 자리", desc: "23 × 12", go: { module: "g3-mul-area", params: { a: 23, b: 12 } } },
    { d: 24, title: "문장제 곱셈 (1)", desc: "24 × 4 문제 풀기", go: { quizG3: { topic: "mul", diff: "easy" } } },
    { d: 25, title: "어떤 수 □ 찾기 ②", desc: "□ × 7 = 42 → 42 ÷ 7 = 6!", go: { module: "g3-box", params: { kind: "mulL", per: 7, total: 42 } } },
    { d: 26, title: "세 자리 × 한 자리 도전", desc: "243 × 2", go: { module: "g3-mul-vert", params: { type: "3x1", a: 243, b: 2 } } },
    { d: 27, title: "(두 자리) × (두 자리) 도전", desc: "24 × 13", go: { module: "g3-mul-vert", params: { type: "2x2", a: 24, b: 13 } } },
    { d: 28, title: "곱셈 퀴즈 스피드", desc: "보통 난이도 5문제", go: { quizG3: { topic: "mul", diff: "normal" } } },
    { d: 29, title: "틀린 문제 다시 풀기", desc: "도전 난이도에 도전!", go: { quizG3: { topic: "mul", diff: "hard" } } },
    { d: 30, title: "곱셈 30일 졸업", desc: "종합 퀴즈", go: { quizG3: { topic: "mul", diff: "hard" } } }
  ];

  /* ───────────────────────── 초3 나눗셈 30일 ───────────────────────── */
  var divDays = [
    /* 1주차 */
    { d: 1, title: "똑같이 나누기", desc: "12를 3상자에 똑같이", go: { module: "g3-div-share", params: { n: 12, k: 3 } } },
    { d: 2, title: "등분제 연습", desc: "24 ÷ 4", go: { module: "g3-div-share", params: { n: 24, k: 4 } } },
    { d: 3, title: "포함제 (덜어 내기)", desc: "24에서 4를 몇 번 뺄까?", go: { module: "g3-div-take", params: { n: 24, g: 4 } } },
    { d: 4, title: "어떤 수 □ 찾기 (나눗셈)", desc: "36 ÷ □ = 6 → 36 ÷ 6 = 6!", go: { module: "g3-box", params: { kind: "divR", per: 6, total: 36 } } },
    { d: 5, title: "나눗셈식 쓰기", desc: "48 ÷ 3", go: { module: "g3-div-share", params: { n: 48, k: 3 } } },
    { d: 6, title: "몇십 ÷ 몇", desc: "60 ÷ 3", go: { module: "g3-div-share", params: { n: 60, k: 3 } } },
    { d: 7, title: "1주차 체크", desc: "40 ÷ 2", go: { module: "g3-div-share", params: { n: 40, k: 2 } } },

    /* 2주차 */
    { d: 8, title: "십을 낱개로 바꾸기", desc: "48 ÷ 3에서 남은 십 1개는 낱개 10개!", go: { module: "g3-div-share", params: { n: 48, k: 3 } } },
    { d: 9, title: "(두 자리) ÷ (한 자리) ①", desc: "52 ÷ 4", go: { module: "g3-div-vert", params: { type: "exact", n: 52, d: 4 } } },
    { d: 10, title: "(두 자리) ÷ (한 자리) ②", desc: "72 ÷ 4", go: { module: "g3-div-vert", params: { type: "exact", n: 72, d: 4 } } },
    { d: 11, title: "등분제로 확인하기", desc: "84 ÷ 3", go: { module: "g3-div-share", params: { n: 84, k: 3 } } },
    { d: 12, title: "덜어 내기로 확인", desc: "36에서 6을 몇 번 뺄까?", go: { module: "g3-div-take", params: { n: 36, g: 6 } } },
    { d: 13, title: "(두 자리) ÷ (한 자리) 연습", desc: "96 ÷ 4", go: { module: "g3-div-vert", params: { type: "exact", n: 96, d: 4 } } },
    { d: 14, title: "2주차 체크", desc: "68 ÷ 4", go: { module: "g3-div-vert", params: { type: "exact", n: 68, d: 4 } } },

    /* 3주차 */
    { d: 15, title: "세 자리 ÷ 한 자리 (1)", desc: "369 ÷ 3", go: { module: "g3-div-vert", params: { type: "three", n: 369, d: 3 } } },
    { d: 16, title: "세 자리 ÷ 한 자리 (2)", desc: "248 ÷ 2", go: { module: "g3-div-vert", params: { type: "three", n: 248, d: 2 } } },
    { d: 17, title: "백을 십으로 바꾸기", desc: "147 ÷ 3", go: { module: "g3-div-share", params: { n: 147, k: 3 } } },
    { d: 18, title: "(세 자리) ÷ (한 자리) 연습", desc: "336 ÷ 4", go: { module: "g3-div-vert", params: { type: "three", n: 336, d: 4 } } },
    { d: 19, title: "덜어 내기로 크기 비교", desc: "48에서 6을 몇 번 뺄까?", go: { module: "g3-div-take", params: { n: 48, g: 6 } } },
    { d: 20, title: "몫이 한 자리인 나눗셈", desc: "54 ÷ 6", go: { module: "g3-div-take", params: { n: 54, g: 6 } } },
    { d: 21, title: "3주차 체크", desc: "525 ÷ 5 (중간에 몫 0!) · 세로셈으로", go: { module: "g3-div-vert", params: { type: "zero", n: 525, d: 5 } } },

    /* 4주차 */
    { d: 22, title: "문장제 나눗셈 (등분제)", desc: "72 ÷ 3 문제", go: { quizG3: { topic: "div", diff: "easy" } } },
    { d: 23, title: "문장제 나눗셈 (포함제)", desc: "60 ÷ 5 문제", go: { module: "g3-div-take", params: { n: 60, g: 5 } } },
    { d: 24, title: "어떤 수 □ 찾기 ②", desc: "□ ÷ 4 = 8 → 8 × 4 = 32!", go: { module: "g3-box", params: { kind: "divL", per: 8, plates: 4 } } },
    { d: 25, title: "몫이 두 자리인 나눗셈", desc: "90 ÷ 5", go: { module: "g3-div-vert", params: { type: "exact", n: 90, d: 5 } } },
    { d: 26, title: "나눗셈 스피드", desc: "보통 난이도 5문제", go: { quizG3: { topic: "div", diff: "normal" } } },
    { d: 27, title: "덜어 내기 연습", desc: "42에서 7을 몇 번 뺄까?", go: { module: "g3-div-take", params: { n: 42, g: 7 } } },
    { d: 28, title: "세 자리 ÷ 한 자리 도전", desc: "738 ÷ 3", go: { module: "g3-div-vert", params: { type: "three", n: 738, d: 3 } } },
    { d: 29, title: "틀린 문제 다시 풀기", desc: "도전 난이도에 도전!", go: { quizG3: { topic: "div", diff: "hard" } } },
    { d: 30, title: "나눗셈 30일 졸업", desc: "종합 퀴즈", go: { quizG3: { topic: "div", diff: "hard" } } }
  ];

  /* ───────────────────────── 초3 분수 30일 ───────────────────────── */
  var fracDays = [
    /* 1주차 */
    { d: 1, title: "분수란? 전체를 똑같이 나누기", desc: "전체의 1/3이 2개라면 전체는?", go: { module: "g3-frac-part", params: { num: 1, den: 3, part: 2 } } },
    { d: 2, title: "진분수와 가분수", desc: "가분수 7/4를 대분수로", go: { module: "g3-frac-mixed", params: { mode: "imp", num: 7, den: 4 } } },
    { d: 3, title: "가분수 → 대분수", desc: "9/4를 대분수로 바꾸기", go: { module: "g3-frac-mixed", params: { mode: "imp", num: 9, den: 4 } } },
    { d: 4, title: "대분수 → 가분수", desc: "1과 2/3을 가분수로", go: { module: "g3-frac-mixed", params: { mode: "mix", whole: 1, fn: 2, den: 3 } } },
    { d: 5, title: "분수의 크기 비교", desc: "분수 퀴즈로 확인해요", go: { quizG3: { topic: "frac", diff: "easy" } } },
    { d: 6, title: "전체의 일부 구하기", desc: "전체의 2/3가 4개라면 전체는?", go: { module: "g3-frac-part", params: { num: 2, den: 3, part: 4 } } },
    { d: 7, title: "1주차 체크", desc: "전체의 3/4이 6개라면?", go: { module: "g3-frac-part", params: { num: 3, den: 4, part: 6 } } },

    /* 2주차 */
    { d: 8, title: "전체의 2/3가 4라면 전체는?", desc: "1칸을 먼저 찾아요", go: { module: "g3-frac-part", params: { num: 2, den: 3, part: 4 } } },
    { d: 9, title: "전체의 1/4이 3이라면", desc: "1칸 = 3, 전체 = 3 × 4", go: { module: "g3-frac-part", params: { num: 1, den: 4, part: 3 } } },
    { d: 10, title: "전체의 3/5가 9라면", desc: "1칸 = 9 ÷ 3", go: { module: "g3-frac-part", params: { num: 3, den: 5, part: 9 } } },
    { d: 11, title: "1칸의 크기 찾기", desc: "전체의 2/5가 4개", go: { module: "g3-frac-part", params: { num: 2, den: 5, part: 4 } } },
    { d: 12, title: "가분수와 대분수 변환 연습", desc: "11/5를 대분수로", go: { module: "g3-frac-mixed", params: { mode: "imp", num: 11, den: 5 } } },
    { d: 13, title: "대분수를 가분수로", desc: "2와 1/4를 가분수로", go: { module: "g3-frac-mixed", params: { mode: "mix", whole: 2, fn: 1, den: 4 } } },
    { d: 14, title: "2주차 체크", desc: "전체의 3/4이 9개라면?", go: { module: "g3-frac-part", params: { num: 3, den: 4, part: 9 } } },

    /* 3주차 */
    { d: 15, title: "같은 분모 덧셈", desc: "1/5 + 2/5", go: { module: "g3-frac-add", params: { a: 1, b: 5, c: 2, d: 5 } } },
    { d: 16, title: "통분이란?", desc: "1/2 + 1/3을 통분해요", go: { module: "g3-frac-add", params: { a: 1, b: 2, c: 1, d: 3 } } },
    { d: 17, title: "분모가 다른 분수 덧셈 (1)", desc: "1/3 + 1/4", go: { module: "g3-frac-add", params: { a: 1, b: 3, c: 1, d: 4 } } },
    { d: 18, title: "분모가 다른 분수 덧셈 (2)", desc: "1/2 + 2/5", go: { module: "g3-frac-add", params: { a: 1, b: 2, c: 2, d: 5 } } },
    { d: 19, title: "통분하여 크기 비교", desc: "분수 퀴즈 보통 난이도", go: { quizG3: { topic: "frac", diff: "normal" } } },
    { d: 20, title: "통분 덧셈 연습", desc: "2/3 + 1/6", go: { module: "g3-frac-add", params: { a: 2, b: 3, c: 1, d: 6 } } },
    { d: 21, title: "3주차 체크", desc: "1/4 + 1/6", go: { module: "g3-frac-add", params: { a: 1, b: 4, c: 1, d: 6 } } },

    /* 4주차 */
    { d: 22, title: "분수 × 분수 넓이 모델", desc: "2/3 × 4/5", go: { module: "g3-frac-mult", params: { a: 2, b: 3, c: 4, d: 5 } } },
    { d: 23, title: "분수 × 분수 연습", desc: "1/2 × 1/3", go: { module: "g3-frac-mult", params: { a: 1, b: 2, c: 1, d: 3 } } },
    { d: 24, title: "분수 × 분수 겹치는 칸", desc: "2/3 × 3/4", go: { module: "g3-frac-mult", params: { a: 2, b: 3, c: 3, d: 4 } } },
    { d: 25, title: "분수의 곱셈 정리", desc: "3/4 × 1/2", go: { module: "g3-frac-mult", params: { a: 3, b: 4, c: 1, d: 2 } } },
    { d: 26, title: "몇 번 뺄 수 있을까?", desc: "4 ÷ 2/3", go: { module: "g3-frac-div", params: { w: 4, a: 2, b: 3 } } },
    { d: 27, title: "분수 나눗셈 (1/4씩)", desc: "5 ÷ 1/4", go: { module: "g3-frac-div", params: { w: 5, a: 1, b: 4 } } },
    { d: 28, title: "분수 나눗셈 연습", desc: "6 ÷ 3/4", go: { module: "g3-frac-div", params: { w: 6, a: 3, b: 4 } } },
    { d: 29, title: "분수 종합 퀴즈", desc: "도전 난이도", go: { quizG3: { topic: "frac", diff: "hard" } } },
    { d: 30, title: "분수 30일 졸업", desc: "종합 퀴즈", go: { quizG3: { topic: "frac", diff: "hard" } } }
  ];

  /* ───────────────────────── 개념 정리 카드 ───────────────────────── */
  var basicConcepts = [
    { id: "teen-add", icon: "➕", title: "십몇 + 몇", rule: "10은 그대로 두고, 낱개끼리 먼저 더해요!", example: "13 + 4 → 10 + (3 + 4) = 10 + 7 = 17" },
    { id: "carry", icon: "🔟", title: "20 넘기기", rule: "20을 먼저 만들고, 남은 수를 더해요!", example: "17 + 5 → 17 + 3 + 2 = 20 + 2 = 22" },
    { id: "ten-friends", icon: "🤝", title: "10 친구 짝꿍", rule: "합이 10이 되는 두 수는 짝꿍!", example: "1·9  2·8  3·7  4·6  5·5" },
    { id: "make-ten", icon: "🔟", title: "모으기와 덧셈", rule: "10칸을 가득 채우면 10! 남은 수를 더해요", example: "7 + 5 → 7 + 3 = 10, 10 + 2 = 12" },
    { id: "sub", icon: "➖", title: "가르기와 뺄셈", rule: "하나씩 지우고 남은 수를 세요", example: "8 - 3 = 5" },
    { id: "teen-sub", icon: "🧮", title: "십몇 - 몇", rule: "10에서 먼저 빼면 쉬워요!", example: "15 - 7 → 15 - 5 = 10, 10 - 2 = 8" },
    { id: "grouping", icon: "🧺", title: "묶어 세기", rule: "몇씩 묶음이 몇 개면 모두 몇 개!", example: "2씩 4묶음 = 2 + 2 + 2 + 2 = 8 → 2 × 4 = 8" },
    { id: "box-add", icon: "🔁", title: "거꾸로 생각하기: 덧셈 ↔ 뺄셈", rule: "□ 자리를 찾을 때는 반대 계산으로! 더했으면 빼고, 뺐으면 더해요.", example: "6 + □ = 11 → 11 − 6 = 5 · 14 − □ = 9 → 14 − 9 = 5 · □ − 4 = 8 → 8 + 4 = 12" }
  ];

  var g3Concepts = [
    /* 곱셈 */
    { section: "mul", id: "mul-meaning", icon: "✖️", title: "곱셈의 뜻", rule: "같은 수를 여러 번 더한 것을 짧게 쓰는 방법", example: "3 + 3 + 3 + 3 = 3 × 4 = 12" },
    { section: "mul", id: "mul-2x1", icon: "🧱", title: "두 자리 × 한 자리", rule: "십의 자리와 일의 자리를 나눠서 각각 곱해요", example: "24 × 3 = (20 × 3) + (4 × 3) = 60 + 12 = 72" },
    { section: "mul", id: "mul-3x1", icon: "💯", title: "세 자리 × 한 자리", rule: "백·십·일 모형을 자리별로 곱해요", example: "124 × 3 = 300 + 60 + 12 = 372" },
    { section: "mul", id: "mul-area", icon: "⬛", title: "넓이 그림으로 (두 자리) × (두 자리)", rule: "네 칸으로 나눠 곱하고 모두 더해요", example: "13 × 12 = 100 + 30 + 20 + 6 = 156" },
    { section: "mul", id: "mul-vert", icon: "📐", title: "곱셈 세로셈: 자릿수와 받아올림", rule: "일의 자리부터 곱하고, 10이 넘으면 받아올림 수를 윗자리 위에 작게 적어요. 두 자리 × 두 자리는 십의 자리 곱을 한 칸 왼쪽(일의 자리 0 자리 표시)부터! ", example: "47 × 6 → 7 × 6 = 42 (2 쓰고 4 올림) → 4 × 6 + 4 = 28 → 282" },
    { section: "both", id: "box-mul", icon: "🔁", title: "거꾸로 생각하기: 곱셈 ↔ 나눗셈", rule: "□ 자리를 찾을 때는 반대 계산으로! 곱했으면 나누고, 나눴으면 곱해요.", example: "5 × □ = 35 → 35 ÷ 5 = 7 · □ × 7 = 42 → 42 ÷ 7 = 6 · □ ÷ 4 = 8 → 8 × 4 = 32" },
    /* 나눗셈 */
    { section: "div", id: "div-share", icon: "📦", title: "똑같이 나누기 (등분제)", rule: "전체를 몇 묶음으로 똑같이 나눠 한 묶음의 크기를 구해요", example: "48 ÷ 3 = 16" },
    { section: "div", id: "div-take", icon: "➖", title: "덜어 내기 (포함제)", rule: "전체에서 몇씩 몇 번 뺄 수 있는지 구해요", example: "24 ÷ 4 → 4를 6번 뺄 수 있어요 = 6" },
    { section: "div", id: "div-rel", icon: "🔁", title: "곱셈과 나눗셈의 관계", rule: "곱셈식 하나로 나눗셈식 두 개를 만들 수 있어요", example: "4 × 6 = 24 → 24 ÷ 4 = 6, 24 ÷ 6 = 4" },
    { section: "div", id: "div-vert", icon: "📏", title: "나눗셈 세로셈: 4단 리듬", rule: "① 몫 고르기 → ② 곱하기 → ③ 빼기 → ④ 내리기! 지금 수가 나누는 수보다 작으면 몫에 0을 써요. 검산은 몫 × 나누는 수 + 나머지!", example: "412 ÷ 4 = 103 (1 < 4 라서 십의 자리 몫은 0)" },
    /* 분수 */
    { section: "frac", id: "frac-meaning", icon: "🍕", title: "분수란?", rule: "전체를 똑같이 나눈 것 중 몇 부분", example: "3/4 = 전체 4칸 중 3칸" },
    { section: "frac", id: "frac-mixed", icon: "🔀", title: "가분수 ↔ 대분수", rule: "분자가 분모보다 크거나 같으면 가분수, 자연수 + 진분수는 대분수", example: "7/4 = 7 ÷ 4 = 1과 3/4" },
    { section: "frac", id: "frac-whole-part", icon: "🧩", title: "전체와 부분", rule: "전체의 몇 분의 몇이 몇 개인지 알면 1칸을 먼저 구해요", example: "전체의 2/3가 4개 → 1칸 = 4 ÷ 2 = 2 → 전체 = 2 × 3 = 6" },
    { section: "frac", id: "frac-add", icon: "➕", title: "통분해서 더하기", rule: "분모를 같게 만든 뒤 분자끼리 더해요", example: "1/2 + 1/3 = 3/6 + 2/6 = 5/6" },
    { section: "frac", id: "frac-mult", icon: "✖️", title: "분수 × 분수", rule: "분모는 전체 칸, 분자는 겹치는 칸! 분자×분자 / 분모×분모", example: "2/3 × 4/5 = 8/15" },
    { section: "frac", id: "frac-div", icon: "🍰", title: "분수 나누기", rule: "몇 번 뺄 수 있을까?를 세어요", example: "4 ÷ 2/3 → 2/3을 6번 뺄 수 있어요 = 6" }
  ];

  window.MATHLAB_DATA = {
    days: {
      basic: basicDays,
      g3mul: mulDays,
      g3div: divDays,
      g3frac: fracDays
    },
    concepts: {
      basic: basicConcepts,
      mul: g3Concepts.filter(function (c) { return c.section === "mul" || c.section === "both"; }),
      div: g3Concepts.filter(function (c) { return c.section === "div" || c.section === "both"; }),
      frac: g3Concepts.filter(function (c) { return c.section === "frac"; })
    }
  };
})();
