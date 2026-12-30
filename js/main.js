(function () {
  const R = window.REGIONS, H = window.HERO;
  const $ = (s, el = document) => el.querySelector(s);
  const KAKAO = 'http://pf.kakao.com/_ICcSn/chat', TEL = 'tel:010-9675-0307';

  /* 카드 */
  const cardHTML = r => `
    <article class="card" data-id="${r.id}" data-tab="${r.tab}" tabindex="0">
      <div class="card-img"><img src="${r.img}" alt="${r.photoAlt || r.name}" loading="lazy"><span class="card-badge">${r.country}</span></div>
      <h3>${r.title}</h3>
      <p class="tags">${r.tags}</p>
      <div class="meta"><span class="days">${r.detail ? r.days : `추천 ${r.days}`}</span>${r.detail ? `<a class="ask" href="${r.detail}">상품 상세 보기</a>` : '<span class="ask">맞춤견적 <small>문의</small></span>'}</div>
    </article>`;
  ['sea', 'china'].forEach(a => { $('#cards-' + a).innerHTML = R.filter(r => r.area === a).map(cardHTML).join(''); });

  /* 탭 */
  document.querySelectorAll('.tabs').forEach(tabs => {
    tabs.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      tabs.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
      const t = b.dataset.tab;
      document.querySelectorAll('#cards-' + tabs.dataset.area + ' .card').forEach(c => c.classList.toggle('hide', t !== 'all' && c.dataset.tab !== t));
    });
  });

  /* 추천지역 아이콘 */
  const quickIds = ['danang', 'nhatrang', 'bangkok', 'laos', 'zhangjiajie', 'beijing', 'baekdu', 'shanghai'];
  $('#quickList').innerHTML = quickIds.map(id => { const r = R.find(x => x.id === id); return `<li><a href="#" data-open="${id}"><img src="${r.img}" alt="${r.name}" loading="lazy">${r.name}<small>${r.area === 'sea' ? '동남아' : '중국'}</small></a></li>`; }).join('');

  /* 지역 메뉴 */
  const sea = R.filter(r => r.area === 'sea'), cn = R.filter(r => r.area === 'china');
  const link = r => r.detail ? `<a href="${r.detail}">${r.name}</a>` : `<a href="#" data-open="${r.id}">${r.name}</a>`;
  $('#lnb').innerHTML = `<div class="lnb-row"><a href="#sea" class="grp">동남아</a>${sea.map(link).join('')}</div><div class="lnb-row"><a href="#china" class="grp">중국</a>${cn.map(link).join('')}</div>`;
  $('#allMenuInner').innerHTML = `<div><h5>동남아</h5><div class="am-links">${sea.map(link).join('')}</div></div><div><h5>중국</h5><div class="am-links">${cn.map(link).join('')}</div></div>`;
  $('#allMenuBtn').addEventListener('click', () => $('#allMenuPanel').classList.toggle('show'));

  /* 모달 */
  const modal = $('#modal');
  function openModal(html) { $('#modalBody').innerHTML = html; modal.classList.add('show'); document.body.style.overflow = 'hidden'; $('#allMenuPanel').classList.remove('show'); }
  function closeModal() { modal.classList.remove('show'); document.body.style.overflow = ''; }
  modal.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
  function openRegion(id) {
    const r = R.find(x => x.id === id); if (!r) return;
    if (r.detail) { window.location.assign(r.detail); return; }
    openModal(`
      <div class="md-img" style="background-image:url('${r.img}')"><h2><small>${r.country}</small>${r.name}</h2></div>
      <div class="md-body">
        <p class="lead">${r.desc}</p>
        <h4>대표 관광지</h4>
        <ul class="md-spots">${r.spots.map(s => `<li><span>▶${s[0]}</span> <b>${s[1]}</b></li>`).join('')}</ul>
        <div class="md-info"><span>추천 일정 ${r.days}</span><span>단체·가족·기업연수</span><span>일정·호텔 맞춤 조정</span></div>
        <div class="md-cta"><a class="k" href="${KAKAO}" target="_blank" rel="noopener">카카오톡 견적 문의</a><a class="t" href="${TEL}">전화 상담 010-9675-0307</a></div>
      </div>`);
  }
  document.addEventListener('click', e => {
    const o = e.target.closest('[data-open]'); if (o) { e.preventDefault(); openRegion(o.dataset.open); return; }
    const c = e.target.closest('.card'); if (c && !e.target.closest('a')) openRegion(c.dataset.id);
    if (!e.target.closest('#allMenuPanel, #allMenuBtn')) $('#allMenuPanel').classList.remove('show');
  });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.classList?.contains('card')) openRegion(e.target.dataset.id); });

  /* 사진 출처 */
  $('#creditBtn').addEventListener('click', () => {
    const C = window.CREDITS || {};
    openModal(`<div class="md-body"><h4 style="margin-top:0">사진 출처 (Wikimedia Commons)</h4><ul class="credit-list">${Object.entries(C).map(([k, v]) => `<li>${v.file} : ${v.art} / ${v.lic} - <a href="${v.page}" target="_blank" rel="noopener">원본</a></li>`).join('')}</ul></div>`);
  });

  /* 히어로 슬라이드 */
  $('#heroTrack').innerHTML = H.map((h, i) => `<div class="hero-slide${i ? '' : ' on'}" style="background-image:url('${h.img}')"></div>`).join('');
  $('#heroTotal').textContent = H.length;
  let cur = 0, timer;
  function show(i) {
    cur = (i + H.length) % H.length; const h = H[cur];
    document.querySelectorAll('.hero-slide').forEach((s, k) => s.classList.toggle('on', k === cur));
    $('#heroText').innerHTML = `<p class="kicker">${h.kicker}</p><h1>${h.title}</h1><p class="sub">${h.sub}</p><a href="#" class="go" data-open="${h.id}">자세히 보기</a>`;
    $('#heroNow').textContent = cur + 1;
    clearInterval(timer); timer = setInterval(() => show(cur + 1), 5500);
  }
  $('#heroPrev').onclick = () => show(cur - 1); $('#heroNext').onclick = () => show(cur + 1);
  show(0);

  /* 검색 */
  const input = $('#searchInput'), sug = $('#searchSuggest');
  const alias = { 다낭: 'danang', 호이안: 'danang', 나트랑: 'nhatrang', 달랏: 'nhatrang', 푸꾸옥: 'phuquoc', 하노이: 'halong', 하롱: 'halong', 방콕: 'bangkok', 파타야: 'bangkok', 치앙마이: 'chiangmai', 라오스: 'laos', 방비엥: 'laos', 루앙프라방: 'laos', 비엔티안: 'laos', 보홀: 'bohol', 세부: 'bohol', 필리핀: 'bohol', 장가계: 'zhangjiajie', 천문산: 'zhangjiajie', 봉황: 'fenghuang', 북경: 'beijing', 베이징: 'beijing', 만리장성: 'beijing', 백두산: 'baekdu', 연길: 'baekdu', 서안: 'xian', 시안: 'xian', 상해: 'shanghai', 상하이: 'shanghai', 항주: 'shanghai', 소주: 'shanghai', 하문: 'xiamen', 샤먼: 'xiamen', 운남: 'yunnan', 여강: 'yunnan', 곤명: 'yunnan', 베트남: 'danang', 태국: 'bangkok', 중국: 'zhangjiajie' };
  function match(q) {
    q = q.trim(); if (!q) return [];
    const ids = new Set();
    Object.entries(alias).forEach(([k, id]) => { if (k.includes(q) || q.includes(k)) ids.add(id); });
    R.forEach(r => { if ((r.name + r.title + r.tags).includes(q)) ids.add(r.id); });
    return [...ids].map(id => R.find(r => r.id === id));
  }
  input.addEventListener('input', () => {
    const m = match(input.value);
    sug.innerHTML = m.length ? m.map(r => `<li data-open="${r.id}">${r.name}<small>${r.area === 'sea' ? '동남아' : '중국'}</small></li>`).join('') : (input.value.trim() ? '<li data-none>찾는 지역이 없나요? 카카오톡으로 문의해 주세요</li>' : '');
    sug.classList.toggle('show', !!input.value.trim());
  });
  sug.addEventListener('click', e => { if (e.target.closest('[data-none]')) window.open(KAKAO); sug.classList.remove('show'); });
  $('#searchForm').addEventListener('submit', e => { e.preventDefault(); const m = match(input.value); if (m[0]) openRegion(m[0].id); else if (input.value.trim()) window.open(KAKAO); sug.classList.remove('show'); });
  document.addEventListener('click', e => { if (!e.target.closest('.search')) sug.classList.remove('show'); });

  /* 메뉴 활성화 */
  const secs = ['sea', 'china', 'group', 'guide'].map(id => document.getElementById(id));
  const navs = document.querySelectorAll('.gnb-main a');
  window.addEventListener('scroll', () => {
    let on = 'sea'; secs.forEach(s => { if (s.getBoundingClientRect().top < 200) on = s.id; });
    navs.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + on));
  }, { passive: true });
  document.querySelector('.qk-top').addEventListener('click', e => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); });
})();
