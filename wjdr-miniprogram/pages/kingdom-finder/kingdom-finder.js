var K = require('../../utils/kingdom-core.js');
var HISTORY_KEY = 'wjdr_kingdom_recent';

Page({
  data: {
    input: '', ref: '',
    kinds: [{ k: 'm', n: '移民' }, { k: 'f', n: '霜龙' }, { k: 's', n: '雪域' }],
    result: null, history: [],
    activeKind: 'm', terms: [], termIndex: 0, group: null,
    notice: '',
    // 通用选择弹层
    sheetShow: false, sheetTitle: '', sheetOptions: [], sheetValue: 0
  },

  onLoad: function () {
    var history = [];
    try { history = wx.getStorageSync(HISTORY_KEY) || []; } catch (e) {}
    this.setData({ ref: K.localDay(), history: history });
  },

  setInput: function (e) { this.setData({ input: e.detail.value }); },
  setRef: function (e) { this.setData({ ref: e.detail.value }); },

  search: function (e) {
    var id = e.currentTarget.dataset.id || this.data.input;
    var r = K.lookup(id, this.data.ref);
    if (r.error) { this.setData({ notice: r.error, result: null }); return; }
    var history = [r.id].concat(this.data.history.filter(function (x) { return x !== r.id; })).slice(0, 5);
    try { wx.setStorageSync(HISTORY_KEY, history); } catch (e) {}
    this.setData({ result: r, history: history, notice: '', input: String(r.id) }, this.loadGroup);
  },

  loadGroup: function () {
    var r = this.data.result;
    if (!r) return;
    var kind = this.data.activeKind;
    var terms = K.eventTerms(kind, r.king, this.data.ref);
    var idx = K.bestTerm(kind, r.king, this.data.ref);
    var g = K.groups(kind, idx, r.id);
    this.setData({ terms: terms, termIndex: idx, group: g });
  },

  setKind: function (e) { this.setData({ activeKind: e.currentTarget.dataset.kind }, this.loadGroup); },
  setTerm: function (e) {
    var idx = Number(e.detail.value);
    var r = this.data.result;
    if (!r) return;
    var g = K.groups(this.data.activeKind, idx, r.id);
    this.setData({ termIndex: idx, group: g });
  },
  // 通用选择弹层
  openSheet: function () {
    var d = this.data;
    var opts = d.terms.map(function (t) { return { v: t.i, l: t.label }; });
    this.setData({ sheetShow: true, sheetTitle: '选择活动期', sheetOptions: opts, sheetValue: d.termIndex });
  },
  onSheetPick: function (e) {
    var idx = Number(e.currentTarget.dataset.v);
    var r = this.data.result;
    this.setData({ sheetShow: false });
    if (!r) return;
    var g = K.groups(this.data.activeKind, idx, r.id);
    this.setData({ termIndex: idx, group: g });
  },
  closeSheet: function () { this.setData({ sheetShow: false }); },
  noop: function () {},

  copySummary: function () {
    var r = this.data.result;
    if (!r) return;
    var lines = ['#' + r.id + ' 区服信息', r.cohort + ' · ' + r.hero + (r.sys ? ' · ' + r.sys : ''), '进度路线：'];
    r.road.forEach(function (m) { lines.push(m.when + ' ' + m.name + '（' + m.tag + '）'); });
    lines.push('活动分组：');
    r.agenda.forEach(function (a) { lines.push(a.name + ' ' + a.status + ' ' + a.detail); });
    wx.setClipboardData({ data: lines.join('\n'), success: function () { wx.showToast({ title: '已复制', icon: 'none' }); } });
  }
});
