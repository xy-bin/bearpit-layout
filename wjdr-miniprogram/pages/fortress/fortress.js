var STORAGE_KEY = 'wjdr_mp_fortress_state_v2';

var DEFAULT = {
  alliances: ['VOE', 'TOT', 'VCR'],
  notice: '19点开始发奖励 注意通知换盟领取',
  rows: [
    { al: 'VOE', fort: '3 号要塞', time: '10:00', who: '' },
    { al: 'TOT', fort: '4 号堡垒', time: '10:05', who: '' },
    { al: 'VOE', fort: '4 号要塞', time: '12:00', who: '' },
    { al: 'TOT', fort: '2 号堡垒', time: '12:05', who: '' },
    { al: 'VCR', fort: '7 号堡垒', time: '12:10', who: '' },
    { al: 'VOE', fort: '12 号堡垒', time: '15:00', who: '' },
    { al: 'VOE', fort: '5 号堡垒', time: '15:00', who: '' },
    { al: 'VOE', fort: '6 号堡垒', time: '15:00', who: '' },
    { al: 'TOT', fort: '3 号堡垒', time: '15:15', who: '' }
  ],
  exp: { title: '堡垒要塞具体时间人员', sub: '无尽冬日 · 堡垒开启时间表', foot: '永誓盟 · 工具站' }
};

var FACILITIES = (function () {
  var list = [];
  for (var i = 1; i <= 12; i++) list.push(i + ' 号堡垒');
  for (var j = 1; j <= 4; j++) list.push(j + ' 号要塞');
  return list;
})();

var COLOR_OPTIONS = [
  { name: '蓝', value: '#1769a8' },
  { name: '红', value: '#e05555' },
  { name: '金', value: '#e8b93c' },
  { name: '紫', value: '#a970e8' },
  { name: '绿', value: '#38c870' },
  { name: '青', value: '#3f9ad8' },
  { name: '灰', value: '#708fae' }
];

var REWARD_ITEMS = [
  { key: 'none', name: '不显示', qty: '', color: '#9aa7b0', img: '' },
  { key: 'petBox', name: '宠物箱子', qty: '100', color: '#e8b93c', img: 'pet-box.png' },
  { key: 'fireCrystal', name: '火晶', qty: '600', color: '#e05555', img: 'fire-crystal.png' },
  { key: 'equipBox', name: '装备箱子', qty: '150', color: '#708fae', img: 'equip-box.png' },
  { key: 'heroShard', name: '英雄碎片', qty: '420', color: '#e8b93c', img: 'hero-shard.png' },
  { key: 'petStone', name: '宠物石头', qty: '600', color: '#8fb0cc', img: 'pet-stone.png' },
  { key: 'screw', name: '螺丝', qty: '500', color: '#a970e8', img: 'screw.png' },
  { key: 'boost', name: '通用加速', qty: '400', color: '#3f9ad8', img: 'boost.png' },
  { key: 'penetratePill', name: '穿透大药', qty: '60', color: '#e79a45', img: 'penetrate-pill.png' },
  { key: 'teleport', name: '高迁', qty: '90', color: '#bd84dd', img: 'teleport.png' },
  { key: 'hpPill', name: '生命大药', qty: '60', color: '#38c870', img: 'hp-pill.png' },
  { key: 'marchPill', name: '出征大药', qty: '60', color: '#ffa05c', img: 'march-pill.png' }
];

var FORT_REWARDS = {
  '1号堡垒': 'hpPill', '5号堡垒': 'hpPill', '9号堡垒': 'hpPill',
  '2号堡垒': 'petStone', '6号堡垒': 'petStone', '10号堡垒': 'petStone',
  '3号堡垒': 'screw', '7号堡垒': 'screw', '11号堡垒': 'screw',
  '4号堡垒': 'boost', '8号堡垒': 'boost', '12号堡垒': 'boost',
  '1号要塞': 'petBox', '2号要塞': 'heroShard', '3号要塞': 'fireCrystal', '4号要塞': 'equipBox'
};

var EXPORT_COLS = [
  { key: 'al', label: '联盟' },
  { key: 'fort', label: '堡垒要塞' },
  { key: 'reward', label: '奖励' },
  { key: 'time', label: '时间' },
  { key: 'who', label: '开集结人员' }
];

