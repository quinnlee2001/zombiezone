/* 크랙 작품 소개 사이트 공통 틀 (2026-12-09 백야 RE 챗이 첫 판). 고치지 않고 복사해 쓴다.
   페이지가 갖출 것: <script type="application/json" id="site-data">{"people":{키:{...}}}</script>
   인물 칸: li[data-f][data-q] > button.pcard[data-p=키], 거르기: .filters button[data-f], 검색: #psearch, 개수: #pcount
   인물 창: dialog#pm, 장소: .ptabs button[data-place] + .place[data-place], 복사: button[data-copy]
   쪽에서 부를 때 꼬리를 붙인다: assets/crack-site.css?v=만든시각, assets/crack-site.js?v=만든시각 (틀이 바뀌어도 방문자 캐시에 옛 CSS가 남아 격자가 깨지지 않게, 2026-12-09 총괄) */
(function () {
  var D = {};
  try { D = JSON.parse(document.getElementById('site-data').textContent); } catch (e) {}
  var P = D.people || {};
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* 차례: 지금 절에 밑줄 */
  var links = $$('.toc a[href^="#"]');
  if (links.length && 'IntersectionObserver' in window) {
    var map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting && map[e.target.id]) {
          links.forEach(function (a) { a.classList.remove('on'); });
          map[e.target.id].classList.add('on');
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
  }

  /* 인물: 세력 거르기와 검색 */
  var items = $$('.people li[data-f]'), fbtn = $$('.filters button[data-f]'), q = $('#psearch'), cnt = $('#pcount'), empty = $('#pempty');
  var curF = 'all';
  function apply() {
    var t = q ? q.value.trim().toLowerCase() : '', n = 0;
    items.forEach(function (li) {
      var ok = (curF === 'all' || li.getAttribute('data-f').split(' ').indexOf(curF) >= 0) && (!t || li.getAttribute('data-q').toLowerCase().indexOf(t) >= 0);
      li.hidden = !ok; if (ok) n++;
    });
    if (cnt) cnt.textContent = n + ' / ' + items.length;
    if (empty) empty.hidden = n > 0;
  }
  function setF(f) {
    curF = f;
    fbtn.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-f') === f ? 'true' : 'false'); });
    apply();
  }
  fbtn.forEach(function (b) { b.addEventListener('click', function () { setF(b.getAttribute('data-f')); }); });
  if (q) q.addEventListener('input', apply);
  $$('[data-goto-f]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (q) q.value = '';
      setF(b.getAttribute('data-goto-f'));
      var s = document.getElementById('people'); if (s) s.scrollIntoView();
    });
  });
  apply();

  /* 인물 창 */
  var dlg = $('#pm'), cur = null;
  function visibleKeys() { return items.filter(function (li) { return !li.hidden; }).map(function (li) { return li.querySelector('[data-p]').getAttribute('data-p'); }); }
  function openP(k) {
    var p = P[k]; if (!p || !dlg) return; cur = k;
    /* 인물 창(2026-12-09 총괄, 〈히어로 관리국〉 벤치마크 8-5): 왼쪽 카드 원본(자르지 않음)·얽힌 사람·넘김, 오른쪽 경로·이름·직함·나이·성별·굵은 한 줄·문단·성격 칩·표.
       people[키]: name, path, role, age, sex(선택), line(굵은 한 줄), about(문단 2~4문장, 비밀 없이, 선택), chips[](칩마다 data-c="글자"가 붙어 theme.css에서 .pm .chips span[data-c^="S"]처럼 꾸밀 수 있음), rows[[머리,내용]],
       ties[[키, 관계 한 줄]](선택, 누르면 그 사람 창), bond(선택, 처음 인연 예: "🔒 경계"), card(카드 원본 경로) */
    var rows = (p.rows || []).map(function (r) { return '<tr><th>' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td></tr>'; }).join('');
    var ties = (p.ties || []).filter(function (t) { return P[t[0]]; }).map(function (t) {
      return '<button type="button" data-p="' + esc(t[0]) + '">' + esc(P[t[0]].name) + (t[1] ? '<small>' + esc(t[1]) + '</small>' : '') + '</button>';
    }).join('');
    var meta = [p.role, p.age, p.sex].filter(Boolean).map(esc).join(' · ');
    dlg.innerHTML = '<div class="in"><div class="pic"><img src="' + esc(p.card) + '" alt="' + esc(p.name) + ' 인물 카드" width="1216" height="832">' +
      (ties ? '<div><div class="path">얽힌 사람</div><div class="ties">' + ties + '</div></div>' : '') +
      '<div class="nav"><button type="button" data-step="-1">‹ 앞 사람</button><button type="button" data-step="1">다음 사람 ›</button></div></div>' +
      '<div class="txt"><div class="path">' + esc(p.path) + '</div><h3>' + esc(p.name) + '</h3><p class="ro">' + meta + '</p>' +
      '<p class="lead">' + esc(p.line) + '</p>' + (p.about ? '<p class="about">' + esc(p.about) + '</p>' : '') +
      '<div class="chips">' + (p.chips || []).map(function (c) { return '<span data-c="' + esc(c) + '">' + esc(c) + '</span>'; }).join('') + '</div>' +
      '<table>' + rows + (p.bond ? '<tr><th>처음 인연</th><td class="bond">' + esc(p.bond) + '</td></tr>' : '') + '</table></div></div>' +
      '<button type="button" class="x" aria-label="닫기">✕</button>';
    dlg.setAttribute('aria-label', p.name);
    dlg.querySelector('.x').addEventListener('click', function () { dlg.close(); });
    $$('[data-step]', dlg).forEach(function (b) {
      b.addEventListener('click', function () {
        var ks = visibleKeys(); if (!ks.length) ks = Object.keys(P);
        var i = ks.indexOf(cur); i = (i + Number(b.getAttribute('data-step')) + ks.length) % ks.length; openP(ks[i]);
      });
    });
    if (!dlg.open) dlg.showModal();
    dlg.querySelector('.txt').scrollTop = 0; dlg.scrollTop = 0;
  }
  if (dlg) {
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-p]');
      if (b) { e.preventDefault(); openP(b.getAttribute('data-p')); }
    });
    document.addEventListener('keydown', function (e) {
      if (!dlg.open) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { var s = dlg.querySelector('[data-step="' + (e.key === 'ArrowRight' ? 1 : -1) + '"]'); if (s) s.click(); }
    });
  }

  /* 주소 끝 #p-키 로 열면 그 인물 창을 연다(공유·패치노트 링크용) */
  if (location.hash.indexOf('#p-') === 0) openP(location.hash.slice(3));

  /* 장소 탭 */
  var tabs = $$('.ptabs button[data-place]'), panes = $$('.place[data-place]');
  function pick(k, focus) {
    tabs.forEach(function (t) { var on = t.getAttribute('data-place') === k; t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
    panes.forEach(function (p) { p.hidden = p.getAttribute('data-place') !== k; });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { pick(t.getAttribute('data-place')); });
    t.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return;
      e.preventDefault(); pick(tabs[(i + d + tabs.length) % tabs.length].getAttribute('data-place'), true);
    });
  });
  if (tabs.length) { var first = tabs.filter(function (t) { return t.getAttribute('aria-selected') === 'true'; })[0] || tabs[0]; pick(first.getAttribute('data-place')); }

  /* 복사 */
  $$('button[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = b.getAttribute('data-copy'), old = b.textContent;
      var done = function () { b.textContent = '복사됨'; setTimeout(function () { b.textContent = old; }, 1200); };
      if (navigator.clipboard) navigator.clipboard.writeText(t).then(done, done); else done();
    });
  });
})();
