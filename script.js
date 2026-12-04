/* =========================================================
   PORSCHE KOREA · Mobile Web MVP — JavaScript 인터랙션
   - 모든 페이지가 이 파일 하나를 함께 씀 (<script defer>)
   - 페이지마다 필요한 요소가 있을 때만 해당 기능을 실행
   ========================================================= */

/* ---------------------------------------------------------
   [인터랙션 1] 홈 대표 모델 슬라이드
   점(dot) 클릭 · 좌우 스와이프 · 4초 자동 넘김
   --------------------------------------------------------- */
function initHeroSlider() {
  const hero = document.querySelector('.hero');
  const slides = document.querySelectorAll('.hero__slide');
  const dots = document.querySelectorAll('.hero__dot');
  if (!hero || slides.length === 0) return;          // [수정 2] 슬라이드가 없는 페이지는 실행 안 함

  const badge = document.getElementById('heroBadge');
  const name = document.getElementById('heroName');
  const meta = document.getElementById('heroMeta');
  const link = document.getElementById('heroLink');
  const DELAY = 4000;
  let current = 0;
  let timer = null;

  function showSlide(index) {
    // 마지막 다음은 처음으로, 처음 이전은 마지막으로
    if (index >= slides.length) index = 0;
    if (index < 0) index = slides.length - 1;

    slides[current].classList.remove('is-on');
    dots[current].classList.remove('is-on');
    dots[current].setAttribute('aria-selected', 'false');

    current = index;
    const slide = slides[current];
    slide.classList.add('is-on');
    dots[current].classList.add('is-on');
    dots[current].setAttribute('aria-selected', 'true');

    // 슬라이드에 저장한 data-* 값으로 문구 · 링크 교체
    badge.textContent = slide.dataset.badge;
    name.textContent = slide.dataset.name;
    meta.textContent = slide.dataset.meta;
    link.setAttribute('href', slide.dataset.href);
  }

  // [수정 4] 사용자가 직접 넘기면 자동 넘김 타이머를 처음부터 다시 시작
  function restartTimer() {
    clearInterval(timer);
    timer = setInterval(function () { showSlide(current + 1); }, DELAY);
  }

  dots.forEach(function (dot, i) {
    dot.addEventListener('click', function () {
      showSlide(i);
      restartTimer();
    });
  });

  // 좌우 스와이프 (40px 이상 움직였을 때만)
  let startX = null;
  hero.addEventListener('pointerdown', function (e) { startX = e.clientX; });
  hero.addEventListener('pointerup', function (e) {
    if (startX === null) return;
    const moved = e.clientX - startX;
    if (Math.abs(moved) > 40) {
      showSlide(moved < 0 ? current + 1 : current - 1);
      restartTimer();
    }
    startX = null;
  });

  // 다른 탭을 보고 있을 때는 자동 넘김을 멈춤
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) clearInterval(timer);
    else restartTimer();
  });

  restartTimer();
}

/* ---------------------------------------------------------
   [인터랙션 2] 모델 상세 — 외장 색상 선택
   --------------------------------------------------------- */
function initSwatches() {
  const swatches = document.querySelectorAll('.swatch');  // [수정 3] 하나(querySelector)가 아니라 전부 선택
  const colorName = document.querySelector('.color-name');
  if (swatches.length === 0 || !colorName) return;

  swatches.forEach(function (swatch) {
    swatch.addEventListener('click', function () {
      swatches.forEach(function (s) {
        s.classList.remove('is-on');
        s.setAttribute('aria-pressed', 'false');
      });
      swatch.classList.add('is-on');
      swatch.setAttribute('aria-pressed', 'true');
      colorName.textContent = swatch.dataset.color;
    });
  });
}

/* ---------------------------------------------------------
   [인터랙션 3] 시승 · 상담 바텀시트(모달)
   열기 · 닫기(✕, 바깥 영역, Esc) · 배경 스크롤 잠금
   --------------------------------------------------------- */
