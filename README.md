# 포르쉐 코리아 모바일웹 MVP — 사용성 테스트 기반 개선판

JavaScript 인터랙션 버전(porsche-mvp-js)에 과업 기반 사용성 테스트를 실시하고, 발견한 문제를 고친 결과물입니다.

## 사용성 개선 6가지 (우선순위 순)

1. [높음] 시승 예약 내용이 고른 것과 다르게 표시 → 모델·색상·센터·일시를 localStorage에 저장해 확인·완료·내 구성까지 연결
2. [높음] 필터 칩·탭이 같은 페이지 링크라 반응 없음 → 버튼으로 바꾸고 JavaScript로 필터·탭 전환
3. [중간] 저장 버튼이 저장하지 않고 페이지 이동 → 제자리 저장 토글 + 알림, 내 구성에 실제 색상 표시
4. [중간] 홈 첫 화면 상담 버튼이 가격을 가림 → 대표 이미지를 지난 뒤에 표시
5. [중간] 밝은 슬라이드에서 헤더 글자 대비 1.34:1 → 상단 그림자로 6.27:1
6. [낮음] 작은 터치 영역·낮은 글자 대비 → 44px 확대, 단계 글자색 진하게

## 기존 기능

- 실행: `index.html`을 브라우저로 열기 (별도 설치·빌드 없음)
- 파일: HTML 11개 · `style.css` · `script.js` · 이미지 5개
- `script.js`는 모든 페이지가 함께 쓰며 `<script src="script.js" defer>`로 불러옵니다. 페이지마다 필요한 요소가 있을 때만 해당 기능이 실행됩니다.

## 인터랙션 5가지

| 번호 | 기능 | 페이지 | 이벤트 | 주요 내용 |
|---|---|---|---|---|
| 1 | 대표 모델 슬라이드 | index.html | click · pointerdown/up · visibilitychange | 점 클릭 · 좌우 스와이프 · 4초 자동 넘김, data-* 값으로 문구·링크 교체 |
| 2 | 외장 색상 선택 | model-911.html · model-macan.html | click | 선택 표시(is-on · aria-pressed)와 색상 이름 변경 |
| 3 | 시승 · 상담 바텀시트(모달) | index.html | click · keydown | ✕ · 바깥 영역 · Esc로 닫기, 배경 스크롤 잠금, 열기·닫기 애니메이션 |
| 4 | 시승 날짜 · 시간 선택 | drive-time.html → drive-confirm.html | click | 마감 시간 선택 불가, 시간 선택 전 '다음' 잠금, 선택값을 쿼리스트링으로 확인 화면에 전달 |
| 5 | 스크롤 효과 | 전체 | scroll(passive) | 헤더 그림자 · 홈 흰 헤더 전환, 300px 이후 '맨 위로' 버튼 |

## 문제 분석 및 해결

1. `<head>`에서 스크립트 실행 → 요소가 없어 null 오류 → `defer` 추가
2. 공용 스크립트가 없는 요소에 이벤트 연결 → 기능별 함수 + 요소 확인 후 실행
3. 색상 버튼이 첫 번째만 반응 → `querySelectorAll` + `forEach`
4. 슬라이드를 고른 직후 자동으로 넘어감 → `clearInterval` 후 타이머 재시작
5. 모달 애니메이션 생략 · Esc 미동작 · 배경 스크롤 → `requestAnimationFrame` · `keydown` · `overflow: hidden`
6. 시간 선택 오류(마감 선택, 미선택 진행, 날짜 미반영, 값 미전달) → 조건문 · `preventDefault` · `URLSearchParams`
7. 홈 헤더 전환 기준(404px)이 최대 스크롤(322px)보다 큼 → 기준 200px로 조정

- 서체: Pretendard (jsDelivr CDN)
