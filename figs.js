/* ══════════════════════════════════════════════════════════════
   단면도 규칙 마스터 — 그림 모음 (그림03 · 2026-09-30)
   공용 그리기 도우미 links/fig.js 를 쓴다. 이 파일은 index.html(배우기) · lesson.js(슬라이드)가 함께 부른다.

   한 칸의 모양
     키: { cap:'캡션 한 줄', cards:['배우기 카드 제목'…], draw:function(){ … } }
       cards — index.html renderLearn() 의 카드 제목(h)과 **똑같이**. 그 카드 안에 그림이 붙는다.
     순서 = 화면에 나오는 순서.

   근거 — 기초제도(씨마스 2022개정) 강의용 PPT 「Ⅲ_03 단면도 및 여러 도형 그리기」(교과서 105~112쪽)의 글.
   교과서 그림은 모양·규칙이 맞는지 보는 데만 썼다. 부품 모양은 전부 새로 짰다.
   치수 글자(60 등)는 해칭 중단을 보여 주려는 예시 숫자다.

   해칭 — 패턴(<pattern>)·clipPath 는 id 를 참조해서, 숨긴 화면에 먼저 그려진 사본이 있으면 깨진다.
   그래서 해칭선은 도형과 45° 선의 교점을 직접 계산해 긋는다(hatch 함수). 같은 부품은 같은 선 위에 놓인다.
   ══════════════════════════════════════════════════════════════ */