function initConsultSheet() {
  const sheet = document.getElementById('consultSheet');
  const openBtn = document.getElementById('consultOpen');
  if (!sheet || !openBtn) return;

  const closeBtn = sheet.querySelector('.sheet__close');
  const panel = sheet.querySelector('.sheet__panel');

  function openSheet() {
    sheet.hidden = false;
    // [수정 5] hidden 해제 직후 한 프레임 뒤에 클래스를 붙여야 올라오는 애니메이션이 보임
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { sheet.classList.add('is-open'); });
    });
    document.body.style.overflow = 'hidden';          // 뒤 화면 스크롤 잠금
    openBtn.setAttribute('aria-expanded', 'true');
    closeBtn.focus();
  }

  function closeSheet() {
    if (sheet.hidden) return;
    sheet.classList.remove('is-open');
    document.body.style.overflow = '';
    openBtn.setAttribute('aria-expanded', 'false');
    // 내려가는 애니메이션이 끝난 뒤 숨김
    panel.addEventListener('transitionend', function () { sheet.hidden = true; }, { once: true });
    openBtn.focus();
  }

  openBtn.addEventListener('click', openSheet);
  sheet.querySelectorAll('[data-close]').forEach(function (el) {
    el.addEventListener('click', closeSheet);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeSheet();
  });
}

/* ---------------------------------------------------------
   [인터랙션 4] 시승 예약 — 날짜 · 시간 선택
   시간을 골라야 '다음' 버튼이 켜지고, 선택값을 확인 화면으로 전달
   --------------------------------------------------------- */
function initTimePicker() {
  const nextBtn = document.getElementById('nextBtn');
  const pickText = document.getElementById('pickText');
  if (!nextBtn || !pickText) return;

  const dateBtns = document.querySelectorAll('.date');
  const timeBtns = document.querySelectorAll('.time');
  const onDate = document.querySelector('.date.is-on');
  let picked = {
    day: onDate.querySelector('small').textContent,     // 예: 토
    date: onDate.querySelector('strong').textContent,   // 예: 12.6
    time: null
  };

  function update() {
    if (picked.time === null) {
      pickText.textContent = '시간을 선택해 주세요';
      nextBtn.classList.add('is-disabled');
      nextBtn.setAttribute('aria-disabled', 'true');
      return;
    }
    pickText.textContent = picked.date + '(' + picked.day + ') ' + picked.time + ' 선택';
    nextBtn.classList.remove('is-disabled');
    nextBtn.setAttribute('aria-disabled', 'false');
    // [수정 6] 선택한 값을 주소(쿼리스트링)에 담아 확인 화면으로 넘김
    nextBtn.href = 'drive-confirm.html?date=' + encodeURIComponent(picked.date) +
                   '&day=' + encodeURIComponent(picked.day) +
                   '&time=' + encodeURIComponent(picked.time);
  }

  dateBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      dateBtns.forEach(function (b) { b.classList.remove('is-on'); });
      btn.classList.add('is-on');
      picked.date = btn.querySelector('strong').textContent;
      picked.day = btn.querySelector('small').textContent;
      update();                                          // [수정 6] 날짜를 바꿔도 문구 갱신
    });
  });

  timeBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (btn.classList.contains('is-closed')) return;   // [수정 6] 마감된 시간은 선택 불가
      timeBtns.forEach(function (b) { b.classList.remove('is-on'); });
      btn.classList.add('is-on');
      picked.time = btn.textContent;
      update();
    });
  });

  // 시간을 고르기 전에는 다음 화면으로 넘어가지 않음
  nextBtn.addEventListener('click', function (e) {
    if (picked.time === null) e.preventDefault();
  });

  update();
}

/* 확인 화면 — 넘겨받은 날짜 · 시간 표시 */
function initConfirm() {
  const target = document.getElementById('pickedTime');
  if (!target) return;
  const params = new URLSearchParams(location.search);
  const date = params.get('date');   // 예: 12.7
  const day = params.get('day');
  const time = params.get('time');
  if (!date || !day || !time) return;                 // 값이 없으면 기본 문구 유지
  const parts = date.split('.');
  target.textContent = parts[0] + '월 ' + parts[1] + '일(' + day + ') ' + time;
}

/* ---------------------------------------------------------
   [인터랙션 5] 스크롤 — 헤더 그림자 · 맨 위로 버튼
   --------------------------------------------------------- */
function initScroll() {
  const header = document.querySelector('.header');
  const toTop = document.querySelector('.to-top');
  const fab = document.querySelector('.fab');
  if (!header) return;

  const isOverlay = header.classList.contains('header--overlay');
  // 홈은 대표 이미지를 200px 이상 내리면 흰 헤더로 바뀜, 나머지 페이지는 조금만 내려도 그림자
  const limit = isOverlay ? 200 : 10;
  let ticking = false;

  function onScroll() {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > limit);
    if (toTop) toTop.classList.toggle('is-show', y > 300);
    // [개선 4] 홈에서는 대표 이미지를 지나야 상담 버튼 표시 → 첫 화면 모델 가격을 가리지 않음
    if (fab && isOverlay) fab.classList.toggle('is-hidden', y < limit);
    ticking = false;
  }

  // 스크롤 이벤트는 매우 자주 발생 → 한 프레임에 한 번만 처리
  window.addEventListener('scroll', function () {
    if (!ticking) {
      requestAnimationFrame(onScroll);
      ticking = true;
    }
  }, { passive: true });

  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
  onScroll();
}

