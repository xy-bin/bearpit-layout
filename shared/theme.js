/* ============================================================
   全站主题切换器（所有页面共用，无依赖）
   - localStorage 持久化，跨页面 / 跨刷新保持
   - 在 <head> 同步执行，尽早套用主题避免闪白
   - 对外暴露 window.setSiteTheme(id) / window.getSiteTheme()
     id: 'default' | 'sci-blue' | 'pearl-white' | 'gold'
   ============================================================ */
(function () {
  'use strict';

  var KEY = 'wjdr_site_theme';
  var THEMES = [
    { id: 'default', name: '经典暗色', meta: '#0a141e' },
    { id: 'sci-blue', name: '蓝色科幻', meta: '#040b16' },
    { id: 'pearl-white', name: '珍珠白', meta: '#f7f8fa' },
    { id: 'gold', name: '鎏金', meta: '#120d06' }
  ];

  function read() {
    try {
      var v = localStorage.getItem(KEY);
      return v === 'sci-blue' || v === 'pearl-white' || v === 'gold' ? v : 'default';
    } catch (e) { return 'default'; }
  }

  function apply(id) {
    var t = THEMES.filter(function (x) { return x.id === id; })[0] || THEMES[0];
    var root = document.documentElement;
    if (t.id === 'default') root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', t.id);

    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', t.meta);

    var sw = document.querySelectorAll('.theme-opt');
    for (var i = 0; i < sw.length; i++) {
      var on = sw[i].getAttribute('data-theme') === t.id;
      sw[i].classList.toggle('active', on);
      sw[i].setAttribute('aria-checked', on ? 'true' : 'false');
    }
    window.__siteTheme = t.id;

    // 通知需要重绘的页面（熊坑 canvas 等）
    try {
      window.dispatchEvent(new CustomEvent('site-theme-change', { detail: { id: t.id } }));
    } catch (e) { /* 老浏览器忽略 */ }
  }

  window.getSiteTheme = function () { return window.__siteTheme || 'default'; };
  window.setSiteTheme = function (id) {
    var t = THEMES.filter(function (x) { return x.id === id; })[0] || THEMES[0];
    try { localStorage.setItem(KEY, t.id); } catch (e) { /* 隐私模式忽略 */ }
    apply(t.id);
    return t.id;
  };

  // 尽早套用（此时 body 可能还不存在，apply 不依赖 body）
  apply(read());

  function build() {
    if (!document.body || document.querySelector('.theme-switcher')) return;

    var wrap = document.createElement('div');
    wrap.className = 'theme-switcher';

    var panel = document.createElement('div');
    panel.className = 'theme-panel';
    panel.setAttribute('role', 'menu');
    panel.hidden = true;

    var title = document.createElement('div');
    title.className = 'theme-panel-title';
    title.textContent = 'THEME / 主题风格';
    panel.appendChild(title);

    THEMES.forEach(function (t) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'theme-opt';
      btn.setAttribute('data-theme', t.id);
      btn.setAttribute('role', 'menuitemradio');

      var sw = document.createElement('span');
      sw.className = 'theme-swatch ' + t.id;
      var name = document.createElement('span');
      name.className = 'theme-opt-name';
      name.textContent = t.name;
      var check = document.createElement('span');
      check.className = 'theme-opt-check';
      check.textContent = '✓';

      btn.appendChild(sw);
      btn.appendChild(name);
      btn.appendChild(check);
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        window.setSiteTheme(t.id);
      });
      panel.appendChild(btn);
    });

    var foot = document.createElement('div');
    foot.className = 'theme-panel-foot';
    foot.textContent = '选择自动保存，全站页面同步生效';
    panel.appendChild(foot);

    var fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 'theme-fab';
    fab.title = '切换主题风格';
    fab.setAttribute('aria-label', '切换主题风格');
    fab.textContent = '🎨';
    fab.addEventListener('click', function (e) {
      e.stopPropagation();
      panel.hidden = !panel.hidden;
      wrap.classList.toggle('open', !panel.hidden);
    });

    wrap.appendChild(panel);
    wrap.appendChild(fab);
    document.body.appendChild(wrap);
    apply(read());

    document.addEventListener('click', function (e) {
      if (!wrap.contains(e.target) && !panel.hidden) {
        panel.hidden = true;
        wrap.classList.remove('open');
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !panel.hidden) {
        panel.hidden = true;
        wrap.classList.remove('open');
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
