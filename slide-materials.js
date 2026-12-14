/* ══════════════════════════════════════════════════════════════
   slide-materials.js — 단면 ② 단면도 규칙 수업 슬라이드 24장에서 자료 열기 (작도와 투상)
   _작업/모듈편성/작도투상-장별자료.mjs 가 만든다. 손으로 고치면 다음 생성 때 덮인다.

   ▸ 선생님이 띄우는 장(lesson.js)마다 공용 뷰어(links/board-pro.js)의 「이 장의 활동지」가 생긴다.
     그 활동지는 같은 장의 그림 · 요점 · 「같이 복습하자」 발문을 그대로 쓰는 학생 PC 화면이고,
     같은 화면에서 A4 로 인쇄한다. 여기서는 장 주소(materialId)와 관련 자료(materials)만 붙인다.
   ▸ 주소
       index.html?bp-slide=sr-1   → 선생님 · 1장을 바로 연다
       index.html?bp-sheet=sr-1   → 학생 · 1장의 PC 활동지를 바로 연다
   ▸ 주차 유인물은 다른 수치·부품을 쓰므로 이름 앞에 「응용」을 붙였다.
   ══════════════════════════════════════════════════════════════ */
(function (W) {
  'use strict';
  var L = W.LESSON;
  if (!L || !L.length) return;
  var ROWS = [["왜 잘라서 그릴까",[["이어서 · 9주 모듈 설명 「절단선은 자를 자리, 화살표는 보는 방향」","section-cut.html?w=9#slides"],
    ["응용 · 9주 유인물 「절단선은 자를 자리, 화살표는 보는 방향」(다른 사례: 가이드 블록 GB-20)","https://hongyul67-cpu.github.io/basic-construction-master/handout/w09.html"],
    ["보충 · 쉬운 단계 「구멍 하나부터 단면 그리기」","https://hongyul67-cpu.github.io/basic-construction-master/handout/m3-plus.html"],
    ["실습 과제 · 절단 위치에 맞춰 단면 표현하기","section-cut.html#assignment"],
    ["같은 개념 · 단면 ① 단면도 — 3D 체험 1장 「왜 자르는가」","https://hongyul67-cpu.github.io/section-view-explorer/index.html?bp-slide=sx-1"],
    ["작도와 투상 전체 장 순서 · 8벌 180장","https://hongyul67-cpu.github.io/basic-construction-master/slide-order.html"]]],
    ["단면도란 무엇인가",[["이어서 · 9주 모듈 설명 「절단선은 자를 자리, 화살표는 보는 방향」","section-cut.html?w=9#slides"],
    ["응용 · 9주 유인물 「절단선은 자를 자리, 화살표는 보는 방향」(다른 사례: 가이드 블록 GB-20)","https://hongyul67-cpu.github.io/basic-construction-master/handout/w09.html"],
    ["보충 · 쉬운 단계 「구멍 하나부터 단면 그리기」","https://hongyul67-cpu.github.io/basic-construction-master/handout/m3-plus.html"],
    ["실습 과제 · 절단 위치에 맞춰 단면 표현하기","section-cut.html#assignment"],
    ["작도와 투상 전체 장 순서 · 8벌 180장","https://hongyul67-cpu.github.io/basic-construction-master/slide-order.html"]]],
    ["해칭 — 45°, 2~3mm",[["이어서 · 10주 모듈 설명 「절단면에 닿은 살에만 해칭」","section-cut.html?w=10#slides"],
    ["응용 · 10주 유인물 「잘린 살과 빈 곳, 그 너머의 모서리」(다른 사례: GB-20 단면 A-A)","https://hongyul67-cpu.github.io/basic-construction-master/handout/w10.html"],
    ["보충 · 쉬운 단계 「구멍 하나부터 단면 그리기」","https://hongyul67-cpu.github.io/basic-construction-master/handout/m3-plus.html"],
    ["실습 과제 · 절단 위치에 맞춰 단면 표현하기","section-cut.html#assignment"],
    ["같은 개념 · 단면 ① 단면도 — 3D 체험 11장 「해칭 = 잘린 살」","https://hongyul67-cpu.github.io/section-view-explorer/index.html?bp-slide=sx-11"],
    ["작도와 투상 전체 장 순서 · 8벌 180장","https://hongyul67-cpu.github.io/basic-construction-master/slide-order.html"]]],
    ["인접한 두 부품은 다르게",[["이어서 · 10주 모듈 설명 「절단면에 닿은 살에만 해칭」","section-cut.html?w=10#slides"],
    ["응용 · 10주 유인물 「잘린 살과 빈 곳, 그 너머의 모서리」(다른 사례: GB-20 단면 A-A)","https://hongyul67-cpu.github.io/basic-construction-master/handout/w10.html"],
    ["보충 · 쉬운 단계 「구멍 하나부터 단면 그리기」","https://hongyul67-cpu.github.io/basic-construction-master/handout/m3-plus.html"],
    ["실습 과제 · 절단 위치에 맞춰 단면 표현하기","section-cut.html#assignment"],
    ["작도와 투상 전체 장 순서 · 8벌 180장","https://hongyul67-cpu.github.io/basic-construction-master/slide-order.html"]]],
    ["절단선 · 화살표 · 문자",[["이어서 · 9주 모듈 설명 「절단선은 자를 자리, 화살표는 보는 방향」","section-cut.html?w=9#slides"],
    ["응용 · 9주 유인물 「절단선은 자를 자리, 화살표는 보는 방향」(다른 사례: 가이드 블록 GB-20)","https://hongyul67-cpu.github.io/basic-construction-master/handout/w09.html"],
    ["보충 · 쉬운 단계 「구멍 하나부터 단면 그리기」","https://hongyul67-cpu.github.io/basic-construction-master/handout/m3-plus.html"],
    ["실습 과제 · 절단 위치에 맞춰 단면 표현하기","section-cut.html#assignment"],
    ["작도와 투상 전체 장 순서 · 8벌 180장","https://hongyul67-cpu.github.io/basic-construction-master/slide-order.html"]]],
    ["① 온단면도 (전 단면도)",[["이어서 · 12주 모듈 설명 「단면 초안을 네 단계로 확인하기」","section-cut.html?w=12#slides"],
    ["응용 · 12주 유인물 「단면 초안의 틀린 곳 고치기」(다른 사례: 초안 확인 네 단계)","https://hongyul67-cpu.github.io/basic-construction-master/handout/w12.html"],
    ["보충 · 쉬운 단계 「구멍 하나부터 단면 그리기」","https://hongyul67-cpu.github.io/basic-construction-master/handout/m3-plus.html"],
    ["실습 과제 · 절단 위치에 맞춰 단면 표현하기","section-cut.html#assignment"],
    ["같은 개념 · 단면 ① 단면도 — 3D 체험 6장 「① 온단면도」","https://hongyul67-cpu.github.io/section-view-explorer/index.html?bp-slide=sx-6"],
    ["작도와 투상 전체 장 순서 · 8벌 180장","https://hongyul67-cpu.github.io/basic-construction-master/slide-order.html"]]],
    ["② 한쪽 단면도 (반단면도)",[["이어서 · 12주 모듈 설명 「단면 초안을 네 단계로 확인하기」","section-cut.html?w=12#slides"],
    ["응용 · 12주 유인물 「단면 초안의 틀린 곳 고치기」(다른 사례: 초안 확인 네 단계)","https://hongyul67-cpu.github.io/basic-construction-master/handout/w12.html"],
    ["보충 · 쉬운 단계 「구멍 하나부터 단면 그리기」","https://hongyul67-cpu.github.io/basic-construction-master/handout/m3-plus.html"],
    ["실습 과제 · 절단 위치에 맞춰 단면 표현하기","section-cut.html#assignment"],
    ["같은 개념 · 단면 ① 단면도 — 3D 체험 7장 「② 반단면도 (한쪽 단면도)」","https://hongyul67-cpu.github.io/section-view-explorer/index.html?bp-slide=sx-7"],
    ["작도와 투상 전체 장 순서 · 8벌 180장","https://hongyul67-cpu.github.io/basic-construction-master/slide-order.html"]]],
    ["③ 부분단면도",[["이어서 · 12주 모듈 설명 「단면 초안을 네 단계로 확인하기」","section-cut.html?w=12#slides"],
    ["응용 · 12주 유인물 「단면 초안의 틀린 곳 고치기」(다른 사례: 초안 확인 네 단계)","https://hongyul67-cpu.github.io/basic-construction-master/handout/w12.html"],
    ["보충 · 쉬운 단계 「구멍 하나부터 단면 그리기」","https://hongyul67-cpu.github.io/basic-construction-master/handout/m3-plus.html"],
    ["실습 과제 · 절단 위치에 맞춰 단면 표현하기","section-cut.html#assignment"],
    ["같은 개념 · 단면 ① 단면도 — 3D 체험 8장 「③ 부분단면도」","https://hongyul67-cpu.github.io/section-view-explorer/index.html?bp-slide=sx-8"],
    ["작도와 투상 전체 장 순서 · 8벌 180장","https://hongyul67-cpu.github.io/basic-construction-master/slide-order.html"]]],
    ["④ 계단 단면도",[["이어서 · 12주 모듈 설명 「단면 초안을 네 단계로 확인하기」","section-cut.html?w=12#slides"],
    ["응용 · 12주 유인물 「단면 초안의 틀린 곳 고치기」(다른 사례: 초안 확인 네 단계)","https://hongyul67-cpu.github.io/basic-construction-master/handout/w12.html"],
    ["보충 · 쉬운 단계 「구멍 하나부터 단면 그리기」","https://hongyul67-cpu.github.io/basic-construction-master/handout/m3-plus.html"],
    ["실습 과제 · 절단 위치에 맞춰 단면 표현하기","section-cut.html#assignment"],
    ["같은 개념 · 단면 ① 단면도 — 3D 체험 9장 「④ 계단 단면도」","https://hongyul67-cpu.github.io/section-view-explorer/index.html?bp-slide=sx-9"],
    ["작도와 투상 전체 장 순서 · 8벌 180장","https://hongyul67-cpu.github.io/basic-construction-master/slide-order.html"]]],
    ["⑤ 회전 도시 단면도",[["이어서 · 12주 모듈 설명 「단면 초안을 네 단계로 확인하기」","section-cut.html?w=12#slides"],
    ["응용 · 12주 유인물 「단면 초안의 틀린 곳 고치기」(다른 사례: 초안 확인 네 단계)","https://hongyul67-cpu.github.io/basic-construction-master/handout/w12.html"],
    ["보충 · 쉬운 단계 「구멍 하나부터 단면 그리기」","https://hongyul67-cpu.github.io/basic-construction-master/handout/m3-plus.html"],
    ["실습 과제 · 절단 위치에 맞춰 단면 표현하기","section-cut.html#assignment"],
    ["작도와 투상 전체 장 순서 · 8벌 180장","https://hongyul67-cpu.github.io/basic-construction-master/slide-order.html"]]],
    ["⑥ 조합에 의한 단면도",[["이어서 · 12주 모듈 설명 「단면 초안을 네 단계로 확인하기」","section-cut.html?w=12#slides"],
    ["응용 · 12주 유인물 「단면 초안의 틀린 곳 고치기」(다른 사례: 초안 확인 네 단계)","https://hongyul67-cpu.github.io/basic-construction-master/handout/w12.html"],
    ["보충 · 쉬운 단계 「구멍 하나부터 단면 그리기」","https://hongyul67-cpu.github.io/basic-construction-master/handout/m3-plus.html"],
    ["실습 과제 · 절단 위치에 맞춰 단면 표현하기","section-cut.html#assignment"],
    ["작도와 투상 전체 장 순서 · 8벌 180장","https://hongyul67-cpu.github.io/basic-construction-master/slide-order.html"]]],
    ["같은 부품은 같은 해칭",[["이어서 · 10주 모듈 설명 「절단면에 닿은 살에만 해칭」","section-cut.html?w=10#slides"],
    ["응용 · 10주 유인물 「잘린 살과 빈 곳, 그 너머의 모서리」(다른 사례: GB-20 단면 A-A)","https://hongyul67-cpu.github.io/basic-construction-master/handout/w10.html"],
    ["보충 · 쉬운 단계 「구멍 하나부터 단면 그리기」","https://hongyul67-cpu.github.io/basic-construction-master/handout/m3-plus.html"],
    ["실습 과제 · 절단 위치에 맞춰 단면 표현하기","section-cut.html#assignment"],
    ["작도와 투상 전체 장 순서 · 8벌 180장","https://hongyul67-cpu.github.io/basic-construction-master/slide-order.html"]]],
    ["글자·치수 자리는 끊는다",[["이어서 · 10주 모듈 설명 「절단면에 닿은 살에만 해칭」","section-cut.html?w=10#slides"],
    ["응용 · 10주 유인물 「잘린 살과 빈 곳, 그 너머의 모서리」(다른 사례: GB-20 단면 A-A)","https://hongyul67-cpu.github.io/basic-construction-master/handout/w10.html"],
    ["보충 · 쉬운 단계 「구멍 하나부터 단면 그리기」","https://hongyul67-cpu.github.io/basic-construction-master/handout/m3-plus.html"],
    ["실습 과제 · 절단 위치에 맞춰 단면 표현하기","section-cut.html#assignment"],
    ["작도와 투상 전체 장 순서 · 8벌 180장","https://hongyul67-cpu.github.io/basic-construction-master/slide-order.html"]]],
    ["아주 얇은 두께",[["이어서 · 10주 모듈 설명 「절단면에 닿은 살에만 해칭」","section-cut.html?w=10#slides"],
    ["응용 · 10주 유인물 「잘린 살과 빈 곳, 그 너머의 모서리」(다른 사례: GB-20 단면 A-A)","https://hongyul67-cpu.github.io/basic-construction-master/handout/w10.html"],
    ["보충 · 쉬운 단계 「구멍 하나부터 단면 그리기」","https://hongyul67-cpu.github.io/basic-construction-master/handout/m3-plus.html"],
    ["실습 과제 · 절단 위치에 맞춰 단면 표현하기","section-cut.html#assignment"],
    ["작도와 투상 전체 장 순서 · 8벌 180장","https://hongyul67-cpu.github.io/basic-construction-master/slide-order.html"]]],
    ["화살표가 바뀌면 그림이 바뀐다",[["이어서 · 9주 모듈 설명 「절단선은 자를 자리, 화살표는 보는 방향」","section-cut.html?w=9#slides"],
    ["응용 · 9주 유인물 「절단선은 자를 자리, 화살표는 보는 방향」(다른 사례: 가이드 블록 GB-20)","https://hongyul67-cpu.github.io/basic-construction-master/handout/w09.html"],
    ["보충 · 쉬운 단계 「구멍 하나부터 단면 그리기」","https://hongyul67-cpu.github.io/basic-construction-master/handout/m3-plus.html"],
    ["실습 과제 · 절단 위치에 맞춰 단면 표현하기","section-cut.html#assignment"],
    ["작도와 투상 전체 장 순서 · 8벌 180장","https://hongyul67-cpu.github.io/basic-construction-master/slide-order.html"]]],
    ["절단선을 잘못 그리면",[["이어서 · 9주 모듈 설명 「절단선은 자를 자리, 화살표는 보는 방향」","section-cut.html?w=9#slides"],
    ["응용 · 9주 유인물 「절단선은 자를 자리, 화살표는 보는 방향」(다른 사례: 가이드 블록 GB-20)","https://hongyul67-cpu.github.io/basic-construction-master/handout/w09.html"],
    ["보충 · 쉬운 단계 「구멍 하나부터 단면 그리기」","https://hongyul67-cpu.github.io/basic-construction-master/handout/m3-plus.html"],
    ["실습 과제 · 절단 위치에 맞춰 단면 표현하기","section-cut.html#assignment"],
    ["작도와 투상 전체 장 순서 · 8벌 180장","https://hongyul67-cpu.github.io/basic-construction-master/slide-order.html"]]],
    ["자르면 오히려 모른다",[["이어서 · 12주 모듈 설명 「단면 초안을 네 단계로 확인하기」","section-cut.html?w=12#slides"],
    ["응용 · 12주 유인물 「단면 초안의 틀린 곳 고치기」(다른 사례: 초안 확인 네 단계)","https://hongyul67-cpu.github.io/basic-construction-master/handout/w12.html"],
    ["보충 · 쉬운 단계 「구멍 하나부터 단면 그리기」","https://hongyul67-cpu.github.io/basic-construction-master/handout/m3-plus.html"],
    ["실습 과제 · 절단 위치에 맞춰 단면 표현하기","section-cut.html#assignment"],
    ["작도와 투상 전체 장 순서 · 8벌 180장","https://hongyul67-cpu.github.io/basic-construction-master/slide-order.html"]]],
    ["외워 둘 목록",[["이어서 · 12주 모듈 설명 「단면 초안을 네 단계로 확인하기」","section-cut.html?w=12#slides"],
    ["응용 · 12주 유인물 「단면 초안의 틀린 곳 고치기」(다른 사례: 초안 확인 네 단계)","https://hongyul67-cpu.github.io/basic-construction-master/handout/w12.html"],
    ["보충 · 쉬운 단계 「구멍 하나부터 단면 그리기」","https://hongyul67-cpu.github.io/basic-construction-master/handout/m3-plus.html"],
    ["실습 과제 · 절단 위치에 맞춰 단면 표현하기","section-cut.html#assignment"],
    ["작도와 투상 전체 장 순서 · 8벌 180장","https://hongyul67-cpu.github.io/basic-construction-master/slide-order.html"]]],
    ["리브·바퀴살은 해칭하지 않는다",[["이어서 · 12주 모듈 설명 「단면 초안을 네 단계로 확인하기」","section-cut.html?w=12#slides"],
    ["응용 · 12주 유인물 「단면 초안의 틀린 곳 고치기」(다른 사례: 초안 확인 네 단계)","https://hongyul67-cpu.github.io/basic-construction-master/handout/w12.html"],
    ["보충 · 쉬운 단계 「구멍 하나부터 단면 그리기」","https://hongyul67-cpu.github.io/basic-construction-master/handout/m3-plus.html"],
    ["실습 과제 · 절단 위치에 맞춰 단면 표현하기","section-cut.html#assignment"],
    ["작도와 투상 전체 장 순서 · 8벌 180장","https://hongyul67-cpu.github.io/basic-construction-master/slide-order.html"]]],
    ["대칭이면 절반만",[["이어서 · 12주 모듈 설명 「단면 초안을 네 단계로 확인하기」","section-cut.html?w=12#slides"],
    ["응용 · 12주 유인물 「단면 초안의 틀린 곳 고치기」(다른 사례: 초안 확인 네 단계)","https://hongyul67-cpu.github.io/basic-construction-master/handout/w12.html"],
    ["보충 · 쉬운 단계 「구멍 하나부터 단면 그리기」","https://hongyul67-cpu.github.io/basic-construction-master/handout/m3-plus.html"],
    ["실습 과제 · 절단 위치에 맞춰 단면 표현하기","section-cut.html#assignment"],
    ["작도와 투상 전체 장 순서 · 8벌 180장","https://hongyul67-cpu.github.io/basic-construction-master/slide-order.html"]]],
    ["같은 모양이 반복될 때",[["이어서 · 12주 모듈 설명 「단면 초안을 네 단계로 확인하기」","section-cut.html?w=12#slides"],
    ["응용 · 12주 유인물 「단면 초안의 틀린 곳 고치기」(다른 사례: 초안 확인 네 단계)","https://hongyul67-cpu.github.io/basic-construction-master/handout/w12.html"],
    ["보충 · 쉬운 단계 「구멍 하나부터 단면 그리기」","https://hongyul67-cpu.github.io/basic-construction-master/handout/m3-plus.html"],
    ["실습 과제 · 절단 위치에 맞춰 단면 표현하기","section-cut.html#assignment"],
    ["작도와 투상 전체 장 순서 · 8벌 180장","https://hongyul67-cpu.github.io/basic-construction-master/slide-order.html"]]],
    ["아주 긴 물체는 중간을 자른다",[["이어서 · 12주 모듈 설명 「단면 초안을 네 단계로 확인하기」","section-cut.html?w=12#slides"],
    ["응용 · 12주 유인물 「단면 초안의 틀린 곳 고치기」(다른 사례: 초안 확인 네 단계)","https://hongyul67-cpu.github.io/basic-construction-master/handout/w12.html"],
    ["보충 · 쉬운 단계 「구멍 하나부터 단면 그리기」","https://hongyul67-cpu.github.io/basic-construction-master/handout/m3-plus.html"],
    ["실습 과제 · 절단 위치에 맞춰 단면 표현하기","section-cut.html#assignment"],
    ["작도와 투상 전체 장 순서 · 8벌 180장","https://hongyul67-cpu.github.io/basic-construction-master/slide-order.html"]]],
    ["단면도 5종 한눈에",[["이어서 · 12주 모듈 설명 「단면 초안을 네 단계로 확인하기」","section-cut.html?w=12#slides"],
    ["응용 · 12주 유인물 「단면 초안의 틀린 곳 고치기」(다른 사례: 초안 확인 네 단계)","https://hongyul67-cpu.github.io/basic-construction-master/handout/w12.html"],
    ["보충 · 쉬운 단계 「구멍 하나부터 단면 그리기」","https://hongyul67-cpu.github.io/basic-construction-master/handout/m3-plus.html"],
    ["실습 과제 · 절단 위치에 맞춰 단면 표현하기","section-cut.html#assignment"],
    ["작도와 투상 전체 장 순서 · 8벌 180장","https://hongyul67-cpu.github.io/basic-construction-master/slide-order.html"]]],
    ["도면을 내기 전에 확인할 것",[["이어서 · 12주 모듈 설명 「단면 초안을 네 단계로 확인하기」","section-cut.html?w=12#slides"],
    ["응용 · 12주 유인물 「단면 초안의 틀린 곳 고치기」(다른 사례: 초안 확인 네 단계)","https://hongyul67-cpu.github.io/basic-construction-master/handout/w12.html"],
    ["보충 · 쉬운 단계 「구멍 하나부터 단면 그리기」","https://hongyul67-cpu.github.io/basic-construction-master/handout/m3-plus.html"],
    ["실습 과제 · 절단 위치에 맞춰 단면 표현하기","section-cut.html#assignment"],
    ["작도와 투상 전체 장 순서 · 8벌 180장","https://hongyul67-cpu.github.io/basic-construction-master/slide-order.html"]]]];
  L.forEach(function (s, i) {
    var row = ROWS[i];
    var title = String(s.t || '').replace(/<[^>]+>/g, '').replace(/\{\{([^}]*)\}\}/g, '$1').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
    if (!row || row[0] !== title) {           /* 원고의 장이 바뀌면 엉뚱한 자료를 붙이지 않는다 */
      if (W.console) console.warn('slide-materials: ' + (i + 1) + '장 제목 확인 필요 — ' + title);
      return;
    }
    s.materialId = 'sr-' + (i + 1);
    s.materials = row[1].map(function (m) { return { label: m[0], url: m[1] }; });
  });

  /* 과목 홈의 선생님 입구 옆에 작도와 투상 전체 장 순서를 둔다 */
  function entry() {
    var b = document.getElementById('openBoard') || document.getElementById('openBoardBtn') ||
      document.querySelector('[onclick="openBoard()"]');
    if (!b || document.getElementById('proj-order')) return b;
    var a = document.createElement('a');
    a.id = 'proj-order'; a.href = 'https://hongyul67-cpu.github.io/basic-construction-master/slide-order.html';
    a.textContent = '작도와 투상 전체 장 순서 · 장별 PC·A4 활동지';
    a.style.cssText = 'display:inline-block;margin:6px 10px;font-weight:700;color:inherit;text-decoration:underline;text-underline-offset:3px';
    b.insertAdjacentElement('afterend', a);
    return b;
  }
  /* 공용 활동지는 장 그림의 HTML을 복사한다. canvas 로 그린 그림은 빈 칸이 되므로
     화면에 그려진 같은 그림을 이미지로 옮긴다(PC 활동지와 A4 인쇄 모두 같은 그림). */
  function copyCanvas() {
    var dlg = document.getElementById('bp-sheet'), host = document.getElementById('bp-in');
    var fig = dlg && dlg.querySelector('.sheet-source-figure');
    if (!fig || !host) return;
    var src = host.querySelectorAll('.bp-fig canvas');
    fig.querySelectorAll('canvas').forEach(function (cv, k) {
      var img = document.createElement('img');
      img.setAttribute('data-cv', k); img.alt = (cv.parentNode && cv.parentNode.textContent.trim()) || '장 그림';
      cv.replaceWith(img);
    });
    fig.querySelectorAll('img[data-cv]').forEach(function (img) {
      var cv = src[Number(img.getAttribute('data-cv'))];
      if (!cv || !cv.width) return;
      try {
        var data = cv.toDataURL('image/png');
        if (img.src !== data) img.src = data;
        img.style.cssText = 'display:block;max-width:100%;height:auto;width:' + Math.round(cv.getBoundingClientRect().width || cv.width) + 'px';
      } catch (e) { /* 다른 출처 그림은 옮기지 않는다 */ }
    });
  }
  var sheetWatch = new MutationObserver(function () {
    if (!document.getElementById('bp-sheet')) return;
    copyCanvas(); setTimeout(copyCanvas, 120); setTimeout(copyCanvas, 600);
  });
  function watchSheet() { sheetWatch.observe(document.body, {childList: true, subtree: true}); }
  if (document.body) watchSheet(); else document.addEventListener('DOMContentLoaded', watchSheet);

  /* 장 주소로 들어오면 수업 슬라이드를 바로 연다 */
  var q = new URLSearchParams(location.search), tries = 0;
  function boot() {
    var b = entry();
    if (!(q.has('bp-slide') || q.has('bp-sheet'))) return;
    if (!W.BoardPro) { if (++tries < 40) setTimeout(boot, 150); return; }
    if (b && typeof b.click === 'function') b.click();
    else if (typeof W.openBoard === 'function') W.openBoard();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})(window);