/* =========================================================
   사용성 테스트 개선 — 화면 구현 평가에서 추가
   ========================================================= */

/* 브라우저 저장소(localStorage) — 막혀 있으면 오류 없이 넘어감 */
const store = {
  get: function (key) {
    try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; }
  },
  set: function (key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* 저장 불가 시 무시 */ }
  }
};
const MODEL_INFO = {
  '911 Carrera GTS': { img: '911.jpg', page: 'model-911.html', price: '₩247,300,000부터' },
  'Macan 4 Electric': { img: 'macan.jpg', page: 'model-macan.html', price: '₩132,900,000부터' }
};
function formatDate(date, day) {          // '12.8', '월' → '12월 8일(월)'
  const parts = date.split('.');
  return parts[0] + '월 ' + parts[1] + '일(' + day + ')';
}

/* [개선 1] 시승 예약 — 고른 모델 · 색상 · 센터 · 일시가 끝까지 이어지도록 */
function initReservation() {
  const draft = store.get('driveDraft') || {};
  function saveDraft(values) {
    Object.assign(draft, values);
    store.set('driveDraft', draft);
  }

  // 모델 상세: '이 구성으로 시승 예약' → 모델 · 선택한 색상 저장
  const detail = document.querySelector('.detail[data-model]');
  const driveBtn = document.querySelector('.js-drive');
  if (detail && driveBtn) {
    driveBtn.addEventListener('click', function () {
      saveDraft({ model: detail.dataset.model, color: document.querySelector('.color-name').textContent });
    });
  }

  // 1단계 센터: 시승 모델 안내 문구 + 고른 센터 저장
  const driveModel = document.getElementById('driveModel');
  if (driveModel && draft.model) {
    driveModel.textContent = '시승 모델 ' + draft.model + ' · ' + (draft.color || 'GT 실버');
  }
  document.querySelectorAll('.option[data-center]').forEach(function (opt) {
    opt.addEventListener('click', function () {
      saveDraft({ center: opt.dataset.center });
    });
  });

  // 2단계 일시: '다음'을 누르면 날짜 · 시간 저장
  const nextBtn = document.getElementById('nextBtn');
  if (nextBtn) {
    nextBtn.addEventListener('click', function () {
      const date = document.querySelector('.date.is-on');
      const time = document.querySelector('.time.is-on');
      if (!time) return;
      saveDraft({
        date: date.querySelector('strong').textContent,
        day: date.querySelector('small').textContent,
        time: time.textContent
      });
    });
  }

  // 3단계 확인: 저장한 값으로 표시, '예약 확정' 시 예약 내역으로 저장
  const cfModel = document.getElementById('cfModel');
  if (cfModel) {
    if (draft.model) cfModel.textContent = draft.model;
    if (draft.color) document.getElementById('cfColor').textContent = draft.color + ' · 선택한 구성';
    if (draft.center) document.getElementById('cfCenter').textContent = draft.center;
    if (draft.date && draft.time && !location.search) {
      document.getElementById('pickedTime').textContent = formatDate(draft.date, draft.day) + ' ' + draft.time;
    }
    document.getElementById('confirmBtn').addEventListener('click', function () {
      store.set('driveReservation', {
        model: draft.model || '911 Carrera GTS',
        color: draft.color || 'GT 실버',
        center: draft.center || '포르쉐 센터 서초',
        when: document.getElementById('pickedTime').textContent
      });
    });
  }

  // 완료 · 내 구성: 확정한 예약 표시
  const res = store.get('driveReservation');
  if (!res) return;
  const doneInfo = document.getElementById('doneInfo');
  if (doneInfo) doneInfo.textContent = res.when + ' · ' + res.center;
  const resModel = document.getElementById('resModel');
  if (resModel) {
    resModel.textContent = res.model + ' 시승';
    document.getElementById('resInfo').textContent = res.when + ' · ' + res.center;
    document.getElementById('resColor').textContent = res.color + ' · 선택한 구성 첨부됨';
    // 사후관리: 길안내를 예약한 센터의 지도 검색으로 연결
    const map = document.getElementById('resMap');
    if (map) map.href = 'https://map.naver.com/p/search/' + encodeURIComponent(res.center);
  }
}

