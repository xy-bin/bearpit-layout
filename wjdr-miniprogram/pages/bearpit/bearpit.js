var CORE = require('../../utils/bear-core.js');
var DATA = require('../../utils/bear-data.js');
var STORAGE_KEY = 'wjdr_mp_bear_state_v2';
var TILE_W = 78;
var TILE_H = 39;

var CATS = ['全部', '车身', '地球', '旗子', '矿', '预留'];
var CAT_COLORS = {
  '车身': '#38c870',
  '地球': '#e8b93c',
  '旗子': '#a970e8',
  '矿': '#e05555',
  '预留': '#708fae'
};

function getCat(row) {
  var text = (row.cat || '') + (row.type || '') + (row.name || '');
  if (/旗/.test(text)) return '旗子';
  if (/矿/.test(text)) return '矿';
  if (/地球/.test(text)) return '地球';
  if (/预留/.test(text)) return '预留';
  return '车身';
}

function makeCells(x, y, n) {
  var cells = [];
  for (var i = 0; i < n; i++) {
    var dx = n === 4 ? i % 2 : 0;
    var dy = n === 4 ? Math.floor(i / 2) : 0;
    cells.push({ x: x + dx, y: y + dy });
  }
  return cells;
}

Page({
  data: {
    centerX: '628',
    centerY: '523',
    rings: '8',
    zoomText: '100%',
    cats: CATS,
    catIdx: 0,
    nameInput: '',
    selectedText: '未选择格子',
    membersView: [],
    flagsView: [],
    minesView: [],
    filteredLayout: [],
    layoutKeyword: '',
    rosterText: '',
    parsedCount: 0,
    showEdit: false,
    edit: null,
    meta: DATA.meta,
    status: ''
  },

  onLoad: function () {
    var parts = String(DATA.meta.center || '628,523').split(',');
    var saved = null;
    try { saved = wx.getStorageSync(STORAGE_KEY); } catch (_) { saved = null; }
    var center = saved && saved.center ? saved.center : { x: parseInt(parts[0], 10), y: parseInt(parts[1], 10) };
    var rows = saved && Array.isArray(saved.rows)
      ? saved.rows
      : CORE.parseLayout(DATA.csv, center.x, center.y);
    this.state = {
      center: center,
      rings: saved && saved.rings ? saved.rings : 8,
      zoom: saved && saved.zoom ? saved.zoom : 1,
      ox: 0,
      oy: 0,
      tw: TILE_W,
      th: TILE_H,
      viewW: 0,
      viewH: 0,
      selected: null,
      members: [],
      flags: [],
      mines: [],
      undo: [],
      redo: []
    };
    this.rowsToState(rows, center);
    this.setData({
      centerX: String(center.x),
      centerY: String(center.y),
      rings: String(this.state.rings),
      zoomText: Math.round(this.state.zoom * 100) + '%'
    }, this.syncView);
    this.setupCanvas();
  },

  rowsToState: function (rows, center) {
    var self = this;
    rows.forEach(function (r, i) {
      var type = r.type || '';
      var item = {
        id: r.id || 'm' + Date.now() + i,
        name: r.name,
        cat: getCat(r),
        x: r.x,
        y: r.y,
        type: type,
        note: r.note || '',
        cells: r.cells || makeCells(r.x, r.y, /旗/.test(type) ? 1 : 4)
      };
      if (/矿/.test(type)) self.state.mines.push(item);
      else if (/旗/.test(type)) self.state.flags.push(item);
      else self.state.members.push(item);
    });
    this.recalcRelative();
  },

  recalcRelative: function () {
    var c = this.state.center;
    var all = this.state.members.concat(this.state.flags, this.state.mines);
    all.forEach(function (item) {
      item.gx = item.x - c.x;
      item.gy = item.y - c.y;
      (item.cells || []).forEach(function (cell) {
        cell.gx = cell.x - c.x;
        cell.gy = cell.y - c.y;
      });
    });
  },

  allRows: function () {
    return this.state.members.concat(this.state.flags, this.state.mines);
  },

  snapshot: function () {
    return JSON.stringify({
      center: this.state.center,
      members: this.state.members,
      flags: this.state.flags,
      mines: this.state.mines
    });
  },

  pushUndo: function () {
    this.state.undo.push(this.snapshot());
    if (this.state.undo.length > 50) this.state.undo.shift();
    this.state.redo = [];
  },

  applySnapshot: function (text) {
    var s = JSON.parse(text);
    this.state.center = s.center;
    this.state.members = s.members;
    this.state.flags = s.flags;
    this.state.mines = s.mines;
    this.recalcRelative();
    this.setData({
      centerX: String(s.center.x),
      centerY: String(s.center.y)
    }, this.syncView);
  },

  persist: function () {
    try {
      wx.setStorageSync(STORAGE_KEY, {
        v: 2,
        center: this.state.center,
        rings: this.state.rings,
        zoom: this.state.zoom,
        rows: this.allRows()
      });
    } catch (_) {}
  },

  syncView: function () {
    var self = this;
    var rows = this.allRows();
    var keyword = String(this.data.layoutKeyword || '').trim().toLowerCase();
    var cat = CATS[this.data.catIdx] || '全部';
    var filtered = rows.filter(function (r) {
      var text = ((r.name || '') + ' ' + (r.cat || '') + ' ' + (r.type || '')).toLowerCase();
      var okCat = cat === '全部' || getCat(r) === cat;
      return okCat && (!keyword || text.indexOf(keyword) >= 0);
    });
    this.setData({
      membersView: this.state.members,
      flagsView: this.state.flags,
      minesView: this.state.mines,
      filteredLayout: filtered,
      selectedText: this.state.selected
        ? '已选：' + this.state.selected.gx + ',' + this.state.selected.gy
        : '未选择格子',
      status: rows.length + ' 条对象 · 城镇 ' + this.state.members.length +
        ' · 旗子 ' + this.state.flags.length + ' · 矿 ' + this.state.mines.length
    }, this.draw);
  },

  /* ===== 画布 ===== */
  setupCanvas: function () {
    var self = this;
    wx.createSelectorQuery().in(this).select('#bearCanvas').fields({ node: true, size: true, rect: true }).exec(function (res) {
      if (!res[0] || !res[0].node) return;
      var canvas = res[0].node;
      var ctx = canvas.getContext('2d');
      var dpr = wx.getSystemInfoSync().pixelRatio || 1;
      self.canvasObj = canvas;
      self.ctx = ctx;
      self.canvasRect = res[0];
      canvas.width = res[0].width * dpr;
      canvas.height = res[0].height * dpr;
      ctx.scale(dpr, dpr);
      self.state.viewW = res[0].width;
      self.state.viewH = res[0].height;
      self.computeView(true);
      self.draw();
    });
  },

  computeView: function (reset) {
    var s = this.state;
    var needW = (2 * s.rings + 1) * TILE_W;
    var needH = (2 * s.rings + 1) * TILE_H;
    var fit = Math.min((s.viewW - 40) / needW, (s.viewH - 30) / needH);
    s.tw = TILE_W * fit * s.zoom;
    s.th = TILE_H * fit * s.zoom;
    if (reset || s.zoom <= 1) {
      s.ox = s.viewW / 2;
      s.oy = s.viewH / 2;
    }
  },

  project: function (gx, gy) {
    var s = this.state;
    return {
      x: s.ox + (gx - gy) * s.tw / 2,
      y: s.oy - (gx + gy) * s.th / 2
    };
  },

  diamond: function (ctx, p, hw, hh) {
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - hh);
    ctx.lineTo(p.x + hw, p.y);
    ctx.lineTo(p.x, p.y + hh);
    ctx.lineTo(p.x - hw, p.y);
    ctx.closePath();
  },

  draw: function () {
    var ctx = this.ctx;
    if (!ctx) return;
    var s = this.state;
    ctx.clearRect(0, 0, s.viewW, s.viewH);
    ctx.fillStyle = '#f4f8fb';
    ctx.fillRect(0, 0, s.viewW, s.viewH);

    var r = s.rings;
    for (var gx = -r; gx <= r; gx++) {
      for (var gy = -r; gy <= r; gy++) {
        if (Math.max(Math.abs(gx), Math.abs(gy)) > r) continue;
        var p = this.project(gx, gy);
        this.diamond(ctx, p, s.tw / 2, s.th / 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.strokeStyle = '#dce7f0';
        ctx.lineWidth = 0.6;
        ctx.stroke();
      }
    }

    var pit = this.project(0, 0);
    this.diamond(ctx, pit, s.tw * 1.5, s.th * 1.5);
    ctx.fillStyle = 'rgba(224,85,85,0.28)';
    ctx.fill();
    ctx.strokeStyle = '#c2413b';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = '#8b2f2a';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('熊坑', pit.x, pit.y);

    var self = this;
    s.mines.forEach(function (m) {
      var p = self.project((m.gx || 0) + 0.5, (m.gy || 0) + 0.5);
      self.diamond(ctx, p, s.tw, s.th);
      ctx.fillStyle = 'rgba(224,85,85,0.35)';
      ctx.fill();
      ctx.strokeStyle = '#e05555';
      ctx.stroke();
    });

    s.members.forEach(function (m) {
      var p = self.project((m.gx || 0) + 0.5, (m.gy || 0) + 0.5);
      self.diamond(ctx, p, s.tw, s.th);
      ctx.fillStyle = (CAT_COLORS[getCat(m)] || '#38c870') + '55';
      ctx.fill();
      ctx.strokeStyle = CAT_COLORS[getCat(m)] || '#38c870';
      ctx.lineWidth = 1;
      ctx.stroke();
      if (s.tw > 16) {
        ctx.fillStyle = '#1f2d3d';
        ctx.font = '9px sans-serif';
        ctx.fillText(String(m.name || '').slice(0, 5), p.x, p.y);
      }
    });

    s.flags.forEach(function (f) {
      var p = self.project(f.gx || 0, f.gy || 0);
      self.diamond(ctx, p, s.tw / 2, s.th / 2);
      ctx.fillStyle = 'rgba(169,112,232,0.5)';
      ctx.fill();
      ctx.strokeStyle = '#a970e8';
      ctx.stroke();
    });

    if (s.selected) {
      var sp = this.project(s.selected.gx, s.selected.gy);
      this.diamond(ctx, sp, s.tw / 2, s.th / 2);
      ctx.strokeStyle = '#1769a8';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  },

  onCanvasTap: function (e) {
    var rect = this.canvasRect;
    if (!rect || !e.touches || !e.touches[0]) return;
    var x = e.touches[0].x - rect.left;
    var y = e.touches[0].y - rect.top;
    var s = this.state;
    var a = (x - s.ox) / (s.tw / 2);
    var b = -(y - s.oy) / (s.th / 2);
    var gx = Math.round((a + b) / 2);
    var gy = Math.round((b - a) / 2);
    if (Math.max(Math.abs(gx), Math.abs(gy)) > s.rings) return;
    s.selected = { gx: gx, gy: gy };
    this.syncView();
  },

  onTouchStart: function (e) {
    if (!e.touches || !e.touches[0]) return;
    this.panStart = {
      x: e.touches[0].x,
      y: e.touches[0].y,
      ox: this.state.ox,
      oy: this.state.oy
    };
  },

  onTouchMove: function (e) {
    if (!this.panStart || !e.touches || !e.touches[0]) return;
    this.state.ox = this.panStart.ox + (e.touches[0].x - this.panStart.x);
    this.state.oy = this.panStart.oy + (e.touches[0].y - this.panStart.y);
    this.draw();
  },

  onTouchEnd: function () {
    this.panStart = null;
  },

  zoomIn: function () {
    this.state.zoom = Math.min(4, this.state.zoom * 1.25);
    this.computeView(false);
    this.setData({ zoomText: Math.round(this.state.zoom * 100) + '%' }, this.draw);
  },

  zoomOut: function () {
    this.state.zoom = Math.max(0.4, this.state.zoom / 1.25);
    this.computeView(false);
    this.setData({ zoomText: Math.round(this.state.zoom * 100) + '%' }, this.draw);
  },

  zoomReset: function () {
    this.state.zoom = 1;
    this.computeView(true);
    this.setData({ zoomText: '100%' }, this.draw);
  },

  /* ===== 落位与编辑 ===== */
  requireSelected: function () {
    if (!this.state.selected) {
      wx.showToast({ title: '请先点地图选格子', icon: 'none' });
      return false;
    }
    return true;
  },

  placeTown: function () {
    if (!this.requireSelected()) return;
    this.pushUndo();
    var s = this.state;
    var x = s.center.x + s.selected.gx;
    var y = s.center.y + s.selected.gy;
    s.members.push({
      id: 'm' + Date.now(),
      name: String(this.data.nameInput || '新成员').trim() || '新成员',
      cat: '车身',
      x: x, y: y,
      gx: s.selected.gx, gy: s.selected.gy,
      type: '城镇',
      note: '',
      cells: makeCells(x, y, 4)
    });
    this.persist();
    this.syncView();
  },

  placeFlag: function () {
    if (!this.requireSelected()) return;
    this.pushUndo();
    var s = this.state;
    var x = s.center.x + s.selected.gx;
    var y = s.center.y + s.selected.gy;
    s.flags.push({
      id: 'f' + Date.now(),
      name: String(this.data.nameInput || '联盟旗子').trim() || '联盟旗子',
      cat: '旗子',
      x: x, y: y,
      gx: s.selected.gx, gy: s.selected.gy,
      type: '联盟旗子',
      note: '',
      cells: makeCells(x, y, 1)
    });
    this.persist();
    this.syncView();
  },

  placeMine: function () {
    if (!this.requireSelected()) return;
    this.pushUndo();
    var s = this.state;
    var x = s.center.x + s.selected.gx;
    var y = s.center.y + s.selected.gy;
    s.mines.push({
      id: 'mine' + Date.now(),
      name: '联盟矿',
      cat: '矿',
      x: x, y: y,
      gx: s.selected.gx, gy: s.selected.gy,
      type: '联盟矿',
      note: '',
      cells: makeCells(x, y, 4)
    });
    this.persist();
    this.syncView();
  },

  onNameInput: function (e) {
    this.setData({ nameInput: e.detail.value });
  },

  onCatChange: function (e) {
    this.setData({ catIdx: Number(e.detail.value) }, this.syncView);
  },

  onLayoutKeyword: function (e) {
    this.setData({ layoutKeyword: e.detail.value }, this.syncView);
  },

  openEdit: function () {
    if (!this.requireSelected()) return;
    var s = this.state;
    var found = null;
    this.allRows().forEach(function (r) {
      if (r.gx === s.selected.gx && r.gy === s.selected.gy) found = r;
    });
    if (!found) {
      wx.showToast({ title: '该格没有对象', icon: 'none' });
      return;
    }
    this.setData({
      showEdit: true,
      edit: {
        id: found.id,
        name: found.name || '',
        cat: found.cat || '车身',
        x: String(found.x),
        y: String(found.y),
        note: found.note || ''
      }
    });
  },

  onEditInput: function (e) {
    var field = e.currentTarget.dataset.field;
    var edit = this.data.edit;
    edit[field] = e.detail.value;
    this.setData({ edit: edit });
  },

  cancelEdit: function () {
    this.setData({ showEdit: false, edit: null });
  },

  applyEdit: function () {
    var edit = this.data.edit;
    if (!edit) return;
    this.pushUndo();
    var x = parseInt(edit.x, 10);
    var y = parseInt(edit.y, 10);
    if (isNaN(x) || isNaN(y)) {
      wx.showToast({ title: '坐标填写有误', icon: 'none' });
      return;
    }
    var target = null;
    this.allRows().forEach(function (r) { if (r.id === edit.id) target = r; });
    if (!target) return;
    target.name = edit.name;
    target.cat = edit.cat;
    target.note = edit.note;
    target.x = x;
    target.y = y;
    target.cells = makeCells(x, y, /旗/.test(target.type) ? 1 : 4);
    this.recalcRelative();
    this.setData({ showEdit: false, edit: null }, function () {
      this.persist();
      this.syncView();
    });
  },

  deleteSelected: function () {
    if (!this.requireSelected()) return;
    this.pushUndo();
    var s = this.state;
    var gx = s.selected.gx;
    var gy = s.selected.gy;
    var filter = function (r) { return !(r.gx === gx && r.gy === gy); };
    s.members = s.members.filter(filter);
    s.flags = s.flags.filter(filter);
    s.mines = s.mines.filter(filter);
    this.persist();
    this.syncView();
  },

  undo: function () {
    var stack = this.state.undo;
    if (!stack.length) {
      wx.showToast({ title: '没有可撤销的操作', icon: 'none' });
      return;
    }
    this.state.redo.push(this.snapshot());
    this.applySnapshot(stack.pop());
    this.persist();
  },

  redo: function () {
    var stack = this.state.redo;
    if (!stack.length) {
      wx.showToast({ title: '没有可恢复的操作', icon: 'none' });
      return;
    }
    this.state.undo.push(this.snapshot());
    this.applySnapshot(stack.pop());
    this.persist();
  },

  /* ===== 中心坐标 / 名单 / CSV ===== */
  onCenterXInput: function (e) {
    this.setData({ centerX: e.detail.value });
  },

  onCenterYInput: function (e) {
    this.setData({ centerY: e.detail.value });
  },

  applyCenter: function () {
    var nx = parseInt(this.data.centerX, 10);
    var ny = parseInt(this.data.centerY, 10);
    if (isNaN(nx) || isNaN(ny)) {
      wx.showToast({ title: '中心坐标有误', icon: 'none' });
      return;
    }
    this.pushUndo();
    var old = this.state.center;
    var dx = nx - old.x;
    var dy = ny - old.y;
    this.allRows().forEach(function (r) {
      r.x += dx;
      r.y += dy;
      (r.cells || []).forEach(function (c) { c.x += dx; c.y += dy; });
    });
    this.state.center = { x: nx, y: ny };
    this.recalcRelative();
    this.persist();
    this.syncView();
    wx.showToast({ title: '坐标已整体矫正', icon: 'none' });
  },

  onRingsInput: function (e) {
    var n = parseInt(e.detail.value, 10);
    if (isNaN(n) || n < 1) return;
    this.state.rings = Math.min(15, n);
    this.computeView(true);
    this.draw();
  },

  onRosterInput: function (e) {
    var text = e.detail.value;
    this.setData({ rosterText: text, parsedCount: CORE.parseRoster(text).length });
  },

  parseRosterOnly: function () {
    var n = CORE.parseRoster(this.data.rosterText).length;
    this.setData({ parsedCount: n });
    wx.showToast({ title: '识别 ' + n + ' 人', icon: 'none' });
  },

  autoArrange: function () {
    var members = CORE.parseRoster(this.data.rosterText);
    if (!members.length) {
      wx.showToast({ title: '请先粘贴名单', icon: 'none' });
      return;
    }
    this.pushUndo();
    var result = CORE.calculate(
      this.state.center.x,
      this.state.center.y,
      this.data.rosterText,
      'town',
      this.state.rings,
      this.allRows()
    );
    var self = this;
    result.rows.forEach(function (r, i) {
      self.state.members.push({
        id: 'auto' + Date.now() + i,
        name: r.name,
        cat: getCat(r),
        x: r.x, y: r.y,
        gx: r.gx, gy: r.gy,
        type: r.type || '城镇',
        note: '',
        cells: r.cells || makeCells(r.x, r.y, 4)
      });
    });
    this.recalcRelative();
    this.persist();
    this.syncView();
    wx.showToast({ title: '紧凑排位 ' + result.rows.length + ' 人', icon: 'none' });
  },

  importCsv: function () {
    var self = this;
    wx.getClipboardData({
      success: function (res) {
        var rows = CORE.parseLayout(res.data, self.state.center.x, self.state.center.y);
        if (!rows.length) {
          wx.showToast({ title: '剪贴板不是有效 CSV', icon: 'none' });
          return;
        }
        self.pushUndo();
        self.state.members = [];
        self.state.flags = [];
        self.state.mines = [];
        self.rowsToState(rows, self.state.center);
        self.persist();
        self.syncView();
        wx.showToast({ title: '已导入 ' + rows.length + ' 条', icon: 'none' });
      }
    });
  },

  copyCsv: function () {
    var rows = this.allRows().map(function (r) {
      return {
        name: r.name,
        cat: r.cat,
        x: r.x,
        y: r.y,
        ring: r.ring,
        dist: r.dist,
        note: r.note,
        cells: r.cells,
        type: r.type,
        n: r.cells ? r.cells.length : 1
      };
    });
    wx.setClipboardData({
      data: CORE.formatLayoutCSV(rows),
      success: function () { wx.showToast({ title: '布局 CSV 已复制', icon: 'none' }); }
    });
  },

  exportImage: function () {
    var self = this;
    if (!this.canvasObj) return;
    wx.canvasToTempFilePath({
      canvas: this.canvasObj,
      success: function (r) {
        wx.previewImage({ urls: [r.tempFilePath] });
      },
      fail: function () {
        wx.showToast({ title: '导出图片失败', icon: 'none' });
      }
    });
  },

  resetDefault: function () {
    var self = this;
    wx.showModal({
      title: '恢复默认布局',
      content: '将覆盖当前布局，确定继续吗？可先撤销。',
      success: function (res) {
        if (!res.confirm) return;
        self.pushUndo();
        var parts = String(DATA.meta.center).split(',');
        var center = { x: parseInt(parts[0], 10), y: parseInt(parts[1], 10) };
        self.state.center = center;
        self.state.members = [];
        self.state.flags = [];
        self.state.mines = [];
        self.rowsToState(CORE.parseLayout(DATA.csv, center.x, center.y), center);
        self.setData({ centerX: String(center.x), centerY: String(center.y) }, function () {
          this.persist();
          this.syncView();
          this.computeView(true);
          this.draw();
        });
      }
    });
  },

  cloudNotice: function () {
    wx.showModal({
      title: '云端同步说明',
      content: '原站使用 Cloudflare KV 做云端发布与管理员解锁；个人主体小程序没有对应后端接口，当前版本为本机存储与本地编辑。需要多人同步请继续使用原网站。',
      showCancel: false
    });
  }
});
