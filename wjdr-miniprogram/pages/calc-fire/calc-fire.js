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

var NAME_OF = {};
F.structs.forEach(function (s) { NAME_OF[s.key] = s.name; });

function cloneCard(c) {
  return {
    key: c.key, name: c.name,
    currentIdx: c.currentIdx,
    manualTargetIdx: c.manualTargetIdx == null ? c.targetIdx : c.manualTargetIdx,
    targetIdx: c.targetIdx,
    auto: !!c.auto, reqLabel: c.reqLabel || ''
  };
}

Page({
  data: {
    levels: LEVELS,
    presets: PRESETS,
    cards: [],
    strategies: [],
    strategyIdx: 4,
    autoPrereq: true,
    furnaceTargetLabel: '火八',
    gateNotes: [],
    prereqNotes: [],
    result: {}
  },

  onLoad: function () {
    var cards = F.structs.map(function (s) {
      return { key: s.key, name: s.name, currentIdx: 0, manualTargetIdx: 0, targetIdx: 0, auto: false, reqLabel: '' };
    });
    this.setData({ cards: cards, strategies: STRATEGIES }, this.recalc);
  },

  onTogglePrereq: function () {
    this.setData({ autoPrereq: !this.data.autoPrereq }, this.recalc);
  },

  onStrategy: function (e) { this.setData({ strategyIdx: Number(e.detail.value) }, this.recalc); },

  onCur: function (e) {
    var idx = Number(e.currentTarget.dataset.idx);
    var v = Number(e.detail.value);
    var cards = this.data.cards.map(cloneCard);
    cards[idx].currentIdx = v;
    if (cards[idx].manualTargetIdx < v) cards[idx].manualTargetIdx = v;
    if (cards[idx].targetIdx < v) cards[idx].targetIdx = v;
    this.setData({ cards: cards }, this.recalc);
  },

  onTgt: function (e) {
    var idx = Number(e.currentTarget.dataset.idx);
    var v = Number(e.detail.value);
    var cards = this.data.cards.map(cloneCard);
    if (v < cards[idx].currentIdx) v = cards[idx].currentIdx;
    cards[idx].manualTargetIdx = v;
    cards[idx].targetIdx = v;
    this.setData({ cards: cards }, this.recalc);
  },

  applyPreset: function (e) {
    var p = PRESETS[Number(e.currentTarget.dataset.idx)];
    var ci = p.c - 30, ti = p.g - 30;
    var cards = this.data.cards.map(function () {
      return { key: '', name: '', currentIdx: ci, manualTargetIdx: ti, targetIdx: ti, auto: false, reqLabel: '' };
    });
    cards.forEach(function (c, i) { c.key = F.structs[i].key; c.name = F.structs[i].name; });
    this.setData({ cards: cards }, this.recalc);
  },

  recalc: function () {
    var d = this.data;
    var cards = d.cards.map(cloneCard);

    // 熔炉目标（cards 首项即熔炉，仍按 key 兜底查找）
    var furnaceCard = cards.filter(function (c) { return c.key === 'furnace'; })[0] || cards[0];
    var furnaceTarget = LEVELS[furnaceCard.targetIdx].v;

    var gateNotes = [], prereqNotes = [];
    if (d.autoPrereq) {
      var p = F.prereqs(furnaceTarget);
      // 完整门槛链
      F.gates.forEach(function (g) {
        if (g.gate <= furnaceTarget) {
          gateNotes.push({
            label: g.label,
            need: '使馆' + F.levelLabel(g.embassy) + ' + ' + NAME_OF[g.barrack] + F.levelLabel(g.barrackLevel)
          });
        }
      });
      // 前置建筑目标自动抬到门槛要求（不会覆盖用户手动设置的更高等级）
      F.prereqKeys.forEach(function (k) {
        var reqLv = p.need[k];
        var needIdx = reqLv - 30;
        var card = cards.filter(function (c) { return c.key === k; })[0];
        if (!card) return;
        if (card.targetIdx < needIdx) card.targetIdx = needIdx;
        if (card.manualTargetIdx < needIdx) card.auto = true;
        if (reqLv > 30) {
          card.reqLabel = F.levelLabel(reqLv);
          prereqNotes.push({ name: NAME_OF[k], level: F.levelLabel(reqLv) });
        }
      });
    }

    var states = {};
    cards.forEach(function (c) {
      states[c.key] = { current: LEVELS[c.currentIdx].v, target: LEVELS[c.targetIdx].v };
    });
    var s = STRATEGIES[d.strategyIdx] || STRATEGIES[0];
    var r = F.calcAll(states, s.weeklyYield, s.weeklyCost);

    var preNameSet = {};
    prereqNotes.forEach(function (n) { preNameSet[n.name] = true; });
    var reqByKey = d.autoPrereq ? F.prereqs(furnaceTarget).need : {};

    this.setData({
      cards: cards,
      gateNotes: gateNotes,
      prereqNotes: prereqNotes,
      furnaceTargetLabel: F.levelLabel(furnaceTarget),
      result: {
        totalCrystal: C.fmtInt(r.totalCrystal), totalRefine: C.fmtInt(r.totalRefine),
        weeks: C.fmtSmart(r.weeks), refineCost: C.fmtSmart(r.refineCost),
        weeklyYield: C.fmtSmart(r.weeklyYield), weeklyCost: C.fmtSmart(r.weeklyCost),
        rows: r.rows.map(function (row) {
          var key = '';
          F.structs.forEach(function (st) { if (st.name === row.name) key = st.key; });
          return {
            name: row.name, current: row.current, target: row.target,
            crystal: C.fmtInt(row.crystal), refine: C.fmtInt(row.refine),
            prereq: d.autoPrereq && !!preNameSet[row.name],
            reqText: d.autoPrereq && reqByKey[key] > 30 ? ('需' + F.levelLabel(reqByKey[key])) : ''
          };
        })
      }
    });
  }
});
