var C = require('../../utils/calc-core.js');
var F = C.fire();
var STRATEGIES = require('../../utils/calc-fire-strategies.js');

// 30~80 级的选项标签
var LEVELS = [];
for (var lv = 30; lv <= 80; lv++) LEVELS.push({ v: lv, l: F.levelLabel(lv) });

var PRESETS = [
  { t: '重置', c: 30, g: 30 },
  { t: '全火三', c: 45, g: 45 },
  { t: '全火五', c: 55, g: 55 },
  { t: '全火八', c: 70, g: 70 },
  { t: '30→火三', c: 30, g: 45 },
  { t: '火三→火五', c: 45, g: 55 },
  { t: '火五→火八', c: 55, g: 70 },
  { t: '火八→火十', c: 70, g: 80 },
  { t: '火五→火十', c: 55, g: 80 }
];

Page({
  data: {
    levels: LEVELS,
    presets: PRESETS,
    cards: [],
    strategies: [],
    strategyIdx: 4,
    result: {}
  },

  onLoad: function () {
    var cards = F.structs.map(function (s) {
      return { key: s.key, name: s.name, currentIdx: 0, targetIdx: 0 };
    });
    this.setData({ cards: cards, strategies: STRATEGIES }, this.recalc);
  },

  onStrategy: function (e) { this.setData({ strategyIdx: Number(e.detail.value) }, this.recalc); },

  onCur: function (e) {
    var idx = Number(e.currentTarget.dataset.idx);
    var v = Number(e.detail.value);
    var cards = this.data.cards.slice();
    cards[idx].currentIdx = v;
    if (cards[idx].targetIdx < v) cards[idx].targetIdx = v;
    this.setData({ cards: cards }, this.recalc);
  },

  onTgt: function (e) {
    var idx = Number(e.currentTarget.dataset.idx);
    var v = Number(e.detail.value);
    var cards = this.data.cards.slice();
    if (v < cards[idx].currentIdx) v = cards[idx].currentIdx;
    cards[idx].targetIdx = v;
    this.setData({ cards: cards }, this.recalc);
  },

  applyPreset: function (e) {
    var p = PRESETS[Number(e.currentTarget.dataset.idx)];
    var ci = p.c - 30, ti = p.g - 30;
    var cards = this.data.cards.map(function (c) {
      return { key: c.key, name: c.name, currentIdx: ci, targetIdx: ti };
    });
    this.setData({ cards: cards }, this.recalc);
  },

  recalc: function () {
    var d = this.data;
    var states = {};
    d.cards.forEach(function (c) {
      states[c.key] = { current: LEVELS[c.currentIdx].v, target: LEVELS[c.targetIdx].v };
    });
    var s = STRATEGIES[d.strategyIdx] || STRATEGIES[0];
    var r = F.calcAll(states, s.weeklyYield, s.weeklyCost);
    this.setData({
      result: {
        totalCrystal: C.fmtInt(r.totalCrystal), totalRefine: C.fmtInt(r.totalRefine),
        weeks: C.fmtSmart(r.weeks), refineCost: C.fmtSmart(r.refineCost),
        weeklyYield: C.fmtSmart(r.weeklyYield), weeklyCost: C.fmtSmart(r.weeklyCost),
        rows: r.rows.map(function (row) {
          return { name: row.name, current: row.current, target: row.target, crystal: C.fmtInt(row.crystal), refine: C.fmtInt(row.refine) };
        })
      }
    });
  }
});
