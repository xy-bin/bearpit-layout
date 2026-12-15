/* 玩家查询 · ID / 昵称（含备注里的旧昵称、移民名单名字）模糊匹配 */
(function () {
  'use strict';

  var DATA = window.PLAYERS_DATA || [];
  var META = window.PLAYERS_META || {};
  var $ = function (s) { return document.querySelector(s); };
  var input = $('#inQuery');
  var list = $('#resultList');
  var empty = $('#emptyState');
  var summary = $('#resultSummary');
  var countEl = $('#resultCount');
  var clearBtn = $('#btnClear');

  // 空白规范化：全角空格 / 不间断空格等统一成半角，并压缩连续空白
  function norm(s) {
    return String(s == null ? '' : s)
      .replace(/[\u00a0\u3000\s]+/g, ' ')
      .trim()
      .toLowerCase();
  }
  // 匹配用文本：去掉全部空白，方便「执 念」搜到「执念」
  function compact(s) { return norm(s).replace(/ /g, ''); }

  function indexOfHit(hay, needle) {
    if (!needle) return -1;
    var h = compact(hay), n = compact(needle);
    return h.indexOf(n);
  }

  // 一条记录的搜索文本：ID + 名称 + 联盟 + 移民区 + 移民时间 + 备注（旧昵称在备注里）
  function haystack(p) {
    return [p.id, p.name, p.alliance, p.region, p.date, p.note].join(' ');
  }

  function search(raw) {
    var keys = norm(raw).split(' ').filter(Boolean);
    if (!keys.length) return [];
    // 多关键词：每条记录要同时命中所有关键词
    var matched = DATA.filter(function (p) {
      var hay = compact(haystack(p));
      return keys.every(function (k) { return hay.indexOf(compact(k)) >= 0; });
    });
    // 排序：ID 精确 > ID 前缀 > 昵称精确 > 昵称前缀 > 其余
    var q = compact(keys[0]);
    matched.sort(function (a, b) {
      function score(p) {
        var id = compact(p.id), name = compact(p.name);
        if (id === q) return 0;
        if (id.indexOf(q) === 0) return 1;
        if (name === q) return 2;
        if (name.indexOf(q) === 0) return 3;
        return 4;
      }
      return score(a) - score(b) || (Number(a.no) || 0) - (Number(b.no) || 0);
    });
    return matched;
  }

  // 安全高亮：用 DOM 节点，不拼 innerHTML
  function appendHighlight(parent, text, keys) {
    var s = String(text == null ? '' : text);
    if (!keys.length) { parent.appendChild(document.createTextNode(s)); return; }
    var lower = s.toLowerCase();
    var hits = [];
    keys.forEach(function (k) {
      k = compact(k);
      if (!k) return;
      // 在 compact 文本里找位置映射回原文较复杂，这里按原文逐字符比对（忽略空白）
      var ci = 0, start = -1;
      for (var i = 0; i < lower.length; i++) {
        var ch = lower[i];
        if (/\s|\u00a0|\u3000/.test(ch)) continue;
        if (ch === k[ci]) {
          if (ci === 0) start = i;
          ci++;
          if (ci === k.length) { hits.push([start, i + 1]); ci = 0; start = -1; }
        } else {
          ci = (ch === k[0]) ? 1 : 0;
          start = ci === 1 ? i : -1;
        }
      }
    });
    if (!hits.length) { parent.appendChild(document.createTextNode(s)); return; }
    hits.sort(function (a, b) { return a[0] - b[0]; });
    var merged = [];
    hits.forEach(function (h) {
      var last = merged[merged.length - 1];
      if (last && h[0] <= last[1]) last[1] = Math.max(last[1], h[1]);
      else merged.push(h.slice());
    });
    var pos = 0;
    merged.forEach(function (h) {
      if (h[0] > pos) parent.appendChild(document.createTextNode(s.slice(pos, h[0])));
      var mark = document.createElement('mark');
      mark.className = 'hit';
      mark.textContent = s.slice(h[0], h[1]);
      parent.appendChild(mark);
      pos = h[1];
    });
    if (pos < s.length) parent.appendChild(document.createTextNode(s.slice(pos)));
  }

  function buildCard(p, keys) {
    var card = document.createElement('div');
    card.className = 'player-card';

    var top = document.createElement('div'); top.className = 'pc-top';
    var name = document.createElement('span'); name.className = 'pc-name';
    appendHighlight(name, p.name, keys);
    var id = document.createElement('span'); id.className = 'pc-id';
    id.textContent = p.id;
    id.title = '点击复制玩家ID';
    id.addEventListener('click', function () {
      copyText(p.id);
      id.textContent = '已复制 ✓';
      setTimeout(function () { id.textContent = p.id; }, 1200);
    });
    var ally = document.createElement('span');
    var allyVal = (p.alliance || '').trim();
    ally.className = 'pc-alliance' + (!allyVal || allyVal === '待确认' || allyVal === '无联盟信息' ? ' none' : '');
    appendHighlight(ally, allyVal || '未标注', keys);
    top.append(name, id, ally);

    var meta = document.createElement('div'); meta.className = 'pc-meta';
    [['所属联盟', p.alliance || '—'], ['移民区', p.region || '—'], ['移民时间', p.date || '—']].forEach(function (pair) {
      var span = document.createElement('span');
      var b = document.createElement('b');
      appendHighlight(b, pair[1], keys);
      span.append(document.createTextNode(pair[0] + '：'), b);
      meta.appendChild(span);
    });

    card.append(top, meta);

    if (p.note) {
      var note = document.createElement('div'); note.className = 'pc-note';
      appendHighlight(note, p.note, keys);
      card.appendChild(note);
    }
    return card;
  }

  function copyText(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).catch(function () { fallbackCopy(text); });
      } else fallbackCopy(text);
    } catch (e) { fallbackCopy(text); }
  }
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
  }

  function render() {
    var raw = input.value.trim();
    clearBtn.hidden = !raw;
    if (!raw) {
      list.textContent = '';
      empty.hidden = false;
      summary.textContent = '输入关键词开始查询';
      countEl.textContent = '';
      return;
    }
    empty.hidden = true;
    var keys = norm(raw).split(' ').filter(Boolean);
    var rows = search(raw);
    list.textContent = '';
    rows.forEach(function (p) { list.appendChild(buildCard(p, keys)); });

    var frag = document.createDocumentFragment();
    frag.appendChild(document.createTextNode('查询「'));
    var kw = document.createElement('b'); kw.textContent = raw; frag.appendChild(kw);
    frag.appendChild(document.createTextNode('」'));
    summary.textContent = '';
    summary.appendChild(frag);
    summary.appendChild(document.createTextNode(rows.length ? ' 的匹配结果' : ' 无匹配结果'));
    countEl.textContent = rows.length + ' 条 / 共 ' + DATA.length + ' 条';

    if (!rows.length) {
      var none = document.createElement('div');
      none.className = 'empty-state';
      none.style.padding = '48px 20px';
      var ic = document.createElement('div'); ic.className = 'empty-icon'; ic.textContent = '🔎';
      var t = document.createElement('div'); t.className = 'empty-title'; t.textContent = '没有找到匹配的玩家';
      var d = document.createElement('div'); d.className = 'empty-desc';
      d.textContent = '换个昵称或 ID 试试；旧昵称、移民名单名字（在备注里）也可以搜。';
      none.append(ic, t, d);
      list.appendChild(none);
    }
  }

  input.addEventListener('input', render);
  input.addEventListener('keydown', function (e) { if (e.key === 'Escape') { input.value = ''; render(); } });
  clearBtn.addEventListener('click', function () { input.value = ''; input.focus(); render(); });

  // 初始化元信息
  var metaEl = $('#metaInfo');
  if (metaEl) {
    metaEl.textContent = '清单共 ' + DATA.length + ' 人' + (META.updatedAt ? ' · 数据更新：' + META.updatedAt : '');
  }
  var stats = $('#stats');
  if (stats) stats.textContent = DATA.length + ' 名玩家 · 支持 ID / 昵称查询';
  render();

  // 暴露给自动化测试
  window.__playersSearch = search;
  window.__playersData = DATA;
})();