function rewardKey(s) {
  return String(s || '').replace(/\s+/g, '')
    .replace(/[０-９]/g, function (ch) { return String.fromCharCode(ch.charCodeAt(0) - 0xFEE0); })
    .replace(/號/g, '号').replace(/壘/g, '垒');
}

function rewardFor(name, overrides) {
  var key = rewardKey(name);
  if (!FORT_REWARDS[key]) return null;
  var item = Object.prototype.hasOwnProperty.call(overrides || {}, key) ? overrides[key] : FORT_REWARDS[key];
  if (item === 'none') return null;
  var found = null;
  REWARD_ITEMS.forEach(function (r) { if (r.key === item) found = r; });
  return found;
}

function cloneDefault() {
  var s = JSON.parse(JSON.stringify(DEFAULT));
  s.rows.forEach(function (r, i) {
    r.id = 'd' + i;
    r.alIdx = Math.max(0, s.alliances.indexOf(r.al));
  });
  return s;
}

Page({
  data: {
    alliances: [],
    allianceColors: {},
    colorOptions: COLOR_OPTIONS,
    colorNames: COLOR_OPTIONS.map(function (c) { return c.name; }),
    rows: [],
    notice: '',
    exp: DEFAULT.exp,
    exportCols: ['al', 'fort', 'time', 'who'],
    exportColsMeta: EXPORT_COLS,
    exportColsView: [],
    alliancesView: [],
    excluded: [],
    excludedRowIds: [],
    rewardOverrides: {},
    rewardItems: REWARD_ITEMS,
    rewardView: REWARD_ITEMS.filter(function (r) { return r.key !== 'none'; }),
    rewardNames: REWARD_ITEMS.map(function (r) { return r.name; }),
    showRewardPicker: false,
    rewardRowId: '',
    undoState: null,
    showAddAl: false,
    newAl: '',
    stats: ''
  },

  onLoad: function () {
    this.load();
  },

  load: function () {
    var state = null;
    try { state = wx.getStorageSync(STORAGE_KEY); } catch (_) { state = null; }
    if (!state || !Array.isArray(state.rows)) state = cloneDefault();
    var alliances = Array.isArray(state.alliances) && state.alliances.length ? state.alliances : DEFAULT.alliances.slice();
    state.rows.forEach(function (r, i) {
      if (!r.id) r.id = 'r' + Date.now() + i;
      r.alIdx = Math.max(0, alliances.indexOf(r.al));
    });
    this.setData({
      alliances: alliances,
      allianceColors: state.allianceColors || {},
      rows: state.rows,
      notice: state.notice || '',
      exp: state.exp || DEFAULT.exp,
      exportCols: Array.isArray(state.exportCols) && state.exportCols.length ? state.exportCols : ['al', 'fort', 'time', 'who'],
      excluded: state.excluded || [],
      excludedRowIds: state.excludedRowIds || [],
      rewardOverrides: state.rewardOverrides || {},
      undoState: null
    }, this.decorate);
  },

  decorate: function () {
    var self = this;
    var exportColsView = EXPORT_COLS.map(function (c) {
      return { key: c.key, label: c.label, checked: self.data.exportCols.indexOf(c.key) >= 0 };
    });
    var alliancesView = this.data.alliances.map(function (al) {
      return {
        name: al,
        color: self.data.allianceColors[al] || '#1769a8',
        excluded: self.data.excluded.indexOf(al) >= 0
      };
    });
    var rows = this.data.rows.map(function (r) {
      r.exportFlag = self.data.excludedRowIds.indexOf(r.id) < 0;
      return r;
    });
    var filled = rows.filter(function (r) { return !!r.time; }).length;
    this.setData({
      exportColsView: exportColsView,
      alliancesView: alliancesView,
      rows: rows,
      stats: rows.length + ' 座堡垒 · 已填时间 ' + filled + ' · 联盟 ' + alliancesView.length + ' 个'
    });
  },

  persist: function () {
    try {
      wx.setStorageSync(STORAGE_KEY, {
        v: 2,
        alliances: this.data.alliances,
        allianceColors: this.data.allianceColors,
        rows: this.data.rows,
        notice: this.data.notice,
        exp: this.data.exp,
        exportCols: this.data.exportCols,
        excluded: this.data.excluded,
        excludedRowIds: this.data.excludedRowIds,
        rewardOverrides: this.data.rewardOverrides
      });
    } catch (_) {}
    this.decorate();
  },

  onNoticeInput: function (e) {
    this.setData({ notice: e.detail.value }, this.persist);
  },

  onExpInput: function (e) {
    var field = e.currentTarget.dataset.field;
    var exp = this.data.exp;
    exp[field] = e.detail.value;
    this.setData({ exp: exp }, this.persist);
  },

  onFieldInput: function (e) {
    var d = e.currentTarget.dataset;
    var rows = this.data.rows.slice();
    if (!rows[Number(d.index)]) return;
    rows[Number(d.index)][d.field] = e.detail.value;
    this.setData({ rows: rows }, this.persist);
  },

  onAlChange: function (e) {
    var idx = Number(e.currentTarget.dataset.index);
    var rows = this.data.rows.slice();
    rows[idx].alIdx = Number(e.detail.value);
    rows[idx].al = this.data.alliances[rows[idx].alIdx] || '';
    this.setData({ rows: rows }, this.persist);
  },

  onTimeChange: function (e) {
    var idx = Number(e.currentTarget.dataset.index);
    var rows = this.data.rows.slice();
    rows[idx].time = e.detail.value;
    this.setData({ rows: rows }, this.persist);
  },

  addRow: function () {
    var rows = this.data.rows.slice();
    rows.push({ id: 'r' + Date.now(), al: this.data.alliances[0] || '', alIdx: 0, fort: '新堡垒', time: '', who: '' });
    this.setData({ rows: rows }, this.persist);
  },

  removeRow: function (e) {
    var id = e.currentTarget.dataset.id;
    var self = this;
    wx.showModal({
      title: '删除设施',
      content: '确定删除这一行吗？',
      success: function (res) {
        if (!res.confirm) return;
        self.setData({
          rows: self.data.rows.filter(function (r) { return r.id !== id; }),
          excludedRowIds: self.data.excludedRowIds.filter(function (x) { return x !== id; })
        }, self.persist);
      }
    });
  },

  moveRow: function (e) {
    var d = e.currentTarget.dataset;
    var i = Number(d.index);
    var t = i + Number(d.dir);
    var rows = this.data.rows.slice();
    if (t < 0 || t >= rows.length) return;
    var tmp = rows[i]; rows[i] = rows[t]; rows[t] = tmp;
    this.setData({ rows: rows }, this.persist);
  },

  sortByTime: function () {
    var rows = this.data.rows.slice();
    rows.sort(function (a, b) {
      if (!a.time) return 1;
      if (!b.time) return -1;
      return String(a.time).localeCompare(String(b.time));
    });
    this.setData({ rows: rows }, this.persist);
    wx.showToast({ title: '已按时间排序', icon: 'none' });
  },

  clearTime: function () {
    var self = this;
    wx.showModal({
      title: '清空时间',
      content: '保留联盟和人员，只清空全部开启时间，确定吗？',
      success: function (res) {
        if (!res.confirm) return;
        var rows = self.data.rows.map(function (r) { r.time = ''; return r; });
        self.setData({ rows: rows }, self.persist);
      }
    });
  },

  init16: function () {
    var rows = this.data.rows.slice();
    var existing = {};
    rows.forEach(function (r) { existing[r.fort] = true; });
    FACILITIES.forEach(function (name) {
      if (!existing[name]) rows.push({ id: 'r' + Date.now() + Math.random(), al: '', alIdx: 0, fort: name, time: '', who: '' });
    });
    this.setData({ rows: rows }, this.persist);
    wx.showToast({ title: '已生成 16 座设施', icon: 'none' });
  },

  showAddAlliance: function () {
    this.setData({ showAddAl: true, newAl: '' });
  },

  onNewAlInput: function (e) {
    this.setData({ newAl: e.detail.value });
  },

  cancelAddAl: function () {
    this.setData({ showAddAl: false, newAl: '' });
  },

  confirmAddAl: function () {
    var name = String(this.data.newAl || '').trim();
    if (!name) return;
    if (this.data.alliances.indexOf(name) >= 0) {
      wx.showToast({ title: '联盟已存在', icon: 'none' });
      return;
    }
    var alliances = this.data.alliances.concat([name]);
    this.setData({ alliances: alliances, showAddAl: false, newAl: '' }, this.persist);
  },

  onAlColorChange: function (e) {
    var al = e.currentTarget.dataset.al;
    var idx = Number(e.detail.value);
    var colors = this.data.allianceColors;
    colors[al] = COLOR_OPTIONS[idx].value;
    this.setData({ allianceColors: colors }, this.persist);
  },

  toggleCol: function (e) {
    var key = e.currentTarget.dataset.key;
    var cols = this.data.exportCols.slice();
    var i = cols.indexOf(key);
    if (i >= 0) {
      if (cols.length === 1) {
        wx.showToast({ title: '至少保留一列', icon: 'none' });
        return;
      }
      cols.splice(i, 1);
    } else {
      cols.push(key);
    }
    this.setData({ exportCols: cols }, this.persist);
  },

  toggleExcludeAl: function (e) {
    var al = e.currentTarget.dataset.al;
    var list = this.data.excluded.slice();
    var i = list.indexOf(al);
    if (i >= 0) list.splice(i, 1); else list.push(al);
    this.setData({ excluded: list }, this.persist);
  },

  toggleExcludeRow: function (e) {
    var id = e.currentTarget.dataset.id;
    var list = this.data.excludedRowIds.slice();
    var i = list.indexOf(id);
    if (i >= 0) list.splice(i, 1); else list.push(id);
    this.setData({ excludedRowIds: list }, this.persist);
  },

  openRewardPicker: function (e) {
    this.setData({ showRewardPicker: true, rewardRowId: e.currentTarget.dataset.id });
  },

  closeRewardPicker: function () {
    this.setData({ showRewardPicker: false, rewardRowId: '' });
  },

  pickReward: function (e) {
    var key = e.currentTarget.dataset.key;
    var row = null;
    var id = this.data.rewardRowId;
    this.data.rows.forEach(function (r) { if (r.id === id) row = r; });
    var overrides = this.data.rewardOverrides;
    var k = rewardKey(row ? row.fort : '');
    if (key === 'default') delete overrides[k];
    else overrides[k] = key;
    this.setData({ rewardOverrides: overrides, showRewardPicker: false, rewardRowId: '' }, this.persist);
  },

  refreshDefault: function () {
    var self = this;
    wx.showModal({
      title: '更新最新数据',
      content: '用内置最新名单覆盖当前内容，确定吗？覆盖后可撤销。',
      success: function (res) {
        if (!res.confirm) return;
        var undo = {
          alliances: self.data.alliances.slice(),
          allianceColors: JSON.parse(JSON.stringify(self.data.allianceColors)),
          rows: JSON.parse(JSON.stringify(self.data.rows)),
          notice: self.data.notice,
          exp: JSON.parse(JSON.stringify(self.data.exp)),
          exportCols: self.data.exportCols.slice(),
          excluded: self.data.excluded.slice(),
          excludedRowIds: self.data.excludedRowIds.slice(),
          rewardOverrides: JSON.parse(JSON.stringify(self.data.rewardOverrides))
        };
        var next = cloneDefault();
        self.setData({
          undoState: undo,
          alliances: next.alliances,
          allianceColors: {},
          rows: next.rows,
          notice: next.notice,
          exp: next.exp,
          exportCols: ['al', 'fort', 'time', 'who'],
          excluded: [],
          excludedRowIds: [],
          rewardOverrides: {}
        }, self.persist);
      }
    });
  },

  undoRefresh: function () {
    var undo = this.data.undoState;
    if (!undo) return;
    var patch = JSON.parse(JSON.stringify(undo));
    patch.undoState = null;
    this.setData(patch, this.persist);
  },

  copyText: function () {
    var lines = this.data.rows.map(function (r, i) {
      return (i + 1) + '. ' + (r.time || '—') + ' ' + (r.al || '—') + ' ' + (r.fort || '') + (r.who ? ' 集结：' + r.who : '');
    });
    if (this.data.notice) lines.unshift(this.data.notice);
    wx.setClipboardData({
      data: lines.join('\n'),
      success: function () { wx.showToast({ title: '名单已复制', icon: 'none' }); }
    });
  },

  copyCsv: function () {
    var lines = [['联盟', '要塞/堡垒', '开启时间', '集结人员'].join(',')];
    this.data.rows.forEach(function (r) {
      lines.push([r.al, r.fort, r.time, r.who].map(function (v) {
        var s = String(v == null ? '' : v);
        return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
      }).join(','));
    });
    wx.setClipboardData({
      data: lines.join('\r\n'),
      success: function () { wx.showToast({ title: 'CSV 已复制', icon: 'none' }); }
    });
  },

  exportBackup: function () {
    var text = JSON.stringify({
      v: 2,
      alliances: this.data.alliances,
      allianceColors: this.data.allianceColors,
      rows: this.data.rows,
      notice: this.data.notice,
      exp: this.data.exp,
      exportCols: this.data.exportCols,
      excluded: this.data.excluded,
      excludedRowIds: this.data.excludedRowIds,
      rewardOverrides: this.data.rewardOverrides
    }, null, 2);
    wx.setClipboardData({
      data: text,
      success: function () { wx.showToast({ title: '备份 JSON 已复制', icon: 'none' }); }
    });
  },

  importBackup: function () {
    var self = this;
    wx.getClipboardData({
      success: function (res) {
        try {
          var d = JSON.parse(res.data);
          if (!Array.isArray(d.rows)) throw new Error('bad');
          self.setData({
            alliances: Array.isArray(d.alliances) && d.alliances.length ? d.alliances : self.data.alliances,
            allianceColors: d.allianceColors || {},
            rows: d.rows.map(function (r, i) {
              r.id = r.id || 'imp' + Date.now() + i;
              r.alIdx = Math.max(0, (Array.isArray(d.alliances) ? d.alliances : []).indexOf(r.al));
              return r;
            }),
            notice: d.notice || '',
            exp: d.exp || DEFAULT.exp,
            exportCols: d.exportCols || ['al', 'fort', 'time', 'who'],
            excluded: d.excluded || [],
            excludedRowIds: d.excludedRowIds || [],
            rewardOverrides: d.rewardOverrides || {}
          }, self.persist);
          wx.showToast({ title: '备份已导入', icon: 'none' });
        } catch (_) {
          wx.showToast({ title: '剪贴板不是有效备份', icon: 'none' });
        }
      }
    });
  },

  exportImage: function () {
    var self = this;
    var activeCols = this.data.exportCols.filter(function (k) {
      return EXPORT_COLS.some(function (c) { return c.key === k; });
    });
    var outRows = this.data.rows.filter(function (r) {
      return self.data.excluded.indexOf(r.al) < 0 && self.data.excludedRowIds.indexOf(r.id) < 0;
    });
    if (!activeCols.length || !outRows.length) {
      wx.showToast({ title: '请检查导出列与条目', icon: 'none' });
      return;
    }
    wx.createSelectorQuery().in(this).select('#fortCanvas').fields({ node: true, size: true }).exec(function (res) {
      if (!res[0] || !res[0].node) {
        wx.showToast({ title: '画布初始化失败', icon: 'none' });
        return;
      }
      var canvas = res[0].node;
      var ctx = canvas.getContext('2d');
      var W = 920, pad = 28, rowH = 54, titleH = 100, headH = 56;
      var tableW = W - pad * 2;
      var noticeH = self.data.notice ? 68 : 20;
      var footH = self.data.exp.foot ? 34 : 16;
      var H = titleH + headH + outRows.length * rowH + noticeH + footH;
      var scale = 2;
      canvas.width = W * scale;
      canvas.height = H * scale;
      ctx.scale(scale, scale);

      var widths = { al: 140, fort: 240, reward: 170, time: 160, who: 324 };
      var baseSum = activeCols.reduce(function (s, k) { return s + widths[k]; }, 0);
      var cols = activeCols.map(function (k) { return widths[k] * tableW / baseSum; });
      var labels = { al: '联盟', fort: '堡垒要塞', reward: '奖励', time: '时间', who: '开集结人员' };

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, W, H);
      var g = ctx.createLinearGradient(0, 0, W, titleH);
      g.addColorStop(0, '#173f63');
      g.addColorStop(1, '#2e75b6');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, titleH);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 34px sans-serif';
      ctx.fillText(self.data.exp.title || '', W / 2, titleH / 2 - 10);
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.font = '14px sans-serif';
      ctx.fillText(self.data.exp.sub || '', W / 2, titleH / 2 + 24);

      ctx.fillStyle = '#e8f2fb';
      ctx.fillRect(pad, titleH, tableW, headH);
      ctx.fillStyle = '#2e75b6';
      ctx.fillRect(pad, titleH + headH - 3, tableW, 3);
      ctx.fillStyle = '#12395c';
      ctx.font = 'bold 19px sans-serif';
      var hx2 = pad;
      activeCols.forEach(function (k, i) {
        ctx.fillText(labels[k], hx2 + cols[i] / 2, titleH + headH / 2);
        hx2 += cols[i];
      });

      outRows.forEach(function (r, ri) {
        var y = titleH + headH + ri * rowH;
        ctx.fillStyle = ri % 2 ? '#fff2cc' : '#fff8e2';
        ctx.fillRect(pad, y, tableW, rowH);
        ctx.strokeStyle = '#ecd9a0';
        ctx.beginPath();
        ctx.moveTo(pad, y + rowH);
        ctx.lineTo(pad + tableW, y + rowH);
        ctx.stroke();
        var cx = pad;
        activeCols.forEach(function (k, ci) {
          var mid = cx + cols[ci] / 2;
          var vy = y + rowH / 2;
          ctx.textAlign = 'center';
          ctx.font = '18px sans-serif';
          if (k === 'al') {
            ctx.fillStyle = r.al ? (self.data.allianceColors[r.al] || '#1769a8') : '#9aa7b0';
            ctx.fillRect(mid - 32, vy - 12, 64, 24);
            ctx.fillStyle = '#ffffff';
            ctx.fillText(r.al || '—', mid, vy);
          } else if (k === 'fort') {
            ctx.fillStyle = '#1a1a1a';
            ctx.font = 'bold 19px sans-serif';
            ctx.fillText(r.fort || '', mid, vy);
          } else if (k === 'time') {
            ctx.fillStyle = r.time ? '#7a4f01' : '#9aa7b0';
            ctx.font = 'bold 20px sans-serif';
            ctx.fillText(r.time || '—', mid, vy);
          } else if (k === 'who') {
            ctx.fillStyle = r.who ? '#1a1a1a' : '#9aa7b0';
            ctx.fillText(r.who || '—', mid, vy);
          } else if (k === 'reward') {
            var rw = rewardFor(r.fort, self.data.rewardOverrides);
            if (!rw) {
              ctx.fillStyle = '#9aa7b0';
              ctx.fillText('—', mid, vy);
            } else {
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(mid - 38, vy - 14, 76, 28);
              ctx.strokeStyle = rw.color;
              ctx.strokeRect(mid - 38, vy - 14, 76, 28);
              ctx.fillStyle = rw.color;
              ctx.font = 'bold 15px sans-serif';
              ctx.fillText(rw.qty, mid, vy);
            }
          }
          cx += cols[ci];
        });
      });

      ctx.fillStyle = '#b46a13';
      ctx.font = '17px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(self.data.notice || '', W / 2, titleH + headH + outRows.length * rowH + 34);
      ctx.fillStyle = '#607286';
      ctx.font = '14px sans-serif';
      ctx.fillText(self.data.exp.foot || '', W / 2, H - 18);

      wx.canvasToTempFilePath({
        canvas: canvas,
        x: 0,
        y: 0,
        width: W * scale,
        height: H * scale,
        destWidth: W * scale,
        destHeight: H * scale,
        success: function (r) {
          wx.previewImage({ urls: [r.tempFilePath] });
        },
        fail: function () {
          wx.showToast({ title: '导出图片失败', icon: 'none' });
        }
      });
    });
  },

  cloudNotice: function () {
    wx.showModal({
      title: '云端同步说明',
      content: '原站使用 Cloudflare KV 做云端发布与管理员解锁；个人主体小程序没有对应后端接口，当前版本为本机存储。需要多人同步请继续使用原网站。',
      showCancel: false
    });
  }
});