/* [개선 3] 저장 버튼 — 페이지 이동 없이 현재 구성(모델 · 색상) 저장 */
function initSaveConfig() {
  const saveBtn = document.querySelector('.save');
  const detail = document.querySelector('.detail[data-model]');
  const toast = document.getElementById('toast');
  if (saveBtn && detail) {
    const model = detail.dataset.model;
    const saved = store.get('savedConfig');
    if (saved && saved.model === model) {
      saveBtn.setAttribute('aria-pressed', 'true');
      saveBtn.textContent = '♥ 저장됨';
    }
    let toastTimer = null;
    saveBtn.addEventListener('click', function () {
      const isSaved = saveBtn.getAttribute('aria-pressed') === 'true';
      const color = document.querySelector('.color-name').textContent;
      if (isSaved) {
        store.set('savedConfig', null);
        saveBtn.setAttribute('aria-pressed', 'false');
        saveBtn.textContent = '♡ 저장';
        toast.innerHTML = '<span>저장을 취소했어요</span>';
      } else {
        store.set('savedConfig', { model: model, color: color });
        saveBtn.setAttribute('aria-pressed', 'true');
        saveBtn.textContent = '♥ 저장됨';
        toast.innerHTML = '<span>' + model + ' · ' + color + ' 저장</span><a href="my.html">내 구성 보기</a>';
      }
      toast.hidden = false;
      clearTimeout(toastTimer);
      toastTimer = setTimeout(function () { toast.hidden = true; }, 3000);
    });
  }

  // 내 구성 화면: 저장한 구성 표시
  const savedCard = document.getElementById('savedCard');
  const savedConfig = store.get('savedConfig');
  if (savedCard && savedConfig && MODEL_INFO[savedConfig.model]) {
    const info = MODEL_INFO[savedConfig.model];
    savedCard.href = info.page;
    document.getElementById('savedImg').src = info.img;
    document.getElementById('savedImg').alt = savedConfig.model;
    document.getElementById('savedModel').textContent = savedConfig.model;
    document.getElementById('savedInfo').textContent = info.price + ' · ' + savedConfig.color;
  }
}

/* [개선 2] 모델 필터 칩 — 누르면 해당 파워트레인만 표시 */
function initModelFilter() {
  const chips = document.querySelectorAll('.chip[data-filter]');
  const rows = document.querySelectorAll('.model-row[data-type]');
  const count = document.getElementById('resultCount');
  if (chips.length === 0) return;

  function applyFilter(chip) {
      const filter = chip.dataset.filter;
      chips.forEach(function (c) {
        c.classList.toggle('is-on', c === chip);
        c.setAttribute('aria-pressed', c === chip ? 'true' : 'false');
      });
      let shown = 0;
      rows.forEach(function (row) {
        const match = filter === 'all' || row.dataset.type.split(' ').indexOf(filter) !== -1;
        row.hidden = !match;
        if (match) shown++;
      });
      count.textContent = (filter === 'all' ? '' : filter + ' ') + shown + '개 모델';
  }

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () { applyFilter(chip); });
  });

  // 사후관리: 전체 메뉴 'E-Performance'(models.html?type=전기)로 들어오면 전기 필터 적용
  const type = new URLSearchParams(location.search).get('type');
  const start = type && document.querySelector('.chip[data-filter="' + type + '"]');
  if (start) applyFilter(start);
}

/* [개선 2] 세그먼트 탭(즉시 출고 · 내 구성) — 누르면 해당 내용으로 전환 */
function initTabs() {
  document.querySelectorAll('.segment[role="tablist"]').forEach(function (list) {
    const tabs = list.querySelectorAll('[role="tab"]');
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        tabs.forEach(function (t) {
          const on = t === tab;
          t.classList.toggle('is-on', on);
          t.setAttribute('aria-selected', on ? 'true' : 'false');
          document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
        });
      });
    });
    // 처음에는 선택된 탭의 내용만 표시
    tabs.forEach(function (t) {
      document.getElementById(t.getAttribute('aria-controls')).hidden = t.getAttribute('aria-selected') !== 'true';
    });
  });
}

/* 실행 — defer 로 불러오므로 HTML을 다 읽은 뒤 실행됨 [수정 1] */
initHeroSlider();
initSwatches();
initConsultSheet();
initTimePicker();
initConfirm();
initScroll();
initReservation();
initSaveConfig();
initModelFilter();
initTabs();
