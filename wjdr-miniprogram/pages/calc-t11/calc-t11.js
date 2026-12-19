var C = require('../../utils/calc-core.js');
var T = C.t11();

function levelOptions(max) {
  var arr = [];
  for (var i = 0; i <= max; i++) arr.push({ v: i, l: String(i) });
  return arr;
}

Page({
  data: {
    cards: [],
    speed: 0,
    result: {},
    totalsFmt: {},
    // 通用选择弹层
    sheetShow: false, sheetTitle: '', sheetOptions: [], sheetValue: null, sheetField: '', sheetIdx: -1
  },

  onLoad: function () {
    var cards = T.groups.map(function (g) {
      return { name: g.name, max: g.max, options: levelOptions(g.max), current: 0, target: 0 };
    });
    this.setData({ cards: cards }, this.applyUnlock);
  },

  onSpeed: function (e) { this.setData({ speed: e.detail.value }, this.recalc); },

  onCur: function (e) {
    var idx = Number(e.currentTarget.dataset.idx);
    var v = Number(e.detail.value);
    var cards = this.data.cards.slice();
    cards[idx].current = v;
    if (cards[idx].target < v) cards[idx].target = v;
    this.setData({ cards: cards }, this.recalc);
  },

  onTgt: function (e) {
    var idx = Number(e.currentTarget.dataset.idx);
    var v = Number(e.detail.value);
    var cards = this.data.cards.slice();
    if (v < cards[idx].current) v = cards[idx].current;
    cards[idx].target = v;
    this.setData({ cards: cards }, this.recalc);
  },

  // 通用选择弹层
  openSheet: function (e) {
    var field = e.currentTarget.dataset.field;
    var idx = Number(e.currentTarget.dataset.idx);
    var card = this.data.cards[idx];
    this.setData({
      sheetShow: true, sheetField: field, sheetIdx: idx,
      sheetTitle: card.name + ' · ' + (field === 'cur' ? '已研究等级' : '目标等级'),
      sheetOptions: card.options, sheetValue: field === 'cur' ? card.current : card.target
    });
  },
  onSheetPick: function (e) {
    var v = Number(e.currentTarget.dataset.v);
    var field = this.data.sheetField;
    var idx = this.data.sheetIdx;
    var cards = this.data.cards.slice();
    if (field === 'cur') {
      cards[idx].current = v;
      if (cards[idx].target < v) cards[idx].target = v;
    } else {
      if (v < cards[idx].current) v = cards[idx].current;
      cards[idx].target = v;
    }
    this.setData({ sheetShow: false, cards: cards }, this.recalc);
  },
  closeSheet: function () { this.setData({ sheetShow: false }); },
  noop: function () {},

  applyPreset: function (e) {
    var type = e.currentTarget.dataset.type;
    var rule = type === 'full' ? T.presets.full : (type === 'unlock' ? T.presets.unlock : {});
    var cards = this.data.cards.map(function (c) {
      return { name: c.name, max: c.max, options: c.options, current: 0, target: rule[c.name] || 0 };
    });
    this.setData({ cards: cards }, this.recalc);
  },
  applyUnlock: function () {
    var rule = T.presets.unlock;
    var cards = this.data.cards.map(function (c) {
      return { name: c.name, max: c.max, options: c.options, current: 0, target: rule[c.name] || 0 };
    });
    this.setData({ cards: cards }, this.recalc);
  },

  recalc: function () {
    var d = this.data;
    var states = {};
    d.cards.forEach(function (c) { states[c.name] = { current: c.current, target: c.target }; });
    var r = T.calcAll(states, d.speed);
    var t = r.totals;
    this.setData({
      result: {
        items: r.items.map(function (it) {
          return {
            name: it.name, current: it.current, target: it.target, days: C.fmtSmart(it.days),
            particle: C.fmtInt(it.particle), steel: C.fmtInt(it.steel), meat: C.fmtInt(it.meat),
            wood: C.fmtInt(it.wood), coal: C.fmtInt(it.coal), iron: C.fmtInt(it.iron),
            active: it.target > it.current
          };
        })
      },
      totalsFmt: {
        rawDays: C.fmtSmart(t.days), adjDays: C.fmtSmart(r.adjDays), particle: C.fmtInt(t.particle),
        steel: C.fmtInt(t.steel), meat: C.fmtInt(t.meat), wood: C.fmtInt(t.wood),
        coal: C.fmtInt(t.coal), iron: C.fmtInt(t.iron)
      }
    });
  }
});
