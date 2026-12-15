/* 工具箱：分类筛选 + 多关键词搜索（AND），DOM 渲染避免 XSS */
(function () {
  'use strict';
  var DATA = Array.isArray(window.TOOLBOX_DATA) ? window.TOOLBOX_DATA : [];
  var $ = function (id) { return document.getElementById(id); };
  var grid = $('toolGrid'), filters = $('filters'), inSearch = $('inSearch');
  var btnClear = $('btnClear'), empty = $('emptyState'), info = $('resultInfo');
  var activeCat = '', keyword = '';

  function norm(s) { return String(s == null ? '' : s).toLowerCase().replace(/[\s\u00a0\u3000]+/g, ''); }
  function keywords() { return inSearch.value.trim().split(/\s+/).filter(Boolean).map(norm); }
  function hay(t) { return norm([t.name, t.category, t.description, t.note].join(' ')); }

  function highlight(text, kws) {
    var frag = document.createDocumentFragment();
    if (!kws.length) { frag.appendChild(document.createTextNode(text)); return frag; }
    var lower = norm(text);
    // 依据规范化后的位置切分（去掉空白做匹配，映射回原串较复杂，退化为按原串 indexOf 高亮）
    var ranges = [], raw = String(text), rawLower = raw.toLowerCase();
    kws.forEach(function (kw) {
      var from = 0, idx;
      while ((idx = rawLower.indexOf(kw, from)) >= 0) { ranges.push([idx, idx + kw.length]); from = idx + kw.length; }
    });
    if (!ranges.length) { frag.appendChild(document.createTextNode(text)); return frag; }
    ranges.sort(function (a, b) { return a[0] - b[0]; });
    var merged = [], last = -1;
    ranges.forEach(function (r) {
      if (r[0] > last) { merged.push(r); last = r[1]; }
      else if (r[1] > last) { merged[merged.length - 1][1] = r[1]; last = r[1]; }
    });
    var pos = 0;
    merged.forEach(function (r) {
      if (r[0] > pos) frag.appendChild(document.createTextNode(raw.slice(pos, r[0])));
      var m = document.createElement('mark'); m.className = 'hit';
      m.textContent = raw.slice(r[0], r[1]); frag.appendChild(m); pos = r[1];
    });
    if (pos < raw.length) frag.appendChild(document.createTextNode(raw.slice(pos)));
    return frag;
  }

  function renderFilters() {
    var cats = [];
    DATA.forEach(function (t) { if (cats.indexOf(t.category) < 0) cats.push(t.category); });
    var all = document.createElement('button');
    all.className = 'filter-chip' + (activeCat === '' ? ' active' : '');
    all.type = 'button'; all.textContent = '全部 ' + DATA.length;
    all.addEventListener('click', function () { activeCat = ''; renderFilters(); render(); });
    filters.appendChild(all);
    cats.forEach(function (c) {
      var n = DATA.filter(function (t) { return t.category === c; }).length;
      var b = document.createElement('button');
      b.className = 'filter-chip' + (activeCat === c ? ' active' : '');
      b.type = 'button'; b.textContent = c + ' ' + n;
      b.addEventListener('click', function () { activeCat = c; renderFilters(); render(); });
      filters.appendChild(b);
    });
  }

  function buildCard(t, kws) {
    var card = document.createElement('a');
    card.className = 'tool-card'; card.href = t.url; card.setAttribute('data-id', t.id);

    var img = document.createElement('img');
    img.className = 'tool-thumb'; img.src = t.thumb; img.alt = t.name; img.loading = 'lazy';
    card.appendChild(img);

    var body = document.createElement('div'); body.className = 'tool-body';

    var head = document.createElement('div'); head.className = 'tool-head';
    var name = document.createElement('span'); name.className = 'tool-name';
    name.appendChild(highlight(t.name, kws)); head.appendChild(name);
    var cat = document.createElement('span'); cat.className = 'tool-cat'; cat.textContent = t.category;
    head.appendChild(cat);
    if (t.pinned) { var pin = document.createElement('span'); pin.className = 'tool-pin'; pin.textContent = '推荐'; head.appendChild(pin); }
    body.appendChild(head);

    var desc = document.createElement('div'); desc.className = 'tool-desc';
    desc.appendChild(highlight(t.description, kws)); body.appendChild(desc);

    if (t.note) { var note = document.createElement('div'); note.className = 'tool-note'; note.textContent = t.note; body.appendChild(note); }
    var go = document.createElement('span'); go.className = 'tool-go'; go.textContent = '进入工具 →'; body.appendChild(go);

    card.appendChild(body);
    return card;
  }

  function render() {
    grid.innerHTML = ''; filters.innerHTML = ''; renderFilters();
    var kws = keywords();
    var list = DATA.filter(function (t) {
      if (activeCat && t.category !== activeCat) return false;
      if (!kws.length) return true;
      var h = hay(t);
      return kws.every(function (k) { return h.indexOf(k) >= 0; });
    });
    list.forEach(function (t) { grid.appendChild(buildCard(t, kws)); });
    empty.hidden = list.length > 0;
    info.textContent = '共 ' + list.length + ' 款工具' + (activeCat ? ' · ' + activeCat : '') + (kws.length ? ' · 搜索「' + inSearch.value.trim() + '」' : '');
    btnClear.hidden = !inSearch.value;
    window.__toolboxCount = list.length;
    window.__toolboxVisible = list.map(function (t) { return t.id; });
  }

  inSearch.addEventListener('input', render);
  btnClear.addEventListener('click', function () { inSearch.value = ''; inSearch.focus(); render(); });
  $('stats').textContent = '共 ' + DATA.length + ' 款工具 · 战斗推演与活动助手';
  render();
})();