var FIGS = (function () {
  var F = window.FIG;
  if (!F) return {};
  var C = F.C;
  var t = F.t, line = F.line, arrow = F.arrow, callout = F.callout, poly = F.poly;

  /* ── 제도용 작은 도우미 ─────────────────────── */
  function r1(v) { return Math.round(v * 10) / 10; }

  /* 45° 해칭 — rings(도형 여러 개, 겹치면 짝홀로 빈 자리) 안에만 긋는다.
     dir 1 = ／ , -1 = ＼ . gap = 선 사이 거리(수직). 같은 dir·gap 이면 부품이 달라도 같은 선 위에 놓인다. */
  function hatch(rings, o) {
    o = o || {};
    var s = o.dir === -1 ? -1 : 1, step = (o.gap || 9) * Math.SQRT2, out = '';
    var lo = Infinity, hi = -Infinity;
    rings.forEach(function (r) { r.forEach(function (p) { var f = p[0] + s * p[1]; if (f < lo) lo = f; if (f > hi) hi = f; }); });
    for (var c = Math.ceil(lo / step) * step + (o.phase || 0); c < hi; c += step) {
      var xs = [];
      rings.forEach(function (r) {
        for (var i = 0; i < r.length; i++) {
          var p = r[i], q = r[(i + 1) % r.length], fp = p[0] + s * p[1], fq = q[0] + s * q[1];
          if ((fp <= c && fq > c) || (fq <= c && fp > c)) {
            var k = (c - fp) / (fq - fp);
            xs.push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]);
          }
        }
      });
      xs.sort(function (a, b) { return a[0] - b[0]; });
      for (var j = 0; j + 1 < xs.length; j += 2)
        out += line(xs[j][0], xs[j][1], xs[j + 1][0], xs[j + 1][1], { c: o.c || C.ink, w: o.w || 1 });
    }
    return out;
  }
  function rect(x, y, w, h) { return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; }
  function circ(cx, cy, r, n) {
    n = n || 40; var p = [];
    for (var i = 0; i < n; i++) { var a = Math.PI * 2 * i / n; p.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
    return p;
  }
  function edge(pts, o) { o = o || {}; o.close = 1; return poly(pts, o); }            /* 외형선 2.2 */
  function thin(x1, y1, x2, y2, o) { o = o || {}; o.w = o.w || 1; return line(x1, y1, x2, y2, o); }
  function cl(x1, y1, x2, y2) { return line(x1, y1, x2, y2, { w: 1, dash: 'center', c: C.ink }); }   /* 중심선 */
  function hid(x1, y1, x2, y2) { return line(x1, y1, x2, y2, { w: 1.4, dash: 'hidden', c: C.ink }); } /* 숨은선 */
  function ring(cx, cy, r, o) { o = o || {}; return F.circle(cx, cy, r, { fill: o.fill || 'none', w: o.w || 2.2, c: o.c }); }
  /* 파단선 — 불규칙한 파형의 가는 실선. (x1,y1)→(x2,y2) 를 따라 물결 */
  function wave(pts) {
    var d = 'M' + r1(pts[0][0]) + ',' + r1(pts[0][1]);
    for (var i = 1; i < pts.length; i++) {
      var a = pts[i - 1], b = pts[i], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      var nx = -(b[1] - a[1]), ny = b[0] - a[0], L = Math.sqrt(nx * nx + ny * ny) || 1, k = (i % 2 ? 7 : -7) / L;
      d += ' Q' + r1(mx + nx * k) + ',' + r1(my + ny * k) + ' ' + r1(b[0]) + ',' + r1(b[1]);
    }
    return F.path(d, { w: 1.2 });
  }
  /* 절단선 — 가는 1점 쇄선, 끝부분(과 꺾이는 곳)만 굵게. pts = 꺾이는 점들 */
  function cutLine(pts, o) {
    o = o || {};
    var s = poly(pts, { w: 1, dash: 'center', c: o.c || C.ink }), E = o.end || 16;
    function seg(a, b, len) {
      var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.sqrt(dx * dx + dy * dy);
      return line(a[0], a[1], a[0] + dx / L * len, a[1] + dy / L * len, { w: 3.4, c: o.c || C.ink, dash: false });
    }
    s += seg(pts[0], pts[1], E) + seg(pts[pts.length - 1], pts[pts.length - 2], E);
    for (var i = 1; i < pts.length - 1; i++) s += seg(pts[i], pts[i - 1], 9) + seg(pts[i], pts[i + 1], 9);
    return s;
  }
  /* 절단선 끝의 화살표 — 절단선에 **직각**, 보는 사람 쪽에서 절단선 끝을 향해 보는 방향을 가리킨다
     (교과서 105쪽 절단선 표시). (x,y) 절단선 끝 · (ux,uy) 보는 방향 · 문자는 화살표 꼬리 너머에 */
  function viewArrow(x, y, ux, uy, letter, o) {
    o = o || {};
    var L = o.len || 28, s = arrow(x - ux * L, y - uy * L, x, y, { w: 1.4, head: 10, c: o.c || C.ink });
    if (letter) s += t(x - ux * (L + 13) + (o.lx || 0), y - uy * (L + 13) + (o.ly || 0), letter, { a: 'm', b: 1, size: 16, c: o.c || C.ink });
    return s;
  }
  /* ⭕ · ❌ 표시 — 그림 글꼴에 없을 수 있어 도형으로 그린다 */
  function ok(x, y, s) {
    return '<circle cx="' + x + '" cy="' + y + '" r="9" fill="none" stroke="' + C.green + '" stroke-width="3"/>' +
      (s ? t(x + 16, y, s, { b: 1, c: C.green, size: 15 }) : '');
  }
  function no(x, y, s) {
    return line(x - 7, y - 7, x + 7, y + 7, { c: C.red, w: 3 }) + line(x + 7, y - 7, x - 7, y + 7, { c: C.red, w: 3 }) +
      (s ? t(x + 16, y, s, { b: 1, c: C.red, size: 15 }) : '');
  }
  function divider(x, y1, y2) { return line(x, y1, x, y2, { c: C.grayM, w: 1.4, dash: '6 5' }); }

  /* ── 이 도구의 기본 부품: 계단진 부시 (가운데 구멍 + 왼쪽 끝 자리파기) ──
     단위 좌표 — 길이 0~170, 큰 쪽 반지름 50(0~80), 작은 쪽 32(80~170), 구멍 14, 자리파기 24(깊이 30).
     BU(k, ox, cy) → 화면 좌표로 바꾸는 함수 */
  var UP = [[0, -50], [80, -50], [80, -32], [170, -32], [170, -14], [30, -14], [30, -24], [0, -24]];
  var SIL = [[0, -50], [80, -50], [80, -32], [170, -32], [170, 32], [80, 32], [80, 50], [0, 50]];
  function BU(k, ox, cy) {
    return function (pts) { return pts.map(function (p) { return [ox + p[0] * k, cy + p[1] * k]; }); };
  }
  function flip(pts) { return pts.map(function (p) { return [p[0], -p[1]]; }); }
  /* 온단면 — 위아래 벽 해칭 + 자리파기 바닥선 */
  function bushFull(k, ox, cy, o) {
    o = o || {};
    var P = BU(k, ox, cy), up = P(UP), lo = P(flip(UP)), a = P([[30, -14], [30, 14]]);
    return hatch([up], { dir: o.dirU || 1, gap: o.gap || 8 }) + hatch([lo], { dir: o.dirL || 1, gap: o.gap || 8 }) +
      edge(up) + edge(lo) + line(a[0][0], a[0][1], a[1][0], a[1][1]) +
      cl(ox - 14, cy, ox + 170 * k + 14, cy);
  }
  /* 겉모양 — 외형 + (hidden 이면 숨은선) */
  function bushOut(k, ox, cy, hidden) {
    var P = BU(k, ox, cy), s = edge(P(SIL)), st = P([[80, -32], [80, 32]]);
    s += line(st[0][0], st[0][1], st[1][0], st[1][1]);
    if (hidden) {
      [[[30, -14], [170, -14]], [[30, 14], [170, 14]], [[0, -24], [30, -24]], [[0, 24], [30, 24]], [[30, -24], [30, 24]]]
        .forEach(function (sg) { var q = P(sg); s += hid(q[0][0], q[0][1], q[1][0], q[1][1]); });
    }
    return s + cl(ox - 14, cy, ox + 170 * k + 14, cy);
  }

  return {

  /* ─────────── ① 왜 단면도를 그릴까? ─────────── */
  cutIdea: { cards: ['왜 단면도를 그릴까?'],
    cap: '단면도 — 절단면을 놓고, 앞부분을 떼어 냈다고 가정하고, 보이는 대로 그린다',
    draw: function () {
      var s = '', W = 96, H = 66, dx = 30, dy = -22;   /* 가로 · 높이 · 깊이 방향(사투상) */
      function blk(x0, y0, half) {                        /* 구멍이 위아래로 뚫린 블록 */
        var ddx = half ? dx / 2 : dx, ddy = half ? dy / 2 : dy, fx = x0 + (half ? dx / 2 : 0), fy = y0 + (half ? dy / 2 : 0);
        var o = '';
        o += poly([[fx, fy], [fx + W, fy], [fx + W + ddx, fy + ddy], [fx + ddx, fy + ddy]], { close: 1, fill: '#fff', w: 1.8 });
        o += poly([[fx + W, fy], [fx + W + ddx, fy + ddy], [fx + W + ddx, fy + H + ddy], [fx + W, fy + H]], { close: 1, fill: C.grayL, w: 1.8 });
        return { s: o, fx: fx, fy: fy };
      }
      function holeTop(x0, y0, fromT) {                  /* 윗면의 구멍(원이 비스듬히 보인다) */
        var cx = x0 + W / 2 + dx / 2, cy = y0 + dy / 2, pts = [], r = 13;
        for (var i = 0; i <= 40; i++) {
          var a = Math.PI * 2 * i / 40; if (fromT != null && (a < fromT || a > fromT + Math.PI)) continue;
          pts.push([cx + r * Math.cos(a) + r * Math.sin(a) * (dx / 70), cy + r * Math.sin(a) * (dy / 70) * 1.9]);
        }
        return pts;
      }
      /* ① 절단면을 놓는다 */
      var x1 = 26, y1 = 118;
      s += t(84, 28, '① 절단면을 놓는다', { a: 'm', b: 1, size: 15 });
      s += poly([[x1 - 10 + dx / 2, y1 - 20 + dy / 2], [x1 + W + 12 + dx / 2, y1 - 20 + dy / 2],
        [x1 + W + 12 + dx / 2, y1 + H + 14 + dy / 2], [x1 - 10 + dx / 2, y1 + H + 14 + dy / 2]],
        { close: 1, fill: C.blueL, c: C.blue, w: 1.4 });
      var b1 = blk(x1, y1);
      s += b1.s + poly([[x1, y1], [x1 + W, y1], [x1 + W, y1 + H], [x1, y1 + H]], { close: 1, fill: '#fff', w: 1.8 });
      s += poly(holeTop(x1, y1), { close: 1, fill: C.grayL, w: 1.6 });
      var hx = x1 + W / 2 + dx / 2;
      s += hid(hx - 13, y1 + dy / 2 + 4, hx - 13, y1 + H + dy / 2) + hid(hx + 13, y1 + dy / 2 + 4, hx + 13, y1 + H + dy / 2);
      s += line(x1 + dx / 2, y1 + dy / 2, x1 + W + dx / 2, y1 + dy / 2, { c: C.blue, w: 1.6 }) +
        line(x1 + W + dx / 2, y1 + dy / 2, x1 + W + dx / 2, y1 + H + dy / 2, { c: C.blue, w: 1.6 });
      s += t(84, 222, '속은 숨은선(파선)뿐', { a: 'm', size: 14, c: C.sub });
      s += t(x1 - 6, y1 - 34, '절단면', { c: C.blue, b: 1, size: 14 });
      /* ② 앞부분을 떼어 낸다 */
      var x2 = 184, y2 = 118;
      s += divider(163, 44, 236) + t(244, 28, '② 앞부분을 떼어 낸다', { a: 'm', b: 1, size: 15 });
      /* 떼어 낸 앞 조각 자리 — 점선 */
      s += poly([[x2 - 14, y2 + 14], [x2 + W - 14, y2 + 14], [x2 + W - 14, y2 + H + 14], [x2 - 14, y2 + H + 14]],
        { close: 1, w: 1.2, dash: '5 4', c: C.sub, fill: '#fff' });
      s += arrow(x2 + 6, y2 + 4, x2 - 10, y2 + 18, { c: C.sub, w: 1.6, head: 8 });
      var b2 = blk(x2, y2, true);
      s += b2.s;
      var cf = rect(b2.fx, b2.fy, W, H), gx = b2.fx + W / 2;
      s += '<rect x="' + b2.fx + '" y="' + b2.fy + '" width="' + W + '" height="' + H + '" fill="#fff"/>';
      s += hatch([rect(b2.fx, b2.fy, W / 2 - 13, H), rect(gx + 13, b2.fy, W / 2 - 13, H)], { gap: 7 });
      s += edge(rect(b2.fx, b2.fy, W / 2 - 13, H)) + edge(rect(gx + 13, b2.fy, W / 2 - 13, H));
      s += poly(holeTop(x2, y2, 0), { fill: C.grayL, w: 1.6 });
      s += t(244, 222, '잘린 면 = 해칭', { a: 'm', size: 14, c: C.sub });
      /* ③ 보이는 대로 그린다 */
      var x3 = 364, y3 = 110;
      s += divider(333, 44, 236) + t(404, 28, '③ 그린다 = 단면도', { a: 'm', b: 1, size: 15, c: C.blue });
      s += hatch([rect(x3, y3, W / 2 - 13, H), rect(x3 + W / 2 + 13, y3, W / 2 - 13, H)], { gap: 7 });
      s += edge(rect(x3, y3, W / 2 - 13, H)) + edge(rect(x3 + W / 2 + 13, y3, W / 2 - 13, H));
      s += cl(x3 + W / 2, y3 - 12, x3 + W / 2, y3 + H + 12);
      s += t(404, 222, '속이 외형선으로!', { a: 'm', size: 14, c: C.green, b: 1 });
      return F.svg(480, 244, s);
    } },

  compare: { cards: ['왜 단면도를 그릴까?'],
    cap: '같은 부품 — 겉모양만 그리면 숨은선이 겹치고, 잘라서 그리면 속이 한눈에 보인다',
    draw: function () {
      var s = t(118, 28, '겉모양만 그리면', { a: 'm', b: 1, size: 16 }) + t(360, 28, '잘라서 그리면(단면도)', { a: 'm', b: 1, size: 16, c: C.blue });
      s += bushOut(1.08, 26, 124, true) + divider(240, 44, 214) + bushFull(1.08, 268, 124);
      s += t(118, 204, '파선이 겹쳐 헷갈린다', { a: 'm', size: 14, c: C.red, b: 1 });
      s += t(360, 204, '속 모양이 굵은 실선으로', { a: 'm', size: 14, c: C.green, b: 1 });
      return F.svg(480, 224, s);
    } },

  /* ─────────── ② 단면도 5가지 (+ 조합) ─────────── */
  full: { cards: ['단면도 5가지'],
    cap: '온단면도(전 단면도) — 이 예에서는 중심선을 지나게 전체를 둘로 잘라 그린다',
    draw: function () {
      var s = bushFull(1.45, 36, 128);
      s += callout(120, 70, 330, 44, '잘린 면 — 해칭', { a: 's' });
      s += callout(200, 128, 330, 128, '기본 중심선', { a: 's' });
      s += callout(220, 108, 330, 90, '구멍 — 외형선으로', { a: 's' });
      s += t(240, 226, '전체가 단면 — 속 모양을 가장 확실히 보여 준다', { a: 'm', size: 14, c: C.sub });
      return F.svg(480, 246, s);
    } },

  half: { cards: ['단면도 5가지'],
    cap: '한쪽 단면도(반단면도) — 대칭인 물체의 1/4 을 잘라 내 반은 단면, 반은 외형',
    draw: function () {
      var k = 1.45, ox = 36, cy = 128, P = BU(k, ox, cy), up = P(UP), s = '';
      s += hatch([up], { gap: 8 }) + edge(up);
      var a = P([[30, -14], [30, 0]]); s += line(a[0][0], a[0][1], a[1][0], a[1][1]);
      /* 아래 절반 — 겉모양, 숨은선 없음 */
      var lo = P([[0, 0], [0, 50], [80, 50], [80, 32], [170, 32], [170, 14]]);
      s += poly(lo) + line(P([[170, 0]])[0][0], cy, P([[170, 14]])[0][0], P([[170, 14]])[0][1]);
      var st = P([[80, 0], [80, 32]]); s += line(st[0][0], st[0][1], st[1][0], st[1][1]);
      s += cl(ox - 14, cy, ox + 170 * k + 14, cy);
      s += callout(120, 76, 330, 56, '단면(1/4 을 잘라 냄)', { a: 's' });
      s += callout(150, 182, 330, 188, '외형 — 숨은선 없음', { a: 's' });
      s += callout(290, 128, 330, 122, '대칭 중심선', { a: 's' });
      return F.svg(480, 246, s);
    } },

  partial: { cards: ['단면도 5가지'],
    cap: '부분단면도 — 필요한 곳만 잘라 보이고, 경계는 파단선(불규칙한 가는 실선)',
    draw: function () {
      /* 속이 꽉 찬 축의 끝에 뚫은 구멍만 보여 준다 */
      var cy = 116, s = '', R = 40, x0 = 36, x1 = 404, c = 4;
      var wv = [[318, cy - R], [312, cy - 20], [320, cy], [312, cy + 20], [318, cy + R]];
      var reg = [[318, cy - R]].concat(wv.slice(1)).concat([[x1 - c, cy + R], [x1, cy + R - c], [x1, cy - R + c], [x1 - c, cy - R]]);
      var hole = [[x1, cy - 14], [346, cy - 14], [338, cy], [346, cy + 14], [x1, cy + 14]];
      s += hatch([reg, hole], { gap: 8 });
      s += poly([[x0 + c, cy - R], [x1 - c, cy - R], [x1, cy - R + c], [x1, cy + R - c], [x1 - c, cy + R], [x0 + c, cy + R],
        [x0, cy + R - c], [x0, cy - R + c]], { close: 1 });
      s += line(x0 + c, cy - R, x0 + c, cy + R, { w: 1.4 }) + line(x1 - c, cy - R, x1 - c, cy + R, { w: 1.4 });
      s += poly(hole) + line(346, cy - 14, 346, cy + 14) + wave(wv);
      s += cl(x0 - 14, cy, x1 + 14, cy);
      s += callout(315, cy - 30, 250, 36, '파단선(가는 실선)', { a: 'e' });
      s += callout(380, cy + 28, 380, 196, '필요한 곳만 단면', { a: 'm' });
      s += callout(150, cy + 20, 150, 196, '나머지는 겉모양 그대로', { a: 'm' });
      return F.svg(480, 222, s);
    } },

  revolved: { cards: ['단면도 5가지'],
    cap: '회전 도시 단면도 — 암·리브를 직각으로 자른 면을 90° 돌려 그 자리에 그린다',
    draw: function () {
      var s = '';
      function arm(y, cut) {                                 /* 보스 두 개를 잇는 암 */
        var o = '', cx1 = 70, cx2 = 400, R1 = 38, R2 = 22;
        o += ring(cx1, y, R1) + ring(cx1, y, 16) + ring(cx2, y, R2) + ring(cx2, y, 9);
        if (!cut) o += line(cx1 + 8, y - R1 + 1, cx2 - 3, y - R2 + 1) + line(cx1 + 8, y + R1 - 1, cx2 - 3, y + R2 - 1);
        else {
          o += line(cx1 + 8, y - R1 + 1, 200, y - 31) + line(cx1 + 8, y + R1 - 1, 200, y + 31) +
            line(270, y - 28, cx2 - 3, y - R2 + 1) + line(270, y + 28, cx2 - 3, y + R2 - 1);
          o += wave([[200, y - 31], [196, y - 10], [202, y + 10], [200, y + 31]]) + wave([[270, y - 28], [266, y - 10], [272, y + 10], [270, y + 28]]);
        }
        o += cl(20, y, 440, y) + cl(cx1, y - 50, cx1, y + 50) + cl(cx2, y - 32, cx2, y + 32);
        return o;
      }
      function sec(cx, cy, w, h, lw) {                       /* 암의 단면 — 납작한 타원꼴 */
        var p = [];
        for (var i = 0; i < 40; i++) { var a = Math.PI * 2 * i / 40; p.push([cx + w * Math.cos(a), cy + h * Math.sin(a)]); }
        return '<polygon points="' + p.map(function (q) { return r1(q[0]) + ',' + r1(q[1]); }).join(' ') + '" fill="#fff"/>' +
          hatch([p], { gap: 6 }) + poly(p, { close: 1, w: lw });
      }
      s += t(20, 26, '투상도에 겹쳐 그림 → 가는 실선', { b: 1, size: 15 });
      s += arm(94) + sec(235, 94, 11, 30, 1);
      s += t(20, 160, '투상을 끊고 그 자리에 → 굵은 실선', { b: 1, size: 15 });
      s += arm(228, true) + sec(235, 228, 11, 30, 2.4);
      return F.svg(480, 286, s);
    } },

  offset: { cards: ['단면도 5가지'],
    cap: '계단 단면도 — 어긋난 구멍 중심들을 지날 수 있게 절단 경로를 계단처럼 꺾는다',
    draw: function () {
      var s = '', x0 = 90, x1 = 350, y0 = 40, y1 = 136, ha = [150, 72, 17], hb = [290, 106, 13];
      /* 평면도 */
      s += edge(rect(x0, y0, x1 - x0, y1 - y0));
      s += ring(ha[0], ha[1], ha[2]) + ring(hb[0], hb[1], hb[2]);
      s += cl(ha[0], ha[1] - 26, ha[0], ha[1] + 26) + cl(hb[0], hb[1] - 22, hb[0], hb[1] + 22);
      s += cutLine([[56, ha[1]], [220, ha[1]], [220, hb[1]], [384, hb[1]]]);
      s += viewArrow(62, ha[1], 0, -1, 'A') + viewArrow(378, hb[1], 0, -1, 'A');
      /* 단면 A-A (앞에서 본 모습 — 아래에 놓는다) */
      var sy = 196, th = 46;
      s += t(220, 176, '단면 A-A', { a: 'm', b: 1, size: 16 });
      var a1 = rect(x0, sy, ha[0] - ha[2] - x0, th), a2 = rect(ha[0] + ha[2], sy, hb[0] - hb[2] - ha[0] - ha[2], th),
        a3 = rect(hb[0] + hb[2], sy, x1 - hb[0] - hb[2], th);
      s += hatch([a1, a2, a3], { gap: 8 }) + edge(a1) + edge(a2) + edge(a3);
      s += cl(ha[0], sy - 10, ha[0], sy + th + 10) + cl(hb[0], sy - 10, hb[0], sy + th + 10);
      s += callout(220, sy + th - 6, 220, 272, '꺾인 자리에는 선을 긋지 않는다 — 한 단면으로 본다', { a: 'm', size: 14 });
      s += callout(221, ha[1] + 6, 236, 22, '꺾인 곳도 굵게', { a: 's', size: 14 });
      return F.svg(480, 290, s);
    } },

  combined: { cards: ['단면도 5가지'],
    cap: '조합에 의한 단면도 — 절단면 2개를 한 평면으로 펴서 그린다 (이 수업의 여섯 번째 예)',
    draw: function () {
      var s = '', cx = 150, cy = 150, R = 96, rb = 22, rh = 11, pr = 62, ang = Math.PI / 4;
      var bx = cx + pr * Math.cos(ang), by = cy + pr * Math.sin(ang);
      /* 원판 — 가운데 구멍, 위쪽 구멍, 45° 아래쪽 구멍 */
      s += ring(cx, cy, R) + ring(cx, cy, rb) + ring(cx, cy - pr, rh) + ring(bx, by, rh);
      s += F.path('M' + r1(cx) + ',' + r1(cy - pr) + ' A' + pr + ',' + pr + ' 0 0 1 ' + r1(bx) + ',' + r1(by), { w: 1, dash: 'center' });
      s += cl(cx - R - 10, cy, cx + R + 10, cy) + cl(cx, cy + 20, cx, cy + R + 10);
      var ex = cx + (R + 22) * Math.cos(ang), ey = cy + (R + 22) * Math.sin(ang);
      s += cutLine([[cx, cy - R - 22], [cx, cy], [ex, ey]]);
      /* 단면을 오른쪽에 그리므로 오른쪽에서 본다 — 비스듬한 절단면은 펴기 전의 오른쪽(위-오른쪽)에서 */
      s += viewArrow(cx, cy - R - 16, -1, 0, 'A');
      s += viewArrow(ex - 5, ey - 5, -Math.SQRT1_2, Math.SQRT1_2, 'A');
      /* 돌려서 편다 — 비스듬한 구멍을 바로 아래로 옮겨 한 평면에 놓는다 */
      var arc = [];
      for (var i = 0; i <= 12; i++) { var a = ang + (Math.PI / 2 - ang) * i / 12 * 0.86; arc.push([cx + (pr + 20) * Math.cos(a), cy + (pr + 20) * Math.sin(a)]); }
      s += F.route(arc, { c: C.orange, w: 1.8, head: 9 });
      s += F.circle(cx, cy + pr, rh, { fill: 'none', c: C.orange, w: 1.4, dash: '4 3' });
      s += t(cx - 16, cy + pr + 36, '돌려서 편다', { a: 'e', size: 14, c: C.orange, b: 1 });
      /* 단면 A-A — 오른쪽 */
      var sx = 330, tw = 42, top = cy - R, bot = cy + R;
      s += t(sx + tw / 2, 30, '단면 A-A', { a: 'm', b: 1, size: 16 });
      var parts = [[top, cy - pr - rh], [cy - pr + rh, cy - rb], [cy + rb, cy + pr - rh], [cy + pr + rh, bot]];
      var rs = parts.map(function (p) { return rect(sx, p[0], tw, p[1] - p[0]); });
      s += hatch(rs, { gap: 8 }) + rs.map(function (r) { return edge(r); }).join('');
      s += cl(sx - 10, cy - pr, sx + tw + 10, cy - pr) + cl(sx - 10, cy, sx + tw + 10, cy) + cl(sx - 10, cy + pr, sx + tw + 10, cy + pr);
      s += callout(sx + tw + 2, cy + pr, 446, cy + pr + 42, '펴서 그린\n구멍', { a: 'm', size: 14 });
      return F.svg(480, 290, s);
    } },

  /* ─────────── ③ 해칭 규칙 ─────────── */
  hatchRule: { cards: ['해칭(자른 면 빗금) 규칙'],
    cap: '연습 해칭 — 가로 중심선에 대해 45°, 가는 실선, 간격은 2~3 mm로 일정하게 (스머징은 연하게 칠하기)',
    draw: function () {
      var s = '', x = 40, y = 64, w = 220, h = 118, g = 15;
      s += t(x + w / 2, 34, '해칭', { a: 'm', b: 1, size: 16 }) + t(388, 34, '스머징', { a: 'm', b: 1, size: 16 });
      s += hatch([rect(x, y, w, h)], { gap: g, w: 1.1 }) + edge(rect(x, y, w, h));
      s += cl(x - 16, y + h / 2, x + w + 16, y + h / 2);
      /* 45° 각도 — 중심선과 해칭선이 만나는 점 하나 */
      var c0 = Math.ceil((x + y + h / 2 + 24) / (g * Math.SQRT2)) * g * Math.SQRT2, px = c0 - (y + h / 2), py = y + h / 2;
      s += line(px, py, px + 44, py - 44, { c: C.blue, w: 2 });
      s += F.path('M' + r1(px + 34) + ',' + r1(py) + ' A34,34 0 0 0 ' + r1(px + 24) + ',' + r1(py - 24), { c: C.blue, w: 1.6 });
      s += t(px + 42, py - 12, '45°', { b: 1, c: C.blue, size: 16 });
      /* 간격 — 이웃한 해칭선 두 개를 주황으로, 그 사이에 직각 화살표 */
      var st = g * Math.SQRT2, cA = Math.ceil((x + y + 190) / st) * st, cB = cA + st;
      [cA, cB].forEach(function (c) {       /* x + y = c 가 사각형 안에 걸친 부분 */
        var ax = Math.max(x, c - (y + h)), bx = Math.min(x + w, c - y);
        s += line(ax, c - ax, bx, c - bx, { c: C.orange, w: 2 });
      });
      var mx = (Math.max(x, cA - (y + h)) + Math.min(x + w, cA - y)) / 2, my = cA - mx;
      s += arrow(mx - 3, my - 3, mx + g / Math.SQRT2 + 3, my + g / Math.SQRT2 + 3, { c: C.orange, w: 1.3, head: 6, both: true });
      s += t(x + 4, y + h + 26, '간격 2~3 mm · 가는 실선', { size: 15, c: C.orange, b: 1 });
      /* 스머징 */
      s += '<rect x="330" y="' + y + '" width="116" height="' + h + '" fill="#cfd4dc"/>' + edge(rect(330, y, 116, h));
      s += t(388, y + h + 26, '연필로 연하게 칠함', { a: 'm', size: 14, c: C.sub });
      return F.svg(480, 222, s);
    } },

  hatchAdj: { cards: ['해칭(자른 면 빗금) 규칙'],
    cap: '인접한 두 부품 — 해칭의 방향을 바꾸거나 간격을 달리해 서로 다른 부품임을 보인다',
    draw: function () {
      var s = '';
      function two(ox, a, b) {
        var base = rect(ox + 8, 128, 132, 50), top = rect(ox + 30, 80, 88, 48);
        return hatch([base], a) + hatch([top], b) + edge(base) + edge(top) +
          t(ox + 74, 104, '②', { a: 'm', b: 1, size: 15 }) + t(ox + 74, 153, '①', { a: 'm', b: 1, size: 15 });
      }
      s += ok(40, 36) + t(56, 36, '방향을 반대로', { b: 1, size: 15, c: C.green });
      s += two(4, { gap: 9 }, { dir: -1, gap: 9 });
      s += divider(160, 24, 200) + ok(196, 36) + t(212, 36, '간격을 다르게', { b: 1, size: 15, c: C.green });
      s += two(162, { gap: 9 }, { gap: 16 });
      s += divider(318, 24, 200) + no(346, 36) + t(362, 36, '똑같이', { b: 1, size: 15, c: C.red });
      s += two(322, { gap: 9 }, { gap: 9 });
      s += t(396, 198, '한 덩어리로 보인다', { a: 'm', size: 14, c: C.red, b: 1 });
      return F.svg(480, 214, s);
    } },

  hatchSame: { cards: ['해칭(자른 면 빗금) 규칙'],
    cap: '같은 부품은 떨어져 보여도 해칭의 방향과 간격을 똑같이 한다',
    draw: function () {
      var s = ok(26, 30) + t(42, 30, '같은 부품 = 똑같이', { b: 1, size: 15, c: C.green });
      s += bushFull(1.08, 24, 132);
      s += divider(240, 20, 220) + no(266, 30) + t(282, 30, '다르게 그리면', { b: 1, size: 15, c: C.red });
      s += bushFull(1.08, 266, 132, { dirL: -1 });
      s += t(362, 208, '두 부품으로 읽힌다', { a: 'm', size: 14, c: C.red, b: 1 });
      s += t(118, 208, '위아래가 한 부품', { a: 'm', size: 14, c: C.green, b: 1 });
      return F.svg(480, 224, s);
    } },

  hatchBreak: { cards: ['해칭(자른 면 빗금) 규칙'],
    cap: '치수·문자가 놓이는 곳은 그 부분만 해칭을 중단한다 (숫자는 예시)',
    draw: function () {
      var s = '';
      function panel(ox, clear) {
        var r = rect(ox + 14, 64, 190, 96), bx = rect(ox + 88, 94, 42, 26), o = '';
        o += hatch(clear ? [r, bx] : [r], { gap: 9 }) + edge(r);
        o += arrow(ox + 16, 128, ox + 202, 128, { w: 1, head: 9, both: true });
        o += t(ox + 109, 107, '60', { a: 'm', size: 18, b: 1, halo: false });
        return o;
      }
      s += ok(22, 32) + t(38, 32, '그 부분만 끊는다', { b: 1, size: 15, c: C.green }) + panel(4, true);
      s += divider(240, 20, 190) + no(260, 32) + t(276, 32, '겹쳐 그으면', { b: 1, size: 15, c: C.red }) + panel(244, false);
      s += t(340, 184, '숫자를 읽을 수 없다', { a: 'm', size: 14, c: C.red, b: 1 });
      s += t(110, 184, '방향·간격은 그대로', { a: 'm', size: 14, c: C.sub });
      return F.svg(480, 202, s);
    } },

  thin: { cards: ['해칭(자른 면 빗금) 규칙'],
    cap: '얇은 두께(개스킷·박판·형강) — 아주 굵은 실선 하나로, 이 연습에서는 겹친 판을 구별하는 도면상 여백을 0.7 mm 이상으로 둔다',
    draw: function () {
      var s = t(118, 30, '개스킷을 낀 이음', { a: 'm', b: 1, size: 15 }) + t(360, 30, '얇은 판이 겹칠 때', { a: 'm', b: 1, size: 15 });
      var L = rect(58, 58, 54, 132), R = rect(124, 58, 54, 132);
      s += hatch([L], { gap: 9 }) + hatch([R], { dir: -1, gap: 9 }) + edge(L) + edge(R);
      s += line(118, 58, 118, 190, { w: 6 });
      s += callout(118, 76, 200, 60, '아주 굵은\n실선', { a: 's', size: 14 });
      /* 얇은 판 두 장 — ㄷ 형강 위에 판 */
      s += divider(240, 24, 206);
      s += poly([[290, 94], [290, 170], [430, 170], [430, 94]], { w: 6 });
      s += line(280, 82, 440, 82, { w: 6 });
      s += callout(360, 88, 360, 124, '표시 틈 0.7 mm 이상', { a: 'm', size: 14, c: C.orange, tc: C.orange });
      s += t(360, 196, '틈이 없으면 몇 장인지 모른다', { a: 'm', size: 13, c: C.sub });
      return F.svg(480, 214, s);
    } },

  /* ─────────── ④ 절단선과 화살표 ─────────── */
  cutLine: { cards: ['절단선과 화살표'],
    cap: '절단선 — 가는 1점 쇄선(끝과 꺾인 곳은 굵게) + 보는 방향 화살표 + 문자 → 단면 A-A',
    draw: function () {
      var s = '', x0 = 70, x1 = 290, y0 = 48, y1 = 118, cx = 180, cy = 83;
      s += edge(rect(x0, y0, x1 - x0, y1 - y0)) + ring(cx, cy, 24) + ring(cx, cy, 12) + cl(cx, y0 - 10, cx, y1 + 10);
      s += cutLine([[20, cy], [340, cy]], { end: 20 });
      s += viewArrow(26, cy, 0, -1, 'A') + viewArrow(334, cy, 0, -1, 'A');
      s += F.num(56, cy - 20, 1) + F.num(330, cy - 20, 2) + F.num(46, cy + 20, 3) + F.num(46, cy + 44, 4);
      /* 단면 A-A */
      var sy = 178, th = 46;
      s += t(cx, 156, '단면 A-A', { a: 'm', b: 1, size: 16 });
      var body = rect(x0, sy, x1 - x0, th), hole = [[cx - 24, sy], [cx + 24, sy], [cx + 24, sy + 18], [cx + 12, sy + 18],
        [cx + 12, sy + th], [cx - 12, sy + th], [cx - 12, sy + 18], [cx - 24, sy + 18]];
      s += hatch([body, hole], { gap: 8 });
      s += edge([[x0, sy], [cx - 24, sy], [cx - 24, sy + 18], [cx - 12, sy + 18], [cx - 12, sy + th], [x0, sy + th]]);
      s += edge([[cx + 24, sy], [x1, sy], [x1, sy + th], [cx + 12, sy + th], [cx + 12, sy + 18], [cx + 24, sy + 18]]);
      s += line(cx - 12, sy + 18, cx + 12, sy + 18) + cl(cx, sy - 10, cx, sy + th + 10);
      /* 풀이 */
      var ly = 150, lx = 316;
      [['가는 1점 쇄선', 1], ['끝만 굵게', 2], ['화살표 = 보는 방향', 3], ['문자 → 단면 A-A', 4]].forEach(function (r, i) {
        s += F.num(lx, ly + i * 28, r[1], { r: 10, size: 13 }) + t(lx + 16, ly + i * 28, r[0], { size: 14 });
      });
      return F.svg(480, 250, s);
    } },

  cutBad: { cards: ['절단선과 화살표'],
    cap: '잘못된 절단선 — 가는 실선으로만 그으면 치수선과 구별되지 않는다',
    draw: function () {
      var s = '', x0 = 90, x1 = 310, y0 = 50, y1 = 116, cy = 83;
      s += edge(rect(x0, y0, x1 - x0, y1 - y0)) + ring(200, cy, 16) + cl(200, y0 - 10, 200, y1 + 10);
      s += line(40, cy, 360, cy, { w: 1 });
      s += viewArrow(46, cy, 0, -1, 'A') + viewArrow(354, cy, 0, -1, 'A');
      s += thin(x0, y1 + 4, x0, 170) + thin(x1, y1 + 4, x1, 170);
      s += arrow(x0 + 1, 160, x1 - 1, 160, { w: 1, head: 9, both: true }) + t(200, 148, '90', { a: 'm', size: 15 });
      s += callout(330, cy, 400, 44, '절단선?', { a: 's', c: C.red, tc: C.red, b: 1 });
      s += callout(300, 160, 400, 170, '치수선?', { a: 's', c: C.red, tc: C.red, b: 1 });
      s += no(34, 200) + t(50, 200, '둘 다 가는 실선 — 구별이 안 된다', { size: 15, b: 1, c: C.red });
      return F.svg(480, 222, s);
    } },

  viewDir: { cards: ['절단선과 화살표'],
    cap: '화살표 = 보는 방향 — 이 그림의 자리파기는 반대쪽에서 보면 좌우 위치가 바뀐다',
    draw: function () {
      var s = '';
      function col(ox, up) {
        var o = '', x0 = ox + 30, x1 = ox + 200, y0 = 54, y1 = 108, cy = 81, a = ox + 72, b = ox + 170;
        o += edge(rect(x0, y0, x1 - x0, y1 - y0)) + ring(a, cy, 17) + ring(a, cy, 8) + ring(b, cy, 7);
        o += cl(a, y0 - 8, a, y1 + 8) + cl(b, y0 - 8, b, y1 + 8);
        o += cutLine([[ox + 8, cy], [ox + 222, cy]], { end: 14 });
        o += viewArrow(ox + 12, cy, 0, up ? -1 : 1, 'A', { len: 22 }) + viewArrow(ox + 218, cy, 0, up ? -1 : 1, 'A', { len: 22 });
        /* 단면 — 뒤에서 보면 좌우가 바뀐다 */
        var sy = 170, th = 38, m = up ? function (x) { return x; } : function (x) { return x0 + x1 - x; };
        var cb = [m(a - 17), m(a + 17)].sort(function (p, q) { return p - q; }), th1 = [m(a - 8), m(a + 8)].sort(function (p, q) { return p - q; }),
          sm = [m(b - 7), m(b + 7)].sort(function (p, q) { return p - q; });
        var body = rect(x0, sy, x1 - x0, th), h1 = [[cb[0], sy], [cb[1], sy], [cb[1], sy + 14], [th1[1], sy + 14], [th1[1], sy + th],
          [th1[0], sy + th], [th1[0], sy + 14], [cb[0], sy + 14]], h2 = rect(sm[0], sy, sm[1] - sm[0], th);
        o += hatch([body, h1, h2], { gap: 8 });
        o += edge(body) + poly(h1, { close: 1, w: 2.2 }) + line(sm[0], sy, sm[0], sy + th) + line(sm[1], sy, sm[1], sy + th);
        o += '<rect x="' + (sm[0] + 1) + '" y="' + (sy - 1.5) + '" width="' + (sm[1] - sm[0] - 2) + '" height="3" fill="#fff"/>' +
          '<rect x="' + (sm[0] + 1) + '" y="' + (sy + th - 1.5) + '" width="' + (sm[1] - sm[0] - 2) + '" height="3" fill="#fff"/>';
        o += '<rect x="' + (cb[0] + 1) + '" y="' + (sy - 1.5) + '" width="' + (cb[1] - cb[0] - 2) + '" height="3" fill="#fff"/>' +
          '<rect x="' + (th1[0] + 1) + '" y="' + (sy + th - 1.5) + '" width="' + (th1[1] - th1[0] - 2) + '" height="3" fill="#fff"/>';
        o += cl(m(a), sy - 8, m(a), sy + th + 8) + cl(m(b), sy - 8, m(b), sy + th + 8);
        return o;
      }
      s += t(120, 26, '화살표 ↑ (앞에서 본다)', { a: 'm', b: 1, size: 15 }) + col(4, true);
      s += divider(240, 16, 236) + t(360, 26, '화살표 ↓ (뒤에서 본다)', { a: 'm', b: 1, size: 15, c: C.red }) + col(246, false);
      s += t(120, 232, '자리파기가 왼쪽', { a: 'm', size: 14, c: C.sub }) + t(360, 232, '좌우가 뒤집힌다', { a: 'm', size: 14, b: 1, c: C.red });
      return F.svg(480, 250, s);
    } },

  /* ─────────── ⑤ 길이 방향으로 자르지 않는 부품 ─────────── */
  noSecAssy: { cards: ['길이 방향으로 자르지 않는 부품'],
    cap: '조립 단면도 — 본체·덮개·보스는 해칭하고, 축·키·볼트는 길이 방향으로 자르지 않는다',
    draw: function () {
      var s = '', cy = 156, r = 20;
      /* 보스(왼쪽) — 키홈 */
      var hubU = [[60, cy - 62], [140, cy - 62], [140, cy - r], [128, cy - r], [128, cy - r - 7], [72, cy - r - 7], [72, cy - r], [60, cy - r]],
        hubL = rect(60, cy + r, 80, 62 - r);
      s += hatch([hubU], { dir: -1, gap: 9 }) + hatch([hubL], { dir: -1, gap: 9 }) + edge(hubU) + edge(hubL);
      /* 본체(오른쪽)와 덮개 — 볼트 자리는 비운다 */
      var bu = rect(345, cy - 54, 55, 12), bl = rect(345, cy + 42, 55, 12);
      var hsU = rect(230, cy - 70, 150, 70 - r), hsL = rect(230, cy + r, 150, 70 - r), cvU = rect(380, cy - 70, 20, 70 - r), cvL = rect(380, cy + r, 20, 70 - r);
      s += hatch([hsU, bu], { gap: 9 }) + hatch([hsL, bl], { gap: 9 }) + hatch([cvU, bu], { dir: -1, gap: 6 }) + hatch([cvL, bl], { dir: -1, gap: 6 });
      s += edge(hsU) + edge(hsL) + edge(cvU) + edge(cvL);
      /* 축 — 해칭 없음 */
      s += '<rect x="30" y="' + (cy - r) + '" width="420" height="' + (2 * r) + '" fill="#fff"/>';
      s += line(30, cy - r, 72, cy - r) + line(128, cy - r, 450, cy - r) + line(30, cy + r, 450, cy + r) +
        line(30, cy - r, 30, cy + r) + line(450, cy - r, 450, cy + r);
      s += F.box(72, cy - r - 7, 56, 14, { fill: '#fff', r: 0, w: 2.2 });
      /* 볼트 — 해칭 없음 */
      [cy - 48, cy + 48].forEach(function (y) {
        s += F.box(345, y - 6, 55, 12, { fill: '#fff', r: 0, w: 2 }) + F.box(400, y - 11, 14, 22, { fill: '#fff', r: 0, w: 2.2 }) + cl(338, y, 422, y);
      });
      s += cl(18, cy, 462, cy);
      /* 이름표 */
      s += callout(200, cy, 200, 264, '축', { a: 'm', c: C.blue, tc: C.blue, b: 1 });
      s += callout(100, cy - r - 3, 150, 40, '키', { a: 's', c: C.blue, tc: C.blue, b: 1 });
      s += callout(407, cy - 58, 430, 40, '볼트', { a: 's', c: C.blue, tc: C.blue, b: 1 });
      s += callout(290, cy - 56, 280, 40, '본체', { a: 'm' });
      s += callout(100, cy + 50, 100, 264, '보스', { a: 'm' });
      s += callout(390, cy + 60, 400, 264, '덮개', { a: 'm' });
      s += t(240, 286, '파란 이름 = 이 방향에서 해칭 생략', { a: 'm', size: 14, c: C.blue, b: 1 });
      return F.svg(480, 304, s);
    } },

  rib: { cards: ['길이 방향으로 자르지 않는 부품'],
    cap: '리브(보강대) — 길이를 따라 자르면 해칭을 생략한다. 해칭하면 두꺼운 덩어리로 보인다',
    draw: function () {
      var s = '';
      function br(ox, ribHatch) {
        var L = [[ox + 20, 50], [ox + 46, 50], [ox + 46, 160], [ox + 200, 160], [ox + 200, 186], [ox + 20, 186]],
          R = [[ox + 46, 74], [ox + 46, 160], [ox + 176, 160]], o = '';
        o += hatch(ribHatch ? [L.slice(0, 3).concat([[ox + 46, 74], [ox + 176, 160]]).concat(L.slice(3))] : [L], { gap: 9 });
        o += edge(L) + poly(R, { close: 1, w: 2.2 });
        return o;
      }
      s += ok(26, 26) + t(42, 26, '리브는 해칭 안 함', { b: 1, size: 15, c: C.green }) + br(4, false);
      s += callout(90, 130, 120, 100, '리브', { a: 's', c: C.green, tc: C.green, b: 1 });
      s += divider(240, 14, 210) + no(262, 26) + t(278, 26, '리브까지 해칭', { b: 1, size: 15, c: C.red }) + br(244, true);
      s += t(360, 206, '통째로 두꺼워 보인다', { a: 'm', size: 14, c: C.red, b: 1 });
      return F.svg(480, 222, s);
    } },

  shaftNoSec: { cards: ['길이 방향으로 자르지 않는 부품'],
    cap: '중실축은 길이 방향 조립 단면에서 보통 해칭을 생략한다 — 겉모양 그대로 그린다',
    draw: function () {
      var s = '';
      function sh(ox, cut) {
        var cy = 106, o = '', P = [[0, 26], [70, 26], [70, 18], [160, 18], [160, 12], [196, 12]], c = 3;
        var up = [[ox, cy - 26 + c], [ox + c, cy - 26], [ox + 70, cy - 26], [ox + 70, cy - 18], [ox + 160, cy - 18], [ox + 160, cy - 12],
          [ox + 196 - c, cy - 12], [ox + 196, cy - 12 + c]];
        var all = up.concat(up.slice().reverse().map(function (p) { return [p[0], 2 * cy - p[1]]; }));
        if (cut) o += hatch([all], { gap: 8 });
        o += poly(all, { close: 1 }) + line(ox + 70, cy - 18, ox + 70, cy + 18) + line(ox + 160, cy - 12, ox + 160, cy + 12);
        if (!cut) o += cl(ox - 10, cy, ox + 206, cy);
        return o;
      }
      s += no(24, 30) + t(40, 30, '길이로 잘라 해칭', { b: 1, size: 15, c: C.red }) + sh(20, true);
      s += t(118, 164, '온통 빗금 — 얻을 것이 없다', { a: 'm', size: 14, c: C.red });
      s += divider(240, 16, 180) + ok(264, 30) + t(280, 30, '겉모양 그대로', { b: 1, size: 15, c: C.green }) + sh(262, false);
      s += t(360, 164, '단이 진 모양이 잘 보인다', { a: 'm', size: 14, c: C.green });
      return F.svg(480, 184, s);
    } },

  /* ─────────── ⑥ 외우는 요령 ─────────── */
  solidHollow: { cards: ['외우는 요령'],
    cap: '가르는 기준 — 잘랐을 때 속에서 보여 줄 것이 있는가 (꽉 찬 축 ✕ · 속 빈 파이프 ⭕)',
    draw: function () {
      var s = t(118, 28, '꽉 찬 축', { a: 'm', b: 1, size: 16 }) + t(360, 28, '속 빈 파이프', { a: 'm', b: 1, size: 16 });
      /* 끝에서 본 모양 */
      s += hatch([circ(60, 104, 34)], { gap: 7 }) + ring(60, 104, 34);
      s += hatch([circ(300, 104, 34), circ(300, 104, 22)], { gap: 7 }) + ring(300, 104, 34) + ring(300, 104, 22);
      /* 길이로 자르면 */
      var a = rect(116, 70, 100, 68);
      s += hatch([a], { gap: 7 }) + edge(a);
      var w1 = rect(356, 70, 100, 12), w2 = rect(356, 126, 100, 12);
      s += hatch([w1, w2], { gap: 7 }) + edge(w1) + edge(w2) + cl(346, 104, 466, 104);
      s += callout(456, 76, 470, 54, '두께', { a: 'e', size: 14, c: C.orange, tc: C.orange, b: 1 });
      s += arrow(386, 83, 386, 125, { w: 1, head: 8, both: true, c: C.orange }) + t(392, 104, '안지름', { size: 14, c: C.orange, b: 1 });
      s += divider(240, 16, 212);
      s += no(40, 176, '자르지 않는다') + t(118, 202, '빗금뿐 — 새로 알 것 없음', { a: 'm', size: 13, c: C.sub });
      s += ok(282, 176, '잘라서 그린다') + t(360, 202, '두께·안지름이 보인다', { a: 'm', size: 13, c: C.sub });
      return F.svg(480, 220, s);
    } }

  };
})();
